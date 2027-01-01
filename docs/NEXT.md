# What next

Rules for what belongs in the game are in [PHILOSOPHY.md](PHILOSOPHY.md).

| Update | Theme |
|---|---|
| 20. Will of Fire (released) | What one life leaves for the next: a system for each of the eight main clans, goals over several lives, playing on as your heir, better writing, strong clans that are hunted, a life with no clan |
| Launcher, and 20.1 (released) | A program for Windows that starts the game, keeps lives as files and finds updates. Everything as one file. One more action a year for people |
| 21. Clans and Cultures (released) | Every village has its own culture and can change. Trees for every clan, skill, release and profession, eight ways of teaching children, contracts with two sides, events on the road that have a cause, discoveries, enemies with a plan, larger battlefields |
| 22. Earning Your Place (22.0 released, see [V22.md](V22.md)) | In three parts. 22.0 The team: your Jonin takes the team on missions, evenings on the road, Chunin Exams that differ by host, century and examiner, the first commands and reports of a Chunin. 22.1 The house: money with a use at every age, a treasury for every village, building that takes years in place of a limit per life, the clan manor with rooms and furniture, changing the clan, clients, the market. 22.2 The work: promotion, Special Jonin, posts, squads for adults, the house of merchants |
| 23. The Cleansed Meridians (23.0 and 23.1, see [V23.md](V23.md)) | Everything that exists works together: people who are there in their own time and can be switched off, rivals and enemies who remember, classmates with lives of their own, working on your own character, scenes that all have a cause, and one standard for the oldest pages and texts |
| 24.0 Fresh Ink (released, see [V24.md](V24.md)) | How the game feels: a new look for large screens, techniques that do what their names say, hunts, stories for the rare powers, scenes and music |
| 24.1 The Storyteller (next) | Somebody who decides what happens next, in several types that can be chosen, as in RimWorld. The groundwork is in 24.0. See below |
| 24.x What people stumble over | Everything that is unclear, feels like a dead end or does not fit together yet, from a stream in which somebody plays 23, and from reports. Nothing else |
| 25. The Hidden Village | Politics: the council as people, influence, laws and votes, becoming Kage and ruling, the treasury of a village, tribunal and prison, small factions, trees for villages. See below |
| 26. The Five Great Nations | Treaties, what each nation wants, treaties that decide who comes to an exam, wars, the daimyo's court |
| 27. A Meridian Cleansing | See the rule below |
| 28. Battle Formation | How fights are won: other goals on a field, buildings to defend, enemy squads that work together. Fighting in three dimensions: see below |
| 29. What It Costs (suggested) | Tailed beasts, special eyes and other rare powers: living with one, being hunted for it, giving it up |
| 30. A Meridian Cleansing | |
| 31. The first great dangers (suggested) | See below. They need nations that can work together, a village that decides, large fields, and rare powers that cost something |
| 32. Beyond the Walls (suggested) | Living as a missing-nin as a way to play of its own, from birth if one wants to (see below), the underworld, organizations, travel and the small villages |
| 33. A Meridian Cleansing | |

**The rule: after every two updates with new content comes a Meridian Cleansing.** It adds no new part of the world. It asks of everything that exists: does it still follow [PHILOSOPHY.md](PHILOSOPHY.md)? Does it have a cause, and does something follow from it? Does it look like the newest page? Does its text follow [WRITING.md](WRITING.md)? Whatever fails gets repaired, joined with something else, or removed. The two updates before it are measured with whole simulated lives, and what players reported is worked through.

## 23: The Cleansed Meridians

No new country and no new war. The oldest systems got what the newest ones have, and what they lacked to work together was added. What is in the game and where it is stands in [V23.md](V23.md), with a table of every old system: what causes it, what it knows, and what it leaves behind.

What 23 leaves for later updates to use:

- **People who exist.** `ask("castFor", c, {...})` finds somebody for a part, `castFate` does something to them that is true everywhere. New systems use these two before they make up a name.
- **The web of ties** (`core/web.js`): who is a friend, a lover, a rival or an enemy of whom, since when and why, and how much of it the player knows.
- **Friction with reasons** (`world/friction.js`): `press(c, a, b, n, why)` makes two villages angrier with each other, and the reason can be read by everybody.
- **A leaning that moves** (`moved(c, key, n, why)`): everything that a player does can say something about who they are. The Inner Mind, answers, relatives and examiners read it.
- **Scenes that find their own beginning** (`queueScene`, `systems/moments.js`): a scene names what has to be true, and is not played when it is not.
- **One year for anybody** (`year1` in `systems/peers.js`): classmates, students and the people of a clan live by the same rules, and whoever needs people who go on living can use them.
- **A way back** (`systems/second.js`): prison, regret, and somebody who gives their word. A village that decides together can use the same steps.
- **Worlds that say what is true in them**: who exists, whether the wars of the story happen, which clan lives where, and whose customs a village has. All of it is data, so a world can be handed on as a file.

