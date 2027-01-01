# How a scene is made

Everything that happens to somebody in Shinobi Tactics can have a picture in which people move and feel something. Most of it follows by itself. This page says what follows, and what you can write.

## What follows by itself

1. **Who feels what.** `systems/feelings.js` reads the text of a scene and the life it happens in. A death, an illness, a threat or a wedding each have a feeling for everybody who is there.
2. **What can be seen of it.** `data/moods.js` has every feeling with its faces. Which of them shows depends on
   - the temperament (`EASE`: how easily a feeling gets out),
   - the life (`hard`: the dead, the killing, the years in a mask),
   - what somebody does with a feeling that hurts (`MASKS`: shows it, fights it down, looks away, smiles over it, does their duty). What is good is never turned into something else. Whoever does not like to show it shows less of it,
   - and how close the one is whom it is about (`near`). Above a point the mask breaks (`breaks()`).
   Nobody hides anything (`seen`) when nobody else is there, or when the text says that they show it.
3. **What the body does.** `poseFor()` chooses arms and back. Nobody waves on a bad day.
4. **What comes next.** Whoever hides something loses it after a few seconds, if it breaks at all. Everybody else changes the way they stand, looks around, blinks and breathes.
5. **How it ended.** The same picture comes again after a decision, with the feelings that fit how it went (`feelingAfter()` in `systems/feelings.js`). In this order:
   - what the choice says itself (`felt`),
   - what the words of the result say: "Emi laughs", "you are ashamed of it" (`core/toneOf.js`). It knows who does something and to whom it is done, and leaves out what is not so,
   - what they felt before, and what came of it. It is the same place, on the same evening and in the same weather, and nobody stands there exactly as before. Whoever was afraid is relieved when it goes well, whoever stood against you is not pleased about it, and nobody beams while somebody next to them cries.
6. **What nobody saw.** `systems/afterward.js` picks the one who hid the most, and tells what they did when they were alone. The texts are in `data/afterward.js`.
7. **Funerals.** `systems/farewells.js` asks for one when somebody close to you has died.

The same moment always looks the same. Nothing in it is rolled.

## Where it happens

`core/where.js` decides it with one rule for every picture, in this order:

1. what the line says: a village of the scene (`v`), the country of its place (`o`, `@pl`), or where the one it is about lives (`p`, for weddings, funerals and visits)
2. a place with a name in the text, when it says that you are there ("You are waiting near Kikyo pass")
3. for somebody without a village, the town in which they work now (`roadAt`). Whoever becomes better known has to go farther away
4. home

The country then draws itself: plants, houses, horizon and colors (`ui/lands.js` with `GROUND` and `HOUSE` from `ui/town.js`), rooms (`ui/paperRooms.js`, `ui/moments.js`), weather, and the clothes of the people who live there. `data/regions.js` has what people do in their own way: where they marry (`RITE`, used as the place `@rite`) and where they bury their dead (`REST`). `INSTEAD` says what stands in for a place that a country does not have.

## What you can write

One line in `data/decisionPics.js` (missions: `data/missionPics.js`):

```
key|stage and place|time|things behind|who stands where|things in front|whose country|weather
arc:out:2|ward|night||p bed fading,me 624 by worried,medic 858 < worried board|||rain
```

After a person: where they stand, `<` to turn them to the left, a feeling, and what the arms do. `bed` lies in the bed, `by` sits beside it. `kneel` and `sit` change how they stand.

| You want | Write |
|---|---|
| a feeling only, and the usual picture | `key\|me thinking,p sad` in `FEEL` |
| something that happens after three seconds | `key+3\|p grief brow` |
| somebody who walks | `key+3\|p angry 610` |
| how it looks when it went well, badly, neither, or somebody died | `key>g`, `key>b`, `key>n`, `key>d` |
| a different ending for one of the choices | set `s.end = "cut"` in the choice, and write `key:cut>g` |
| a large scene (exams, trials, the days with a sensei, a team or at court) | a line in `data/sceneFeel.js`, by its title |
| how everybody looks when a choice is over | `felt: "me ashamed,p sad"` on the choice, or `felt: { g, b, n }` for how it went. `"me away"`: you are not there |
| a word that says how somebody feels | a line in `SAYS`, in `core/toneOf.js` |
| how a memory ends, if somebody else is there then or it is somewhere else | a line in `ENDS`, in `data/tales.js` |

