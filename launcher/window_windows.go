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
	shell32  = syscall.NewLazyDLL("shell32.dll")
	ole32    = syscall.NewLazyDLL("ole32.dll")
	user32   = syscall.NewLazyDLL("user32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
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
	return exec.Command(windows("System32", "rundll32.exe"), "url.dll,FileProtocolHandler", url).Start()
}
func openFolder(dir string) error { return exec.Command(windows("explorer.exe"), dir).Start() }

// always the ones that belong to Windows, never a file of the same name that lies somewhere else
func windows(rest ...string) string {
	buf := make([]uint16, 300)
	n, _, _ := kernel32.NewProc("GetSystemWindowsDirectoryW").Call(uintptr(unsafe.Pointer(&buf[0])), uintptr(len(buf)))
	d := `C:\Windows`
	if n > 0 && int(n) < len(buf) {
		d = syscall.UTF16ToString(buf[:n])
	}
	return filepath.Join(append([]string{d}, rest...)...)
}

// The program usually lies in Downloads, where anything else may lie as well. From here on Windows looks for its own parts (DLLs) in
// its own folder only, and never beside the program
func harden() {
	if f := kernel32.NewProc("SetDefaultDllDirectories"); f.Find() == nil {
		f.Call(0x800) // LOAD_LIBRARY_SEARCH_SYSTEM32
	}
	empty := uint16(0)
	kernel32.NewProc("SetDllDirectoryW").Call(uintptr(unsafe.Pointer(&empty)))
}

// one launcher at a time. Windows opens the lock again when the program ends, however it ends
func lock(path string) bool {
	p, err := syscall.UTF16PtrFromString(path)
	if err != nil {
		return true
	}
	h, err := syscall.CreateFile(p, syscall.GENERIC_WRITE, 0, nil, syscall.OPEN_ALWAYS, syscall.FILE_ATTRIBUTE_NORMAL, 0)
	if err == syscall.Errno(32) { // ERROR_SHARING_VIOLATION
		return false
	}
	held = h
	return true
}

var held syscall.Handle

func complain(s string) {
	t, _ := syscall.UTF16PtrFromString(s)
	c, _ := syscall.UTF16PtrFromString("Shinobi Tactics")
	user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x30)
}

// ERROR_HANDLE_DISK_FULL and ERROR_DISK_FULL
func isFull(err error) bool {
	return errors.Is(err, syscall.Errno(39)) || errors.Is(err, syscall.Errno(112))
}

// the screen without the taskbar. Windows says it in dots, and a browser measures in units of 96 to the inch
func screen() (int, int) {
	var r struct{ left, top, right, bottom int32 }
	ok, _, _ := user32.NewProc("SystemParametersInfoW").Call(0x30, 0, uintptr(unsafe.Pointer(&r)), 0) // SPI_GETWORKAREA
	if ok == 0 {
		return 0, 0
	}
	dpi := 96
	if f := user32.NewProc("GetDpiForSystem"); f.Find() == nil {
		if d, _, _ := f.Call(); d >= 96 && d <= 960 {
			dpi = int(d)
		}
	}
	return int(r.right-r.left) * 96 / dpi, int(r.bottom-r.top) * 96 / dpi
}

func unlock() {
	if held != 0 {
		_ = syscall.CloseHandle(held)
		held = 0
	}
}

// Windows remembers the picture of a program by its name, and would go on showing the old one
func showNewIcon(path string) {
	f := shell32.NewProc("SHChangeNotify")
	if p, err := syscall.UTF16PtrFromString(path); err == nil && f.Find() == nil {
		f.Call(0x2000, 0x5, uintptr(unsafe.Pointer(p)), 0) // SHCNE_UPDATEITEM, SHCNF_PATHW
		f.Call(0x08000000, 0, 0, 0)                        // SHCNE_ASSOCCHANGED
	}
}
