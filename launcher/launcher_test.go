package main

// go test, in this folder. What can go wrong with files: power cuts, damaged downloads, a full disk, a zip that wants to write elsewhere.

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
	"time"
)

func text(s string) *string { return &s }
func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}
func zipOf(files map[string]string) []byte {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	for n, s := range files {
		w, _ := z.Create(n)
		_, _ = w.Write([]byte(s))
	}
	z.Close()
	return b.Bytes()
}

var game = map[string]string{"Shinobi-Tactics-21.0/index.html": "<head>", "Shinobi-Tactics-21.0/bundle.js": "x", "Shinobi-Tactics-21.0/style.css": "y", "Shinobi-Tactics-21.0/src/a.js": "source"}

func TestNames(t *testing.T) {
	for k, f := range map[string]string{saveKey: "Life 1.json", saveKey + ".s4": "Life 4.json", saveKey + ".s2.spare": "Life 2 (before the last year).json", saveKey + ".broken": "Life 1 (damaged).json"} {
		if fileOf(k) != f || keyOf(f) != k {
			t.Error(k, fileOf(k), keyOf(f))
		}
	}
	for _, k := range []string{"shinobiLife.prefs.v1", saveKey + ".s7", saveKey + ".s2/../../x", "Life 1.json"} {
		if fileOf(k) != "" {
			t.Error("a file of its own for", k)
		}
	}
}

func TestLivesStay(t *testing.T) {
	d := filepath.Join(t.TempDir(), "Lives")
	s, err := openStore(d)
	must(t, err)
	want := map[string]string{saveKey: `{"c":{"name":"Jūzō “the Deep” 忍 🍥 <b>&"}}`, saveKey + ".s3": "~st1~\u0100ÿ\n", "shinobiLife.prefs.v1": `{"a":"<x>&"}`, "shinobiLife.legacy.v1": "7"}
	for k, v := range want {
		must(t, s.set(k, text(v), 0))
	}
	must(t, s.set("shinobiLife.gone", text("x"), 0))
	must(t, s.set("shinobiLife.gone", nil, 0))
	r, err := openStore(d)
	must(t, err)
	a, _ := json.Marshal(r.all())
	b, _ := json.Marshal(want)
	if string(a) != string(b) {
		t.Errorf("read %s, wrote %s", a, b)
	}
	if r.lives() != 2 {
		t.Error("lives", r.lives())
	}
}

func TestStoppedWhileWriting(t *testing.T) {
	d := filepath.Join(t.TempDir(), "Lives")
	s, _ := openStore(d)
	must(t, s.set(saveKey, text("old"), 0))
	must(t, os.WriteFile(filepath.Join(d, "Life 1.json.new"), []byte("ha"), 0o644))
	r, err := openStore(d)
	must(t, err)
	if r.keys[saveKey] != "old" {
		t.Error("the old life is gone:", r.keys)
	}
	// between the two renames of replace()
	must(t, os.Rename(d, d+".old"))
	must(t, os.MkdirAll(d+".next", 0o755))
	mendFolder(d)
	r, err = openStore(d)
	must(t, err)
	if r.keys[saveKey] != "old" {
		t.Error("the folder was not mended")
	}
}

func TestDamagedOptionsAreSetAside(t *testing.T) {
	d := t.TempDir()
	must(t, os.WriteFile(filepath.Join(d, otherFile), []byte("{half"), 0o644))
	must(t, os.WriteFile(filepath.Join(d, "Life 2.json"), []byte("two"), 0o644))
	s, err := openStore(d)
	must(t, err)
	l, _ := filepath.Glob(filepath.Join(d, "*damaged*"))
	if s.lives() != 1 || len(l) != 1 {
		t.Error(s.keys, l)
	}
}