People can also be named by what they are: `fk:cook` is whoever runs the noodle stall now, `ct:t` somebody at the court, and `q0` to `q5` are the names in `s.p` of the scene. `gear 700 400 200 0 windmill 8` is a thing that people carry, at a place, with a size and an angle. `sword`, `seal`, `wave`, `open` and `comfort` say what somebody is doing, and they go on with it.

A scene can bring its line itself: `line: (c, s, after) => "…"` in `scenes({…})`. `after` is 1 when the picture is about how it ended.

**A memory** needs one more: `past: (c, s) => ({ y, line, p, pl })`. The line is drawn as everything was in the year `y`: everybody is as old as they were, wears what they wore, and the dead are alive (`core/backThen.js`). It comes first, brown and faded, and then lies in the corner as a small photograph (`ui/pastView.jsx`). Everything else is an ordinary picture.

Rooms with a bed, the corridor of a hospital and a grave are in `ui/moments.js`. Halls, offices, homes and shops are in `ui/paperRooms.js`, in the way each country builds. In the New Era they are drawn by the older code.

## The large moments

Some moments get a camera of their own: a film of three to nine seconds in the frame of the picture. They are for the awakening of a power, for Hidden Techniques, for a break in a boss fight, and for a missing-nin of **A Rank or above** (`big()` in `systems/bynames.js`). Everybody else keeps the ordinary picture, so that a film always means something. Write it into the field for things in front:

| You want | Write |
|---|---|
| somebody runs after somebody | `chase split`. What they run through follows from the place in the line: `forest`, `river`, `dunes`, `pass`, `snow`. With `dear` at the end: they love each other, and neither of them enjoys it |
| a fight with hands and feet | `shot blows won`, `lost` or `even`, seen from the first of the two people in the line |
| the hunter-nin of a village arrive | `shot hunters`, a scene of `ui/hunterShots.js` such as `mist` or `sand`, and which version: `a`, `b` or `c` |
| what a clan or a power can do | `shot sign @` for the one who stands first in the line, or `shot sign Uchiha`, `shot sign gates`. Then `hold` (nothing has struck yet, and somebody has to decide), `after` (begins with the strike), `mercy` (and nobody is hurt), `solo` |
| the way somebody arrives | `shot move own`, or one of `land coat shoulder seals catch flicker draw rain rise between` |
| an eye that opens or changes | `shot eye t2 guard`. The eye: `t1 t2 t3 mk sus emk rin rinne by te own`, the reason: `loss near guard kill edge mastery` |
| the two of you, years ago, and today | `shot bond friend then`. Also `kin pupil sensei rival nemesis love` |
| how it ends between two people | `shot bond kin hand` (it is not taken), `taken`, `road`, `last` |
| other moments | `shot burst`, `stand`, `walk`, `after`, `look`, `roof`, `smoke` |

Where the parts are, and what to add for something new:

