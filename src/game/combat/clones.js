/* Shadow Clones on the field. Each of them is solid, gets a share of your chakra, knows some of what you know, and is gone after one real hit.
     countsFor(c)      how many somebody can make at once: [2, 4, …]. It grows with ninjutsu and control
     cloneCost(c, n)   what it takes. Every single one costs a good deal, which is why most people never make more than two
     cloneLvl(n)       the more of them, the less is in each
     isClones(m)       is it that technique */
export const isClones = (m) => /shadow clone|multi-shadow/i.test((m || {}).name || "") && !/explod/i.test(m.name);
const STEPS = [[0, 2], [46, 4], [62, 6], [78, 8], [92, 12]];
export const countsFor = (c) => { const s = c.stats || {}, v = (s.nin || 0) * 0.5 + (s.con || 0) * 0.5; return STEPS.filter(([n]) => v >= n).map(([, n]) => n); };
const ease = (c) => ((c.clan === "Uzumaki" || (c.blood || []).includes("Uzumaki")) ? 0.62 : 1);
export const cloneCost = (c, n) => Math.round((8 + n * 10) * ease(c));
export const cloneLvl = (n) => (n <= 2 ? 0.8 : n <= 4 ? 0.68 : n <= 6 ? 0.6 : n <= 8 ? 0.54 : 0.48);
/* how many of them wait for your orders. The others fight on their own, or every turn would take minutes */
export const ORDERS = 4;
