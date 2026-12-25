# Working on Shinobi Tactics

Paths are from the top folder unless they are in this one.

This is a React app (`src/ShinobiLife.jsx` and the modules in `src/game/`) covering
character creation, the calendar/world simulation, clans and kage lines,
missions and crime, the hand-seal combat engine, training, jutsu, tailed
beasts, wars, and more.

Since V13 the screen is organised into five destinations: **Home** (who you
are, your next chapter, what needs you, advancing the year), **Explore**
(places and what you can do in each), **Character**, **World** and
**Chronicle**, with every other screen under **More**. The older Dossier and
Scroll interfaces are still available under Options. Since V13.1 most
places can be used right on their card, and the world comes back to what you
did years later, tied in the Chronicle to the deed that caused it. See
`docs/V13.md` for the interface map and the plan.

V17 made it Shinobi Tactics: a main menu with six lives, techniques, habits and masteries that grow with you, and hints (`docs/V17.md`). 17.5 put everything about your character on one page, with a Ninja Way, temperaments, plain names, a tutorial and a Guide (`docs/V17.5.md`). 18 made teammates into people who decide whether to follow you, and let you end a feud yourself (`docs/V18.md`).

Since V14.2 everybody has a face. You choose yours when a life begins, change it under **Appearance**, on the Character page,
and see it on the battlefield, on your wanted poster and in your children. V16 lets you start as nobody and found a clan: a designed bloodline, a compound that burns and is rebuilt, clan wars, and laws against them (`docs/V16.md`). V15 rebuilt how people grow: grades, walls, traits, Destiny, a divided year and legacy points; see `docs/V15.md`, and `docs/NEXT.md` for how it plays and what comes next. Since V14.3 all of it is drawn as a cut-paper theatre. See `docs/credits` for what was
borrowed, and from whom.

## Running it

The game ships pre-built as static files, so you can just **open
`index.html`** in a browser — no Node, no server, nothing to install.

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

What belongs in the game and what does not: `docs/PHILOSOPHY.md`.

The suites drive the built game in Chromium with Playwright (installed
globally here; `npm i -g playwright` elsewhere, and point `SL_CHROMIUM` at a
Chromium binary if it is not at `/opt/pw-browsers/chromium`). The runner
serves the game itself, so nothing else needs to be running.

## Project structure

```
index.html          static entry point — open this to play
bundle.js            built game bundle (React + the game, IIFE, not a module)
style.css            built Tailwind stylesheet
src/game/ui/places.jsx   the room on Home, the villages and the places on the Road, cut from paper
                     (roles: wanted, squad, sensei, family, apprentice, street);
                     add more files and the game uses them, no code changes
src/ShinobiLife.jsx  state, and how the screens fit together
src/game/            everything else, by subject (see docs/ARCHITECTURE.md)
src/main.jsx         mounts <ShinobiLife /> into #root
src/index.css        Tailwind entry (source for style.css)
esbuild.config.js    bundles src/main.jsx -> bundle.js
tailwind.config.js   scans src/**/*.{js,jsx} for classes used
tests/               Playwright suites (npm test) and their shared harness
docs/ARCHITECTURE.md how the code is laid out and how to add to it
tools/               check, words, balance
docs/V13.md          the V13 interface map and migration plan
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
