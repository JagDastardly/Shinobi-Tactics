package main

// What the window may ask for. Every address begins with a code that is new each time the program starts, and requests that
// come from anywhere but this window are turned away, so that a web page in another browser cannot reach the lives.

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"syscall"
	"time"
)

type about struct {
	V     string `json:"v"`
	Name  string `json:"name"`
	Notes string `json:"notes"`
	Pic   bool   `json:"pic"`
}
type config struct {
	Current  string `json:"current"`
	Previous string `json:"previous,omitempty"`
	Later    string `json:"later,omitempty"`
	Trial    string `json:"trial,omitempty"`
}
type job struct {
	Kind  string `json:"kind"`  // update, try
	Lamps int    `json:"lamps"` // of 6
	Error string `json:"error,omitempty"`
	Done  bool   `json:"done"`
}

type app struct {
	p           places
	token, host string
	mu          sync.Mutex
	c           config
	inside      about
	play, try   *store
	status      string // looking, new, none, offline
	found       *release
	newLauncher string
	next        string // the launcher that takes over now: its version
	job         *job
	pic         []byte
	picOf       string
	kept        bool
	live, ever  int
	shared      bool
	pages       map[string]bool // that are open, asleep or not
	since       time.Time
}

func newApp(p places) (*app, error) {
	a := &app{p: p, token: token(), status: "looking", since: time.Now(), pages: map[string]bool{}}
	b, _ := inside.ReadFile("web/inside.json")
	if err := json.Unmarshal(b, &a.inside); err != nil || !verName.MatchString(a.inside.V) {
		return nil, errors.New("this program is not complete. Please download it again")
	}
	if b, err := os.ReadFile(p.config()); err == nil {
		_ = json.Unmarshal(b, &a.c)
		if !verName.MatchString(a.c.Previous) {
			a.c.Previous = ""
		}
	}
	mendFolder(p.lives())
	s, err := openStore(p.lives())
	if err != nil {
		return nil, fmt.Errorf("your lives could not be opened: %w", err)
	}
	a.play = s
	l, _ := os.ReadDir(p.versions()) // what an earlier run could not finish
	for _, e := range l {
		if !verName.MatchString(e.Name()) || !complete(p.version(e.Name())) {
			os.RemoveAll(p.version(e.Name()))
		}
	}
	have := a.versions()
	if !complete(p.version(a.inside.V)) && (len(have) == 0 || newer(a.inside.V, have[0])) {
		if err := a.installInside(); err != nil {
			return nil, fmt.Errorf("the game could not be unpacked: %w", err)
		}
		if a.c.Current != "" {
			if err := a.snapshot(a.inside.V); err != nil {
				return nil, err
			}
			a.c.Previous = a.c.Current
		}
		a.c.Current = a.inside.V
	}
	if !verName.MatchString(a.c.Current) || !complete(p.version(a.c.Current)) {
		a.c.Current = a.versions()[0]
	}
	if !verName.MatchString(a.c.Trial) || !complete(p.version(a.c.Trial)) {
		a.c.Trial = ""
	}
	return a, a.save()
}

func (p places) version(v string) string { return filepath.Join(p.versions(), v) }
func (a *app) save() error {
	b, _ := json.MarshalIndent(a.c, "", " ")
	return writeFile(a.p.config(), b)
}

// what is on this computer, the newest first
func (a *app) versions() []string {
	o := []string{}
	l, _ := os.ReadDir(a.p.versions())
	for _, e := range l {
		if e.IsDir() && verName.MatchString(e.Name()) && complete(a.p.version(e.Name())) {
			o = append(o, e.Name())
		}
	}
	sort.Slice(o, func(i, j int) bool { return newer(o[i], o[j]) })
	return o
}