func TestReplaceIsAllOrNothing(t *testing.T) {
	d := filepath.Join(t.TempDir(), "Lives")
	s, _ := openStore(d)
	for i := 2; i < 6; i++ {
		must(t, s.set(fmt.Sprintf("%s.s%d", saveKey, i), text("before"), 0))
	}
	must(t, s.replace(map[string]string{saveKey: "after", "shinobiLife.x": "1"}))
	r, _ := openStore(d)
	if len(r.keys) != 2 || r.keys[saveKey] != "after" {
		t.Error(r.keys)
	}
	l, _ := os.ReadDir(filepath.Dir(d))
	if len(l) != 1 {
		t.Error("something was left lying around", l)
	}
}

func TestTenCopies(t *testing.T) {
	d := t.TempDir()
	s, _ := openStore(filepath.Join(d, "Lives"))
	at := time.Date(2026, 12, 25, 6, 0, 0, 0, time.UTC)
	for i := 0; i < 14; i++ {
		must(t, s.set(saveKey, text(fmt.Sprint("year ", i)), 0))
		must(t, s.keepOld(filepath.Join(d, "Copies"), at.Add(time.Duration(i)*time.Hour)))
		must(t, s.keepOld(filepath.Join(d, "Copies"), at.Add(time.Duration(i)*time.Hour+time.Minute))) // nothing new, no copy
	}
	l := jsonIn(filepath.Join(d, "Copies", "Life 1"))
	b, _ := os.ReadFile(filepath.Join(d, "Copies", "Life 1", l[0]))
	if len(l) != 10 || string(b) != "year 4" {
		t.Error(len(l), string(b))
	}
}

func TestNewer(t *testing.T) {
	for _, x := range [][2]string{{"21.0", "20.1"}, {"20.10", "20.9"}, {"20.1.1", "20.1"}, {"100.0", "99.9"}} {
		if !newer(x[0], x[1]) || newer(x[1], x[0]) || newer(x[0], x[0]) {
			t.Error(x)
		}
	}
}

func TestUnpack(t *testing.T) {
	d := t.TempDir()
	must(t, unpack(zipOf(game), filepath.Join(d, "21.0")))
	if !complete(filepath.Join(d, "21.0")) {
		t.Error("not complete")
	}
	if _, err := os.Stat(filepath.Join(d, "21.0", "src")); err == nil {
		t.Error("the source was unpacked too")
	}
	for _, n := range []string{"Shinobi-Tactics-21.0/../../evil.txt", "Shinobi-Tactics-21.0/a/../../../evil.txt", `Shinobi-Tactics-21.0/..\..\evil.txt`, "Shinobi-Tactics-21.0/C:evil.txt"} {
		bad := map[string]string{n: "x"}
		for k, v := range game {
			bad[k] = v
		}
		if unpack(zipOf(bad), filepath.Join(d, "bad")) == nil {
			t.Error("unpacked", n)
		}
	}
	for what, b := range map[string][]byte{"no game": zipOf(map[string]string{"readme.txt": "x"}), "half a zip": zipOf(game)[:200], "nothing": {}} {
		if unpack(b, filepath.Join(d, "bad")) == nil {
			t.Error("unpacked", what)
		}
	}
	if l, _ := filepath.Glob(filepath.Join(d, "*")); len(l) != 1 {
		t.Error("left behind:", l)
	}
	if l, _ := filepath.Glob(filepath.Join(filepath.Dir(d), "evil*")); len(l) > 0 {
		t.Error("a file outside:", l)
	}
}

// a pretend GitHub
func pretend(t *testing.T, f http.HandlerFunc) {
	s := httptest.NewServer(f)
	was, only := source, onlyHTTPS
	source, onlyHTTPS = s.URL+"/", false
	t.Cleanup(func() { s.Close(); source, onlyHTTPS = was, only })
}