Still open from 23:

- The Iron Vault and the war room work with the rest, and still look like tables. They belong to 25 and 26.
- Villages of the story are always there in a world of your own. Leaving some of them out, or putting your own in their place, comes with the work on worlds.
- An organization of your own does its work by itself. Sending somebody of it on a certain task, a house that can be seen, and quarrels with other groups over the same road belong to the work on small factions.
- What an own clan can do in a fight is measured with `tools/ownclans.mjs`. Whatever is added to `data/powers.js` has to be measured there.

## 24.1: The Storyteller

What is there: every scene goes through one gate (`queueScene`), every kind of scene says what it is (`data/sceneTags.js`), the last forty scenes of a life are written down (`c.told`), and `pressure(c)` says how much a life has had to carry. `data/tellers.js` has five entries: nobody, one who raises the pressure until something breaks, one with long quiet years, one who leaves it to luck, and one who stays with the same people. `systems/storyteller.js` chooses once a year, and can say why. To try one: `localStorage.setItem("shinobiLife.dev", "teller")`, load the page again, and choose in the box at the lower left.

What is missing:

1. **A page on which one is chosen**, for a new life and for one that goes on, and texts for it. "Nobody" stays, and stays the usual one until the others are better.
2. **More than scenes.** Wars, attacks, illnesses and what the village decides still happen by their own dice. A storyteller should be able to ask for one of them, or to hold it back.
3. **Something that he can make himself.** The memories are the first scenes made entirely from parts (`systems/tales.js`). The same tool can put together a rumor, a visit or a threat from what has happened in this life.
4. **Numbers from real lives.** `tests/storyteller.cjs` compares them over lives in which every question is answered. How they feel has to be played.

## A way to play of its own: missing-nin

Today somebody who leaves a village goes on with a life that is mostly missing things. It is going to be a way to play of its own: harder, without a safe place, and with more freedom. This is what has been decided about it so far.

- **One can be born into it.** Somebody whose parents are both missing-nin is born without a village, without an Academy and without papers. Whoever grows up like that is treated as a criminal from the beginning, and it is harder than any other childhood.
- **Training is worth more there.** It is more dangerous, and what somebody learns on their own on the road is worth more than a lesson. The small games have places of their own for it, which follow from the country in which somebody is at the moment (`train/places.js`).
- **There can be a way in.** If the parents die, a town or a village can take the child in. That is an event with a reason, not a button.
- **It is a life on the road,** in the way of the wandering adventurers in large strategy games: a camp, people who travel with you, contracts, a name that grows, and no land.
- **Contracts have two sides.** They work for a village or against one, and the other side remembers it.
- **Somebody is always looking.** Hunter-nin come for a reason, as they do now, and more often the larger the name is.
- **Nothing is simply for sale.** Black markets, and ways into villages in which one is not allowed to be: in another shape, at night, or with help from inside.

What it can build on: the Road and its places (`data/wilds.js`), hunts and what makes somebody dangerous (`systems/hunt.js`, `data/spikes.js`), the twelve ways of the hunter-nin (`data/hunterWays.js`), work without a village (`systems/darkCalls.js`), prices and rooms (`systems/price.js`), the Transformation Jutsu in a fight (`tactics/guise.js`), clothes and masks (`data/outfits.js`, `data/masks.js`).

What it needs first: a year that is not built around a village. Much of what happens in a year still asks `c.village`, and answers with the village somebody has left.

## Weak spots found while 24.0 was checked

Ranked by how much a player notices. Each of them has something in the game already that it can be connected with. `npm run stages` counts how much comes by itself at each time of a life.