| File | What it has | For something new |
|---|---|---|
| `ui/figureActs.js` | poses of somebody who strikes, is struck, kneels or gives up | one entry in `ACTS` |
| `ui/signs.js` | what every clan and power does, two pictures each | one entry in `SIGNS`: color, stage (`side`, `back`, `hero`), pose, what becomes of the others, and `f`, which draws it |
| `ui/clanSigns.js` | the same for a clan that somebody has made: fourteen looks of a power, in the color and with the emblem, the eyes or the animal of the family. `own` in place of `sign` | one function in `LOOK`, and one line in `LOOKS` (`data/clanFilm.js`) |
| `ui/signature.js` | how such a moment is told: it grows, everything stops, it breaks loose, two pictures without color, what is left of it. Five endings, by feeling | |
| `ui/moves.js` | ten ways to arrive, chosen by temper and feeling | one function, one line in `BY_KIND` |
| `ui/eyeShots.js` | what an eye sees when it opens | one entry in `WORLD` |
| `ui/rush.js` | what goes past while somebody runs: nine kinds of country, seen from the side, from the front and from below, and lines of speed | one entry in `KINDS` |
| `ui/chase.js`, `ui/leap.js` | a chase: which shots, how long each of them is (`PLAN`), and the leap at the end (`VIEW`) | one shot in `PLAN` |
| `ui/blows.poses.js`, `ui/blows.js` | thirty poses of somebody who fights, and three fights that are put together from them: who does what at which second | one line in `POSES`, one plan in `blows.js` |
| `ui/weapons.js` | what people hold and throw: kunai, shuriken, senbon, tanto, sword, staff, cleaver, and sparks. `weaponOf(look)` says what somebody carries, and `hold` puts it into a hand (`ui/sideRun.js`) | one line in `LENGTH` and one in `DRAW` |
| `data/hunterWays.js`, `ui/hunterShots.js`, `ui/hunterPresence.js` | the hunter-nin of every village: how they come, their trick, what one notices first, and three versions of the scene (`TAKES`) that are put together from shots | one entry in `WAYS`. If nobody has come like that before: one in `SCENES` and one in `TAKES`. A new shot is one function in `PRESENCE` or `FINAL` |
| `ui/bondShots.js` | the scenes between two people who know each other | one entry in `THEN` and one in `GAP` |
| `data/runFaces.js` | faces of people who run: why, and who they are | one entry in `RUN_FACES` |
| `systems/readied.js`, `ui/readied.js` | what somebody gets ready with before a fight: a blade, a kunai, needles, paper seals, hand seals, fists or open hands. The pose for a whole figure, and the hands very close | one entry in `HOLDS` and one in `CLOSE`, and a line in `systems/readied.js` that says who fights like that |
| `data/hunterArms.js`, `ui/hunterReady.js` | what the hunter-nin of each village have in their hands, and the two last pictures of their scene | one entry in `AURA_OF` |
| `ui/opener.js` | what somebody does who does not wait: the Great Fireball, and a genjutsu that tears | one function in `OPENERS`, and one line in `OPENS` (`data/hunterArms.js`) |
| `ui/hands.js`, `ui/handSigns.js` | hands from close by, and the twelve hand seals. No two of them may look alike (`tests/seals.cjs`) | one entry in `SIGN` |
| `ui/gateLook.js`, `ui/gateShots.js` | one of the Eight Gates opens: what it does to a body (skin, eyes, hair, and the light around it), and the short film for it. Both follow from the number of the Gate | the colors are in `GLOW`, everything else in a row of `data/gates.js` |
| `ui/lastShots.js`, `ui/lastWho.js` | the eighth Gate and the Reaper Death Seal: a film when it begins, and another one when it is over. They are put together from parts (`planLast`): who you think of, your face, the place afterward, the morning with the people who have come, the enemy who stays for a while, or somebody who comes out of the dust | one function in `PARTS`, and a place for it in `planLast` |
| `ui/beastFace.js`, `ui/beastStage.js`, `ui/beastShots.js`, `ui/beastCast.js` | the films with a tailed beast: it breaks free, it is sealed into somebody, somebody notices it for the first time, it is found, it is beaten. Every one of the nine has a head from the front, a country, a way of coming out (`OUT`) and a last picture (`STAND`) of its own | a step is a list of parts in `PLAN`. What one of them looks like is one function in `OUT` or `STAND` with its number |
| `ui/cloakLook.js`, `ui/cloakShots.js` | somebody puts on the chakra of a beast: the first version with its tails, the second version, and the whole beast. The first is laid over the person as they are, so it fits every hair, hat and coat | colors in `CHAKRA`, what belongs to one beast alone in `OWN` |
| `ui/filmPage.jsx` | a film over the whole page, with its words. Used for the eighth Gate and for tailed beasts | `side` if somebody stands in the middle of the last picture: then it moves aside, and the words get the free half |
| `ui/acts.js`, `ui/actsOwn.js`, `ui/actsGates.js` | how a technique happens on the field. In some of them people are in the air, and then their place on the ground is empty (`AWAY`) | one function in `ACTS`, and one line in `ui/actList.js` |
| `data/nerve.js`, `systems/nerve.js` | how hard somebody takes it when it becomes dangerous, and the face for it | one entry in `NERVE_FACES` |
| `data/clanGifts.js` | what is always on in a fight for a clan | one entry, then `npm run balance gifts` |
| `data/bynames.js` | what a missing-nin has done, and what people call them for it | one entry in `DEEDS`, `OF_CLAN` or `OF_SPIKE` |

A new clan needs one entry in `ui/signs.js`, one in `data/clanGifts.js` and one in `data/bynames.js`. The tests say so when one is missing.

How they are told:

- One beat in which nothing happens comes before the strike. Without it the strike is only loud.
- We see the others: before, how they look at it, and after, what it did to them. Nobody dies in the picture.
- When somebody has died, the picture shows what is left: a headband on a post, and the people who came because of it. There is no body, and nobody is hurt in it.
- What it is comes from the clan, and how it feels comes from the reason. The same fire is angry, or keeps somebody safe.
- No scene, pose, pattern or line from the series is copied. The clans are recognized by what they can do.
- Under `prefers-reduced-motion`, and when pictures stand still, one good moment of it is shown.

