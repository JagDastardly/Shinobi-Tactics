/* Bloodlines, and what happens when two of them meet in one child. The genes (core/genes.js) keep one place for the bloodline of each
   parent, so a child can carry one that does not show and hand it on.
     kind    eye: a pair of eyes. release: two elements joined into one. body: something the body can do
     pass    how likely it is, in a hundred, to show in a child who has it from the parent whose clan it is NOT, when nothing from the
             other side shows. The bloodline of the child's own clan is decided in systems/family.js, as before 20
   Update 21 decides which of them are dominant and what mixes. Both belong in this file: give a bloodline a `rank` (the higher one shows
   when somebody has two), and write what two of them become into MIXES. Until there is an entry, one shows and the other is carried. */
export const BLOOD = {
  Sharingan: { kind: "eye", pass: 50 }, Byakugan: { kind: "eye", pass: 50 }, "Wood Release": { kind: "release", pass: 5 },
  Shikotsumyaku: { kind: "body", pass: 40 }, Hydrification: { kind: "body", pass: 50 },
};
export const bloodOf = (kg) => BLOOD[kg] || { kind: "release", pass: 50 };
/* "A + B", in the order of the alphabet: { n: the new bloodline, odds, secret: nobody is told that it exists until it has happened } */
export const MIXES = {};
export const mixOf = (a, b) => (a && b && a !== b ? MIXES[[a, b].sort().join(" + ")] || null : null);
/* what shows and what is only carried. pair: [from one parent, from the other], own: the bloodline of the child's clan, r: 0 to 1 */
export function shows(pair, own, r) {
  const [a, b] = pair; if (!a && !b) return { kg: null, carried: null }; const m = mixOf(a, b); if (m && r() * 100 < (m.odds || 0)) return { kg: m.n, carried: null, mixed: true };
  if (a === b) return { kg: a, carried: null }; if (own && (a === own || b === own)) return { kg: own, carried: a === own ? b || null : a || null };
  const l = [a, b].filter(Boolean), one = l.length > 1 && r() < 0.5 ? l[1] : l[0], rest = l.find((x) => x !== one) || null; return r() * 100 < bloodOf(one).pass ? { kg: one, carried: rest } : { kg: null, carried: one, more: rest };
}