1. **War is played on tables.** The war room and the great wars have about 140 KB of rules and hardly any people. The war room is eleven tabs with lines, will and exhaustion in numbers, and a map in the old look. The new scenes of battles, hunts and first battles stop at its door.
2. **Being Kage is still mostly buttons that move a number.** Hosting the Chunin Exams brings money and standing, and no exam takes place, although the game has one. Pardoning somebody has no person in it. Assigning squads, buildings, and Defense and Morale change little that anybody can meet. Of what comes to a Kage by itself, one question in eight is about being Kage.
3. **The life of a missing-nin is the thinnest one.** Apart from hunts, something comes by itself every second year (0.6 questions a year; a Jonin has 1.3), of 28 kinds where a Jonin has more than 60, and almost none of it is about living without a village. The way home is a roll of the dice.
4. **The council is decoration.** Its members have opinions that are shown once, and the twelve posts do not decide anything. This is the first thing for 25.
5. **Border patrols and the duties of a rank** are used every year, and end in a sentence and a number. They have neither a face nor a consequence. Training has faces now, and the daimyo's seat has both.
6. **The Iron Scales and the Iron Vault stand alone.** About 230 KB of rules, a book of rules with 15,000 letters, and hardly a line that other parts of the game read.
7. **Attacks on a village** are a list with "Damage +16". Whoever burns an Academy meets nobody there.
8. **Nothing belongs to old age.** From 55 on everything that comes by itself is what a Jonin of 40 gets as well.
9. **Only the Sharingan has awakenings with a reason of their own.** The Byakugan, a Rinnegan, a bloodline that shows for the first time and Sage Mode have their scenes, but not yet several ways, memories, and people that they are about.
10. **What happens at the moment somebody falls is only known on the field.** A duel, a war and a raid decide it afterward, the old way.
11. **Enemies do not awaken anything.** Somebody whose brother you have killed in front of them stays the same person in that fight.
12. **Nobody but the player learns to use their eyes against mist** or prepares for it. Whoever has fought you before could bring wind.
13. **Leaving a village quietly, retirement, and serving the clan you were born into** have texts that promise more than happens.
14. **Numbers where the rule is grades.** The scroll shop ("tier 1, power 27, 11 chakra"), the duties, the war and the attacks on a village.
15. **Two scenes a year are often used up by the same few stories.** A long story of a teammate can take one of the two places for years if nobody answers it. The storyteller is the answer to that.
16. **Only the nine people of your street are looked after like this.** The people at the court, in the council and at the tribunal have names and opinions, but no families and no past that anybody tells.

## What is left of the code from before Update 14

Measured with `git blame` against the last version before it: about a ninth of the code has not been touched since. In an ordinary year one line in twelve that is read comes from it, and half of these lines are about war.

| Part | Untouched | What it does not know |
|---|---|---|
| War: war room, great wars, battles of a war (`war/`) | 60 % | Who the people in it are, what they remember, and everything in `castFor`, `remember` and `moved` |
| Wars between clans (`clans/clanwar.js`) | 78 % | The same |
| Ruling, hosting, promoting (`actions/village.js`) | 45 % | The Chunin Exams, the council, the school |
| The turn of the year (`actions/lifecycle.js`) | 53 % | The storyteller: most of what happens here has dice of its own |
| The end of a fight (`actions/battleOutcome.js`) | 51 % | What the field knows about the moment somebody falls |
| Tribunal and prison (`law/`) | 36 %, the vault 59 % | Nearly everything outside of itself |
| Training (`actions/training.js`) | 36 % | Teachers, students, places, and what somebody is like |

Four things in the way it is built come from that time, and each of them costs something in every update:

- **Two kinds of people.** Those of the story are names in a list (`NAMED`), everybody else is a person with memories. Code that was written for one of them forgets the other. This was the reason why a fight against a captured Kage could begin again and again.
- **Two ways to fight.** The classic duel and the field have rules of their own, and every technique, trait and ending has to be made for both.
- **One number for what everybody thinks.** Standing and infamy are changed in more than 500 places. Who thinks it, and why, is only known where a newer system asks.
- **The old look and the new one** are two sets of pages that both have to be kept alive. A decision is needed for how long.

## Ideas from the last review of 24.0

