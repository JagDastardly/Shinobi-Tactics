// The Shinobi Tactics launcher: one program that starts the game, keeps the lives as files, and finds new versions.
//
// It uses nothing but Go's own library. The window is Microsoft Edge, which every Windows 10 and 11 has, opened as an app
// without an address bar. The program itself is a small server that only this computer can reach (127.0.0.1), behind an
// address that is made up anew every time it starts.
//
//	main.go     starting, one at a time, stopping
//	store.go    the lives: files, copies, going back
//	update.go   new versions of the game: finding, checking, unpacking
//	self.go     a new version of the launcher itself
//	server.go   what the window may ask for
//	window*.go  opening the window, and the folders Windows uses
//	web/        the window itself (art.js draws it with the game's own paper)
package main

import (
	"crypto/rand"
	"embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"time"
)

//go:embed web game.zip
var inside embed.FS

// set when it is built: build.mjs
var launcherVersion = "1.0"

type places struct{ docs, app string } // the lives go into docs, everything that can be downloaded again into app

func (p places) lives() string    { return filepath.Join(p.docs, "Lives") }
func (p places) copies() string   { return filepath.Join(p.docs, "Copies") }
func (p places) versions() string { return filepath.Join(p.app, "versions") }
func (p places) trial() string    { return filepath.Join(p.app, "trial") }
func (p places) config() string   { return filepath.Join(p.app, "launcher.json") }
func (p places) running() string  { return filepath.Join(p.app, "running.json") }
func (p places) lock() string     { return filepath.Join(p.app, "lock") }

func token() string {
	b := make([]byte, 24)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return hex.EncodeToString(b)
}

// exactly what this program writes, so that nobody can lead it to another place by changing the file
var ownAddress = regexp.MustCompile(`^http://127\.0\.0\.1:\d{1,5}/[0-9a-f]{48}/$`)

// a launcher that is already open: its address and its version, if it answers
func whoIsOpen(p places) (string, string) {
	b, err := os.ReadFile(p.running())
	if err != nil {
		return "", ""
	}
	var r struct{ URL string }
	if json.Unmarshal(b, &r) != nil || !ownAddress.MatchString(r.URL) {
		return "", ""
	}
	c := http.Client{Timeout: 2 * time.Second}
	res, err := c.Get(r.URL + "api/alive")
	if err != nil {
		return "", ""
	}
	defer res.Body.Close()
	if res.StatusCode != 200 || res.Header.Get("X-Shinobi-Tactics") != "1" {
		return "", ""
	}
	return r.URL, res.Header.Get("X-Shinobi-Launcher")
}
func alreadyOpen(p places) string { url, _ := whoIsOpen(p); return url }

// Windows can be set to protect the Documents folder from programs it does not know. Then the lives go beside the program's other
// files, and they stay there from then on, so that nobody finds an empty hill one day
func whereItMayWrite(p places) string {
	second := filepath.Join(p.app, "My lives")
	if _, err := os.Stat(filepath.Join(second, "Lives")); err == nil {
		return second
	}
	try := filepath.Join(p.docs, "Lives", ".try")
	if os.MkdirAll(filepath.Dir(try), 0o755) == nil && os.WriteFile(try, []byte("x"), 0o644) == nil {
		os.Remove(try)
		return p.docs
	}
	return second
}

func run() error {
	p, err := folders()
	if err != nil {
		return err
	}
	p.docs = whereItMayWrite(p)
	for _, d := range []string{p.lives(), p.copies(), p.versions()} {
		if err := os.MkdirAll(d, 0o755); err != nil {
			return fmt.Errorf("the folder %s could not be made: %w", d, err)
		}
	}
	host, code := inherited()
	if !lock(p.lock()) { // another one is open, or still starting because somebody clicked twice
		for i := 0; i < 40; i++ {
			if url := alreadyOpen(p); url != "" {
				_, err := openWindow(url, p)
				return err
			}
			time.Sleep(250 * time.Millisecond)
		}
		return errors.New("Shinobi Tactics is already open, but does not answer. Close it, or restart the computer, and try again.")
	}
	a, err := newApp(p)
	if err != nil {
		return err
	}
	var ln net.Listener
	if host != "" { // the window is open already, and waits at this address
		if ln = listenAgain(host); ln != nil {
			a.token, a.shared = code, true
		}
	}
	window := ln == nil
	if window {
		if ln, err = net.Listen("tcp", "127.0.0.1:0"); err != nil {
			return fmt.Errorf("the window could not be prepared: %w", err)
		}
	}
	a.host = ln.Addr().String()
	url := "http://" + a.host + "/" + a.token + "/"
	tell := func() { b, _ := json.Marshal(map[string]string{"URL": url}); _ = writeFile(p.running(), b) }
	srv := startServer(a, ln)
	tell()
	if host != "" {
		go sweep(a.asked)
	} else {
		go sweep(nil)
	}
	go a.check()
	var gone <-chan struct{}
	if window {
		if gone, err = openWindow(url, p); err != nil {
			os.Remove(p.running())
			return err
		}
	}
	for {
		v := a.waitUntilClosed(gone)
		_ = srv.Close()
		if v == "" {
			os.Remove(p.running())
			return nil
		}
		if changePlaces(p, url, v) {
			return nil
		}
		// the new one did not start. The lives are read again, because it may have been there for a moment
		b, err := newApp(p)
		if err != nil {
			return err
		}
		b.token, b.host, b.shared, gone = a.token, a.host, true, nil
		b.job = &job{Kind: "launcher", Done: true, Error: "The new launcher did not start, so you still have the one before it. Nothing is lost."}
		if ln = listenAgain(a.host); ln == nil {
			return errors.New("The launcher could not be updated. Nothing is lost. Please start it again.")
		}
		a = b
		srv = startServer(a, ln)
		tell()
		go a.check()
	}
}

func main() {
	harden()
	if err := run(); err != nil {
		complain(err.Error())
		os.Exit(1)
	}
}
