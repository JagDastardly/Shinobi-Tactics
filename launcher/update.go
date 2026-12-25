package main

// New versions, from the project's own page on GitHub. updates.json there lists them: tools/release.mjs writes it. A version is a zip
// with the game in it. Nothing is unpacked before the file has the size and the fingerprint (sha256) that the list gives for it, and
// nothing changes for the player before all of it is in place.

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"
)

var (
	source    = "https://raw.githubusercontent.com/JagDastardly/Shinobi-Tactics/main/"
	onlyHTTPS = true
	verName   = regexp.MustCompile(`^\d+(\.\d+){1,2}$`)
	inProject = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9_.-]*(/[A-Za-z0-9][A-Za-z0-9_.-]*)*$`)
)

const project = "https://github.com/JagDastardly/Shinobi-Tactics#play"

const maxZip, maxUnpacked, maxPicture = 80 << 20, 300 << 20, 6 << 20

type release struct {
	V     string `json:"v"`
	Name  string `json:"name"`
	Notes string `json:"notes"`
	Test  bool   `json:"test"`
	Size  int64  `json:"size"`
	url   string
	sum   string
	pic   string
	Pic   bool `json:"pic"`
}

func nums(v string) [3]int {
	o := [3]int{}
	for i, s := range strings.SplitN(v, ".", 3) {
		o[i], _ = strconv.Atoi(s)
	}
	return o
}
func newer(a, b string) bool {
	x, y := nums(a), nums(b)
	for i := range x {
		if x[i] != y[i] {
			return x[i] > y[i]
		}
	}
	return false
}

func allowed(u *url.URL) error {
	if onlyHTTPS && (u.Scheme != "https" || u.Hostname() != "raw.githubusercontent.com") {
		return fmt.Errorf("%s is not a place this launcher loads from", u.Host)
	}
	return nil
}

var client = &http.Client{CheckRedirect: func(r *http.Request, via []*http.Request) error {
	if len(via) > 6 {
		return errors.New("too many redirects")
	}
	return allowed(r.URL)
}}

func get(ctx context.Context, u string) (*http.Response, error) {
	r, err := http.NewRequestWithContext(ctx, "GET", u, nil)
	if err != nil {
		return nil, err
	}
	if err := allowed(r.URL); err != nil {
		return nil, err
	}
	r.Header.Set("User-Agent", "Shinobi-Tactics-Launcher/"+launcherVersion)
	res, err := client.Do(r)
	if err != nil {
		return nil, err
	}
	if res.StatusCode != 200 {
		res.Body.Close()
		return nil, fmt.Errorf("GitHub answered %d", res.StatusCode)
	}
	return res, nil
}

// the newest version that can be installed. tests: previews count as well. And what there is to say about this launcher itself, if it is too old
func findRelease(ctx context.Context, tests bool) (*release, news, error) {
	res, err := get(ctx, source+"updates.json")
	if err != nil {
		return nil, news{}, err
	}
	defer res.Body.Close()
	var l struct {
		Launcher struct {
			V, Why, File, Sha256, Sig string
			Size                      int64
		}
		Versions []struct {
			V, Name, Notes, File, Sha256, Picture string
			Test                                  bool
			Size                                  int64
		}
	}
	if err := json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&l); err != nil {
		return nil, news{}, err
	}
	var best *release
	for _, r := range l.Versions {
		sum := strings.ToLower(r.Sha256)
		if (r.Test && !tests) || !verName.MatchString(r.V) || !inProject.MatchString(r.File) || strings.Contains(r.File, "..") || len(sum) != 64 || r.Size <= 0 || r.Size > maxZip || (best != nil && !newer(r.V, best.V)) {
			continue
		}
		best = &release{V: r.V, Name: r.Name, Notes: r.Notes, Test: r.Test, Size: r.Size, url: source + r.File, sum: sum}
		if inProject.MatchString(r.Picture) && !strings.Contains(r.Picture, "..") {
			best.pic, best.Pic = source+r.Picture, true
		}
	}
	old := news{}
	if n := l.Launcher; verName.MatchString(n.V) && newer(n.V, launcherVersion) {
		if old.why = n.Why; len(old.why) > 200 || old.why == "" {
			old.why = "There is a newer launcher."
		}
		if sum := strings.ToLower(n.Sha256); inProject.MatchString(n.File) && !strings.Contains(n.File, "..") && n.Size > 0 && n.Size <= maxProgram && signed(n.V, n.Size, sum, n.Sig) {
			old.file = &release{V: n.V, Size: n.Size, url: source + n.File, sum: sum}
		}
	}
	return best, old, nil
}

// the file, checked. say is told how much of it is here, from 0 to 1
func download(ctx context.Context, r *release, say func(float64)) ([]byte, error) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	res, err := get(ctx, r.url)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	stuck := time.AfterFunc(40*time.Second, cancel)
	defer stuck.Stop()
	var b bytes.Buffer
	h, part := sha256.New(), make([]byte, 64<<10)
	for {
		n, err := res.Body.Read(part)
		if n > 0 {
			stuck.Reset(40 * time.Second)
			b.Write(part[:n])
			h.Write(part[:n])
			if int64(b.Len()) > r.Size {
				return nil, errWrongFile
			}
			say(float64(b.Len()) / float64(r.Size))
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
	}
	if int64(b.Len()) != r.Size || hex.EncodeToString(h.Sum(nil)) != r.sum {
		return nil, errWrongFile
	}
	return b.Bytes(), nil
}

var errWrongFile = errors.New("the file that arrived is not the one that was published")

// A version of the game is pages, pictures and sounds. Nothing in it is ever started as a program, and a file of any other kind, such as
// an .exe or a shortcut, does not even reach the disk
var okKinds = regexp.MustCompile(`^([\w][\w .()-]*/)*([\w][\w ()-]*(\.[\w ()-]+)*\.(html|js|css|json|txt|md|jpg|jpeg|png|webp|gif|svg|ico|woff2|mp3|ogg|wav)|LICENSE)$`)

// what a player needs. The source code and the documents in the zip are left out
var leaveOut = map[string]bool{"docs": true, "src": true, "tests": true, "tools": true, "launcher": true, "node_modules": true}

func unpack(b []byte, to string) error {
	z, err := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if err != nil {
		return err
	}
	root := ""
	for _, f := range z.File { // the game is where index.html is
		if path.Base(f.Name) == "index.html" && strings.Count(f.Name, "/") <= 1 {
			root = strings.TrimSuffix(f.Name, "index.html")
			break
		}
	}
	tmp := to + ".new"
	os.RemoveAll(tmp)
	defer os.RemoveAll(tmp)
	var total int64
	count := 0
	for _, f := range z.File {
		name := strings.TrimPrefix(f.Name, root)
		if !strings.HasPrefix(f.Name, root) || name == "" || strings.HasSuffix(name, "/") {
			continue
		}
		if !filepath.IsLocal(filepath.FromSlash(name)) || strings.ContainsAny(name, `\:`) || !f.Mode().IsRegular() {
			return fmt.Errorf("the zip has a file with a strange name: %q", f.Name)
		}
		top := strings.SplitN(name, "/", 2)[0]
		if leaveOut[top] || strings.HasPrefix(top, ".") {
			continue
		}
		if !okKinds.MatchString(name) {
			continue
		}
		if count++; count > 3000 {
			return errors.New("the zip has far too many files")
		}
		in, err := f.Open()
		if err != nil {
			return err
		}
		data, err := io.ReadAll(io.LimitReader(in, maxUnpacked-total+1))
		in.Close()
		if err != nil {
			return err
		}
		if total += int64(len(data)); total > maxUnpacked {
			return errors.New("the zip is much larger than the game")
		}
		out := filepath.Join(tmp, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(out), 0o755); err != nil {
			return err
		}
		if err := writeFile(out, data); err != nil {
			return err
		}
	}
	if !complete(tmp) {
		return errors.New("the game is not in that file")
	}
	os.RemoveAll(to)
	for i := 0; ; i++ { // a virus scanner looks at new files first, and Windows does not move a folder while it does
		if err = os.Rename(tmp, to); err == nil || i == 40 {
			return err
		}
		time.Sleep(250 * time.Millisecond)
	}
}

func complete(dir string) bool {
	for _, n := range []string{"index.html", "bundle.js", "style.css"} {
		if s, err := os.Stat(filepath.Join(dir, n)); err != nil || s.Size() == 0 {
			return false
		}
	}
	return true
}
