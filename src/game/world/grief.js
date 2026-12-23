/* Who minds when somebody with a name dies by your hand. A blood feud needs a family that is alive, is not yours, and
   wanted them back. Some people had burned that long before you met them, and then somebody says thank you instead. */
import { P, cl, rr } from "../core/helpers.js";
import { rememberVillage } from "./memory.js";

/* did something to their own that nobody has forgiven. from: the year it was done, where the date matters.
   who: whoever they did it to.  say: what comes, and how */
const WRONGED = {
  itachi: { clan: "Uchiha", from: 985, vid: "konoha", say: "Nobody at the compound mentioned Itachi. At the long table there was one more place set, and it was yours." },
  obito: { clan: "Uchiha", vid: "konoha", say: "An old woman you had never met bowed to you in the street in Konoha, very low, and would not say why." },
  kisame: { vid: "kiri", say: "A parcel came from Kirigakure with seven headbands in it, all of them old, and a note: they can go in the ground now." },
  sasori: { vid: "suna", say: "Sunagakure sent somebody to collect the puppets. She asked for them by name, and she had a list of thirty." },
  deidara: { vid: "iwa", say: "Iwagakure has asked where it happened. They would like to put up a wall there, and leave it standing." },
  hidan: { say: "A town with hot springs, that stopped being a village because of him, has sent you a letter with forty signatures." },
  kakuzu: { say: "Four very old men came a long way from a village by a waterfall. They wanted to be told it twice." },
  orochimaru: { vid: "konoha", say: "Eleven families in Konoha wrote to you in the same week. Every letter had a child's name in it." },
};
/* and some have nobody at all */
const ALONE = ["zetsu", "pain", "konan", "jigen", "code", "koji", "delta", "mitsuki", "momoshiki", "urashiki", "isshiki", "kaguya", "kimimaro", "haku", "zabuza", "tayuya", "guren", "kabuto", "kawaki", "eida", "madara"];

/* "feud" if somebody would swear one, "thanks" if somebody is grateful, null if nobody comes */
export function whoMinds(c, id, name) {
  const w = WRONGED[id]; if (w && (!w.from || c.year >= w.from)) return "thanks"; if (ALONE.includes(id)) return null;
  const fam = String(name || "").trim().split(/\s+/); if (fam.length < 2) return null; const f = fam[fam.length - 1];
  if (f === c.clan || f === String(c.name).split(" ").pop()) return null; if ((c.extinct || []).includes(f)) return null; return "feud";
}
export function thanks(c, L, id) {
  const w = WRONGED[id]; if (!w) return; const own = w.clan && w.clan === c.clan;
  if (w.clan && !own && id === "itachi") { P(L, "The Uchiha who are left have stopped looking for him. One of them left a jar of plums on your step.", "g"); }
  else P(L, w.say, "g");
  if (own) c.clanStanding = cl((c.clanStanding || 0) + 12); if (w.vid && w.vid !== c.village) rememberVillage(c, w.vid, c.name + " dealt with somebody they had been looking for", 6); if (c.rogue) c.infamy = Math.max(0, (c.infamy || 0) - 3); else c.standing = cl(c.standing + 5); const g = rr(20000, 90000); c.ryo += g; c.thanked = (c.thanked || 0) + 1;
}
