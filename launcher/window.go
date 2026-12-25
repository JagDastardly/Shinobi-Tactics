package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

// the tests put other ones here: testing.go
var (
	folders    = systemFolders
	openWindow = openAppWindow
)

// a window without tabs or an address bar, with a profile of its own, so that nothing of the player's own browser is touched.
// The channel closes when that browser has ended. nil: nobody can tell, because it is somebody's normal browser
func openAppWindow(url string, p places) (<-chan struct{}, error) {
	for _, b := range browsers() {
		if _, err := os.Stat(b); err != nil {
			continue
		}
		c := exec.Command(b, "--app="+url, "--user-data-dir="+filepath.Join(p.app, "window"), size(), "--no-first-run", "--no-default-browser-check", "--disable-background-mode", "--disable-sync", "--disable-extensions", "--hide-crash-restore-bubble", "--disable-features=msEdgeSidebarV2,msHubApps,Translate")
		if c.Start() != nil {
			continue
		}
		gone := make(chan struct{})
		go func() { _ = c.Wait(); close(gone) }()
		return gone, nil
	}
	return nil, openAnyBrowser(url)
}

// 1240 by 820, or as much as the screen has. screen: what is free on it, in the units that windows are measured in
func size() string {
	w, h := 1240, 820
	if sw, sh := screen(); sw > 300 && sh > 300 {
		w, h = min(w, sw*96/100), min(h, sh*96/100)
	}
	return fmt.Sprintf("--window-size=%d,%d", w, h)
}