- **A chance to help before somebody goes down.** When a teammate is about to fall, you get one move to reach them. What happens to them then follows from what you did.
- **Orders for a whole group of Shadow Clones**, so that ten of them do not need ten turns of your attention.
- **Rivals who remember how you fight.** The second time, they are prepared for what you did the first time.
- **Who knows what.** A name in the Bingo Book should need somebody who has seen the deed.
- **One rematch that shows it.** A hunter-nin who has seen how you got away brings somebody whose wind clears the mist, or watches the far bank of the river. Only whoever has really used the mist or the river meets that. `systems/hunters.js` knows who has been there before, and `omen` in `data/hunterWays.js` is the place where it can be noticed.
- **Whom do you mean?** What one does once a year with somebody close, such as a private lesson, lending money or painting a portrait, still picks somebody by itself (`plainly` in `systems/trees.js`). It should ask.
- **Act First and Look Ahead** both make you the first one to act. Look Ahead also tells you what every enemy is planning. Whoever owns both gets nothing more out of it: letting one of your side stand somewhere else before the fight begins would be something of its own.
- **What a power on the road costs in time.** A gift for whoever has left can come on the first night. One that comes from years alone should need those years.
- **More places for people without a village.** The cave (`ui/hideout.js`) is the same in every country except for what is outside. A house on stilts in the marsh or a room under a town would be others.
- **When your own child is born** there is only a line of text. `ui/newborn.js` can draw somebody who holds a newborn, in every pose and picture.

## 24.x: what people stumble over

After 23 somebody plays the game in front of others, and the maintainer watches. 24 is made of what is seen there, of what players write, and of nothing else: whatever is unclear, whatever feels like a dead end, and whatever does not fit together yet. The updates that are planned below keep their order.

## Parts that are as old as the game

Share of lines that are the same as on the day the file was first split: wars, the war room, institutions, clan wars and travel 95 to 100 of 100; the tribunal, the court, the border and strikes about 95; organizations 94; exile and missions about 85. These are the pages without people on them. From 22 on, every old page that is touched gets the same four things: somebody drawn on it who can be met again, text that says what is going on and what it costs, one choice that is remembered, and something from 21 that matters there.

| Update | Takes |
|---|---|
| 22 | The Chunin Exams, the sensei, mission desk and duties, jobs, border, market and smith, the compound, squads |
| 23 | How the Bingo Book, the mission board, people, training, the dossier, the world and the law look and read |
| 25 | Institutions, being Kage, the village page, the Chronicle, and what the tribunal and the prison do |
| 26 | War room, great wars, the daimyo's court, clan wars |
| 29 | Eyes and tailed beasts |
| 32 | Exile, the underworld, organizations, travel |


## 22: one language for character, money and things

From the economy and trait review. Six leanings (Courage, Kindness, Trust, Thrift, Curiosity, Patience) are shared by temperaments, villages, childhood, answers, prices, relatives, craftsmen and examiners. A button says in a word whether an answer is like you and why. The number stays hidden. Old lives need no change: the 12 temperaments get their leanings from a table.

Rules for the economy: every price has a cause that can be read; everything bought or made can turn up again; every material has a second use outside battle; no purchase is only a number; price and worth fit together (prices move, strength does not); a year can still end with one press and interrupts twice at most.

Everything belongs to one loop: something happens, it changes who you are, people find out, they act on it, and something remains. A new system replaces an old one or gives something to at least two others. If it does neither, it is left out.

**Pasts and memory.** One record of a life in place of three (facts, marks, Chronicle). Several pasts follow from it. Who knows what is worked out from how large a thing was, how long ago, how well known you are and how clever the other person is (`core/known.js`, tested, not connected yet).

**Genin years are a frame that every village fills:** whom you are given, how you are measured, who teaches you, which custom stays with you, and how you can get out. Konohagakure and Kirigakure come first. In Kirigakure nobody gives you a team. A public slate ranks every Genin, you can challenge those who stand close to you, a fight to the death needs both signatures, whoever loses is marked with an X by custom, and a teacher takes you only when there is a reason. It is cruel through rules, fear and choices. There is always more than one way through it, and nothing gory is shown.

Seventeen topics have two or three playable designs. The maintainer chooses before anything is built.

## Planned for 21, and still open

Most of the plan is in the game, and [V21.md](V21.md) says where. These parts are not. The rules and simulations for them are in `tools/proto21`.

- **More for Your Worlds.** Clans, villages and worlds of your own came with 21.1 (`core/made.js`, `systems/makers.js`, `modals/makers.jsx`). Still open: moving the villages of the story to other lands, and moving or destroying the eight clans that the story needs. For that, an event with names from the story needs a list of what has to be true, and a version without those names.
- **Peoples** who are a little more than human: toad, cat, owl and deer. The drawing is here already (`ui/figureFolk.js`) and does nothing until a look has `folk`. The genes are in folk.js: each feature is a gene of its own with two places.
- **Small clans** that are put together from six ways to fight and six ways to earn a living.
- **Grades of a clan** (tide.js). Time raises them slowly, and everything that somebody in the clan does for the first time raises them faster.
- **Trees for the villages.** They belong to the laws and customs of 25.
- **The second styles of Trader, Smith and Grower,** which need the economy.
- **All techniques written anew, and reactions between them.** They belong to the large update of combat.