### The film at the beginning

A new life begins with a film of 66 seconds about the place where it begins. It is about the place, what has happened there and what people are afraid of, and at its end somebody is born. It explains nothing about the game: no ranks, no squads, no missions. `ui/villageFilm.js` has one function for each of its eight pictures, in `PART`: land, past, village, one of the two pictures of daily life (life or young), feast, fight, night, you. Before there are hidden villages it has six. The first one and the night last six seconds and the others nine, which are two or three bars of its music.

**The words** stand in `data/villageIntros.js` as a list of sentences for each picture. One sentence is shown at a time, in the middle below the picture. It has at most 92 letters and two lines, and it is divided where one would breathe (`linesOf`). `timed` gives a long sentence more time than a short one, and nobody has to read more than about 20 letters in a second. What is different in some years, because a clan is gone by then or an exam is still held, stands under `at`, with the years from and to. What the villages are fighting about in this year comes from the calendar (`nightOf`).

**The past** is a painted scroll, two pictures wide: on the left what it was like before, and on the right how the village began (`data/villagePasts.js`, `ui/filmPast.js`). Everything in it is ink, so people are only a dark shape with a red one across from them.

**The culture of a village** is what makes the film worth seeing, so three pictures are made for one village only: its daily life, how children grow up, and its festival (`data/villageScenes.js`). They follow from the same customs that the rest of the game uses (`data/customs.js`). A scene is a few lines: a place and an hour, things, people with a pose, a mood and something in their hands, what moves, and where the camera goes. The words that can be used are at the top of `ui/filmScene.js`, and each of them is one small function. Whoever is born into a clan sees that clan instead of the best-known one, and one of their own parents is the one who fights.

**A family that somebody has made** has two pictures of its own in this film, chosen in the step called Opening when the clan is made: `home` takes the place of the festival, and `fight` shows its power. What there is to choose stands in `data/clanFilm.js`: where they are (`PLACES`), at what hour (`HOURS`), what they do (`DOES`, a scene like those of the villages), what their power looks like (`LOOKS`, with the pictures in `ui/clanSigns.js`), and for some of these an animal (`ANIMALS`). Color, emblem, eyes and people come from the design, so nothing in these files belongs to one family. Whatever somebody does not choose follows from what the family can do (`mendFilm`). `ui/clanFilm.js` puts the real people of the life into the scene, and people as they would look while the clan is still being made. In a world or a village that somebody has made, where the film has nothing to say about the place, these pictures are the whole film. Something new: one line in one of these lists, and for a look one function in `ui/clanSigns.js`. `tests/clanfilm.cjs` draws every choice in every village.

**The hunter-nin** have no picture of their own, and nobody says a word about them. They stand on a roof in the night, in the masks of their village, and are gone before one has looked twice (`NIGHTS`). `near` puts one house of the village close to the camera, and `onroof` puts somebody behind the edge of its roof, wherever that is.

A new village needs an entry in `data/villageIntros.js`, a scroll and a night in `data/villagePasts.js`, and three scenes in `data/villageScenes.js`. `tests/opening.cjs` checks all of them, and whether every sentence fits into six different windows.

**Eyes that glow** are for few people: for eyes that can do something, for lightning, and for somebody who has something inside that wants to get out (`glows` in `ui/aura.js`). Everybody else has a small point of light in each eye when they look up (`stare`). Of the hunter-nin only those of Kumogakure have light in their eyes, and only while the lightning lasts (`burn` in `ui/hunterPresence.js`). Behind every other mask it is dark.

**Where somebody's eyes are** is only known in one place: `eyesAt` in `ui/aura.js`. Heads are of different sizes, people lean, and some are children, so nobody measures it by hand in a shot. `burn` and `stare` put light into the eyes, and `glare` draws the eyes of somebody of whom one sees nothing but a black shape.

## Rules

- A mouth stays shut. Only a laugh opens it, and few people laugh.
- What is strong is in the brows, the eyes and the back, not in the mouth.
- The posture goes before the tears do.
- Somebody hard may cry, but only for somebody close, and rather when nobody is watching.
- Nobody in a story is only a name. Whoever does something important is in the picture, and can be pointed at (`ui/nameLayer.jsx`).

