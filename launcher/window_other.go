//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
)

func systemFolders() (places, error) {
	h, err := os.UserHomeDir()
	if err != nil {
		return places{}, err
	}
	c, err := os.UserConfigDir()
	if err != nil {
		return places{}, err
	}
	return places{docs: filepath.Join(h, "Documents", "Shinobi Tactics"), app: filepath.Join(c, "Shinobi Tactics")}, nil
}

func browsers() []string {
	if runtime.GOOS == "darwin" {
		return []string{"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Chromium.app/Contents/MacOS/Chromium"}
	}
	return []string{"/usr/bin/microsoft-edge", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium"}
}

func opener() string {
	if runtime.GOOS == "darwin" {
		return "open"
	}
	return "xdg-open"
}
func openAnyBrowser(url string) error { return exec.Command(opener(), url).Start() }
func openFolder(dir string) error     { return exec.Command(opener(), dir).Start() }
func complain(s string)               { fmt.Fprintln(os.Stderr, s) }
func isFull(error) bool               { return false }
