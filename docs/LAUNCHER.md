# The launcher

> There is no launcher to download at the moment. Version 1.6 was reported by an antivirus program on December 26, 2026, and was taken down. The next one is published only with a signature.

One program, `Shinobi-Tactics.exe`, that starts the game, keeps lives as files and finds new versions. It is in `launcher/`, written in Go with nothing but Go's own library.

## How it works

The program is a small server that only the player's own computer can reach. It opens Microsoft Edge as a window without an address bar, with a profile of its own, and ends when that window is closed. If there is no Edge, Chrome or Brave, it uses the normal browser.

| File | What it does |
|---|---|
| `main.go` | Starting, one at a time, stopping |
| `store.go` | Lives as files, the last ten copies, putting everything back |
| `update.go` | Finding, checking and unpacking a version of the game |
| `server.go` | What the window may ask for |
| `window.go`, `window_windows.go`, `window_other.go` | The window, and where Windows keeps things |
| `ui/` | The window itself. `art.js` draws it with the game's own paper |
| `web/shim.js` | Takes the place of the browser's storage, so the game needs no change to run in it |
| `build.mjs`, `resource.mjs` | Putting it together, with the icon |

**Lives** are in `Documents/Shinobi Tactics/Lives`, one file for each, and one for points, clothes and options. The game waits until a file is written. A new file is written beside the old one first and then takes its place, so a power cut leaves one of the two. If Windows protects the Documents folder, the lives go into `%LOCALAPPDATA%/Shinobi Tactics/My lives`.

**When a file cannot be written,** because a cloud folder holds on to it or the disk is full, the page keeps what it has, says so at the top and tries again every three seconds.

**Two windows.** A page that was opened before another one saved a life, points or clothes can no longer write over them (`errOlder` in `store.go`). It says so and asks to be closed.

**Stopping.** Every page has a number and says goodbye when it closes. The program ends when no page is left. A minimized window that Windows has put to sleep does not say goodbye, so the program stays.

**Copies** are in `Documents/Shinobi Tactics/Copies`: the last ten of every life, and one of everything before each update, before going back, and before a file is brought in.

**The window comes with the game.** From launcher 1.6 on, the zip of a version has a folder `window/` with the launcher's window in it. The program uses the one from the newest version it has, so a change to the window, its texts or its pictures no longer needs a new program. If that window needs something the program cannot do (`rules` in `window.json`), or does not open within four seconds, the window inside the program opens. It goes through the same checks as the game and is a page like the game.

**Safety.** For players this is in [SECURITY.md](../SECURITY.md). For whoever changes the launcher:

- It only loads from this repository. A download is thrown away unless its size and its SHA-256 are the ones in `updates.json`.
- Only pages, pictures and sounds are unpacked (`okKinds` in `update.go`), never outside the folder of their version, and nothing from an update is ever started.
- The address of the window has a code in it that is new every time. Requests with another host name, from another page, or without the code are refused.
- The page of the game can load nothing from outside, and no script that is not in its own files runs (`policy` in `server.go`).
- On Windows, system files are only taken from the folder of Windows, never from the folder in which the program lies (`harden`).
- `go.mod` names the newest Go. An old number there switches old kinds of encryption back on. Build with the newest patch of Go, and build again when Go has fixed something in `net/http`, `archive/zip` or `crypto`.
- The launcher never downloads or starts a program, not even a newer launcher. It says that there is one and opens this page.
- Every new build is a file that no virus scanner has seen before, and scanners judge such files by how they look. Launcher 1.5 and 1.6 were taken down on December 26, 2026, because they were reported, although they contain nothing but the code in this repository. So the launcher should be built as rarely as possible, and a new one is tried on a real Windows computer before it is put here.
- It looks as harmless as it is: no other programs of Windows apart from `explorer.exe` and the browser, the game inside as ordinary files, and nothing stripped from the program. Virus scanners guess from such things.

## Publishing a new version

1. Raise the number in `package.json`, and write `launcher/notes/<version>.md`. The parts called New, Changed and Fixed are shown in the scroll, one line from each.
2. `npm run build`, then `npm test`.
3. `npm run release`. It makes `download/Shinobi-Tactics-<version>.zip` and writes `updates.json`. With `-- --test`, no launcher tells anybody about it.
4. Push. Launchers find it the next time they start, within a few minutes.

The launcher itself only has to be built again when one of its `.go` files or something in `launcher/web/` changes. New players of an older launcher get the game that is inside it, and are offered the newest one when they start it.

## Publishing a new launcher

1. Raise `launcher.v` in `updates.json`, and say in `launcher.why` what is new, in one sentence.
2. `npm run launcher`, then `npm test launcher`.
3. Sign the file, and write its SHA-256 into `download/SHA256.txt` after that, because signing changes the file.
4. Try the signed file on a real Windows computer with its antivirus on. If Windows reports it, do not publish it. Send it to Microsoft as a software developer (https://www.microsoft.com/wdsi/filesubmission) and wait for the answer, which can take a week or more. Microsoft does not check files in advance, only files that it has reported.
5. Push, and put the launcher back into [README.md](../README.md) and [SECURITY.md](../SECURITY.md). Launchers that are older show the sentence, with a link to this page.

`npm run icon` draws the icon again, from `icon()` in `launcher/ui/art.js`.

## Building it yourself

Launcher 1.6 was built from commit `6e10bb9`, with version 21.1 of the game inside. In that commit, `ST_V=1.6 node launcher/build.mjs` with Go 1.27.5 makes the same file. Its SHA-256 is `e59e7dc6fe0ebb0ee99566b3460928593bc27e35dbfd010eb36ad7f5385eb512`.

You need [Go](https://go.dev) and Node. `npm install`, then `npm run launcher`. The same source and the same version of Go make the same file, so you can compare its SHA-256 with that of a published one, as long as neither has a signature.

## Tests

`npm test launcher` builds the program for this computer and uses it like a player, against a pretend GitHub: damaged and cut-off downloads, a power cut during an update, trying, going back, wrong files. `go test ./...` in `launcher/` tests the files themselves, with a full disk too when it is run as root on Linux. `go test -fuzz FuzzZip` (or `FuzzName`, `FuzzFile`) throws rubbish at everything that comes from outside. The Windows version is made from the same code, but these tests do not run on Windows.
