/* What the hunter-nin of each village get out before a fight. c: the color of their chakra, sign: whose hand seals. Their blades all fight with a sword. tracker and keeper: what the other two of a team have, if it is not a kunai and hand seals. Used by systems/readied.js */
export const AURA_OF = {
  konoha: { c: "#7fe08a", sign: "wood" }, kiri: { c: "#a8dcf0", sign: "water", tracker: "needles" }, iwa: { c: "#f09a58", sign: "earth", tracker: "fists" }, suna: { c: "#ffc860", sign: "water" },
  kumo: { c: "#ffe66a", sign: "bolt", tracker: "fists" }, ame: { c: "#7ad8f0", sign: "water", tracker: "needles" }, taki: { c: "#66e0d0", sign: "water" }, kusa: { c: "#c8e070", sign: "earth", tracker: "needles" },
  yu: { c: "#ff7a94", sign: "fire", tracker: "needles" }, oto: { c: "#c08cff", sign: "shadow" }, uzu: { c: "#ff7a4a", sign: "fire", keeper: "tags" }, yuki: { c: "#cfeaff", sign: "water" },
};
/* Hunters who do not wait until both sides stand there (ui/opener.js). k: what they do, by: which of the three it is (0 the leader, 1 the second one, 2 the third one), of: what flies through a genjutsu
   In Konohagakure many learn the Great Fireball. The hunters of Otogakure fight with sound, and those of Yugakure are actors, so both of them know how to make somebody see what is not there */
export const OPENS = { konoha: { k: "fire", by: 2, c: "#ff8a3a" }, oto: { k: "genjutsu", by: 0, of: "rings", c: "#a06cff" }, yu: { k: "genjutsu", by: 0, of: "petals", c: "#ff6f9a" } };
