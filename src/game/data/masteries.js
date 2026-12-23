/* Techniques taken so far that they give you back time. Each is three stages of work, paid for in training, and
   each asks for skills most people never reach. Only one can be in use at a time, and living that way takes a toll.
   To add one: a line here. gives: the kind of time (core/time.js) at each stage. toll: health lost a year. */
const knows = (c, ...n) => n.some((j) => (c.jutsu || []).includes(j));
export const WORK = [3, 4, 5]; /* sessions each stage takes */
export const AT = [30, 45, 60]; /* C, B and A in the two skills it leans on */
export const MASTERIES = {
  clone: { n: "A Hundred Pairs of Hands", tech: "Shadow Clone Jutsu", d: "Clones that go to work, train and come home. Everything they did, and everything they feel, comes back to you at once.", can: (c) => knows(c, "Shadow Clone Jutsu", "Multi-Shadow Clone Jutsu"), needs: "Know the Shadow Clone Jutsu", lean: ["cha", "con"],
    gives: [{}, { any: 1 }, { any: 2 }], toll: [0, 3, 6], say: ["They last until noon now.", "One of you ran the errands today. You remember all of them.", "There are three of you at breakfast, and nobody in the house looks up."] },
  flicker: { n: "Never on the Road", tech: "Body Flicker", d: "Two days of walking, done before the kettle boils. What used to be a week's mission is an afternoon.", can: (c) => knows(c, "Body Flicker", "Flying Thunder God"), needs: "Know the Body Flicker", lean: ["spd", "con"],
    gives: [{}, { duty: 1 }, { duty: 1, any: 1 }], toll: [0, 2, 4], say: ["You are sick at the other end of it, but you are at the other end.", "The gate guards have stopped writing down when you leave.", "You were seen in two villages on the same morning. Both are sure."] },
  beasts: { n: "Letters by Wing and Paw", tech: "A summoning contract", d: "Whatever you signed with carries your letters, sits with your children, and tells you who is lying.", can: (c) => !!c.summon, needs: "Sign a summoning contract", lean: ["cha", "int"],
    gives: [{}, { people: 1 }, { people: 1, any: 1 }], toll: [0, 2, 4], say: ["It took the letter. It brought back a different one.", "Your family has started leaving out food for it.", "You have not missed a birthday this year. Somebody reminds you, usually by standing on you."] },
  hands: { n: "Four Hours of Sleep", tech: "Mystical Palm Jutsu", d: "You put back every night what the day took out. It is not sleep, but it will do.", can: (c) => knows(c, "Mystical Palm Jutsu"), needs: "Know the Mystical Palm Jutsu", lean: ["con", "int"],
    gives: [{}, { own: 1 }, { own: 1, any: 1 }], toll: [0, 4, 7], say: ["You can take the ache out of your own legs.", "You trained through the night and were on time in the morning.", "The lamp in your window has not been out since spring."] },
};
