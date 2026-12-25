# Security

## Reporting something

If you find a way to harm players with the game or the launcher, please do not write it into a public issue. Use **Security, Report a vulnerability** on this page if you see it, or open an issue that only says that you have found something, and you will be asked for the details in private.

## Getting the real one

Download the launcher from this repository and nowhere else. Its fingerprint (SHA-256) is in [download/SHA256.txt](download/SHA256.txt). To compare on Windows, open PowerShell in the folder with the file:

```
Get-FileHash Shinobi-Tactics.exe
```

The launcher does not have the kind of signature that Windows checks, because those cost money, so Windows cannot say who made it. The source is in [launcher/](launcher), and building it with the same version of Go gives the same file: [docs/LAUNCHER.md](docs/LAUNCHER.md).

## What the launcher can and cannot do

- It needs no administrator rights, installs nothing and does not start with Windows. To remove it, delete the file, and the folder `Shinobi Tactics` in `%LOCALAPPDATA%`. Your lives are in `Documents\Shinobi Tactics`.
- It loads from this repository only, over an encrypted connection. A download is thrown away unless its size and fingerprint are the ones in [updates.json](updates.json).
- An update is pages, pictures and sounds, shown inside a browser window that keeps them away from the rest of the computer. Nothing from an update of the game is ever started as a program, and files such as `.exe` are not even unpacked.
- The launcher can replace itself with a newer one, but only when you press the button, and only with a program that was signed with the secret key of this project. The key is not on GitHub. A launcher with another signature, another size or an older version is refused. If the new one does not start, the old one is put back.
- The game's page can load nothing from outside and send nothing out.
- Only the launcher's own window can talk to it. Other web pages, other computers and other users are refused.
- It collects nothing about you. GitHub sees that somebody asked for a file, as with any download.

What it cannot protect against: somebody who takes over the GitHub account of this project and puts another file on this page, or a program that is already running on your computer with your rights.
