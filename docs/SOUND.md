# Sounds and music

The sounds of the menus are made in the browser, from noise and a few waves. The music is recorded: real instruments, played by a program, and written for this game. Nothing is taken from the music of a series or of another game. Whose instruments they are: [credits](credits/README.md).

## The menus: `ui/sounds.js`

- One general sound for nearly everything. It has six takes, which are dealt like cards, so the same one never comes twice in a row.
- It becomes softer for somebody who presses a lot, and recovers after a few quiet seconds.
- It comes a little from the side where you have pressed.
- Moving the mouse makes no sound.
- A few things have a sound of their own: `wing` for large wings that pass in front of the page, and `luck` for a tree that belongs to whoever has found it.
- A page of another kind sounds like what it is when it opens: one line in `PLACE`.
- What matters is longer: a step of a tree (`skill`, higher the farther out), a technique that is learned (`learn`), grows (`ring`) or is perfected (`master`), money, a promotion, a year, a death.
- `data-snd="…"` on an element chooses its sound, and `data-snd=""` keeps it quiet. Use it rarely.

How loud they are: the general tap has its peak near −21 dB and is over after 25 milliseconds. A new one should not be louder than `learn`, and hardly anything of it should be above 4 kHz.

## The music of the large moments: `score/`

It is an add-on. One line in `addons.js` puts it in or takes it out. Without it nobody notices that there could be music.

| File | What it does |
|---|---|
| `ui/cue.js` | the large moments say how far they are. This is the only connection |
| `score/marks.js` | when something happens in each kind of moment: somebody arrives, it grows, silence, the strike, what is left |
| `score/choose.js` | which clip belongs to it, and at which second of the scene it begins |
| `score/player.js` | unpacks the clips and plays them |
| `score/clips.js` | the clips themselves, as text. Made by `tools/score/clips.mjs`, never by hand |
| `score/index.jsx` | begins, follows and ends with the picture, and the choice under Options |

**A sad scene never jumps into a fight.** What begins an awakening and what goes on from the eye have the same tempo (69), the same key and the same tune, and what the first one holds rings on into the second. The strings get louder before every large picture, so that nothing comes out of nowhere.

There are two pieces: one for action (a rock band with shamisen, large drums and a bamboo flute) and one for grief (a guitar, a few strings and the flute). Each is cut to the seconds of the scenes.

| Clip | When |
|---|---|
| `omen` | something is wrong, and nobody knows what: a bell far away, a low string, a breath on the flute. It plays while there is still time before the lead has to begin |
| `lead`, `leadSad` | before it begins. Its end is the moment in which the power starts to grow |
| `strike0` to `strike2` | it grows, 0.3 seconds of silence, the strike, and the band. The first beat of the band is at 2.3. Everybody always has the same one of the three |
| `stab` | one blow, for somebody who arrives |
| `strikeSad` | the same seconds with strings, drums and voices, for somebody who has lost somebody or has to strike somebody dear. It has no guitar |
| `pre_hollow`, `pre_burned` and so on | what comes before an eye opens. Every way to awaken (`WAYS` in `ui/awaken.js`) has one, and it follows its pictures |
| `eye_mourn`, `eye_wrath`, `eye_peril`, `eye_still` | from the eye on: two heartbeats, the change, a string that trembles, and the last picture 1.6 seconds after that. `mourn` never has a guitar. In `wrath` it is a shadow at first, and grows for the whole scene |
| `chase`, `dear` | a chase. They go round and round. The second one is for somebody you love |
| `grief`, `farewell` | memories, and people who go |
| `village` | the film that opens a new game: eight pictures of six or nine seconds. A koto alone for the country, then strings for the past, a shamisen for the village, drums for a day in it, a festival, everybody for the fight, a heartbeat for the night, and the tune again at the end |

**To write a new clip:** the notes are in `tools/score/cues.js`, on a grid of sixteenths (`band.js`). `sampler.js` and `studio.js` play them with recorded instruments, which `bank.py` collects from the free libraries in the credits. The libraries are not in this repository, because they are very large. Save the result as mp3 (96 kbit/s) and run `node tools/score/clips.mjs <folder>`.

**A new way to awaken** needs a beginning in `BEFORE` in `cues.js`, exactly as long as its pictures, and a line in `GOES` in `choose.js`.

**A new kind of moment** needs one line in `BY_CUT` in `marks.js`, and if it is a new sort, one in `BY` in `choose.js`.

`tests/music.cjs` checks that every clan, reason and moment has music, that it is there in time, and that the strike is on the beat.
