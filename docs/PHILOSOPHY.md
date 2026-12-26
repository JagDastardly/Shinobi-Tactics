# Design philosophy

Shinobi Tactics is a life in the shinobi world. You are born, grow up, choose what to be good at and who to stand beside, and die. Then somebody in your family takes over. This page is for settling what belongs in the game and what does not.

## The rules

1. **It is a life sim before it is a fighting game.** Friends, work, home and grudges matter as much as fights. You can finish a good life without fighting anybody.
2. **Everybody has a life of their own.** Other people marry, quarrel, get promoted and die whether or not you take part. What they say to you depends on who they are and what happened between you.
3. **You can use it after one sentence.** If something needs two sentences or a new word before you can use it, it is not finished. Depth comes from two things that already exist affecting each other. A new page replaces an old one or folds it away.
4. **Strength is earned, and high grades are rare.** Work, teachers and a clan make somebody strong. The table below says how strong. How strong somebody can be goes with their age: S from 17, SS from 19, SSS from 21. A child who gets there sooner is close to unheard of, needs several rare things at once, and is news in every village.
5. **Destiny is a hidden score you are born with.** It changes chance, and it decides who can look for the rarest powers. It never limits skills, rank or family. Somebody who looks for a special power usually finds one or two in a life. Somebody who does not usually has none.
6. **Families pass on choices.** A finished life opens stories, ways to start, techniques and teachers for the next one. Nothing you unlock raises how high a skill can go. Only the clan itself does that, slowly, over generations.
7. **The writing says what happened.** A line reports something true and stops. It does not say that a moment matters or how to feel about it. The voice is serious and plain. It uses whole sentences, explains a fact that is not obvious, and does not try to sound dramatic. A person in the game can be funny, and the narrator is not. WRITING.md has the details.
8. **Danger is warned of, shown and chosen.** An event never hurts your family without a warning first. The chance on a button is the chance that is rolled.
9. **It fits the source.** Clans, techniques, ranks and history are looked up before they are used, and new things must fit beside them. Characters, costumes and eye patterns are not copied.
10. **It is all drawn as cut paper.** People, clothes, beasts and places are drawn by code in one style.
11. **You play at your own pace.** You can rush through a life or spend an hour on one year, and the game never decides which. A year can always be ended with one press, and it interrupts you twice at most. There is always more to read and do for somebody who wants to stay. A first life is a full game. What later lives open is different, and not better.
12. **Old lives keep working.** Every old save opens and plays on. When a change takes something away, it says so and gives something in return.
13. **It is tested before it is kept.** Rules are run through simulated lives. Screens are shown to somebody who has never seen the game, and are redone if that person cannot say what they are for.

## Stories that grow out of causes, in the words of the maintainer

> "We want everything tying together so every aspect of this game creates believeable procedural stories rather than just outputting random nonsense."

This is where the whole game is going, and no single update finishes it. Every new system is measured by it.

- **Nothing happens without a cause that the game already knows.** An event looks for its reason in this life first: a feud and what it is about, a debt, a war, a shortage, what a country cares about, somebody you once helped or beat, how you treat your own people. If there is no reason, there is no event. Chance only decides which of the things that could happen does.
- **The cause is in the text.** Who, why, since when. "They have recognized Shikori, because the Nara and the Kamizuru have been in a feud since 981" is a story. "You are attacked by strangers" is noise.
- **People have business of their own.** A clan with an old score does not care about your mission. It uses the day on which one of you is outside the walls.
- **Everything leaves something behind that later events can find.** A fight on a road is remembered by a family, a gift by a town. Write it down as a fact, with names and a year, so that another system can use it. An heir inherits these facts too.
- **Places are somewhere.** A road goes through a real country, with its land, its laws, its culture and what it is short of this year.
- **Villages, clans and countries are made of what happened to them.** What a village does follows from what it cares about now, and that comes from its clans, its politics and the people with influence. It never follows from its name. Konohagakure can become cruel, and Kirigakure can become kind, if somebody works on it for long enough.
- **The next system does not start from nothing.** Before building something new, look for what already knows part of the answer (`clanRel`, `vendettas`, `world.lands`, `ethos`, `road`, `journeys`, the Chronicle), and use that.

A question to ask of every event: could the player explain to a friend why this happened, and what it could lead to?

## Intuitive depth, in the words of the maintainer

This is the measure for everything else on this page. Where a rule above seems to ask for less, this comes first.

> "We want to make sure this is extensive in features and testing so that everything is quality assured and feels replayable without always turning out the same. Replayability, meta progression, and immersion are all important under the intuitive depth philosophy. Intuitive means it makes sense how to navigate things and that everything is clear on a first read with no vagueness (without sacrificing some mystique and hidden numbers and whatnot), but depth means that the systems shouldn't be pruned just because there's too much, but rather because something doesn't belong or add anything. We always want to prioritize the depth, interactivity, and interconnected nature of mechanics. If something feels like sensory overload or too much information, rather than cutting we need to see how we're presenting it and if that can be optimized without cutting the content unless it truly doesn't belong."

What follows from it:

- **Too much on a screen is a question of order, not of amount.** First what matters now, then what could come next, then everything. Nothing is cut because a list is long.
- **Cut only what does not belong:** it changes nothing, it repeats something else, or nothing else in the game touches it.
- **Every new thing touches at least two others** that exist already.
- **Two lives with the same start must be able to end differently,** and the reasons can be read afterwards.
- **Hidden is allowed, vague is not.** A number, a chance or a secret can be hidden. A sentence that nobody can understand cannot stay.
- **Fresh readers see it before the maintainer does,** and measured runs come before both.

## How strong is strong

| Grade | Who |
|---|---|
| D, C | A child in training, a new Genin |
| B | A working shinobi with no clan |
| A | Most members of an old clan, by 40 |
| S | The best of an old clan, or the heir of a family built over many lives |
| SS | A great Kage in their prime |
| SSS | Hashirama, Madara, Naruto |

## Questions to ask before adding something

1. Which rule does it serve?
2. What is the one sentence?
3. What does it replace or fold away?
4. What will somebody do differently because of it in a normal year?
5. What does it do for somebody with no clan? In the Warring States? For somebody who never fights?
6. Does the source already have something that does this?
7. What will be measured, and what number means that it failed?

## When two rules disagree

Old saves and the player's own pace come first. After those: clear, then fair, then true to the source, then deep, then pretty.

## Things this game will not have

- Fights in real time, or fights you must play to continue.
- A second currency for something that actions, money or breakthroughs already pay for.
- Permanent bonuses that make the first life feel like a chore.
- Punishment for living an ordinary life.
- Lines so general that anybody could say them about anything.
