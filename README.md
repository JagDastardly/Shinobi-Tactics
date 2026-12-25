# Shinobi Tactics

**A free, fan-made life simulator set in a world inspired by Naruto.** You live one shinobi life, one year at a time, and then hand it on to your children.

> **This is an unofficial fan project.** I do not own Naruto or anything that belongs to it, and this project is not affiliated with or endorsed by the people who do. It is free, it earns nothing, and it is made for fun. Please read the [disclaimer](DISCLAIMER.md), and support the official releases.

![Shinobi Tactics, Update 20: Will of Fire. A grandfather, a father and a daughter stand around a fire, and their ancestors carry torches along the ridge behind the village](docs/screens/will-of-fire.jpg)

## Play

There are two ways, and the game is the same in both.

| | **[The launcher](https://github.com/JagDastardly/Shinobi-Tactics/raw/main/download/Shinobi-Tactics.exe)** | **[The game on its own](https://github.com/JagDastardly/Shinobi-Tactics/raw/main/download/Shinobi-Tactics-20.1.zip)** |
|---|---|---|
| Runs on | Windows 10 and 11 | Anything with a browser |
| To start | Open `Shinobi-Tactics.exe` | Unzip it and open `index.html` |
| New versions | It finds them and asks you first | You download them here |
| Your lives | Files in your Documents, with copies | In that browser |

### With the launcher

The game is inside, so it works without the internet too.

![The launcher: a wooden sign that says Play, three lives on a hill, a scroll with the latest update, and an owl](docs/screens/launcher.jpg)

- An owl tells you when there is a new version. You read what is in it, and decide whether to update, to try it first with a copy of your lives, or to leave it.
- Your lives are files in **Documents, Shinobi Tactics**, with the last ten copies of each. If you do not like an update, you can go back.
- It can also update itself, when you press **Update the launcher**. If the new one does not start, the one you had comes back. Launchers before 1.2 cannot do this yet, so download the new one here once.
- Windows will say that it does not know this program, because the project does not pay for a signature. Choose **More info**, then **Run anyway**, but only if you downloaded it from this page. [SECURITY.md](SECURITY.md) says how to check that it is the real one, and what it can and cannot do. The code of the launcher is in [launcher/](launcher), and [docs/LAUNCHER.md](docs/LAUNCHER.md) says how to build it yourself and compare.

### On its own

Download the zip, unzip it, and open `index.html` in a browser. There is nothing to install. The green **Code** button and **Download ZIP** work as before, and give you the source code as well. Your lives are saved in that browser and nowhere else, so press **Save everything as a file** in the main menu now and then. The launcher can read that file as well.

## New in Update 20: Will of Fire

What you do with your clan and your family now goes on after you.

- **Your clan has something to do.** Each of the eight large clans has a system of its own, such as the dogs of the Inuzuka or the plans of the Nara, and the other clans share four simpler ones. You decide something about it once a year.
- **Clan goals take several lives.** Your children go on where you stopped, and a finished goal changes how later lives in that clan can begin.
- **Play on as your child while you are still alive.** The older character stays in the family.
- **Children take after both parents,** and a family tree shows whom. Chakra releases are something you are born with.
- **Clans can be destroyed,** yours included, and the ones who are left can rebuild.
- **A life with no clan** has a story of its own, and ten rare arts can only be reached by a family.
- **Large battlefields for squads,** up to 14 by 14, and small ones for fights alone.
- **New in 20.1:** the launcher, all of your lives in one file, and one more action every year for the people around you.
- **A new screen for making a character,** in seven steps.
- **The end of a life on one page:** its story, what it was about, what you set in motion, what people say, who outlived you, and everything on record about you.

Lives from older versions still open. The full list is in the game, under **Changelog** on the main menu.

| Your clan, and what it asks of you this year | Whom your children take after |
|---|---|
| ![The Clan tab of a Nara, with the decision of the year](docs/screens/clan.jpg) | ![A family tree with parents, a husband and three children](docs/screens/family-tree.jpg) |
| **Choosing a clan** | **A large battlefield for a squad** |
| ![The clan step of the new character screen](docs/screens/choose-clan.jpg) | ![A squad mission in the Valley](docs/screens/valley.jpg) |

![The end of a life: who somebody was, their story, and what people say about them](docs/screens/end-of-life.jpg)

## What you do

![A battle on the paper battlefield, with a squad and Susanoo](docs/screens/battle.jpg)

- **Live a whole life.** Academy, exams, promotions, love, children, old age. Then go on as one of your children, before or after you die.
- **Fight two ways.** A turn-based battlefield with height, facing and a squad, or a classic one-on-one duel.
- **Lead people with minds of their own.** Teammates trust you or they do not, and they remember how you treat them.
- **Choose who goes with you:** your squad, your family, old friends and former students, and the techniques they bring.
- **Build something that lasts.** Found a clan, design its bloodline, raise a compound, and work on goals that take several lives.
- **Chase a rare power.** Tailed beasts, Sage Mode, the Eight Gates, the Mangekyo Sharingan. Each is a path of years, with a trial and a cost.
- **Create your own jutsu.** Choose what it does and how it looks.
- **Look like yourself.** Everybody is a cut-paper figure, and you design your own.

| Your squad | Who goes with you |
|---|---|
| ![Teammates, with trust and respect](docs/screens/squad.jpg) | ![Choosing companions](docs/screens/party.jpg) |
| **Six ages to be born in** | **Your village** |
| ![Choosing an age](docs/screens/ages.jpg) | ![Konohagakure under the Hokage Mountain](docs/screens/village.jpg) |

## Copy it, change it, share it

You are welcome to copy, edit and share what was made for Shinobi Tactics. That is what the [MIT License](LICENSE) is for, and you do not have to ask.

- The license covers **our own work only**. It gives nobody any right to Naruto, because we have none to give. See the [disclaimer](DISCLAIMER.md).
- Parts of the code come from shinobi-life and still belong to zoned2042. That project is public but has no license of its own, so ask zoned2042 about reusing those parts.
- Please keep the credits below, and please keep it free, as this is.

To change it, start with [docs/DEVELOPING.md](docs/DEVELOPING.md) for how to build and test, and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for where things are. Bug reports and pull requests are welcome.

## Credits

- **[zoned2042](https://github.com/zoned2042)** made [shinobi-life](https://github.com/zoned2042/shinobi-life), the game this one grew out of. Shinobi Tactics is a separate version, made by somebody else, that began from its public code at version 13.2. It would not exist without that work.
- **JagDastardly** leads Shinobi Tactics.
- **Masashi Kishimoto** created Naruto, and everything here that comes from it is his and his publishers'.
- Code and paper art since version 14 were made with the help of Claude, an AI model by Anthropic.
