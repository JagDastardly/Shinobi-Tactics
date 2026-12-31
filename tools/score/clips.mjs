/* puts finished recordings into the game: node tools/score/clips.mjs <folder with mp3 files>   writes src/game/score/clips.js. How they are made: docs/SOUND.md */
import fs from "fs"; import path from "path";
const dir = process.argv[2]; if (!dir) { console.log("which folder?"); process.exit(1); }
const l = fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).sort();
fs.writeFileSync(new URL("../../src/game/score/clips.js", import.meta.url), "/* made by tools/score/clips.mjs. Not written by hand */\nexport const CLIPS = {\n" + l.map((f) => "  " + path.basename(f, ".mp3") + ': "' + fs.readFileSync(path.join(dir, f)).toString("base64") + '",').join("\n") + "\n};\n"); console.log(l.length + " clips");