- Somebody who is there besides those the scene is about, such as an animal or a companion, is added with `joins(f)` in `systems/scenes.js`: a picture, a sentence, and what it changes.

`tests/feelings.cjs` and `tests/decision-pictures.cjs` check all of this.

### New clothes, masks and things to carry

They are drawn on everybody, in every pose and in every film. So after every new one:

1. `node tests/films.cjs` plays every large moment from the first to the last picture with people who wear a lot. `SHEET=/some/folder node tests/films.cjs blows` also writes pictures of them. Look at these: a test does not see that something is ugly.
2. `node tests/clothes.cjs` and `node tests/accessories.cjs` look for pieces that nobody can get, that have no picture, or that cover a face.
3. Between people who are close nobody wears a mask (`seen` in `ui/bondShots.js`), and somebody who is remembered as a child wears nothing that came later (`young`, `backTo`).
4. A mask has to be a face or an animal at first glance. If it is only a pattern, it is not finished.

5. `node tests/births.cjs` begins a life in every clan, in every era and in every village, and in clans and villages that somebody has made. It asks whether everybody has a whole face and whole clothes, plays films, and puts somebody of every clan into the large scenes. `ALL=1` draws all of them.

**Clothes that belong to one clan** have `need` in `data/looks.js`, and nobody else can see or wear them. The Kaguya are the example: what they look like is in `data/kaguya.js`, and what changes about their clothes when bone comes out of them is in `ui/figureBone.js`.

**If something cannot be drawn,** only its own place stays empty (`safe` in `ui/guard.jsx`), and the rest of the page goes on. A test still has to find it: the error is written to the console.

### What kind of moment it is

`data/sceneTags.js` has a line for every kind of scene: its mood (light, warm, tense, dark), its weight and what it is about. A storyteller will choose by that. A new scene only needs a line if none of the others fits, and `tests/storyteller.cjs` says so.

### How movement is shown

**Hair** is bent, and not pushed. Every strand stays where it grows, and moves the more the farther away from the head it is (`blow` in `ui/figureHair.js`). `wind` is how strong it is, and `gust` is the wave that runs through it. Curls, braids and short hair move less. Somebody who stands still is drawn in a few pictures, and `put` in `ui/aura.js` mixes two of them on a sheet of their own, so that nothing jumps.

**Whoever walks** has one foot on the ground, which carries the body and goes back, while the other one is lifted and comes forward. The arms go the other way round (`walk` in `ui/figures.js`; `toward` for somebody who comes at us, and `stride` for longer steps). Feet that go much faster than the ground under them look like dancing on the spot, so the speed of somebody who walks through a picture has to fit their size (`PACE` in `ui/filmScene.js`).

**Speed is a blur.** `smear` shows where somebody has just been, `zoomOf` and `streakOf` blur what is behind them, and `near` makes what comes at us large. `impact` is one hard picture in black and white at the moment in which something hits. All of it lasts for a few hundredths of a second, and then somebody stands still for much longer. That is where the weight comes from.

**Somebody who is sure of themselves does nothing.** They stand with their weight on both feet, look at one point, and only their hair and their coat move. The camera is low. The way in which somebody holds a weapon says the same: on the shoulder, behind the back, pointing at the ground, or hidden behind the body (`ui/readied.js`). Two hands in front of the chest and wide eyes are for somebody who is afraid.

**Hand seals** are faster than one can count. `casting` in `ui/handSigns.js` shows seven of them in less than a second, and between two of them there is only a smear. The hands are cut out of paper like everything else (`ui/hands.js`).

Nobody's legs go round and round. In a picture from the side, people cross the ground in long bounds: one push, a pose that is held in the air, and one foot that lands. The poses are `LEAP` in `ui/sideRun.js`, and `sprites(L, size, "dash")` in `ui/chase.js` draws each of the 18 pictures only when it is needed. Facing us, nobody runs at all. Show speed with what is in the air instead: a thrown blade and the line it will take (`WORLD.slow` in `ui/eyeShots.js`), what somebody was doing a moment ago as red cards beside them, leaves around an empty place, or two pictures with a cut between them.

Speed is what goes past. Somebody who runs in front of a picture that stands still runs on the spot, however good the pose is. So a chase shows the country first and the body second: branches that somebody pushes off from, a grass blade that is close enough to be blurred, water that splashes where a foot has been. The camera falls behind, is overtaken, and looks up when somebody jumps over it.

