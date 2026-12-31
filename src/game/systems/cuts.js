/* Cutscenes: a few pictures, one after the other, with what happens in them. Nobody has to decide anything, and one button ends it.
     cut(c, { k, t, head, frames: [{ txt, k, pic, next, after }], s })     puts one up. It is shown before anything else (modals/cuts.jsx)
       pic    a line as in docs/SCENES.md, next: what changes after some seconds ("3|n sad"), after: { good, bad, d } for the faces, txt: one or more paragraphs
       s      who is in it: { cast: { n: { n: name, g, id, p, vid, age, nin }, w: …, kin: … }, land: the country }
     place(line, land)    fills in the country. Every line is drawn the way that country looks, builds and dresses (core/where.js) */
export const place = (line, land) => { const l = String(line || "").split("|"); while (l.length < 7) l.push(""); if (land && !l[5]) l[5] = land; return l.join("|"); };
export function cut(c, x) { if (!c || c.watching || !x || !x.frames || !x.frames.length) return; c.cuts = (c.cuts || []).concat([{ y: c.year, i: 0, ...x }]).slice(-4); }
/* A duel that people will talk about: the last part of it, close up (ui/blows.js), and how it ended. Not every year, so that it stays something large */
export function bout(c, p, won, land, txt) {
  if (c.boutY && c.year - c.boutY < 3) return; c.boutY = c.year; const at = ["wild", "river", "fields"][(c.year + p.n.length) % 3];
  cut(c, { k: "bout", t: won ? "The Last Blow" : "On One Knee", s: { cast: { n: { rg: 0, nin: 1, ...p } }, y: c.year, k: "bout:" + p.n }, frames: [{ txt, pic: place("land " + at + "|evening||me 330 resolved,n 690 < cold|shot blows " + (won ? "won" : "lost") + "||", land) }] });
}
export const nextFrame = (c) => { const q = (c.cuts || [])[0]; if (!q) return; if (q.i + 1 < q.frames.length) q.i += 1; else c.cuts = c.cuts.slice(1); if (c.cuts && !c.cuts.length) delete c.cuts; };
export const skipCut = (c) => { c.cuts = (c.cuts || []).slice(1); if (!c.cuts.length) delete c.cuts; };
