/* npm run release: makes the file that the launcher downloads, and writes updates.json, where the launcher looks for new versions.
     node tools/release.mjs            the version in package.json, with launcher/notes/<version>.md. Once it is pushed, players are told
     node tools/release.mjs --test     the same, but only for people who have switched on test versions
   A version that has been published is never made again under the same number */
import fs from "fs"; import path from "path"; import { deflateRawSync, crc32 } from "zlib"; import { createHash } from "crypto"; import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), FILES = ["index.html", "bundle.js", "style.css", "LICENSE", "DISCLAIMER.md"];
/* the same files always make the same zip, down to the last byte, so its fingerprint can be checked by anybody */
export function zipGame(v) {
  const parts = [], list = []; let at = 0; FILES.forEach((f) => { const d = fs.readFileSync(path.join(root, f)), z = deflateRawSync(d, { level: 9 }), n = Buffer.from("Shinobi-Tactics-" + v + "/" + f), h = Buffer.alloc(26); h.writeUInt16LE(20, 0); h.writeUInt16LE(0x800, 2); h.writeUInt16LE(8, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(0x5c21, 8); h.writeUInt32LE(crc32(d), 10); h.writeUInt32LE(z.length, 14); h.writeUInt32LE(d.length, 18); h.writeUInt16LE(n.length, 22);
    parts.push(Buffer.from([0x50, 0x4b, 3, 4]), h, n, z); const tail = Buffer.alloc(14); tail.writeUInt32LE((0o100644 * 65536), 6); tail.writeUInt32LE(at, 10); list.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 3]), h, tail, n); at += 4 + 26 + n.length + z.length; });
  const dir = Buffer.concat(list), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(FILES.length, 8); end.writeUInt16LE(FILES.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16); return Buffer.concat([...parts, dir, end]);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const v = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version.replace(/\.0$/, ""), md = fs.readFileSync(path.join(root, "launcher/notes", v + ".md"), "utf8"), title = (md.match(/^# (.*)$/m) || [])[1] || v, list = path.join(root, "updates.json"), U = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : { launcher: { v: "1.0", why: "" }, versions: [] };
  const z = zipGame(v), file = "download/Shinobi-Tactics-" + v + ".zip", sha256 = createHash("sha256").update(z).digest("hex"), old = U.versions.find((x) => x.v === v); if (old && old.sha256 !== sha256 && !process.argv.includes("--not-pushed-yet")) { console.log(v + " exists already, with other files in it. Give the game a new number in package.json, or add --not-pushed-yet"); process.exit(1); }
  fs.mkdirSync(path.join(root, "download"), { recursive: true }); fs.writeFileSync(path.join(root, file), z); const pic = (md.match(/<!-- picture: (\S+) -->/) || [])[1] || "docs/screens/will-of-fire.jpg";
  U.versions = [{ v, name: title.replace(/^[\d.]+:?\s*/, ""), test: process.argv.includes("--test"), size: z.length, sha256, file, picture: pic, notes: md.replace(/^# .*\n+/, "").replace(/<!--.*?-->\n*/g, "") }].concat(U.versions.filter((x) => x.v !== v)).slice(0, 6); fs.writeFileSync(list, JSON.stringify(U, null, 1) + "\n"); console.log(file + ", " + (z.length / 1048576).toFixed(1) + " MB, sha256 " + sha256);
}
