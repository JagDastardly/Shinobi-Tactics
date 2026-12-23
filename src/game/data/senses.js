/* How people are read. Four senses, and what each of them is any good at.
   seen     chakra, with eyes that can see it: the Byakugan above all, then the Rinnegan, then the Sharingan
   felt     chakra, without looking: sensors, some families, sage energy. Anybody can feel somebody enormous
   judged   what they do with their hands and feet: fights won, Intellect, years
   known    what you have been told, what you have read, and what you remember from last time
   A sense is worth nothing by itself. It is set against whoever you are looking at: see combat/senses.js */
export const SENSES = {
  seen:   { n: "Chakra Sight", short: "seen", d: "Eyes that see chakra read releases, reserves and techniques being formed. They fall off with distance." },
  felt:   { n: "Sensory", short: "felt", d: "A sensor needs no eyes for this: strength, reserves and releases, through mist and at any distance. People who fight with their hands give little away." },
  judged: { n: "Instinct", short: "judged", d: "How they stand, how they fight, what they lean on. It comes from the fights you have won, Intellect and years." },
  known:  { n: "Knowledge", short: "known", d: "Files, stories, and what they did last time. It does not matter how well they hide." },
};

/* the eyes. see: how much chakra they show. move: how well they follow a body. range: tiles before it blurs.
   dark: how much mist, blood and dust cost them. grow: what practice adds, by control */
export const EYES = {
  "Byakugan":  { see: 46, move: 0.62, range: 7, dark: 0.15, grow: 0.3 },
  "Tenseigan": { see: 66, move: 0.8, range: 9, dark: 0.1, grow: 0.25 },
  "Jogan":     { see: 60, move: 0.7, range: 7, dark: 0.15, grow: 0.2 },
  "Rinnegan":  { see: 56, move: 0.85, range: 6, dark: 0.4, grow: 0.2 },
  "Sharingan": { see: 20, move: 1.25, range: 4, dark: 0.8, grow: 0.12 },
};
/* born to it. seen: raised with the eyes, so they know what they are looking at. felt: chakra, blood, insects, scent */
export const BORN = {
  Hyuga: { seen: 14, judged: 4 }, Otsutsuki: { seen: 10, felt: 14 }, Uchiha: { seen: 4, judged: 5 }, Uzumaki: { felt: 18 }, Yamanaka: { felt: 16, judged: 4 },
  Senju: { felt: 9 }, Aburame: { felt: 15 }, Inuzuka: { felt: 13, judged: 3 }, Kamizuru: { felt: 11 }, Nara: { judged: 9 },
};

/* what there is to find out, and how good each sense is at finding it: seen, felt, judged, known */
export const FACTS = {
  health:    { n: "how hurt they are",       by: [1, 0.7, 1, 0] },
  composure: { n: "their composure",         by: [0.8, 0.5, 1, 0] },
  release:   { n: "their releases",          by: [1.12, 0.85, 0.42, 0.9] },
  reserve:   { n: "how much chakra they have", by: [1.1, 1, 0.3, 0.5] },
  strength:  { n: "how strong they are",     by: [0.85, 1, 0.9, 0.9] },
  style:     { n: "how they fight",          by: [0.5, 0.25, 1, 0.9] },
  skill:     { n: "what they are good at",   by: [0.75, 0.4, 0.95, 0.85] },
  trait:     { n: "what is dangerous about them", by: [0.55, 0.3, 0.9, 1] },
  moves:     { n: "their techniques",        by: [0.72, 0.3, 0.85, 1] },
};
/* following a body is a different thing from seeing the chakra in it */
export const BY_MOVE = ["style", "skill", "moves", "composure"];
