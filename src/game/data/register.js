/* The Register of Kirigakure: the slate at the harbor on which every Genin has a place (systems/register.js has the rules).
   From the source: the graduation that was a fight between classmates and how it ended, families of three kinds, the fear of bloodlines,
   the hunters, and a Mizukage who trusted nobody. From us: the slate, the challenges, the mark and the teachers who watch */
export const FROM = 965, UNTIL = 992, SIZE = 36, LEAVE = 17;
/* the three kinds of families, and how many places lower they begin */
export const KINDS = [["has always been here", 0], ["joined as an ally", 4], ["was defeated and taken in", 10]];
/* what a place on the slate is worth: from this place on, in words, and what a year there does */
export const BANDS = [
  { to: 8, n: "The First Eight", d: "You have a room with a window, meat twice a week, and the work that pays.", pay: 24000, health: 6 },
  { to: 24, n: "The Middle", d: "You share a room with five others. Nobody is hungry, and nobody looks at you.", pay: 6000, health: 0 },
  { to: 99, n: "The End of the Slate", d: "You sleep in the hall behind the kitchen, eat what is left, and get the work that nobody wants.", pay: 0, health: -9 },
];
export const TERMS = {
  hit: { n: "Until Somebody Is Hit", d: "It is over in a moment, and speed decides it." },
  yield: { n: "Until Somebody Yields", d: "A real fight on the field. Nobody dies in it." },
  death: { n: "To the Death", d: "Both of you have to sign. Your life can end here, or you can win and let the other one live." },
};
/* helping somebody in secret: what it is about, and what the other one did with it. {n} is the one who needs it */
export const HELP = [
  ["{n} has had nothing to eat since yesterday, because the kitchen serves the first names on the slate first.", "You left half of your fish on the window of {n}, and the bowl came back washed."],
  ["{n} has to carry forty barrels before the evening, alone.", "You carried half of the barrels for {n} after dark, when the foreman had gone home."],
  ["{n} cannot read the orders on the board and is ashamed of it.", "You read the orders to {n} behind the boat sheds, every evening for two weeks."],
  ["{n} has a fever and will lose the place on the slate if somebody else is not at work in the morning.", "You did the work of {n} for three days, with the hood pulled down, and nobody noticed."],
  ["{n} wants to write to a brother who has left the village. That is forbidden.", "You put the letter of {n} into a barrel of salt fish that went to the Land of Tea."],
];
/* the teachers. want: what they have been watching for. gift: the technique they begin with. up: what they train most */
export const TEACHERS = {
  hunt: { n: "A Hunter of Missing-nin", want: "sees much and says little", sign: "The same person has stood at the end of the pier on three evenings. The face is covered, and it looks at you, and not at the ships.", say: "You knew that I was there, and you told nobody. That is the only thing I cannot teach.", with: "You will learn to kill without a sound, and one day the order may name somebody whom you know.", gift: "Silent Killing", up: { int: 3, spd: 3 } },
  blade: { n: "A Swordsman", want: "wins again and again", sign: "A man with a wrapped sword on his back has watched your last fight to the end. He clapped once, and left.", say: "You win. Now you will learn how to win against somebody who is better than you.", with: "You will learn the sword, and people who want your place will come for you.", gift: "Iaido Draw", up: { tai: 4, str: 2 } },
  guard: { n: "A Jonin with a Mark of Her Own", want: "does not do everything that others demand", sign: "A Jonin at the gate has let you pass without looking at your papers. She has an old cross on her arm, and does not hide it.", say: "They wanted something from you, and you said no. I need people who can do that when it matters.", with: "You will learn to protect others. The office will read your letters.", gift: "Water Style: Water Prison", up: { con: 4, nin: 2 } },
  rule: { n: "A Registrar", want: "follows every rule", sign: "The registrar has corrected a mistake next to your name, although nobody had asked for it.", say: "You do what is written down. There are fewer of us than you think.", with: "You will learn how the village is really run. Hardly anybody will trust you.", gift: "Demonic Illusion: False Surroundings", up: { int: 4, gen: 2 } },
  med: { n: "A Medic Who Hides People", want: "helps when it is dangerous", sign: "Somebody has put a clean bandage and a jar of salve under your blanket. There is no name on it.", say: "I know what you did for the others. I do the same, with more beds. If anybody hears of it, we are both dead.", with: "You will learn to heal, and carry a secret that can cost your life.", gift: "Mystical Palm Jutsu", up: { cha: 3, int: 3 } },
};
/* large pictures: data/examScenes.js explains the fields */
const pic = (stage, place, time, back, who, front, weather) => ({ stage, place, time, back, front: front || "", ...(weather ? { weather } : {}), who: who.map(([id, x, tall, left]) => ({ id, x, tall, y: 0, left: !!left })) });
export const PICS = {
  slate: pic("land", "harbor", "day", "", [["x1", 120, 250], ["me", 430, 250], ["local1", 640, 240, 1], ["local2", 760, 245, 1]], "", "fog"),
  duel: pic("land", "harbor", "evening", "", [["x1", 90, 250], ["me", 360, 255], ["rival", 660, 255, 1], ["local1", 880, 240, 1]], "", "fog"),
  mark: pic("land", "harbor", "night", "", [["me", 400, 245], ["rival", 600, 255, 1], ["chief", 800, 270, 1]], "fire 505 402 30", "fog"),
  school: pic("land", "harbor", "day", "", [["chief", 110, 270], ["me", 400, 245], ["rival", 610, 245, 1], ["x2", 880, 265, 1]], "", "fog"),
  teacher: pic("land", "harbor", "night", "", [["me", 380, 245], ["guest", 700, 275, 1]], "", "fog"),
  watch: pic("land", "harbor", "night", "", [["me", 330, 245], ["hunter", 860, 235, 1]], "", "fog"),
  alone: pic("land", "harbor", "night", "", [["me", 500, 250]], "", "fog"),
  lunch: pic("land", "harbor", "day", "", [["a", 300, 235], ["me", 440, 235], ["b", 600, 235, 1]], "fire 520 402 34"),
};
