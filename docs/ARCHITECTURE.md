# How the code is laid out

`src/ShinobiLife.jsx` holds the state and puts the screens together. Everything else is in
`src/game/`, one subject to a file.

| Folder | What is in it |
| --- | --- |
| `core/` | theme, random rolls and stats, saves, save migration, text tidying |
| `data/` | tables: villages, techniques, skill descriptions, enemies, missions, the changelog |
| `systems/` | things that happen every year. **New features usually go here** |
| `actions/` | what a button does, grouped by subject |
| `screens/`, `modals/` | what is drawn |
| `combat/` | the rules of a fight. No React, no save file, no screen |
| `tactics/` | the same rules on a grid: maps, movement, shapes, turn order, the AI. No screen either |
| `battle/` | hand seals, forms, and what each skill does in words |
| `ui/` | shared pieces, icons, styles, hover labels |
| `world/`, `law/`, `war/`, `clans/`, `life/`, `powers/`, `story/`, `adventure/` | the simulation |

## Two rules

1. **`game`**. Each render, `ShinobiLife.jsx` builds one object with the state and the functions, and
   passes it to every screen and action. A new piece of state has to be added to the
   `Object.assign(game, { ... })` there before a screen can use it.
2. **Load order**. Some tables are built from earlier ones, so those files begin with an import of
   the file before them. Keep that line first. Files in `systems/`, `actions/`, `screens/` and
   `modals/` do not need one.

A save is one life in one of six places (`SLOTS` in `core/save.js`). Which one is open is remembered per tab, and with none open
the main menu (`screens/title.jsx`) is drawn instead of a life. Lives nobody is playing are folded when the browser runs out of
room, so anything that reads a save must go through `core/save.js`.

`npm run check` finds names that are used but not imported, and names missing from `game`.
It needs TypeScript to read the code: `npm i --no-save typescript`.

## How to

**Add a yearly system.** Make `systems/thing.js`, call `onYear("thing", (c, L) => { ... })`, and
import it in `systems/index.js`. `c` is the life; `P(L, "text", "g")` writes to the log. If it
throws, it is skipped and the year still turns. `onHeir` passes something to the next generation.

**Add a scene.** `scenes({ "my:scene": { who: false, head, t, d, a: [{ t, s, e }] } })`, then
`queueScene(c, "my:scene", {})`. See the top of `systems/scenes.js`.

Two scenes a year are all there is room for. `queueScene` returns false if there is none. What comes seldom can ask before the others: `onYear("name", f, true)`.

**Add something that people remember.** A small thing that can have happened is one line in `HAPS` in `data/tales.js`: where it fits, the sentence, how somebody else remembers it, and who stands where. Another kind of event is `addTales((c) => [{ id, k, y, pl, names, w }])` in `systems/tales.js`.

**Add an office.** One entry in `OFFICE` in `systems/offices.js`: who has it, what it is called, and what happens when it is given up. What it goes together with is `FREE`. A day in it is a block in `data/officeDays.js`: its head says who is needed and what is seen, and every answer says what it changes. The note under the button and the sentence afterward are made from the same list.

**Add something that a neighbor asks, says or does.** `ASK` and `MEET` in `data/street.js`, `TALK`, `REPLY`, `AWAY` and `QUARRELS` in `data/streetFolk.js`, and a picture in `data/streetPics.js`. `tests/streets.cjs` finds what is missing.

**Suggest something new on the main page.** One line in `data/wishes.js`: what to do and why, with names from this life, the time it takes, and the way there. The way is a list of buttons, down to the very
thing: a row (`[data-name="…"]`, every `Row` has its own words as its name), a line at a place (`[data-irow="…"]`) or a person (`[data-mate]`, `[data-peer]`, `[data-row]`). The game presses all of them but the last one,
which costs something or decides something. What the line has to know about a life goes into `systems/suggestFacts.js`. `tests/leads.cjs` follows every way in the real game.

**Add something to a report.** One line in `LINES` in `core/snapshot.js`. Something that we know already, or that is meant to be so, is one line in `KNOWN` in `data/reports.js`. All of it is in [FEEDBACK.md](FEEDBACK.md).
Something that catches an error calls `noteError(where, error)` (`core/errors.js`), so that a player can report it.

