/* What somebody looks like while they run. It depends on why they are running, and on who they are: one enjoys it, another one only thinks of the next step.
     runFace(how, h, beat)   how: hunt, flee, spar, help, or after and leave, when it is somebody of yours. h: { temper, hard, cruel } as in systems/feelings.js, heartOf. beat: 0 for most of the time, 1 for a moment in between
   A face is written as in data/moods.js. They look where they are going, and somebody who is being chased looks back once in a while. All of them are serious about it: no sweat, no open mouths, nobody shouts */
const G = { gx: 0.55 }, BACK = { gx: -1 };
const f = (mouth, o, look) => ({ mouth, ...(look || G), ...(o || {}) });
/* the moment in which somebody understands. Never round eyes and a small mouth, that is a toy: the lids are pulled apart, the iris is small, the brows are drawn together, and the breath has stopped.
   SHOCK: it is coming, and it is too late. HORROR: it has happened to somebody else. DREAD: they know who is standing there */
export const SHOCK = { mouth: "gasp", wide: 0.9, lift: 0.004, brow: 0.006, knit: 1 }, HORROR = { mouth: "gasp", wide: 0.86, lift: 0.01, brow: -0.018, knit: 1 }, DREAD = { mouth: "grit", wide: 0.92, lift: 0.004, brow: -0.006, knit: 1, dread: 1 };
export const kindOf = (h) => (h.cruel ? "cruel" : ["reckless", "blunt", "stubborn", "jealous"].includes(h.temper) ? "fire" : ["charming", "greedy"].includes(h.temper) ? "sly" : ["patient", "suspicious"].includes(h.temper) || (h.hard || 0) > 0.55 ? "cool" : "warm");
export const RUN_FACES = {
  /* they are after somebody */
  hunt: {
    cruel: [f("wry", { brow: 0.04, knit: 0.4, lid: 0.34 }), f("wry", { brow: 0.046, knit: 0.5, lid: 0.3 })],
    fire: [f("grit", { brow: 0.044, knit: 0.9, lid: 0.14 }), f("pressed", { brow: 0.05, knit: 1, lid: 0.22 })],
    sly: [f("slight", { brow: 0.014, lid: 0.26 }), f("wry", { brow: 0.018, lid: 0.2 })],
    cool: [f("firm", { brow: 0.024, knit: 0.4, lid: 0.32 }), f("flat", { brow: 0.028, knit: 0.5, lid: 0.4 })],
    warm: [f("firm", { brow: 0.022, knit: 0.6, lid: 0.12 }), f("pressed", { brow: -0.012, knit: 0.7 })],
  },
  /* somebody is after them */
  flee: {
    cruel: [f("wry", { brow: 0.02, lid: 0.2 }), f("grit", { brow: 0.04, knit: 0.8 }, BACK)],
    fire: [f("grit", { brow: 0.03, knit: 0.9 }), f("pressed", { brow: 0.036, knit: 1 }, BACK)],
    sly: [f("pressed", { brow: -0.012, knit: 0.5 }), f("firm", { brow: -0.008, lid: 0.12 }, BACK)],
    cool: [f("firm", { brow: 0.012, knit: 0.5, lid: 0.2 }), f("flat", { brow: 0.004, knit: 0.5, lid: 0.16 }, BACK)],
    warm: [f("pressed", { brow: -0.01, knit: 0.7, lid: 0.06 }), f("firm", { brow: -0.014, knit: 0.6, lid: 0.08 }, BACK)],
  },
  /* somebody whom they love has left, and they run after them */
  after: {
    cruel: [f("firm", { brow: 0.03, knit: 0.6, lid: 0.24 }), f("pressed", { brow: 0.02, knit: 0.8 })],
    fire: [f("grit", { brow: 0.024, knit: 1, tear: 1 }), f("grit", { brow: 0.02, knit: 1, tear: 1 })],
    sly: [f("pressed", { brow: -0.01, knit: 0.6 }), f("firm", { brow: -0.024, knit: 0.5 })],
    cool: [f("firm", { brow: 0.004, knit: 0.5, lid: 0.18 }), f("pressed", { brow: -0.016, knit: 0.7, lid: 0.1 })],
    warm: [f("pressed", { brow: -0.034, knit: 0.8, tear: 1 }), f("tremble", { brow: -0.044, knit: 0.7, tear: 1 })],
  },
  /* the one who is running away from somebody who loves them. Nobody of them enjoys it */
  leave: {
    cruel: [f("flat", { brow: 0.02, lid: 0.28 }), f("wry", { brow: 0.004, lid: 0.3 }, BACK)],
    fire: [f("pressed", { brow: 0.03, knit: 1 }), f("grit", { brow: -0.006, knit: 1, tear: 1 }, BACK)],
    sly: [f("firm", { brow: 0, lid: 0.2 }), f("slight", { brow: -0.03, lid: 0.14 }, BACK)],
    cool: [f("flat", { brow: 0.006, lid: 0.32 }), f("firm", { brow: -0.014, lid: 0.26 }, BACK)],
    warm: [f("pressed", { brow: -0.03, knit: 0.6, shut: 1 }), f("tremble", { brow: -0.046, knit: 0.6, tear: 1 }, BACK)],
  },
  /* a race or a fight between friends */
  spar: {
    cruel: [f("smirk", { brow: 0.024, lid: 0.2 }), f("smirk", { brow: 0.03, lid: 0.1 })],
    fire: [f("grin", { brow: 0.02 }), f("laugh", { brow: 0.012, lift: 0.01 })],
    sly: [f("smirk", { lid: 0.16 }), f("smile", { shut: "glad", lift: 0.012 })],
    cool: [f("slight", { lid: 0.24, brow: 0.008 }), f("smirk", { lid: 0.2, brow: 0.01 })],
    warm: [f("smile", { lift: 0.012 }), f("laugh", { shut: "glad", lift: 0.016 })],
  },
  /* somebody needs them, and it is far */
  help: {
    cruel: [f("pressed", { brow: 0.03, knit: 0.7 }), f("firm", { brow: 0.03, knit: 0.6, lid: 0.2 })],
    fire: [f("grit", { brow: 0.022, knit: 1 }), f("pressed", { brow: -0.02, knit: 1 })],
    sly: [f("firm", { brow: 0.006, knit: 0.6 }), f("pressed", { brow: -0.024, knit: 0.7 })],
    cool: [f("firm", { brow: 0.016, knit: 0.6, lid: 0.18 }), f("pressed", { brow: 0.0, knit: 0.8 })],
    warm: [f("pressed", { brow: -0.03, knit: 0.9 }), f("firm", { brow: -0.024, knit: 0.9 })],
  },
};
export const runFace = (how, h, beat) => { const l = (RUN_FACES[how] || RUN_FACES.help)[kindOf(h || {})]; return l[beat ? 1 : 0]; };
/* somebody who likes to hurt people: a stern person who has left the villages, or you, after a life like that */
export const cruelTo = (c, p, lean) => (p ? !!(p.cruel || ((p.rogue || p.st === "rog" || p.hates) && ((lean || {}).kind || 0) < 0)) : (c.karma || 0) <= -40);
