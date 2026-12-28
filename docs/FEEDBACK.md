# Reports from players

## Reporting something

Press **F8** in the game, or the small tab on the left edge. It works at any time and over every window, also in the middle of a fight. You find it under More and on the main menu as well.

Choose what it is about and write one or two sentences. The game adds the version, the page and the window that you had open, the situation of your life, the last lines of your story, errors that it has noticed, and a picture of the page. You see all of it before it goes anywhere, and nothing is ever sent by itself.

| Way | You need |
|---|---|
| **Copy the Report** and paste it where you talk about the game, for example on Discord. It fits into one message | Nothing |
| **Save as a File.** It has the picture and, if you want, your whole life in it, so that somebody else can look at the same situation | Nothing |
| **Open on GitHub.** The form is filled in already | An account on GitHub |
| **Send It.** Only there once the relay below is running | Nothing |

While you are writing, the game shows what we know already, and what is meant to be so.

## How a report is judged

In this order. The first answer that fits ends it.

1. **Which version is it?** Every report has it. Something from an older version is looked up in the changelog first. If it is mended there, the answer is the version in which it was mended.
2. **Do we know it already?** The same error has the same number in every report (`E` and five signs). A second report is added to the first one and never becomes a second task.
3. **Can it be seen?** With the file of a report, the life can be opened with “Bring in a file.” Something that was broken gets a test before it is mended.
4. **What is behind it?** Many reports ask for something new because something that exists cannot be found, or does not explain itself. Then that is what gets better.
5. **Does it follow [PHILOSOPHY.md](PHILOSOPHY.md)?** This is asked of everything that is not simply broken, with the list “Questions to ask before adding something.” How many people ask for something, and how loudly, says how much it bothers them. It does not say that their solution is the right one.
6. **Is it a question of balance?** Then it is measured with whole simulated lives. One life that was too hard or too easy changes no number.

| Answer | What it means |
|---|---|
| Mended in … | It is in the changelog of that version |
| Known | It is on the list, in `KNOWN` in [data/reports.js](../src/game/data/reports.js), so the game says so by itself |
| Fits | It is planned, and stands in [NEXT.md](NEXT.md) |
| Fits in another way | What they wanted to do becomes possible, but not the way they suggested |
| Does not fit | With the reason, in one sentence. If it comes up often, it goes into `KNOWN` as “meant” |

Whoever answers says thank you for the time it took, and does not promise a date.

## Setting up the relay

GitHub only takes issues from people with an account. The relay is a small program outside of the game that has one, and passes reports on. It is in [tools/report-relay/worker.js](../tools/report-relay/worker.js), made for Cloudflare Workers, where 100,000 calls a day cost nothing. It takes about fifteen minutes.

1. **The key.** On GitHub: your picture, Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token. Choose an expiration, then “Only select repositories” and this repository. Under Repository permissions give “Issues” the access “Read and write,” and nothing else. Copy the key.
2. **The program.** Make a free account at Cloudflare. Under Workers & Pages create a Worker, open its code, replace everything with the content of `worker.js`, and deploy it.
3. **The secret.** In the Worker: Settings, Variables and Secrets, Add. Type “Secret,” name `GITHUB_TOKEN`, and the key as its value. Deploy.
4. **The game.** Write the address of the Worker (`https://….workers.dev`) into `RELAY` in `src/game/data/reports.js`, build, and publish. From then on the game shows “Send It.”

**The key belongs only into the secret.** It must never stand in a file of this repository, in the game or in a chat. If it was seen by somebody, delete it on GitHub and make a new one. The game keeps working.

The relay takes at most 40,000 characters, six reports an hour from the same address and 80 a day from everybody. It accepts nothing that is not a report, takes mentions, links and HTML out of the text, and keeps nothing about the player. If somebody misuses it anyway, delete the Worker: “Send It” then says that it did not work, and the other ways are still there.

The launcher does not let the page of the game send anything out (`policy` in `launcher/server.go`). Before “Send It” can work there, the address of the Worker has to be added to it.

## For whoever changes this

| File | What it does |
|---|---|
| `src/game/ui/report.jsx` | The tab, the key and the window. It stands beside the game, so it also works when a page is broken |
| `src/game/core/snapshot.js` | What the game adds. One line for each |
| `src/game/core/errors.js` | Errors that the game has noticed, and their numbers |
| `src/game/ui/pagePicture.js` | The picture of the page |
| `src/game/core/reportText.js` | The report as text, as an address, and as a file |
| `src/game/data/reports.js` | The questions, what we know already, and the addresses |
| `.github/ISSUE_TEMPLATE/` | The forms on GitHub. Their `id` fields are filled in by `github()` in `reportText.js` |
| `tests/report.cjs` | All of this, with a pretend GitHub for the relay |
