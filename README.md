# Shinobi Tactics

**A free, fan-made life simulator set in a world inspired by Naruto.** You live one shinobi life, one year at a time, and then hand it on to your children.

> **This is an unofficial fan project.** I do not own Naruto or anything that belongs to it, and this project is not affiliated with or endorsed by the people who do. It is free, it earns nothing, and it is made for fun. Please read the [disclaimer](DISCLAIMER.md), and support the official releases.

![Shinobi Tactics, Update 21: Clans and Cultures. People from six lands stand in front of their country, with the marks of their clans above them](docs/screens/clans-and-cultures.jpg)

## Play

**[Download the game](https://github.com/JagDastardly/Shinobi-Tactics/raw/main/download/Shinobi-Tactics-21.1.zip)**, unzip it, and open `index.html` in a browser. There is nothing to install, and it works without the internet.

The green **Code** button and **Download ZIP** work as well, and give you the source code too. Your lives are saved in that browser and nowhere else, so press **Save everything as a file** in the main menu now and then.

### The launcher for Windows

The launcher is not available at the moment. On December 26, 2026, an antivirus program reported version 1.6 as a virus, so it was taken down. The file that was here is, down to the last byte, the one that the source code in [launcher/](launcher) makes. It comes back when it has a signature that Windows can check.

- **If your antivirus reports it, delete the launcher** and do not make an exception.
- **Your lives are safe.** They are files in **Documents, Shinobi Tactics, Lives**, and deleting the launcher does not touch them.
- **To go on without it,** download the game above, press **Bring in a file** in the main menu, and choose `Life 1.json`, then `Life 2.json` and so on. Keep the file `Points, clothes and options.json`. The game cannot read that one on its own yet, but the next launcher can.

## New in Update 21: Clans and Cultures

Every village has its own way of life now, and what happens in the world has a reason that you can look up.

- **Eleven cultures.** What a village cares about, how children grow up, what people wear, and a festival. In a new life, strangers look like where they live.
- **Villages can change.** What a village cares about follows from its clans, its Kage, its council and you. A kind village can become a hard one, and the other way round.
- **Trees for every clan, skill, release and profession.** You practice a step a little every year, and each one is something new that you can do. In a fight, its name and a sign show what it does.
- **Raising children matters.** There are eight ways of teaching, 24 events with your children, and steps that they learn from you.
- **Contracts with two sides.** As a Jonin you lead three students through other countries, as the defenders of somebody or as the attackers.
- **A road with places and people.** A feud, a war, a bad harvest or somebody you once helped can be waiting there.
- **Discoveries.** Villages work on questions that have more than one answer, so two worlds do not end up the same.
- **Assassins, and attacks on your house.** There is always a sign first, and a decision.
- **Strong enemies have a plan,** and ten new battlefields fit the size of the mission.

**New in 21.1: Your Worlds.** On the main menu you can make clans, villages and whole worlds of your own, and begin a life in them.

![The world editor: a map with two new villages, and a sentence that says what is different in this world](docs/screens/your-worlds.jpg)

Lives from older versions still open, and everybody in them keeps their face. The full list is in the game, under **Changelog** on the main menu.

| Life in a village | A contract on the road |
|---|---|
| ![Seven people from Konohagakure in front of its forest, and what the village cares about](docs/screens/culture.jpg) | ![The second day of a journey: a shrine on a hill, three students, and a wedding on the road](docs/screens/contract.jpg) |
| **The tree of a clan** | **What the villages have learned** |
| ![The scroll with the steps of the Nara](docs/screens/trees.jpg) | ![Eight fields, and what Konohagakure has found out in medicine](docs/screens/discoveries.jpg) |

![A large battlefield between rice terraces. A shield and a strip of paper show that somebody is protected](docs/screens/terraces.jpg)

### From Update 20: Will of Fire

What you do with your clan and your family goes on after you.

| Your clan, and what it asks of you this year | Whom your children take after |
|---|---|
| ![The Clan tab of a Nara, with the decision of the year](docs/screens/clan-21.jpg) | ![A family tree with parents, a husband and three children](docs/screens/family-tree-21.jpg) |
| **Choosing a clan** | **The end of a life** |
| ![The clan step of the new character screen](docs/screens/choose-clan-21.jpg) | ![Who somebody was, their story, and what people say about them](docs/screens/end-of-life-21.jpg) |

## What you do

![A battle in a village square, with two teammates](docs/screens/battle-21.jpg)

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
| ![Teammates, with trust and respect](docs/screens/squad-21.jpg) | ![Choosing companions](docs/screens/party-21.jpg) |
| **Six ages to be born in** | **Your village** |
| ![Choosing an age](docs/screens/ages-21.jpg) | ![Konohagakure under the Hokage Mountain](docs/screens/village-21.jpg) |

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