func TestDownload(t *testing.T) {
	z := zipOf(game)
	h := sha256.Sum256(z)
	good := release{V: "21.0", Size: int64(len(z)), sum: hex.EncodeToString(h[:])}
	send := z
	pretend(t, func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write(send) })
	good.url = source + "a.zip"
	last := 0.0
	b, err := download(context.Background(), &good, func(f float64) { last = f })
	must(t, err)
	if !bytes.Equal(b, z) || last != 1 {
		t.Error("not the same", last)
	}
	one := append([]byte{}, z...)
	one[len(one)/2] ^= 1
	for what, x := range map[string][]byte{"one letter changed": one, "too short": z[:len(z)-5], "too long": append(append([]byte{}, z...), 0)} {
		send = x
		if _, err := download(context.Background(), &good, func(float64) {}); !errors.Is(err, errWrongFile) {
			t.Error(what, err)
		}
	}
}

func TestWhatIsOffered(t *testing.T) {
	sum := strings.Repeat("a", 64)
	entry := func(v string, more string) string {
		return `{"v":"` + v + `","size":10,"sha256":"` + sum + `","file":"download/x.zip"` + more + `}`
	}
	list := ""
	pretend(t, func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, `{"versions":[`+list+`]}`) })
	ask := func(tests bool) string {
		r, _, err := findRelease(context.Background(), tests)
		must(t, err)
		if r == nil {
			return ""
		}
		return r.V
	}
	list = entry("20.1", "") + "," + entry("21.0", "") + "," + entry("20.9", "") + "," + entry("22.0", `,"test":true`)
	if ask(false) != "21.0" || ask(true) != "22.0" {
		t.Error(ask(false), ask(true))
	}
	for _, x := range []string{`{"v":"30.0","size":10,"sha256":"` + sum + `","file":"../x.zip"}`, `{"v":"30.0","size":10,"sha256":"` + sum + `","file":"https://evil.example/x.zip"}`, `{"v":"30.0","size":10,"file":"x.zip"}`, `{"v":"../..","size":10,"sha256":"` + sum + `","file":"x.zip"}`, `{"v":"30.0","size":0,"sha256":"` + sum + `","file":"x.zip"}`} {
		list = x
		if v := ask(true); v != "" {
			t.Error("offered", v, x)
		}
	}
}

func TestOnlyFromTheProject(t *testing.T) {
	for _, u := range []string{"http://raw.githubusercontent.com/x", "https://evil.example/x", "https://raw.githubusercontent.com.evil.example/x", "file:///etc/passwd"} {
		if _, err := get(context.Background(), u); err == nil {
			t.Error("went to", u)
		}
	}
}

// needs to be allowed to make a small disk, which only works for root on Linux
func TestFullDisk(t *testing.T) {
	d := t.TempDir()
	if err := smallDisk(d); err != nil {
		t.Skip("no small disk:", err)
	}
	t.Cleanup(func() { giveBack(d) })
	s, err := openStore(filepath.Join(d, "Lives"))
	must(t, err)
	must(t, s.set(saveKey, text("the life"), 0))
	big := strings.Repeat("x", 3<<20)
	if err := s.set(saveKey, &big, 0); !errors.Is(err, syscall.ENOSPC) {
		t.Error("it should have said that there is no room:", err)
	}
	if err := s.replace(map[string]string{saveKey: big}); err == nil {
		t.Error("replaced without room")
	}
	if err := unpack(zipOf(map[string]string{"index.html": "a", "style.css": "b", "bundle.js": big}), filepath.Join(d, "21.0")); err == nil {
		t.Error("unpacked without room")
	}
	r, err := openStore(filepath.Join(d, "Lives"))
	must(t, err)
	if r.keys[saveKey] != "the life" || s.keys[saveKey] != "the life" {
		t.Error("the life was damaged")
	}
	if !strings.Contains(say(syscall.ENOSPC), "no room") {
		t.Error(say(syscall.ENOSPC))
	}
	must(t, s.set(saveKey, text("a year later"), 0))
}

