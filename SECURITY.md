# Security

## Reporting something

If you find a way to harm players with the game or the launcher, please do not write it into a public issue. Use **Security, Report a vulnerability** on this page if you see it, or open an issue that only says that you have found something, and you will be asked for the details in private.

## Reporting something from inside the game

The window that opens with F8 makes a report on your own computer: the version, the page that is open, the situation of the life, the last lines of its story, errors, the kind of browser, and a picture of the page. It shows all of it, and **nothing is sent by itself**. You copy it, save it as a file, or open the form on GitHub, where you can still change everything before you send it. Folders of your computer are cut out of errors.

If this project ever puts up a relay for players without an account, a button called “Send It” appears in that window. It sends exactly what the window shows, and only when you press it. [docs/FEEDBACK.md](docs/FEEDBACK.md) says how it works. The key for GitHub is not in the game.

## Getting the real one

Download the game from this repository and nowhere else.

There is no launcher to download at the moment. Version 1.6 was reported by an antivirus program on December 26, 2026, and was taken down on the same day. It was built again from its source, and the result was the same file down to the last byte, so nobody had changed it. It returns when it has a signature that Windows can check. **If somebody offers you a file called `Shinobi-Tactics.exe` until then, it is not from this page. Do not open it.**

The source of the launcher is in [launcher/](launcher), and [docs/LAUNCHER.md](docs/LAUNCHER.md) says how it is built.

## What the launcher can and cannot do

This is for people who have one already.

- It needs no administrator rights, installs nothing and does not start with Windows. To remove it, delete the file, and the folder `Shinobi Tactics` in `%LOCALAPPDATA%`. Your lives are in `Documents\Shinobi Tactics`.
- It loads from this repository only, over an encrypted connection. A download is thrown away unless its size and fingerprint are the ones in [updates.json](updates.json).
- An update is pages, pictures and sounds, shown inside a browser window that keeps them away from the rest of the computer. Nothing from an update is ever started as a program, and files such as `.exe` are not even unpacked.
- It never downloads or starts another program, not even a newer launcher. When there is one, it shows a link to this page.
- The game's page can load nothing from outside and send nothing out.
- Only the launcher's own window can talk to it. Other web pages, other computers and other users are refused.
- It collects nothing about you. GitHub sees that somebody asked for a file, as with any download.

What it cannot protect against: somebody who takes over the GitHub account of this project and puts another file on this page, or a program that is already running on your computer with your rights.