// the game that came with the program lies in it as ordinary files
func (a *app) installInside() error {
	d := a.p.version(a.inside.V)
	os.RemoveAll(d + ".new")
	l, err := inside.ReadDir("game")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(d+".new", 0o755); err != nil {
		return err
	}
	for _, e := range l {
		b, err := inside.ReadFile("game/" + e.Name())
		if err == nil {
			err = writeFile(filepath.Join(d+".new", e.Name()), b)
		}
		if err != nil {
			return err
		}
	}
	if err := putInPlace(d+".new", d); err != nil {
		return err
	}
	pic, _ := inside.ReadFile("web/picture.jpg")
	return a.describe(a.inside, pic)
}
func (a *app) install(z []byte, x about, pic []byte) error {
	d := a.p.version(x.V)
	if err := unpack(z, d); err != nil {
		return err
	}
	return a.describe(x, pic)
}
func (a *app) describe(x about, pic []byte) error {
	d := a.p.version(x.V)
	if x.Pic = len(pic) > 0; x.Pic {
		_ = writeFile(filepath.Join(d, "about.jpg"), pic)
	}
	b, _ := json.Marshal(x)
	return writeFile(filepath.Join(d, "about.json"), b)
}
func (a *app) aboutOf(v string) about {
	x := about{V: v}
	if b, err := os.ReadFile(filepath.Join(a.p.version(v), "about.json")); err == nil {
		_ = json.Unmarshal(b, &x)
	}
	x.V = v
	return x
}

// ---------- looking for a new version ----------

func (a *app) check() {
	a.mu.Lock()
	a.status = "looking"
	a.mu.Unlock()
	ctx, stop := context.WithTimeout(context.Background(), 20*time.Second)
	defer stop()
	r, l, err := findRelease(ctx)
	a.mu.Lock()
	defer a.mu.Unlock()
	a.found = nil
	if err == nil {
		a.newLauncher = l
	}
	switch {
	case err != nil:
		a.status = "offline"
	case r != nil && newer(r.V, a.c.Current):
		a.status, a.found = "new", r
	default:
		a.status = "none"
	}
}

// in words for a player
func say(err error) string {
	var no *os.PathError
	var move *os.LinkError // a file that could not take the place of the old one
	switch {
	case errors.Is(err, errWrongFile):
		return "The download was damaged or changed on the way, so it was thrown away. Nothing has changed. Please try again."
	case errors.Is(err, syscall.ENOSPC), isFull(err):
		return "There is no room left on this computer. Nothing has changed. Make some room and try again."
	case errors.As(err, &no), errors.As(err, &move):
		return "A file could not be written, so nothing has changed. Another program may be using it. Please try again."
	default:
		return "The download did not finish. Nothing has changed. Check your internet connection and try again."
	}
}

// the same for a life that is being saved. The page keeps trying: web/shim.js
func sayUnsaved(err error) string {
	if errors.Is(err, syscall.ENOSPC) || isFull(err) {
		return "There is no room left on this computer. Make some room, and it is saved by itself."
	}
	return "The file is in use by another program, perhaps a virus scanner or OneDrive. The game tries again every few seconds."
}

func (a *app) snapshot(v string) error {
	d := filepath.Join(a.p.copies(), "Before "+v)
	os.RemoveAll(d + ".new")
	a.play.mu.Lock()
	err := copyFolder(a.p.lives(), d+".new")
	a.play.mu.Unlock()
	if err != nil {
		os.RemoveAll(d + ".new")
		return err
	}
	os.RemoveAll(d)
	return os.Rename(d+".new", d)
}

// the copy from just before the first version that is newer than v
func (a *app) snapshotFor(v string) string {
	best := ""
	l, _ := os.ReadDir(a.p.copies())
	for _, e := range l {
		if x := strings.TrimPrefix(e.Name(), "Before "); x != e.Name() && e.IsDir() && verName.MatchString(x) && newer(x, v) && (best == "" || newer(best, x)) {
			best = x
		}
	}
	return best
}

// kind: update puts the new version in place of the old one. try only gets it ready, with a copy of the lives
func (a *app) fetch(kind string) error {
	a.mu.Lock()
	r := a.found
	if r == nil || (a.job != nil && !a.job.Done) {
		a.mu.Unlock()
		return errors.New("busy")
	}
	j := &job{Kind: kind}
	a.job = j
	a.mu.Unlock()
	go func() {
		lamp := func(n int) { a.mu.Lock(); j.Lamps = n; a.mu.Unlock() }
		err := func() error {
			if kind == "update" {
				if err := a.snapshot(r.V); err != nil {
					return err
				}
			}
			lamp(1)
			if !complete(a.p.version(r.V)) {
				b, err := download(context.Background(), r, func(f float64) { lamp(1 + int(f*3.99)) })
				if err != nil {
					return err
				}
				var pic []byte
				if r.Pic {
					pic = a.picture()
				}
				if err := a.install(b, about{V: r.V, Name: r.Name, Notes: r.Notes}, pic); err != nil {
					return err
				}
			}
			lamp(5)
			if kind == "try" {
				if err := a.freshTrial(r.V); err != nil {
					return err
				}
			}
			a.mu.Lock()
			defer a.mu.Unlock()
			was := a.c
			if kind == "try" {
				a.c.Trial = r.V
			} else {
				a.c.Previous, a.c.Current, a.c.Trial, a.c.Later = a.c.Current, r.V, "", ""
			}
			if err := a.save(); err != nil {
				a.c = was
				return err
			}
			if kind == "update" {
				a.status, a.found, a.kept = "none", nil, false
				a.tidy()
			}
			return nil
		}()
		a.mu.Lock()
		if j.Done = true; err != nil {
			j.Error = say(err)
		} else {
			j.Lamps = 6
		}
		a.mu.Unlock()
	}()
	return nil
}

