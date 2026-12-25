package main

// The launcher puts a newer one in its own place. Only when the player presses the button, and only a file that was signed with the key of
// this project. The key is not on GitHub: somebody who takes over the page there can offer another launcher, but none that this one starts.
//
//	1. the new program is loaded, checked, and written beside this one
//	2. this one stops answering, takes the name .old, and the new one gets its name, so that shortcuts still work
//	3. the new one is started and takes over the address, so that the window stays open
//	4. if it does not answer, it is stopped, the old one gets its name back and goes on where it was

import (
	"crypto/ed25519"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

// the public half. launcher/build.mjs signs with the other one
var signedBy = "cfa4bd3b409033c3de22501b253e0bfbdd5219f319c504fee2c43fc8b1299b7b"

const maxProgram = 60 << 20
const takesOver = "SHINOBI_TACTICS_TAKES_OVER"

var answerWithin = 30 * time.Second

type news struct { // about the launcher itself
	why  string
	file *release // nil: it cannot be installed from here, only from the page
}

// what is signed: the version too, so that an old launcher with an old hole cannot be sent as a new one
func signedText(v string, size int64, sum string) []byte {
	return []byte(fmt.Sprintf("Shinobi Tactics launcher\n%s\n%d\n%s\n", v, size, sum))
}
func signed(v string, size int64, sum, sig string) bool {
	k, err := hex.DecodeString(signedBy)
	s, err2 := base64.StdEncoding.DecodeString(sig)
	return err == nil && err2 == nil && len(k) == ed25519.PublicKeySize && ed25519.Verify(k, signedText(v, size, sum), s)
}

// where this program lies. Asked once, before anything is renamed
var me = func() string {
	p, err := os.Executable()
	if err != nil {
		return ""
	}
	if q, err := filepath.EvalSymlinks(p); err == nil {
		p = q
	}
	return p
}()

var errProtected = errors.New("the folder of the launcher cannot be written to")

func (a *app) fetchSelf() error {
	a.mu.Lock()
	r := a.newLauncher.file
	if r == nil || me == "" || (a.job != nil && !a.job.Done) {
		a.mu.Unlock()
		return errors.New("busy")
	}
	j := &job{Kind: "launcher"}
	a.job = j
	a.mu.Unlock()
	go func() {
		err := func() error {
			b, err := download(a.ctx, r, func(f float64) { a.mu.Lock(); j.Lamps = int(f * 4.99); a.mu.Unlock() })
			if err != nil {
				return err
			}
			os.Remove(me + ".new")
			if err := os.WriteFile(me+".new", b, 0o755); err != nil {
				os.Remove(me + ".new")
				if isFull(err) {
					return err
				}
				return errProtected
			}
			return nil
		}()
		a.mu.Lock()
		defer a.mu.Unlock()
		if err != nil {
			j.Done, j.Error = true, say(err)
			return
		}
		j.Lamps, a.next = 5, r.V
	}()
	return nil
}

func move(from, to string) (err error) { // a virus scanner looks at new programs first
	for i := 0; i < 40; i++ {
		if err = os.Rename(from, to); err == nil {
			return nil
		}
		time.Sleep(250 * time.Millisecond)
	}
	return err
}

// true: the new launcher runs, and this one can go. false: everything is as it was before
func changePlaces(p places, url, v string) bool {
	os.Remove(me + ".old")
	if move(me, me+".old") != nil {
		os.Remove(me + ".new")
		return false
	}
	back := func() bool {
		if _, err := os.Stat(me); err == nil {
			_ = move(me, me+".new")
		}
		_ = move(me+".old", me)
		os.Remove(me + ".new")
		return false
	}
	if move(me+".new", me) != nil {
		return back()
	}
	os.Remove(p.running())
	unlock()
	c := exec.Command(me)
	c.Env = append(os.Environ(), takesOver+"="+url)
	if c.Start() != nil {
		lockAgain(p)
		return back()
	}
	ended := make(chan struct{})
	go func() { _ = c.Wait(); close(ended) }()
	for end := time.Now().Add(answerWithin); time.Now().Before(end); time.Sleep(200 * time.Millisecond) {
		if _, w := whoIsOpen(p); w == v {
			return true
		}
		select {
		case <-ended:
			end = time.Now() // it cannot answer any more
		default:
		}
	}
	_ = c.Process.Kill()
	<-ended
	lockAgain(p)
	return back()
}

func lockAgain(p places) {
	for i := 0; i < 40 && !lock(p.lock()); i++ {
		time.Sleep(100 * time.Millisecond)
	}
}

// the address that the launcher before this one had, if it asked this one to go on
func inherited() (host, code string) {
	u := os.Getenv(takesOver)
	os.Unsetenv(takesOver)
	if !ownAddress.MatchString(u) {
		return "", ""
	}
	host, code, _ = strings.Cut(strings.TrimSuffix(strings.TrimPrefix(u, "http://"), "/"), "/")
	return host, code
}

func listenAgain(host string) net.Listener {
	for i := 0; i < 40; i++ {
		if ln, err := net.Listen("tcp", host); err == nil {
			return ln
		}
		time.Sleep(150 * time.Millisecond)
	}
	return nil
}

// what an update of the launcher leaves behind. The old program can only be deleted when it has ended
func sweep(after <-chan struct{}) {
	if me == "" {
		return
	}
	if after != nil {
		select {
		case <-after:
			time.Sleep(3 * time.Second)
		case <-time.After(2 * time.Minute):
		}
		showNewIcon(me)
	}
	os.Remove(me + ".new")
	for i := 0; i < 60; i++ {
		if err := os.Remove(me + ".old"); err == nil || errors.Is(err, os.ErrNotExist) {
			return
		}
		time.Sleep(time.Second)
	}
}

func startServer(a *app, ln net.Listener) *http.Server {
	srv := &http.Server{Handler: a, ReadHeaderTimeout: 10 * time.Second}
	go func() { _ = srv.Serve(ln) }()
	return srv
}