**Give a scene or a mission a picture.** One line in `data/decisionPics.js` (or `data/missionPics.js` for missions, `job:<id>:<step>`): where, what time, what stands
behind, who stands where, what is in front, whose country. Name rooms (`home`, `office`, `class`, `ward`, `shop`) and places (`land pass`, `land @pl` for the place in the text), not colors:
the country gives those. `key?flag` is for a story that can go two ways. Do not write down what the life already knows, because `ui/decisionPic.jsx` adds it: companions, an animal, wounds, war, moods.
Things that can stand there are the names in `KIT` (`ui/sceneMaker.js`) and `PIECES` (`ui/stepPieces.js`): furniture, stalls and carts, a `horse`, a `mule`, a `goat`, a `bier`.
Leave the line out when there is nobody and no place to see. `tests/decision-pictures.cjs` reads every line.

**Add work to a profession.** `WORK` in `systems/jobs.js` for an ordinary year, `NEED` and a scene `work:<id>` for the first decision, `MORE` and a scene `more:<id>` in `systems/jobs2.js` for the second one.
Use `people(c, ...)`: it only gives somebody who is alive, at home and not from the story, and never two with the same first name. Change somebody with `like`, `better` and `log`, because `everybody()` hands out copies of some people.

**Add secret work.** `kind(...)` in `systems/ops.js`. `find(c)` returns what it needs from this world, or null if there is nothing like it now.

**Give an organization clothes.** One line in `UNIFORMS` (`data/uniforms.js`): `w` uses the words of `data/looks.js`, `d` says why they wear it. Everybody of the group is drawn in it, and so is a player who puts it on (`uniformNow` in `ui/figures.js`).

**Add a purpose for an organization of your own.** `KINDS` in `systems/ownOrg.js` with the group it is `like`, names in `data/orgNames.js`, what it does in a year in `DEEDS`, and what its people can disagree about in `TALK` (both in `systems/orgYears.js`).
Whatever a deed says has to happen in its `go`.

**Add something that important people can want.** One line in `PLANS` (`data/plans.js`): `then` is what the page says will be different, `now` is what the log says when it is. If it changes something other than an institution, write that in `DO` (`systems/plansDone.js`). `tests/stand.cjs` carries out every kind once.

**Add a way in which somebody began.** `WAYS` in `data/beginnings.js`, with how likely it is for whom. What everybody can have lived through is `EVENTS` in the same file.

**Call somebody something.** Who people are to each other is in `data/callings.js`, once: `YOURS` (to you), `PLATE` (under a portrait, always about the one who is on it) and `ROLE` ("Sora's former teacher"). Code that has to know who somebody is looks at facts (`p.gen`, `p.side`, `x.line`) or compares with these words, and never reads a phrase.

**Somebody who leads the village** (`core/leads.js`). `leads(c)` is true for a Kage in office, and for the head of a clan before there were villages. Every line of the log and every scene passes through `own(c, text)`, which turns "the Kage's office" into "your office". Scenes and moments with `kage: false` never come to them. What only they decide is in `systems/office.js`, and `tests/kage.cjs` plays six such lives.

**Tell the story something about a person.** Write the line with the full name, `P(L, p.name + " was made a Chunin.", "n")`. `systems/introduce.js` goes through all new lines once, in `commit`, and adds who that is: "Your rival Daigo Shirogane was made a Chunin". It takes the words from the state before the action, so a line about a wedding does not say "your wife" yet. A tie inside a family (`k: "family"`) needs a reason that `kinOf` in `data/callings.js` knows, or it is only called a relative; `tests/people.cjs` E16 checks the stories.

**Write about the age before the villages.** Write the line as usual. `core/oldwords.js` puts it into the words of that time, and a new word that did not exist then is one line there. What stands on a page goes through the same tables (`ui/saying.js`): `SAY` is for everything, `PAGE` for exact phrases on a page, and `LOOSE` for single words that are only exchanged where no other village is meant.

