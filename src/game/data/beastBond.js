/* How well somebody gets along with the tailed beast inside them: five steps, and the number c.beast.rel (0 to 100) decides which one it is. There is no other ladder.
   What follows from it: systems/bond.js (what you learn, what can go wrong), combat/cloak.js (what a cloak costs), battle/forms.js (which one you can use) */
export const BEAST_BOND = [
  { n: "Sealed", at: 0, d: "The beast is furious with you. You can only take its chakra by force.", gives: "Version One, and it burns you", j: [] },
  { n: "Bargaining", at: 24, d: "The beast talks to you, and wants something in return for everything.", gives: "Version Two, and arms of chakra. You are hardly in control", j: ["Chakra Arms"] },
  { n: "Named", at: 48, d: "The beast has told you its name. Nobody had asked it for that in four hundred years.", gives: "Its own techniques and its nature, and the Tailed Beast Bomb. Both cloaks cost less", j: ["Tailed Beast Bomb"], own: 1 },
  { n: "Partner", at: 72, d: "You fight together now, and the beast gives you its chakra of its own free will.", gives: "Tailed Beast Mode", j: ["Tailed Beast Rasengan"] },
  { n: "Complete", at: 92, d: "The two of you trust each other completely, and you can use everything that the beast can do.", gives: "Version One costs no health anymore, and Tailed Beast Mode lasts longer", j: ["Tailed Beast Bomb Barrage", "Chakra Sharing"] },
];
export const bondStep = (rel) => BEAST_BOND.reduce((a, s, i) => ((rel || 0) >= s.at ? i : a), 0);
/* what you can do about it. Each takes a Training action. rel: how much it changes, needs: from which step on */
export const BEAST_ACTS = [
  { id: "meditate", n: "Sit down in front of the bars", d: "You sit down in front of the cage and talk to the beast, without asking for anything. The beast does not like that at first.", rel: [6, 14] },
  { id: "argue", n: "Argue with it about the villages", d: "The beast says that every village has lied to the children who had to carry one of them. It is not wrong. Intellect goes up a little.", rel: [4, 12], int: true },
  { id: "pull", n: "Pull chakra out of it", d: "It always works, and makes you stronger. The beast will hate you more for it.", rel: [-14, -6], power: true },
  { id: "name", n: "Ask it what it is called", d: "Nobody ever asks. It will only answer if it trusts you.", rel: [10, 20], needs: 1, once: 1 },
  { id: "share", n: "Offer it something of yours", d: "A memory, the name of somebody you love, or the reason why you do not give up.", rel: [12, 22], needs: 2 },
  { id: "sync", n: "Train the transformation", d: "You learn to fight as one. It makes you stronger, and it costs you health.", rel: [6, 12], needs: 3, power: true },
];
/* forms that were written down as techniques once. They are put on in a fight (battle/forms.js) and take no place among the techniques */
export const CLOAK_ARTS = ["Version One Cloak", "Version Two Transformation", "Tailed Beast Mode", "Chakra Mode"];
/* everything somebody can only do because of a beast. b: a row of BEASTS */
export const bondArts = (b) => BEAST_BOND.flatMap((s) => s.j).concat(CLOAK_ARTS, (b && b.j) || []);
