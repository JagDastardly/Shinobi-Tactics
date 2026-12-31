# Working on Shinobi Tactics

Paths are from the top folder unless they are in this one.

This is a React app (`src/ShinobiLife.jsx` and the modules in `src/game/`) covering
character creation, the calendar/world simulation, clans and kage lines,
missions and crime, the hand-seal combat engine, training, jutsu, tailed
beasts, wars, and more.

Since V13 the screen is organized into five destinations: **Home** (who you
are, your next chapter, what needs you, advancing the year), **Explore**
(places and what you can do in each), **Character**, **World** and
**Chronicle**, with every other screen under **More**. The older Dossier and
Scroll interfaces are still available under Options. Since V13.1 most
places can be used right on their card, and the world comes back to what you
did years later, tied in the Chronicle to the deed that caused it. See
`docs/V13.md` for the interface map and the plan.

V17 made it Shinobi Tactics: a main menu with six lives, techniques, habits and masteries that grow with you, and hints (`docs/V17.md`). 17.5 put everything about your character on one page, with a Ninja Way, temperaments, plain names, a tutorial and a Guide (`docs/V17.5.md`). 18 made teammates into people who decide whether to follow you, and let you end a feud yourself (`docs/V18.md`). 19 added paths to rare powers, sealing, your own jutsu and clan techniques (`docs/V19.md`), and 19.1 tied strength to age and work (`docs/V19.1.md`). 20 is about what one life leaves for the next: what each clan keeps, goals over several lives, playing on as your child, genes, and new screens for the beginning and the end of a life (`docs/V20.md`). 21 gives every village a culture that can change, trees of steps for clans and skills, contracts with two sides, discoveries, and events on the road that have a cause (`docs/V21.md`).

Since V14.2 everybody has a face. You choose yours when a life begins, change it under **Appearance**, on the Character page,
and see it on the battlefield, on your wanted poster and in your children. V16 lets you start as nobody and found a clan: a designed bloodline, a compound that burns and is rebuilt, clan wars, and laws against them (`docs/V16.md`). V15 rebuilt how people grow: grades, walls, traits, Destiny, a divided year and legacy points; see `docs/V15.md`. What comes next is in `docs/NEXT.md`. Since V14.3 all of it is drawn as a cut-paper theater. See `docs/credits` for what was
borrowed, and from whom.

## Running it

The game ships pre-built as static files, so you can just **open
`index.html`** in a browser. There is no Node, no server and nothing to install.

If you want to make changes and rebuild:

```
npm install
npm run build
```

This regenerates `bundle.js` (the game, bundled with esbuild) and
`style.css` (Tailwind, compiled to only the classes actually used). Both are
committed so the built game always works standalone.

## Tests

```
npm test                 # every suite, two at a time
node tests/run.cjs v13   # just one
node tests/run.cjs lifefull   # one whole life, start to finish
npm run balance          # thousands of seeded battles, with limits
npm run squads           # thousands of squads from twelve to forty-five, with limits
npm run words            # looks for habits in the writing (docs/WRITING.md)
npm run check            # names used but not imported
```

The simulations play thousands of lives, families or fights without a browser. Each prints its numbers and exits with 1 when
one is outside its limits. Run the ones that belong to what you changed:

| Changed | Run |
| --- | --- |
| Techniques, releases, eyes | `releases`, `balance`, `inventions` |
| What a clan keeps, its goal, how clans end | `clans`, `clanfights`, `ruin` |
| What a clan of your own can do in a fight (`data/powers.js`) | `ownclans` |
| Children, heirs, looks | `genes`, `births`, `children`, `lines`, `families` |
| How people grow | `growth`, `people`, `destiny` |
| Rare powers and family arts | `paths`, `far` |
| A life with no clan, the end of a life | `street`, `endings` |

All of them are called with `npm run`. `clans` is the slowest: `node tools/clans.mjs 6` is a quick look, and a small number of
families can put a result outside its limits by chance.

`npm run launcher` builds the Windows program, and `npm run release` publishes a version: [LAUNCHER.md](LAUNCHER.md).

`npm run banner` draws `docs/screens/will-of-fire.jpg` with the game's own paper. The pictures of the later updates have scripts of their own: `node tools/banner22.mjs`, `node tools/banner23.mjs` and `node tools/banner24.mjs`. They need Playwright, like the tests.

What belongs in the game and what does not: `docs/PHILOSOPHY.md`.

The suites drive the built game in Chromium with Playwright (installed
globally here; `npm i -g playwright` elsewhere, and point `SL_CHROMIUM` at a
Chromium binary if it is not at `/opt/pw-browsers/chromium`). The runner
serves the game itself, so nothing else needs to be running.

## Project structure

```
index.html          static entry point: open this to play
bundle.js            built game bundle (React + the game, IIFE, not a module)
style.css            built Tailwind stylesheet
src/ShinobiLife.jsx  state, and how the screens fit together
src/game/            everything else, by subject (see docs/ARCHITECTURE.md)
src/main.jsx         mounts <ShinobiLife /> into #root
src/index.css        Tailwind entry (source for style.css)
esbuild.config.js    bundles src/main.jsx -> bundle.js
tailwind.config.js   scans src/**/*.{js,jsx} for classes used
tests/               Playwright suites (npm test) and their shared harness
docs/ARCHITECTURE.md how the code is laid out and how to add to it
tools/               checks, simulations, and the drawing of the updates' pictures
docs/V13.md to V24.md  what each version added and where it is
docs/UPDATES.md      the updates before this one, for players, with pictures
docs/screens/        the pictures in the README and in docs/UPDATES.md
```

## Combat

There are two ways to fight, chosen when a life begins and changeable later.
**Tactics** is a turn-based battle on an isometric grid with your squad: height,
facing, areas, knockback and a turn order driven by speed. **Classic duel** is one
against one from a menu. Both use the same techniques, gear and rules:

- **Tells**: you are shown what the opponent means to do next. How much of it
  depends on Intellect, a dojutsu, sensing and gear.
- **Composure**: hits wear it down. When it is gone, that fighter loses a turn
  and is wide open, and then cannot be broken again for a while.
- **Hand seals**: a technique that needs seals is formed in one go, seal by
  seal, as part of your turn. How cleanly you do it changes how hard it lands.
- **Weaving**: the biggest techniques take a turn to form and land on the next.
  An interruption or a hard hit stops them, on either side.
- **Learning**: a technique used again within four attacks does less.
- **Natures**: Fire beats Wind beats Lightning beats Earth beats Water beats Fire.
- **The ground**: fire, water, wind, broken earth, charge and mist change the
  next few turns.
- **Range**, **momentum**, **forms** and **chakra** as before. Guard and Focus
  are always there.
- **Four to sixteen techniques** in a fight, by rank and by who you are, and **habits**
  that are always on. One **ally** with orders (a squad on the field), **items**, and
  five places to wear **gear**.