## Planned for 25: politics that change what a village is

`core/ethos.js` (new in 21) keeps what every village cares about in numbers: where it began, plus its clans, plus what has moved. Contracts, temperaments of children and the page Life in the Villages read it. So far only decrees of a Kage, the hard questions of the council and the way contracts end can move it.

- The council, influence, becoming Kage and ruling, and the economy all call `move()` with the values that a decision stands for, and with the weight of whoever made it.
- A policy toward a clan is a decision like any other. If the harsh view that Tobirama had of the Uchiha becomes the policy of the village (their own quarter, their own police, being watched), Secrecy and Strength rise, Compassion falls, and what the Uchiha do follows from that. A player can push it further, or turn it around.
- Every such decision needs people who are for it and people who are against it, with names and reasons, and it needs to show up in contracts, laws, upbringing and events on the road.

## For the next round of planning: people who give missions, and small factions

Asked for by the maintainer while 21 was being built. To be placed when the roadmap is planned again (the people in 22, the factions in 25).

- **People who give missions.** Every contract comes from somebody with a name, a reason, money and a memory. They age, get richer or poorer, fall out with somebody, retire and die, and somebody else takes over. How you ended the last contract decides whether they come back, what they offer and whom they tell about you.
- **Small factions.** Guilds, merchants' houses, temples, gangs, families of smiths, a circle of officers. A handful of people with one goal, one rule that they do not break, friends and enemies. They grow and disappear by what happens in the country, and by what you do for them or against them.
- **What 21 has for it already.** `data/contracts.js`: each target has somebody who has paid (`foe`) and relatives (`kin`), so far only as sentences. `c.journeys` remembers every contract and how it ended, `c.road` whom you beat or helped. `core/ethos.js` says which contracts a village takes. The first step is to turn `foe` into a person who is kept in the world.

## Later: fighting in three dimensions

Asked for by the maintainer for the next large update of combat, not for 21. It needs prototypes first, because it has to look as good as it plays.

- **Standing on things.** Treetops, pillars, roofs and rocks as places to jump onto, with a longer reach and a better view from there, and a fall when somebody breaks them.
- **In the air.** Wind, birds, sand, puppets and large animals carry people above the field. What can reach them there, and what it costs to stay.
- **Chakra under your feet.** Walking on water and up walls costs a little chakra every turn, and the control of it is something one can be good at.
- **Auras.** Techniques that surround a person with chakra are drawn around the figure, and change what the tiles next to it do.
- **What 21 has for it already.** Every tile has a height (`h`), and people have a jump. Raised tiles come down again (`wall` in tactics/battle.js). Sixteen by sixteen fields leave room to set something up (tactics/maps.js). Lift Off, Shape the Ground and the wall steps are the first techniques that use height (tactics/steps.js, `aloft`, `raise`). Still missing: a height of the person above the tile, drawn and counted; standing on props, which are walls to the rules now; and an upkeep of chakra per turn.

## Worlds that can be set up

Asked for by the maintainer. No number yet. The point is that a player decides what kind of world a life begins in, and that a completely different world can be loaded as data.

- **What exists.** People of the story can be there, only its Kage, or nobody. Clans can live elsewhere or be gone. Own clans and villages can be part of a world (`core/made.js`, `systems/makers.js`).
- **Events of the story** get a page of their own: each one with its year, the people and places it needs, and what follows from it. The entries in `HISTORIC` (world/kagelines.js) say since 23 whom (`who`) and which villages (`at`) they need, and are told differently or left out when somebody is missing. The four great wars still follow their years. It can happen, not happen, or happen at another time. An event whose people do not exist finds somebody else for the part, or is left out, and what depends on it is told differently.
- **Dangers.** What a world is afraid of, and how much: beasts, hunters of bloodlines, organizations, hunger, cruel laws, wars. Every danger has a cause in the world, signs that can be seen before it comes, and several ways to meet it.
- **Crises.** How often they come, how large they become, and whether they are known before. Never as a punishment for being good at something (see *Later: great dangers*).
- **A world as a file.** Calendar, ages, villages, clans, people, offices, events and dangers are one set of data. The world of the series is the first of these sets, and another one can stand beside it without touching a rule. What has to come first: no rule asks for one person by name, and every event says what it needs.