**Draw something for an age.** A place is in one of five stages (`stageFor` in `data/builds.js`): `camp` before its village is founded, `young`, `old`, `late` and `now`. `yearsOf(c, village)` in `core/building.js` says which one, and everything that draws a place gets it. What looks different before the villages is in `ui/oldTown.js`, `ui/oldRooms.js` and `OLDKIT` (`ui/ageKit.js`), and what looks different in the New Era in `ui/newTown.js`, `ui/newRooms.js` and `NEWKIT`. A thing that is in neither has always looked the same. What people wear is in `data/attire.js`: `attire` exchanges a piece that nobody has made yet when somebody is drawn, and never changes what is written down.

**Add a part to the graduation exam, the first battle or the judgment of a clan head.** A `part` line with its answers in `data/trials.js`, and one line with the same name in `data/trialScenes.js` for the picture. The top of `data/trials.js` explains the form. An answer can depend on a skill, on what kind of person does that, on how much somebody likes you, or it is a fight, and there is always one without a fight. Whatever a line says has changed, its last field has to change. For the judgment, name the values that the part is about, because every clan cares about two of them. `tests/trials.cjs` reads every part in seven lives and draws every picture in every country.

**Try out whole years without a browser.** `tests/lib/years.cjs`: `load`, `person` and `runner`. A hundred years take about two seconds.

**Add a squad story.** Add its key to `ARC_KINDS` and scenes `arc:<key>:0`, `:1` and `:2` in `systems/arcs.js`.

**Add a technique.** Add it to `JUTSU` or `MOVE_OVERRIDE` in `data/jutsu.js`, and one line in
`data/skillText.js`. Its numbers, menu and label are worked out for you.

Its effects come from its name and nature; to choose them yourself, add it to `FIXED` in
`data/skillRoles.js`. Then run `node tests/run.cjs combat`: it fails if the technique wins on its own.

**Add an effect.** One line in `ROLES` (`data/skillRoles.js`), one line in `land()` (`combat/rules.js`).

**Change how an opponent fights.** `STYLE_BY_KEY` and `TRAITS_OF` in `data/fighters.js`. A new
signature also needs its rule in `combat/traits.js`.

**Add somebody who can fight beside you.** Push `(c, ctx) => ({ n, k, lvl })` onto `ALLIES` in `combat/ally.js`.

**Add gear or an item.** A row in `data/gear.js` or `data/items.js`. Shops, drops and labels pick it up.

**Add a recipe or a material (Update 17).** `recipes({ ... })` from `systems/craft.js`, and a row in
`data/materials.js`. Paying, checking, the bench screen and inheritance already work for any recipe.

**Add a battlefield.** A row in `MAPS` in `tactics/maps.js`: rows of tiles, rows of heights, and where each side
starts. A ten by ten field is used when its id is listed under `BY_CTX` or `BY_FOE`. Any other size says itself what it is for, in
`fit`: kinds of fight and of enemy. `sizeOf` sorts them into small, normal, medium and large, and `mapFor` picks by how many come
with you. Keep the two sides at most ten rows apart, so that a large field does not mean a long walk. `node tests/run.cjs grid`
checks that nobody is cut off and that every field is used, and `npm run balance` whether the fights on it are fair.

**Add a habit, a mastery or a hint, or change what beats what.** See "Where to change things" in `docs/V17.md`.

**Add a trait, a temperament, a Ninja Way, a Deed, an unlock, a tutorial step or a word for the Guide.** See "Where to change things" in `docs/V17.5.md`.

**Add a path, a Mangekyo power, a clan technique, an effect or a family project.** See "Where to change things" in `docs/V19.md`.

**Add something a squad lives through, a way to end a feud, or a coat pattern.** See "Where to change things" in `docs/V18.md`.

**Give a clan something to keep, or a goal.** A file in `systems/keeps/` that registers itself with `systems/keep.js`, and a row in
`data/goals.js`. What a finished goal opens for later lives is in `OPENED` in `systems/openings.js`. Then run `npm run clans` and
`npm run clanfights`.

**Change who takes after whom.** What is handed on is in `core/genes.js`, and who is related to whom is in `core/kin.js`. Bloodlines are
in `data/bloodlines.js`. Then run `npm run genes`.

**Add an art that takes a family.** A row in `FAR` in `data/farArts.js`, and its checks in `CHECKS` in `systems/farArts.js`, in the same
order as `asks`. From there it is an ordinary path. Its techniques go into `data/techniques.js`. Then run `npm run far`.