func TestProtectedDocuments(t *testing.T) {
	d := t.TempDir()
	p := places{docs: filepath.Join(d, "docs"), app: filepath.Join(d, "app")}
	if whereItMayWrite(p) != p.docs {
		t.Error("the documents are the first choice")
	}
	must(t, os.RemoveAll(p.docs))
	must(t, os.WriteFile(p.docs, []byte("a file is in the way"), 0o644))
	second := whereItMayWrite(p)
	if second == p.docs {
		t.Error("it cannot write there")
	}
	must(t, os.MkdirAll(filepath.Join(second, "Lives"), 0o755))
	must(t, os.Remove(p.docs))
	if whereItMayWrite(p) != second {
		t.Error("the lives were left behind")
	}
}

func TestOnlyPagesPicturesAndSounds(t *testing.T) {
	bad := map[string]string{}
	for k, v := range game {
		bad[k] = v
	}
	for _, n := range []string{"run.exe", "a.lnk", "a.bat", "a.js.exe", "desktop.ini", "autorun.inf", "sub/x.dll", "a.scr", "a.html.lnk", "noending", "a.url", "a.hta"} {
		bad["Shinobi-Tactics-21.0/"+n] = "x"
	}
	bad["Shinobi-Tactics-21.0/img/a pic (1).png"] = "x"
	d := filepath.Join(t.TempDir(), "21.0")
	must(t, unpack(zipOf(bad), d))
	got := []string{}
	_ = filepath.Walk(d, func(p string, i os.FileInfo, _ error) error {
		if !i.IsDir() {
			got = append(got, filepath.ToSlash(strings.TrimPrefix(p, d)))
		}
		return nil
	})
	if strings.Join(got, " ") != "/bundle.js /img/a pic (1).png /index.html /style.css" {
		t.Error(got)
	}
}

func TestOwnAddress(t *testing.T) {
	c := strings.Repeat("a1", 24)
	if !ownAddress.MatchString("http://127.0.0.1:4000/" + c + "/") {
		t.Error("its own address")
	}
	for _, u := range []string{"http://127.0.0.1:80@evil.example/" + c + "/", "http://127.0.0.1.evil.example/" + c + "/", "https://evil.example/", "file:///c:/x", "http://127.0.0.1:4000/" + c + "/../x"} {
		if ownAddress.MatchString(u) {
			t.Error(u)
		}
	}
}

func TestOldLauncherIsTold(t *testing.T) {
	list := ""
	pretend(t, func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, list) })
	for l, want := range map[string]string{`{"launcher":{"v":"99.0","why":"Safer."}}`: "Safer.", `{"launcher":{"v":"99.0","why":"` + strings.Repeat("x", 500) + `"}}`: "There is a newer launcher.", `{"launcher":{"v":"0.1","why":"x"}}`: "", `{}`: ""} {
		list = l
		if _, got, err := findRelease(context.Background(), false); err != nil || got.why != want || got.file != nil {
			t.Error(l[:20], got, err)
		}
	}
}

// only a launcher that was signed with the project's key, as exactly this version, size and file, can be installed from the window
func TestSignedLauncher(t *testing.T) {
	pub, secret, _ := ed25519.GenerateKey(nil)
	_, stranger, _ := ed25519.GenerateKey(nil)
	was := signedBy
	signedBy = hex.EncodeToString(pub)
	defer func() { signedBy = was }()
	list := ""
	pretend(t, func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, list) })
	sum := strings.Repeat("ab", 32)
	sig := func(k ed25519.PrivateKey, v string, size int64, sum string) string {
		return base64.StdEncoding.EncodeToString(ed25519.Sign(k, signedText(v, size, sum)))
	}
	good := sig(secret, "99.0", 1000, sum)
	for what, x := range map[string]struct {
		v, file, sum, sig string
		size              int64
		ok                bool
	}{
		"the real one":               {"99.0", "download/a.exe", sum, good, 1000, true},
		"signed by somebody else":    {"99.0", "download/a.exe", sum, sig(stranger, "99.0", 1000, sum), 1000, false},
		"not signed":                 {"99.0", "download/a.exe", sum, "", 1000, false},
		"rubbish":                    {"99.0", "download/a.exe", sum, "%%%", 1000, false},
		"another file":               {"99.0", "download/a.exe", strings.Repeat("cd", 32), good, 1000, false},
		"another size":               {"99.0", "download/a.exe", sum, good, 1001, false},
		"an old one with a new name": {"99.1", "download/a.exe", sum, good, 1000, false},
		"older than this one":        {"0.1", "download/a.exe", sum, sig(secret, "0.1", 1000, sum), 1000, false},
		"far too large":              {"99.0", "download/a.exe", sum, sig(secret, "99.0", maxProgram+1, sum), maxProgram + 1, false},
		"from another place":         {"99.0", "https://evil.example/a.exe", sum, good, 1000, false},
		"outside of the project":     {"99.0", "../../evil/a.exe", sum, good, 1000, false},
	} {
		b, _ := json.Marshal(map[string]any{"launcher": map[string]any{"v": x.v, "why": "New.", "file": x.file, "sha256": x.sum, "sig": x.sig, "size": x.size}})
		list = string(b)
		if _, got, err := findRelease(context.Background(), false); err != nil || (got.file != nil) != x.ok {
			t.Error(what, got, err)
		}
	}
	signedBy = "" // a launcher without a key trusts nobody
	if signed("99.0", 1000, sum, good) {
		t.Error("no key")
	}
}