## Later: great dangers

None of this has a date. `systems/strains.js` keeps eight numbers for each world, which nothing shows and nothing uses. When they are built: they grow out of what happened in this world, have signs 10 to 20 years before, at least four kinds of answers, an aftermath that can be played, can be switched off for a world, come at most once in about 150 years, and are never the price for being good at something.

## Built in 20: genes

Everybody has two of everything and hands on one of the two (core/genes.js, core/kin.js, tools/genes.mjs). In 20 this decides skin, hair, eyes, curls, height, build and features. It already stores the releases and the bloodline of both parents, and a bloodline from the other parent can show or be carried. Still to decide:

1. Which bloodlines are dominant when somebody has two. The place for it is `rank` in data/bloodlines.js. In the story most people only ever have one.
2. Which pairs mix, what comes out, and how likely it is. The place is `MIXES` in the same file. An entry with `secret` is not mentioned anywhere until it has happened.
3. Whether releases are handed on through the same two places instead of by weight.
4. Whether abilities of a clan (the shadow of the Nara, the sealing of the Uzumaki) can be learned by half of the clan, and at what cost.
5. What a clan thinks of a child whose blood is mixed.

## Reported by players after 20

- **Bigger fields for team fights.** Done in 20: six large fields for squads, two medium ones and three small ones, up to 14 by 14.
- **Too few People actions.** Done in 20.1. A Genin had one for about five people, a Jonin with a family three for about nine, and a missing-nin none. Everybody from Genin on has one more now, and what others teach you counts twice a year at most, so that nobody gets stronger from it (`tests/v201.cjs`).
- **More outfits and hairstyles.** See the wardrobe and the outfit sheet below.

## Later, without a number yet

- **More than one goal for each clan.** A clan has one goal now, and a determined family can finish it in a few lives, or in one. Each clan should have several that belong together, more than fit into one life, so that you choose which one your family works on and later lives still have something to do.
- **Hair and features that belong to a people.** Each clan gets a small set of cuts and features that turn up more often in it, and a clan that you found chooses its own. The genes are ready for it (`core/genes.js`).
- **The wider family, for more than looking.** Uncles, cousins and in-laws can be seen in the family tree since 20. They could be asked for help, marry, quarrel and inherit.
- **The wardrobe.** Clothes that are handed down, shelves for each layer, looks that only one clan can be born with, and eight worn things with an effect were planned for 20 and moved here, because they need the outfit sheet below first.
- **Appearances that look like the story.** People who are drawn at random should wear what somebody in this world would wear: flak vests, high collars, mesh, sashes, clan robes, village colors, plain clothes for people who are not shinobi. Now a random person can end up in any mix of parts. How it will be worked out: a sheet of outfits is drawn first and shown to the designer, who marks the good and the bad ones. The good ones become sets with a village, an era, a rank and a clan, and random people are dressed from the sets with small changes, instead of from single parts. No costume of a character from the story is copied.

**Challenges.** The character creation page gets a rework, and lives with a story of their own move out of it to a tab of their own.

- Challenge lives start with something missing, such as a merchant who knows no ninjutsu (after a rework of trade).
- People from the histories are unlocked. You play the events of their life, and can keep to what happened or change it, with branches and several endings.
- Playing one unlocks things for other lives: gear, stories, hidden techniques.

It needs the clients of 22 and the goals of 28.

## To talk about first: desktop and phone

The game is made for a desktop screen, and that stays the first goal. On a phone it fits and can be played, but it is the same pages in one narrow column. Before any work goes into a phone version, these have to be answered:

- Is a phone version meant for playing, or for looking at a life and doing one year? The second is much smaller.
- The fights on a board need a large picture. Would a phone only have duels and automatic fights?
- One set of pages that rearranges itself, or two sets of pages for the same rules? The rules do not know anything about the screen, so both are possible. Two sets are twice the work for every later update.
- Installed like an app or opened in a browser, and how does a save get from one to the other?

Until then: every page is designed at 1240 points and wider, and checked at 390 only for being cut off or impossible to press.

## Exams, hunters and scenes (ground laid for 22, and what is still to come)

