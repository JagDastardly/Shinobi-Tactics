# What next

Rules for what belongs in the game are in [PHILOSOPHY.md](PHILOSOPHY.md).

| Update | Theme |
|---|---|
| 20. Will of Fire (released) | What one life leaves for the next: a system for each of the eight main clans, goals over several lives, playing on as your heir, better writing, strong clans that are hunted, a life with no clan |
| Launcher, and 20.1 (released) | A program for Windows that starts the game, keeps lives as files and finds updates. Everything as one file. One more action a year for people |
| 21. Clans and Cultures (released) | Every village has its own culture and can change. Trees for every clan, skill, release and profession, eight ways of teaching children, contracts with two sides, events on the road that have a cause, discoveries, enemies with a plan, larger battlefields |
| 22. The Hidden Village | Politics: the council as people, influence, laws and votes, becoming Kage and ruling, the money of a village, tribunal and prison. See below |
| 23. The Five Great Nations | Treaties, what each nation wants, exams held together |
| 24. The Mission Desk | People who give missions, small factions, missions that go partly right, careers, border, market and smith |
| 25. Battle Formation | How fights are won: other goals on a field, buildings to defend, enemy squads that work together. Fighting in three dimensions: see below |
| 26. What It Costs (suggested) | Tailed beasts, special eyes and other rare powers: living with one, being hunted for it, giving it up |
| 27. The first great dangers (suggested) | See below. They need nations that can work together, a village that decides, large fields, and rare powers that cost something |
| 28. Beyond the Walls (suggested) | Exile, the underworld, organisations, travel and the small villages |

## Parts that are as old as the game

Share of lines that are the same as on the day the file was first split: wars, the war room, institutions, clan wars and travel 95 to 100 of 100; the tribunal, the court, the border and strikes about 95; organisations 94; exile and missions about 85. These are the pages without people on them. From 22 on, every old page that is touched gets the same four things: somebody drawn on it who can be met again, text that says what is going on and what it costs, one choice that is remembered, and something from 21 that matters there.

| Update | Takes |
|---|---|
| 22 | Tribunal and prison, institutions, being Kage, the village page, the Chronicle |
| 23 | War room, great wars, the daimyo's court, clan wars |
| 24 | Missions, border, market and smith |
| 26 | Eyes and tailed beasts |
| 28 | Exile, the underworld, organisations, travel |

## Planned for 21, and still open

Most of the plan is in the game, and [V21.md](V21.md) says where. These parts are not. The rules and simulations for them are in `tools/proto21`.

- **More for Your Worlds.** Clans, villages and worlds of your own came with 21.1 (`core/made.js`, `systems/makers.js`, `modals/makers.jsx`). Still open: moving the villages of the story to other lands, and moving or destroying the eight clans that the story needs. For that, an event with names from the story needs a list of what has to be true, and a version without those names.
- **Peoples** who are a little more than human: toad, cat, owl and deer. The drawing is here already (`ui/figureFolk.js`) and does nothing until a look has `folk`. The genes are in folk.js: each feature is a gene of its own with two places.
- **Small clans** that are put together from six ways to fight and six ways to earn a living.
- **Grades of a clan** (tide.js). Time raises them slowly, and everything that somebody in the clan does for the first time raises them faster.
- **Trees for the villages.** They belong to the laws and customs of 22.
- **The second styles of Trader, Smith and Grower,** which need the economy.
- **All techniques written anew, and reactions between them.** They belong to the large update of combat.

## Planned for 22: politics that change what a village is

`core/ethos.js` (new in 21) keeps what every village cares about in numbers: where it began, plus its clans, plus what has moved. Contracts, temperaments of children and the page Life in the Villages read it. So far only decrees of a Kage, the hard questions of the council and the way contracts end can move it.

- The council, influence, becoming Kage and ruling, and the economy all call `move()` with the values that a decision stands for, and with the weight of whoever made it.
- A policy toward a clan is a decision like any other. If the harsh view that Tobirama had of the Uchiha becomes the policy of the village (their own quarter, their own police, being watched), Secrecy and Strength rise, Compassion falls, and what the Uchiha do follows from that. A player can push it further, or turn it around.
- Every such decision needs people who are for it and people who are against it, with names and reasons, and it needs to show up in contracts, laws, upbringing and events on the road.

## For the next round of planning: people who give missions, and small factions

Asked for by the maintainer while 21 was being built. To be placed when the roadmap is planned again (it fits The Mission Desk).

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

It needs the mission goals of The Mission Desk.

## To talk about first: desktop and phone

The game is made for a desktop screen, and that stays the first goal. On a phone it fits and can be played, but it is the same pages in one narrow column. Before any work goes into a phone version, these have to be answered:

- Is a phone version meant for playing, or for looking at a life and doing one year? The second is much smaller.
- The fights on a board need a large picture. Would a phone only have duels and automatic fights?
- One set of pages that rearranges itself, or two sets of pages for the same rules? The rules do not know anything about the screen, so both are possible. Two sets are twice the work for every later update.
- Installed like an app or opened in a browser, and how does a save get from one to the other?

Until then: every page is designed at 1240 points and wider, and checked at 390 only for being cut off or impossible to press.

## Decided about missions and maps

- In 20, the goal of a fight belongs to its mission. Before, one of four was picked at random.
- Destroying things waits for The Mission Desk: only people can be attacked today, so objects need health and somebody who guards them.
- Fields of other sizes came in 20. Getting through to the far edge brings one enemy less on a large field, because the way is longer.
- Defending a building waits for 25.

## Left out so far

1. **The book of feats.** Things to unlock across lives: clothes, masks, markings, chakra colours, more crests and eye patterns, and traits to pick at creation. Designed in V16.md section 5.
2. **Marrying your children off.** Matches are for you. Clans should be able to ask for your daughter, and you should be able to refuse.
3. **Clans at war with each other** without you in the middle of it, beyond what the feuds already do, and being asked to take a side.
4. **Clan members with something to do**: put to a building, sent on work, brought to a raid.
5. **Enemies who judge as well as they fight.** Experience should change what somebody notices, apart from how hard they hit.

## Known weak points

- Founders are a little stronger than planned.
- The late game has more to do than it did, but most of it is about the clan. Somebody with no interest in one still has a quiet time after 35.
- A long life is about half a megabyte, mostly the Chronicle. Folding deals with it; keeping less would be better.