// go test -fuzz FuzzFile, and so on: throws rubbish at everything that comes from outside
func FuzzFile(f *testing.F) {
	f.Add([]byte(`{"game":"shinobi-tactics","kind":"all","keys":{"shinobiLife.save.v1":"x","shinobiLife.a":"y"}}`))
	f.Fuzz(func(t *testing.T, b []byte) {
		k, err := readEverything(b)
		if (err == nil) != (len(k) > 0) {
			t.Error("neither read nor refused")
		}
		for n := range k {
			if g := fileOf(n); !strings.HasPrefix(n, prefix) || (g != "" && (!filepath.IsLocal(g) || strings.ContainsAny(g, `/\\:`))) {
				t.Error(n)
			}
		}
	})
}
func FuzzZip(f *testing.F) {
	f.Add(zipOf(game))
	f.Add(zipOf(map[string]string{"../index.html": "x", "a/../../b.js": "y"}))
	f.Fuzz(func(t *testing.T, b []byte) {
		d := t.TempDir()
		_ = unpack(b, filepath.Join(d, "in", "21.0"))
		if l, _ := os.ReadDir(d); len(l) > 1 || (len(l) == 1 && l[0].Name() != "in") {
			t.Error("something outside", l)
		}
	})
}
func FuzzName(f *testing.F) {
	f.Add("../../evil.js")
	f.Add(`a\..\b.js`)
	f.Fuzz(func(t *testing.T, n string) {
		d := t.TempDir()
		z := map[string]string{n: "x"}
		for k, v := range game {
			z[k] = v
		}
		_ = unpack(zipOf(z), filepath.Join(d, "in", "21.0"))
		l, _ := os.ReadDir(d)
		for _, e := range l {
			if e.Name() != "in" {
				t.Error(n, "left the folder")
			}
		}
		m, _ := os.ReadDir(filepath.Join(d, "in"))
		if len(m) > 1 {
			t.Error(n, "went beside the version")
		}
	})
}

func TestWhenToStop(t *testing.T) {
	one := map[string]bool{"x": true}
	now := time.Now()
	h := func(d time.Duration) time.Time { return now.Add(-d) }
	for what, x := range map[string]struct {
		a          app
		over, stop bool
	}{
		"somebody plays": {app{live: 1, ever: 1, since: h(9 * time.Hour)}, true, false},
		"minimized overnight, the page is asleep": {app{ever: 3, pages: one, since: h(10 * time.Hour)}, false, false},
		"closed":                        {app{ever: 3, since: h(9 * time.Second)}, false, true},
		"from the launcher to the game": {app{ever: 3, since: h(time.Second)}, false, false},
		"the browser crashed":           {app{ever: 3, pages: one, since: h(9 * time.Second)}, true, true},
		"its first window is gone, another one sleeps":  {app{ever: 3, shared: true, pages: one, since: h(5 * time.Hour)}, true, false},
		"started again, the window is still on its way": {app{shared: true, since: h(40 * time.Second)}, true, false},
		"no window ever came":                           {app{since: h(3 * time.Minute)}, false, true},
		"closed in the middle of an update":             {app{ever: 3, since: h(time.Minute), job: &job{}}, true, false},
		"forgotten for days":                            {app{ever: 3, pages: one, since: h(25 * time.Hour)}, false, true},
	} {
		a := x.a
		if a.finished(x.over, now) != x.stop {
			t.Error(what)
		}
	}
}