In a fight, two things tell how hard a blow was: that the picture stands still for a tenth of a second when it lands, and the face of the one it hits. Nobody opens their mouth wide, and nobody sweats drops. Pain shuts one eye (`shut: "one"`) and shows the teeth, and a very hard blow shuts both. Fright is `SHOCK`, `HORROR` or `DREAD` in `data/runFaces.js`: lids that are pulled apart, a small iris with white all around it, brows drawn together, and a breath that has stopped. Large round eyes with a small round mouth are a toy.

**Who is afraid of whom.** Nobody gets one of those faces only because the scene is dangerous. `systems/nerve.js` works out one number from 0 to 1: how strong somebody is next to the other one, how much their life has hardened them, their temper, their age, whether they have been through this before, and whether they are badly hurt. `data/nerve.js` turns it into a face. `noticed` is for somebody who stands behind them, `facing` for somebody who shows what they can do, and `struck` for a blow that is about to land. Whoever is strong and hard enough only moves the eyes. Real fear is left for those who are young or far too weak, and for strangers nobody knows anything about. An old enemy brings the brows down, and somebody who was close takes the eyes down. It counts for you and for everybody you fight. A new scene must ask one of these three instead of writing down a face, and `tests/nerve.cjs` checks the rule.

**Before a fight, everybody has something in their hands.** A calm face above hanging arms says that nothing is going to happen. So the hand moves right after the eyes do, and it goes to what this person really fights with: `armsOf` in `systems/readied.js` looks at what they carry, then at what lies in their bag, and then at what they are best at. Every scene with hunter-nin ends in the same two steps (`ui/hunterReady.js`): `answer` shows three of their hands and then yours, larger than all of theirs, and `stand` shows the two sides across from each other until somebody has decided. Where they stand changes with the version of the scene: across from you, all around you, or above you. In a line for an ordinary picture the word `ready` does the same (`me 330 resolved ready`). Friends do not stand there armed. `tests/ready.cjs` checks all of it.

**Sometimes somebody does not wait.** `openerOf` in `systems/readied.js` says whether one of them, or you, begins before the two sides stand across from each other. It follows from who they are: the third hunter of Konohagakure breathes fire, those of Otogakure and Yugakure use genjutsu, and you use what you are best at. Nobody does it who is afraid, or who stands in front of a friend. `ui/opener.js` has two of them so far, `fire` and `genjutsu`. A new one is one function in `OPENERS`, with the seconds in which it hits, so that the music knows it.

**A large scene needs a rest.** The hunters of a village have theirs once, and then not again for four years, or for eight if no other village has come in between (`filmOf` in `systems/hunt.js`). In between there is an ordinary picture. A new kind of large scene that can happen often needs a rule like that as well (`bout` in `systems/cuts.js` waits three years).

Whoever looks on is a person as well. An army is made of outlines of real people (`soldier` in `ui/aura.js`), and whoever is struck down falls the way a body falls (`strip` and `DOWN`).

Before a large moment is finished, look at it as somebody who has not made it: a sheet with a picture for every half second, next to the others of its kind. Ask of every picture: is anything moving besides the people? Can one see what they feel? Does a hand hold what it seems to hold? Would it look silly without the music?

### How a Sharingan opens

`ui/awaken.js` puts these scenes together from parts. `PARTS` are small films: `memories` (sepia, with the person it is about), `burning`, `kneel`, `scream`, `flashes`, `fading`, `point`, `raised`, `puddle` and `candles` come before the eye, and `hanging`, `crows`, `breaking`, `ash`, `behind`, `caught`, `alive` and `lowered` come after it. In between, `ui/eyeShots.js` films the eye itself. `WAYS` says which of them belong together, for which reason, and whom they fit: somebody full of hatred burns their memories, and somebody who grieves stands in the rain. **A new way is one line in `WAYS`.** Every part at the end breaks loose after 1.6 seconds, because the music does that too.

`ui/eyeWho.js` writes down who somebody has lost, with their face and how old the two of them were, so that the memories show the right people also years later. `MORE` in `ui/bondShots.js` has the days they remember, for every kind of relationship.

### The Hoshigaki

`ui/sharkHead.js` draws them, for lives with `c.art` 4 and later. A woman has the parts that everybody has, and fins, gills and two teeth on top. A man has a head, eyes, a mouth and hair of his own. Nobody has a beard, and children look like the women. `folk.fins` is the shape of a man's hair.