func (a *app) freshTrial(v string) error {
	a.mu.Lock()
	a.try = nil
	a.mu.Unlock()
	if err := os.RemoveAll(a.p.trial()); err != nil {
		return err
	}
	a.play.mu.Lock()
	err := copyFolder(a.p.lives(), a.p.trial())
	a.play.mu.Unlock()
	if err != nil {
		return err
	}
	s, err := openStore(a.p.trial())
	if err != nil {
		return err
	}
	a.mu.Lock()
	a.try = s
	a.mu.Unlock()
	return nil
}

// the version in use, the one before it, and the one that is being tried stay
func (a *app) tidy() {
	for _, v := range a.versions() {
		if v != a.c.Current && v != a.c.Previous && v != a.c.Trial {
			os.RemoveAll(a.p.version(v))
		}
	}
	if a.c.Trial == "" {
		os.RemoveAll(a.p.trial())
	}
}

func (a *app) picture() []byte {
	a.mu.Lock()
	r := a.found
	if r == nil || !r.Pic {
		a.mu.Unlock()
		return nil
	}
	if a.picOf == r.pic {
		defer a.mu.Unlock()
		return a.pic
	}
	a.mu.Unlock()
	ctx, stop := context.WithTimeout(context.Background(), 20*time.Second)
	defer stop()
	res, err := get(ctx, r.pic)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	b, err := io.ReadAll(io.LimitReader(res.Body, maxPicture+1))
	if err != nil || len(b) > maxPicture || !strings.HasPrefix(http.DetectContentType(b), "image/") {
		b = nil
	}
	a.mu.Lock()
	a.pic, a.picOf = b, r.pic
	a.mu.Unlock()
	return b
}

// ---------- the window ----------

const policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"

func (a *app) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("Content-Security-Policy", policy)
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Referrer-Policy", "no-referrer")
	h.Set("Cache-Control", "no-store")
	h.Set("Cross-Origin-Resource-Policy", "same-origin")
	base := "/" + a.token + "/"
	if r.Host != a.host || !strings.HasPrefix(r.URL.Path, base) {
		http.NotFound(w, r)
		return
	}
	if o := r.Header.Get("Origin"); o != "" && o != "http://"+a.host {
		http.Error(w, "not from here", 403)
		return
	}
	at := path.Clean("/" + strings.TrimPrefix(r.URL.Path, base))[1:]
	part, rest, _ := strings.Cut(at, "/")
	switch part {
	case "api":
		a.api(w, r, rest)
	case "play", "try":
		a.game(w, r, part, rest)
	case "store.js", "store":
		a.keep(w, r, a.play, part, false)
	case "own":
		a.page(w, r, rest, "")
	default:
		a.page(w, r, at, a.look())
	}
}

// A version of the game can bring a newer window along (window/ in its zip), so that this program can stay the same file for years. It is
// pages like the game itself, and goes through the same checks. The window that is built into the program is there for the first start,
// and for the day when a newer one does not open: web/start.js then asks for index.html?own
const windowRules = 1 // what a window has to know about this file. Raise it when an answer in api() changes its meaning

func (a *app) look() string {
	a.mu.Lock()
	trial := a.c.Trial
	a.mu.Unlock()
	for _, v := range a.versions() {
		if v == trial || !newer(v, a.inside.V) {
			continue
		}
		d := filepath.Join(a.p.version(v), "window")
		b, err := os.ReadFile(filepath.Join(d, "window.json"))
		var k struct{ Rules int }
		if err != nil || json.Unmarshal(b, &k) != nil || k.Rules != windowRules {
			continue
		}
		if s, err := os.Stat(filepath.Join(d, "window.js")); err == nil && s.Size() > 0 {
			return d
		}
	}
	return ""
}