**Make a choice count at the end of a life.** A row in `TURNS` in `data/ways.js`: the scene, and for each answer the way of life it
belongs to, how much it weighs, and what it says. `systems/ending.js` writes the story from these. Then run `npm run endings`.

**Keep old saves working.** Every version has to open lives from the ones before it. New fields are filled in when they are first needed
(`ensureCell` is an example), or by a new step in `core/migrate.js`. Never rename or reuse a field. If something cannot carry over,
say so: the newest entry in the changelog must have a line that starts with YOUR SAVES, and `tests/v18.cjs` fails without it.

**Roll for something that happens to the player.** `lucky(c, p)` or `unlucky(c, p)` from `core/luck.js`, unless the chance is shown on the
button: then `roll(p)`, exactly as shown.

**Set how a technique covers the board.** Reach and shape come from its kind and name. To choose them, add it to `FIXED` in
`tactics/shapes.js`.

**Add a haircut, a coat or a scar.** A row in `PARTS` in `data/looks.js` (with `need` if it has to be earned: say how in
`NEEDS`, and test for it in `EARN`), and its shape: a row of `FRONT` or a line in `back` in `ui/figureHair.js` for
hair, `ui/figureFace.js` for anything on the head, and `ui/figures.js` for clothes and what is carried. The creator, the mirror, chance and children pick it up on their own.
`node tests/run.cjs looks` fails if it looks the same as something else.

**Add an eye.** Its colors in `IRIS` and its shape in `drawIris` in `ui/eyeArt.js`, and when somebody has it in `eyesOf`.

**Change clans, compounds, bloodlines or what clans do to each other.** See "Where to change things" in `docs/V16.md`.

**Change how people grow, or add a trait, a deed or a power.** See "Where to change things" in `docs/V15.md`. Every rise in a
skill passes through `grow()` after each commit, so just add to `c.stats`: pace and walls are applied for you.

**Cut something new out of paper.** `scissors(g, size)` in `ui/paper.js` gives you `cut(points, color)`, which does the
shadow, the grain and the pale edge. `limb`, `lock`, `oval`, `cloud` and `star` make the points. Do not draw outlines.

**Add ground, or something that stands on it.** The colors in `TOP` and `SIDE` and the details in `tileOf`, or a shape in
`propOf`, in `ui/boardPieces.js`. **A sky** is a row of `SET` in `ui/stage.js`: sheets of paper, furthest first.

**Need somebody for a part?** `ask("castFor", c, { num, not, far, age })` (`systems/cast.js`) gives you people who exist already and fit. Make up a
name only when it gives you nobody. `castFate(c, name, "prison|exile|death|lower|free", { why })` does something to them that is true on every page.

**Give somebody a life.** `year1(c, p, quiet, o)` in `systems/peers.js` is one year for anybody who has `{ name, g, b, age, temper, rank, pw, log }`: classmates,
students and the people of a clan live by it. What can happen is a row in `LIFE`.

**Need the people of the clan?** `rosterOf(c)` and `folkOf(c)` from `core/clanfolk.js`, never `c.clanMembers` or `c.myClan.members`. Somebody new comes with
`ask("clanJoin", c, { age, role, from })`. Whoever falls in a fight for the clan goes through `killClanFolk`.

**Let somebody owe the player something.** Set `p.owes = c.year`, and say why with `remember(c, p.name, "You …", 8)`: they repeat these words when they pay it back. `systems/owed.js` does the rest.

**Send somebody to prison.** Set `p.st = "held"` and `p.heldY`, or use `vaultAdmit` for the Iron Vault. `systems/second.js` does the rest: visits, regret, and the way out.

**Say what an action has done.** Only write it with `P(L, ...)`. The log, the window in which it happened, and a page without a window show it by themselves.

**Make something true only in the world of the story.** `onPast((put, keep) => ...)` in `core/made.js` changes a table for a world with a past of its own, and
`ownPast(c)` says whether this is one. Text about an age comes from `eraSays(c, E)`.

**Name a color.** `colorWord(hex)` in `data/looks.js`, for screen readers and descriptions.

**Shorten a name.** `firstName(n)` from `core/text.js`, and nothing else: Might Guy is Guy, and The Warden stays whole.

