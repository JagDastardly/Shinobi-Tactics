//go:build windows

package main

import (
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

var (
	shell32 = syscall.NewLazyDLL("shell32.dll")
	ole32   = syscall.NewLazyDLL("ole32.dll")
	user32  = syscall.NewLazyDLL("user32.dll")
)

// the Documents folder can be anywhere: OneDrive moves it, and so do people
func documents() string {
	id := syscall.GUID{Data1: 0xFDD39AD0, Data2: 0x238F, Data3: 0x46AF, Data4: [8]byte{0xAD, 0xB4, 0x6C, 0x85, 0x48, 0x03, 0x69, 0xC7}}
	var p *uint16
	r, _, _ := shell32.NewProc("SHGetKnownFolderPath").Call(uintptr(unsafe.Pointer(&id)), 0, 0, uintptr(unsafe.Pointer(&p)))
	if r != 0 || p == nil {
		return ""
	}
	defer ole32.NewProc("CoTaskMemFree").Call(uintptr(unsafe.Pointer(p)))
	return syscall.UTF16ToString(unsafe.Slice(p, 32768)[:length(p)])
}
func length(p *uint16) int {
	n := 0
	for *(*uint16)(unsafe.Add(unsafe.Pointer(p), n*2)) != 0 && n < 32767 {
		n++
	}
	return n
}

func systemFolders() (places, error) {
	docs := documents()
	if docs == "" {
		h, err := os.UserHomeDir()
		if err != nil {
			return places{}, errors.New("Windows did not say where your documents are")
		}
		docs = filepath.Join(h, "Documents")
	}
	app := os.Getenv("LOCALAPPDATA")
	if app == "" {
		app = docs
	}
	return places{docs: filepath.Join(docs, "Shinobi Tactics"), app: filepath.Join(app, "Shinobi Tactics")}, nil
}

func browsers() []string {
	o := []string{}
	for _, at := range []struct{ env, rest string }{
		{"ProgramFiles(x86)", `Microsoft\Edge\Application\msedge.exe`}, {"ProgramFiles", `Microsoft\Edge\Application\msedge.exe`}, {"LOCALAPPDATA", `Microsoft\Edge\Application\msedge.exe`},
		{"ProgramFiles", `Google\Chrome\Application\chrome.exe`}, {"ProgramFiles(x86)", `Google\Chrome\Application\chrome.exe`}, {"LOCALAPPDATA", `Google\Chrome\Application\chrome.exe`},
		{"ProgramFiles", `BraveSoftware\Brave-Browser\Application\brave.exe`},
	} {
		if d := os.Getenv(at.env); d != "" {
			o = append(o, filepath.Join(d, at.rest))
		}
	}
	return o
}

func openAnyBrowser(url string) error {
	return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url).Start()
}
func openFolder(dir string) error { return exec.Command("explorer.exe", dir).Start() }

func complain(s string) {
	t, _ := syscall.UTF16PtrFromString(s)
	c, _ := syscall.UTF16PtrFromString("Shinobi Tactics")
	user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x30)
}

// ERROR_HANDLE_DISK_FULL and ERROR_DISK_FULL
func isFull(err error) bool {
	return errors.Is(err, syscall.Errno(39)) || errors.Is(err, syscall.Errno(112))
}
