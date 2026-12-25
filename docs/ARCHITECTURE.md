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

**Add an eye.** Its colours in `IRIS` and its shape in `drawIris` in `ui/eyeArt.js`, and when somebody has it in `eyesOf`.

**Change clans, compounds, bloodlines or what clans do to each other.** See "Where to change things" in `docs/V16.md`.

**Change how people grow, or add a trait, a deed or a power.** See "Where to change things" in `docs/V15.md`. Every rise in a
skill passes through `grow()` after each commit, so just add to `c.stats`: pace and walls are applied for you.

**Cut something new out of paper.** `scissors(g, size)` in `ui/paper.js` gives you `cut(points, colour)`, which does the
shadow, the grain and the pale edge. `limb`, `lock`, `oval`, `cloud` and `star` make the points. Do not draw outlines.

**Add ground, or something that stands on it.** The colours in `TOP` and `SIDE` and the details in `tileOf`, or a shape in
`propOf`, in `ui/boardPieces.js`. **A sky** is a row of `SET` in `ui/stage.js`: sheets of paper, furthest first.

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
Fifty-odd places start a fight and all go through `startBattle()`; what happens afterwards only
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