func (a *app) page(w http.ResponseWriter, r *http.Request, at, from string) {
	if at == "" {
		at = "index.html"
	}
	var b []byte
	err := os.ErrNotExist
	if from != "" && (at == "window.js" || at == "window.css") {
		b, err = os.ReadFile(filepath.Join(from, at))
	}
	if err != nil {
		b, err = inside.ReadFile("web/" + at)
	}
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if at == "index.html" && r.URL.RawQuery == "own" {
		b = []byte(strings.ReplaceAll(string(b), "\"window.", "\"own/window."))
	}
	serve(w, at, b)
}

var kinds = map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".webp": "image/webp"}

func serve(w http.ResponseWriter, name string, b []byte) {
	t := kinds[strings.ToLower(path.Ext(name))]
	if t == "" {
		t = "application/octet-stream"
	}
	w.Header().Set("Content-Type", t)
	_, _ = w.Write(b)
}

func (a *app) game(w http.ResponseWriter, r *http.Request, part, rest string) {
	a.mu.Lock()
	v, s := a.c.Current, a.play
	if part == "try" {
		v, s = a.c.Trial, a.try
	}
	first := part == "play" && !a.kept
	a.mu.Unlock()
	if v != "" && s == nil { // the program was started again in the middle of a trial
		var err error
		if s, err = openStore(a.p.trial()); err != nil {
			http.Error(w, "There is nothing to try.", 404)
			return
		}
		a.mu.Lock()
		a.try = s
		a.mu.Unlock()
	}
	if v == "" {
		http.Error(w, "There is nothing to try.", 404)
		return
	}
	if rest == "store.js" || rest == "store" {
		a.keep(w, r, s, rest, part == "try")
		return
	}
	if rest == "" {
		rest = "index.html"
	}
	if !filepath.IsLocal(filepath.FromSlash(rest)) {
		http.NotFound(w, r)
		return
	}
	b, err := os.ReadFile(filepath.Join(a.p.version(v), filepath.FromSlash(rest)))
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if rest == "index.html" {
		if first {
			if err := s.keepOld(a.p.copies(), time.Now()); err == nil {
				a.mu.Lock()
				a.kept = true
				a.mu.Unlock()
			}
		}
		b = []byte(strings.Replace(string(b), "<head>", "<head>\n<script src=\"store.js\"></script>", 1))
	}
	serve(w, rest, b)
}

// the lives, for a page that thinks it has a browser's storage. web/shim.js does the pretending
func (a *app) keep(w http.ResponseWriter, r *http.Request, s *store, what string, trial bool) {
	if what == "store.js" {
		shim, _ := inside.ReadFile("web/shim.js")
		n, all := s.page()
		d, _ := json.Marshal(all)
		i, _ := json.Marshal(map[string]any{"folder": a.p.lives(), "trial": trial, "home": "/" + a.token + "/", "page": n, "id": token()[:16]})
		w.Header().Set("Content-Type", kinds[".js"])
		fmt.Fprintf(w, "(%s)(%s,%s);", strings.TrimSpace(string(shim)), d, i)
		return
	}
	if r.Method != "POST" {
		http.Error(w, "POST", 405)
		return
	}
	var q struct {
		K string
		V *string
		P int
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<20)).Decode(&q); err != nil {
		http.Error(w, "unreadable", 400)
		return
	}
	if err := s.set(q.K, q.V, max(q.P, 1)); errors.Is(err, errOlder) {
		http.Error(w, "older", 409)
		return
	} else if err != nil {
		http.Error(w, sayUnsaved(err), 507)
		return
	}
	w.WriteHeader(204)
}

