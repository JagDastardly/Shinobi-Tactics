package main

import "syscall"

func smallDisk(d string) error { return syscall.Mount("tmpfs", d, "tmpfs", 0, "size=1m") }
func giveBack(d string)        { _ = syscall.Unmount(d, 0) }