**Destroy a clan.** `ask("clanFate", c, L, clan, how)` (`systems/cast.js`). It decides what becomes of everybody with that name, tells the player about
those they know, and nobody new is born into the clan. `ask("clanOver", c, clan)` says whether a clan is gone.

**Say how somebody feels about you.** `ask("relTo", c, name)`: one number, the same on every page.

**Tie two people together, or give somebody a past.** `core/web.js` keeps the ties, and `data/starters.js` has a line for every kind of story.
What the player knows of it is kept as well (`knows`, `learn`). A goal that comes out of a story is a row in `systems/threads.js`.

**Show a face in a list.** `<Mug c={c} n={name} h={{ age, vid, rogue }} />` from `modals/person.jsx`, or as `art` of a `<Row>`. `game.look({ n: name })`
opens the page of anybody.

**Colors.** `readable(color)` for letters in a color of their own, `inkOf(color)` for the color of a clan or a village, `plate()` and `halo()` for words on a
picture, all from `core/theme.js`. Never read `T` while a file is loading: the theme can change.

**Something that cannot be undone** asks twice: `<Sure ask="Really?" onSure>`, or `sure` on a `<Row>`.

**Show somebody.** `<Figure look w h crop="body|bust|face|eyes" />` or `<Face look|name size />` from `ui/look.jsx`. You are
`lookOfLife(c)`, a child of yours `kidLook(c, kid)`, and anybody else `personLook(name)`, who is the same everywhere.

**Add weather, or a reason to be there.** `WEATHER` and `QUESTS` in `tactics/field.js`; `SKY` says which map gets which.

**Bring somebody else to a grid battle.** Push `(c, ctx) => [{ n, k, lvl }]` onto `COMPANIONS` in `tactics/battle.js`.

**Add a trial.** A row in `TRIALS` in `systems/proving.js`.

**Label anything on hover.** Put `data-skill="Rasengan"`, `data-stat="nin"` or
`data-hint="Title|What it does"` on the element.

**Change what a save holds.** Add a step to `STEPS` in `core/migrate.js`, so older saves get it.

## Tests

`npm test` runs everything. `node tests/run.cjs logic` takes about a second and needs no browser: it
checks every technique's label and plays every choice in every scene. `combat` plays thousands of
fights without a browser and checks that they are fair. `v14` covers the 14.0 screens.
`looks` covers faces, eyes, families, the creator and the mirror. `qol` covers time, hints, slots, habits and masteries, `menu` the main menu
and storage, `inspect` the pointer and the inspect window, and `balance` plays seeded battles and fails outside its limits. `grid` plays whole battles on every map without a browser, and `tactics` plays them in one. `v134` covers the newer
screens in a browser. `v15` to `v20` each cover what that version added.

## How a fight runs

`actions/battle.js` builds two fighters and calls `begin()`. Each button calls `act()`, which turns it
into one action for `step()` in `combat/fight.js`. `step()` plays your move, your ally's, the
opponent's, then the ground and lasting effects, and plans the opponent's next move, which is what
the screen shows. The fight is one plain object, `{ p, e, ally, field, intent, log, turn, ... }`.
Fifty-odd places start a fight and all go through `startBattle()`; what happens afterward only
reads who won, who fled and who it was. The tactics grid uses the same two doors.

`c.combat` is `"grid"` or `"duel"`; anything else, such as an older save, means a duel. On the grid the fight has
`mode: "grid"` and `units`, and `p` and `e` still point at you and at their leader, so nothing outside has to know.
`advance()` runs the clock to the next turn or landing, `perform()` does a technique, `endTurn()` ends it. For each hit
`view()` presents two units to `combat/rules.js` as if it were a duel, and `forecast()` asks the same questions without
changing anything. `screens/tactics.jsx` decides what is lit and when time moves; `ui/boardCanvas.js` draws;
`ui/figures.js` draws the people: from `c.look` for you, and from their names for everybody else. Tiles, props and
people are each cut once and kept (`keep()` in `ui/boardPieces.js`), so a frame only has to put them down; anything that
changes a picture must be part of its key. `tactics/field.js` holds the weather,
the goals, carrying and tying up.
