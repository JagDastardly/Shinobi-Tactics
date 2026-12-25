# What next

Rules for what belongs in the game are in [PHILOSOPHY.md](PHILOSOPHY.md).

| Update | Theme |
|---|---|
| 20. Will of Fire (released) | What one life leaves for the next: a system for each of the eight main clans, goals over several lives, playing on as your heir, better writing, strong clans that are hunted, a life with no clan |
| Launcher, and 20.1 (released) | A program for Windows that starts the game, keeps lives as files and finds updates. Everything as one file. One more action a year for people |
| 20.5 | Outfits, hairstyles, armor for each village, and other enemies in each age |
| 21. The Scroll of Seals | One web: clans decide the culture of a village, the culture decides what it learns, and that changes its shinobi, wars, money and daily life. Trees for you, your clan and your village. New clans, and villages that begin and end for a reason |
| 22. The Mission Desk | The economy, missions that go partly right, careers, and what stays between lives |
| 23. The Five Great Nations | Treaties, what each nation wants, exams held together |
| 24. The Hidden Village | The people around you, and what they do without you |
| 25. Battle Formation | How fights are won: other goals on a field, buildings to defend, enemy squads that work together |

## Built in 20, and used fully in 21: genes

Everybody has two of everything and hands on one of the two (core/genes.js, core/kin.js, tools/genes.mjs). In 20 this decides skin, hair, eyes, curls, height, build and features. It already stores the releases and the bloodline of both parents, and a bloodline from the other parent can show or be carried. Still to decide for 21:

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

It needs the unlocks from 21 and the mission goals from 22.

## To talk about first: desktop and phone

The game is made for a desktop screen, and that stays the first goal. On a phone it fits and can be played, but it is the same pages in one narrow column. Before any work goes into a phone version, these have to be answered:

- Is a phone version meant for playing, or for looking at a life and doing one year? The second is much smaller.
- The fights on a board need a large picture. Would a phone only have duels and automatic fights?
- One set of pages that rearranges itself, or two sets of pages for the same rules? The rules do not know anything about the screen, so both are possible. Two sets are twice the work for every later update.
- Installed like an app or opened in a browser, and how does a save get from one to the other?

Until then: every page is designed at 1240 points and wider, and checked at 390 only for being cut off or impossible to press.

## Decided about missions and maps

- In 20, the goal of a fight belongs to its mission. Before, one of four was picked at random.
- Destroying things waits for 22: only people can be attacked today, so objects need health and somebody who guards them.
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