func (a *app) state() map[string]any {
	a.mu.Lock()
	defer a.mu.Unlock()
	o := map[string]any{"launcher": launcherVersion, "current": a.aboutOf(a.c.Current), "status": a.status, "lives": a.play.lives(), "folder": a.p.lives()}
	if a.found != nil {
		o["found"], o["later"] = *a.found, a.c.Later == a.found.V
	}
	if a.newLauncher != "" {
		o["newLauncher"] = a.newLauncher
	}
	if a.job != nil {
		o["job"] = *a.job
	}
	if a.c.Trial != "" {
		o["trial"] = a.c.Trial
	}
	older := []map[string]any{}
	for _, v := range a.versions() {
		if v != a.c.Current && v != a.c.Trial {
			older = append(older, map[string]any{"v": v, "name": a.aboutOf(v).Name, "copy": newer(a.c.Current, v) && a.snapshotFor(v) != ""})
		}
	}
	o["others"] = older
	return o
}

func (a *app) api(w http.ResponseWriter, r *http.Request, what string) {
	answer := func(x any) { w.Header().Set("Content-Type", "application/json"); _ = json.NewEncoder(w).Encode(x) }
	fail := func(s string) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(409)
		_ = json.NewEncoder(w).Encode(map[string]string{"error": s})
	}
	switch what { // to look at
	case "alive": // another start asks, and opens a window here in a moment
		a.mu.Lock()
		if a.shared = true; a.live == 0 {
			a.ever, a.since = 0, time.Now()
		}
		a.mu.Unlock()
		w.Header().Set("X-Shinobi-Tactics", "1")
		return
	case "state":
		answer(a.state())
		return
	case "live":
		a.stay(w, r)
		return
	case "picture":
		b := []byte(nil)
		if r.URL.Query().Get("of") == "found" {
			b = a.picture()
		} else {
			a.mu.Lock()
			d := a.p.version(a.c.Current)
			a.mu.Unlock()
			b, _ = os.ReadFile(filepath.Join(d, "about.jpg"))
		}
		if len(b) == 0 {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", http.DetectContentType(b))
		_, _ = w.Write(b)
		return
	}
	if r.Method != "POST" {
		http.Error(w, "POST", 405)
		return
	}
	set := func(f func() error) {
		a.mu.Lock()
		was := a.c
		err := f()
		if err == nil {
			err = a.save()
		}
		if err != nil {
			a.c = was
		}
		a.mu.Unlock()
		if err != nil {
			fail(say(err))
			return
		}
		answer(a.state())
	}
	switch what { // to do
	case "bye":
		a.mu.Lock()
		delete(a.pages, r.URL.Query().Get("page"))
		a.since = time.Now()
		a.mu.Unlock()
		w.WriteHeader(204)
	case "check":
		a.check()
		answer(a.state())
	case "update", "try":
		if err := a.fetch(what); err != nil {
			fail("There is nothing to download right now.")
			return
		}
		answer(a.state())
	case "seen": // the player has read what went wrong
		a.mu.Lock()
		if a.job != nil && a.job.Done {
			a.job = nil
		}
		a.mu.Unlock()
		answer(a.state())
	case "later":
		set(func() error {
			if a.found != nil {
				a.c.Later = a.found.V
			}
			return nil
		})
	case "show":
		set(func() error { a.c.Later = ""; return nil })
	case "tried": // back from a trial, and not convinced
		set(func() error { a.c.Trial, a.try = "", nil; a.tidy(); return nil })
	case "folder":
		if err := openFolder(a.p.docs); err != nil {
			fail("The folder could not be opened. It is " + a.p.docs)
			return
		}
		answer(a.state())
	case "getlauncher": // always this address, whatever updates.json says
		if err := openAnyBrowser(project); err != nil {
			fail("Your browser could not be opened. The address is " + project)
			return
		}
		answer(a.state())
	case "back":
		a.back(r.URL.Query().Get("v"), r.URL.Query().Get("lives") == "before", fail, set)
	case "import":
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 128<<20))
		if err != nil {
			fail("That file could not be read.")
			return
		}
		if one := readOne(b); one != "" { // a single life goes to a free place, and nothing is replaced
			n, err := a.play.addLife(one)
			if err != nil {
				fail(say(err))
			} else if n == 0 {
				fail("All six places are taken. Delete a life in the game first.")
			} else {
				answer(map[string]any{"done": true, "lives": 1})
			}
			return
		}
		k, err := readEverything(b)
		if err != nil {
			fail(err.Error())
			return
		}
		n := 0
		for key := range k {
			if m := lifeKey.FindStringSubmatch(key); m != nil && m[2] == "" {
				n++
			}
		}
		if here := a.play.lives(); here > 0 && r.URL.Query().Get("replace") != "1" {
			answer(map[string]any{"ask": true, "lives": n, "here": here})
			return
		}
		if err := a.snapshotNow("Before bringing in a file"); err == nil {
			err = a.play.replace(k)
			if err != nil {
				fail(say(err))
				return
			}
		} else {
			fail(say(err))
			return
		}
		answer(map[string]any{"done": true, "lives": n})
	default:
		http.NotFound(w, r)
	}
}