func TestOneLife(t *testing.T) {
	s, _ := openStore(t.TempDir())
	good := readOne([]byte(`{"game":"shinobi-life","at":"2026","c":{"name":"Aoba <b>","stats":{"nin":5}},"log":[{"t":"x"}]}`))
	for want := 1; want <= 7; want++ {
		n, err := s.addLife(good)
		must(t, err)
		if n != want%7 {
			t.Error(n, want)
		}
	}
	if !strings.Contains(s.keys[saveKey], "Aoba <b>") || !json.Valid([]byte(s.keys[saveKey])) {
		t.Error(s.keys[saveKey])
	}
	for _, x := range []string{``, `{}`, `{"game":"chess","c":{"name":"x","stats":{"a":1}}}`, `{"game":"shinobi-life","c":{"stats":{"a":1}}}`, `{"game":"shinobi-life","c":{"name":"x"}}`, `{"game":"shinobi-life","c":5}`, `{"game":"shinobi-life"}`} {
		if readOne([]byte(x)) != "" {
			t.Error("taken for a life:", x)
		}
	}
}

func TestWindowFitsTheScreen(t *testing.T) {
	if size() != "--window-size=1240,820" {
		t.Error(size())
	}
}

func TestTwoWindows(t *testing.T) {
	s, _ := openStore(t.TempDir())
	v := func(x string) *string { return &x }
	first, _ := s.page()
	must(t, s.set(saveKey, v("age 12"), first))
	second, d := s.page()
	if d[saveKey] != "age 12" {
		t.Error(d)
	}
	must(t, s.set(saveKey, v("age 13"), first)) // nobody has written in the second one yet
	third, _ := s.page()
	must(t, s.set(saveKey, v("age 20"), third))
	must(t, s.set(saveKey, v("age 21"), third))
	for _, p := range []int{first, second} {
		if s.set(saveKey, v("age 14"), p) != errOlder || s.set(saveKey, nil, p) != errOlder {
			t.Error("an older window wrote over a newer one")
		}
	}
	must(t, s.set("shinobiLife.prefs.v1", v("{}"), third))
	must(t, s.set("shinobiLife.prefs.v1", v("{ }"), first))
	must(t, s.set(saveKey+".s2", v("another life"), first))
	must(t, s.replace(map[string]string{saveKey: "brought in"}))
	for _, k := range []string{saveKey, saveKey + ".s2"} {
		if s.set(k, v("age 22"), third) != errOlder {
			t.Error("a window from before wrote over what was brought in")
		}
	}
	if s.keys[saveKey] != "brought in" {
		t.Error(s.keys)
	}
}

// Edge can start itself again and end the program that was started. The window is still there
func TestHandOver(t *testing.T) {
	a := &app{ever: 1, since: time.Now().Add(-time.Hour), pages: map[string]bool{"asleep": true}}
	gone, ended := make(chan struct{}), make(chan struct{})
	close(gone)
	go func() { a.waitUntilClosed(gone); close(ended) }()
	select {
	case <-ended:
		t.Fatal("stopped while a window was asleep")
	case <-time.After(1500 * time.Millisecond):
	}
	a.mu.Lock()
	delete(a.pages, "asleep")
	a.mu.Unlock()
	select {
	case <-ended:
	case <-time.After(3 * time.Second):
		t.Fatal("still running after the last window said goodbye")
	}
}
