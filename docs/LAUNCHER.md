# The launcher

One program, `download/Shinobi-Tactics.exe`, that starts the game, keeps lives as files and finds new versions. It is in `launcher/`, written in Go with nothing but Go's own library.

## How it works

The program is a small server that only the player's own computer can reach. It opens Microsoft Edge as a window without an address bar, with a profile of its own, and ends when that window is closed. If there is no Edge, Chrome or Brave, it uses the normal browser.

| File | What it does |
|---|---|
| `main.go` | Starting, one at a time, stopping |
| `store.go` | Lives as files, the last ten copies, putting everything back |
| `update.go` | Finding, checking and unpacking a version of the game |
| `self.go` | Putting a newer launcher in the place of this one, and going back if it does not start |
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

**Safety.** For players this is in [SECURITY.md](../SECURITY.md). For whoever changes the launcher:

- It only loads from this repository. A download is thrown away unless its size and its SHA-256 are the ones in `updates.json`.
- Only pages, pictures and sounds are unpacked (`okKinds` in `update.go`), never outside the folder of their version, and nothing from an update is ever started.
- The address of the window has a code in it that is new every time. Requests with another host name, from another page, or without the code are refused.
- The page of the game can load nothing from outside, and no script that is not in its own files runs (`policy` in `server.go`).
- On Windows, system files are only taken from the folder of Windows, never from the folder in which the program lies (`harden`).
- `go.mod` names the newest Go. An old number there switches old kinds of encryption back on. Build with the newest patch of Go, and build again when Go has fixed something in `net/http`, `archive/zip` or `crypto`.
- The launcher replaces itself only with a program that is signed for exactly its version, size and fingerprint (`signed` in `self.go`). The public half of the key is in `self.go`.

## Publishing a new version

1. Raise the number in `package.json`, and write `launcher/notes/<version>.md`. The parts called New, Changed and Fixed are shown in the scroll, one line from each.
2. `npm run build`, then `npm test`.
3. `npm run release`. It makes `download/Shinobi-Tactics-<version>.zip` and writes `updates.json`. With `-- --test`, only people who have switched on test versions are told.
4. Push. Launchers find it the next time they start, within a few minutes.

The launcher itself only has to be built again when something in `launcher/` changes, or so that new players get the newest game at once.

## Publishing a new launcher

1. Raise `launcher.v` in `updates.json`, and say in `launcher.why` what is new, in one sentence.
2. `SHINOBI_SIGN_KEY=<the file with the secret key> npm run launcher`. It builds the program and writes its size, fingerprint and signature into `updates.json`.
3. `npm test launcher`, then push.

Launchers from 1.2 on offer it with a button. Older ones ask the player to get it from this page.

The secret key must never be in this repository. If it is lost, make a new one, put its public half into `self.go`, and players have to download that launcher by hand once. If somebody else gets it, do the same at once and say so on the page.

`npm run icon` draws the icon again, from `icon()` in `launcher/ui/art.js`.

## Building it yourself

You need [Go](https://go.dev) and Node. `npm install`, then `npm run launcher`. The same source and the same version of Go make the same file, so you can compare its SHA-256 with the one in the repository, which was built with Go 1.27.5.

## Tests

`npm test launcher` builds the program for this computer and uses it like a player, against a pretend GitHub: damaged and cut-off downloads, a power cut during an update, trying, going back, wrong files. `go test ./...` in `launcher/` tests the files themselves, with a full disk too when it is run as root on Linux. `go test -fuzz FuzzZip` (or `FuzzName`, `FuzzFile`) throws rubbish at everything that comes from outside. The Windows version is made from the same code, but these tests do not run on Windows.