func (a *app) snapshotNow(name string) error {
	a.play.mu.Lock()
	defer a.play.mu.Unlock()
	return copyFolder(a.p.lives(), filepath.Join(a.p.copies(), name+", "+time.Now().Format("2006-01-02 15-04-05")))
}

// another version that is on this computer. before: with the lives as they were before the newer one came
func (a *app) back(v string, before bool, fail func(string), set func(func() error)) {
	if !verName.MatchString(v) || !complete(a.p.version(v)) {
		fail("That version is not on this computer any more.")
		return
	}
	a.mu.Lock()
	busy := a.job != nil && !a.job.Done
	a.mu.Unlock()
	if busy {
		fail("Wait until the download is finished.")
		return
	}
	if before {
		s := a.snapshotFor(v)
		if s == "" {
			fail("There is no copy from before the update.")
			return
		}
		old, err := openStore(filepath.Join(a.p.copies(), "Before "+s))
		if err == nil {
			if err = a.snapshotNow("Before going back to " + v); err == nil {
				err = a.play.replace(old.all())
			}
		}
		if err != nil {
			fail(say(err))
			return
		}
	}
	set(func() error {
		a.c.Previous, a.c.Current, a.c.Trial, a.try, a.kept = a.c.Current, v, "", nil, false
		return nil
	})
	go a.check()
}

// a line that stays open as long as a page is there: that is how the program knows when the last window has been closed
func (a *app) stay(w http.ResponseWriter, r *http.Request) {
	f, ok := w.(http.Flusher)
	if !ok {
		return
	}
	a.mu.Lock()
	a.live++
	a.ever++
	if id := r.URL.Query().Get("page"); id != "" {
		a.pages[id] = true
	}
	a.mu.Unlock()
	defer func() { a.mu.Lock(); a.live--; a.since = time.Now(); a.mu.Unlock() }()
	w.Header().Set("Content-Type", "text/event-stream")
	fmt.Fprint(w, "data: here\n\n")
	f.Flush()
	t := time.NewTicker(20 * time.Second)
	defer t.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case <-t.C:
			if _, err := fmt.Fprint(w, ": still here\n\n"); err != nil {
				return
			}
			f.Flush()
		}
	}
}

// When to stop. A page says goodbye when it is closed or changed for another one, and a new page is there within a second. A page that is
// only asleep, because the window has been minimized for hours, says nothing, and then the program stays: otherwise the player would come
// back to a game that can no longer save.
// gone: the window's own program has ended. That counts too, unless another start has opened a window in some other way
func (a *app) waitUntilClosed(gone <-chan struct{}) {
	over, start, ended := false, time.Now(), time.Time{}
	for {
		time.Sleep(500 * time.Millisecond)
		if gone != nil {
			select {
			case <-gone:
				gone, ended = nil, time.Now()
			default:
			}
		}
		if !ended.IsZero() && !over {
			// Edge can start itself again right away and leave the window to the new one. Then somebody is still here a little later
			if a.mu.Lock(); ended.Sub(start) > handOver || (a.live == 0 && time.Since(ended) > lookAgain) {
				over = true
			} else if time.Since(ended) > lookAgain {
				a.shared, ended = true, time.Time{}
			}
			a.mu.Unlock()
		}
		if a.finished(over, time.Now()) {
			return
		}
	}
}
func (a *app) finished(over bool, now time.Time) bool {
	a.mu.Lock()
	defer a.mu.Unlock()
	away, busy := now.Sub(a.since), a.job != nil && !a.job.Done
	switch {
	case a.live > 0 || busy:
		return false
	case a.ever == 0: // a window is on its way. A slow computer needs a while for its first one
		return away > 2*time.Minute
	case len(a.pages) == 0 || (over && !a.shared):
		return away > closeAfter
	}
	return away > 24*time.Hour
}

var closeAfter, handOver, lookAgain = 8 * time.Second, 30 * time.Second, 15 * time.Second
