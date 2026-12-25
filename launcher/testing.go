//go:build testing

package main

// Only in the program that the tests build. It takes the folders and GitHub's address from the environment, and opens no window.

import (
	"fmt"
	"os"
	"path/filepath"
	"time"
)

func init() {
	home := os.Getenv("ST_HOME")
	folders = func() (places, error) {
		return places{docs: filepath.Join(home, "docs"), app: filepath.Join(home, "app")}, nil
	}
	openWindow = func(url string, p places) (<-chan struct{}, error) { fmt.Println("WINDOW " + url); return nil, nil }
	if k := os.Getenv("ST_KEY"); k != "" {
		signedBy, answerWithin = k, 5*time.Second
	}
	if a := os.Getenv("ST_SOURCE"); a != "" {
		source, onlyHTTPS = a, false
	}
}