- `core/lean.js`: the six leanings of temperaments and values. `core/examMaker.js` puts an exam together from `data/examParts.js` (twelve values, 36 parts, a rule and a judge each) and `data/examClans.js` (a post for every clan). It looks at what a village cares about today and knows no village by name, so changed and made villages work. New parts: `deal(text)`.
- The spread by temperament is too wide (19 to 72 in 100 promoted if somebody answers like themselves). The preparation with the sensei has to bring it closer together.
- The hunter-nin are in the game since 24.0 (`systems/hunters.js`, `data/hunterWays.js`). What the ground is ready for, and what is still to come:
  - **Villages of your own.** `hunt: { way, n, mk }` in a design says how their hunters work, what they are called and what their mask looks like. Next: a trick and a scene that are put together from parts, in place of one of the twelve.
  - **Villages that are founded during a life** borrow the hunters of the village they come from. Next: founding a corps is a decision, with somebody of yours who leads it.
  - **Clans.** `tables()` and `onVillage()` in `core/made.js` are the pattern: a table that has an entry for every village or clan, and a function that fills in what a new one lacks. A clan of your own could send people after its runaways in the same way, with its crest on the mask.
  - **More for whoever wears the mask:** a partner, a target who turns out to be right, and an old hunter whose mask you take over.
- `ui/sceneMaker.js`: large pictures from country, place, time, weather, things and people. `data/examScenes.js` has one line for every part of an exam. Since 23 decisions, missions and the end of a life use it as well (`data/decisionPics.js`, `data/missionPics.js`). The council and the war room come next. People, places and things can be exchanged freely.
- Everything generated has a cause that is already in this life, and picture and text come from the same facts. Names of tabs, scenes and parts say what is behind them.
- Faces: women and men take theirs from the same list today. Directions for new parts, eyes that show a dojutsu as a whole circle, twelve haircuts and colors for the Toad people are a prototype on another branch. Nothing is decided.
- Genetics: `core/genesMore.js` adds beards, ears, dojutsu of a founded clan and Toad people beside the old genes, in the same way (two of everything). `data/forms.js: finish()` runs after `express()` and is not inherited. `tests/genlines.cjs` follows families over five generations.
- Seals on the eyes: `data/eyeSeals.js`. The one of the Hyuga is connected since 23: nobody can take the eyes of somebody from the branch house (`sealedEyes` in `systems/graft.js`). Any other clan with a dojutsu can work toward one, as a project of the family (22.1).
- Suggestions on the main page (22.0): `data/wishes.js` has one line for everything that can be suggested, `core/suggest.js` chooses three, `systems/suggestFacts.js` reads a life. The pointer of the tutorial (`ui/tour.jsx`) shows the way. Every new feature adds its line.
- Time: a year covers 80 to 100 percent of what asks for it. One more action a year that can be used for training breaks the limits of `tools/growth.mjs` (grade A for 40 in 100 instead of 3). New features share time with what exists: an exam preparation is a training, a post replaces a mission.
- Makers later: how houses are built, a landmark, and a sign of the clan that appears in scenes.
- Every release: all suites, random clicks, old saves, pictures of every page, every new piece on every people, and one group of jutsu gets a better look.

## Decided about missions and maps

- In 20, the goal of a fight belongs to its mission. Before, one of four was picked at random.
- Destroying things waits for 28: only people can be attacked today, so objects need health and somebody who guards them.
- Fields of other sizes came in 20. Getting through to the far edge brings one enemy less on a large field, because the way is longer.
- Defending a building waits for 28.

## Left out so far

1. **The book of feats.** Things to unlock across lives: clothes, masks, markings, chakra colors, more crests and eye patterns, and traits to pick at creation. Designed in V16.md section 5.
2. **Marrying your children off.** Matches are for you. Clans should be able to ask for your daughter, and you should be able to refuse.
3. **Clans at war with each other** without you in the middle of it, beyond what the feuds already do, and being asked to take a side.
4. **Clan members with something to do**: put to a building, sent on work, brought to a raid.
5. **Enemies who judge as well as they fight.** Experience should change what somebody notices, apart from how hard they hit.

## Known weak points

- Founders are a little stronger than planned.
- The late game has more to do than it did, but most of it is about the clan. Somebody with no interest in one still has a quiet time after 35.
- A life of seventy years is about 450 KB, a quarter of it the Chronicle. Folding deals with it. Keeping less would be better.
