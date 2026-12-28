/* The Ninja Way: what somebody swears to live by when they first tie the headband on. Chosen once and kept for life.
   n, d        the name, and what it means to the person who says it
   say, fx     what it gives, in words and in the same terms as a trait (data/gifts.js)
   breaks      what would break it. Only ever a choice the player makes, marked and asked about first. Without it, nothing can
   how         the line for the record when it is broken
   Add one: a line here, and if it can be broken, a trait called broken_<id> and something marked breaks: "<id>". */
export const NINDO = {
  giveup: { n: "Never Give Up", d: "You keep getting up, however many times it takes.", say: "More health and composure in a fight.", fx: { hp: 14, poise: 6 }, breaks: "Surrender when you could still fight on.", how: "gave up while there was still a fight to be had" },
  word: { n: "My Word Is My Bond", d: "If you say you will do something, you do it.", say: "People come around to you sooner. Promises you keep are remembered longer.", fx: { bond: 18 }, breaks: "Break a promise you made.", how: "broke a promise" },
  comrades: { n: "Comrades First", d: "Nobody on your squad is left behind. If the mission is in the way of that, the mission can wait.", say: "Steadier in a fight, and closer to your squad.", fx: { poise: 5, bond: 10 }, breaks: "Leave a living teammate behind.", how: "left a teammate behind" },
  village: { n: "Protect the Village", d: "You fight for the people behind the walls, and you would like them to still be there tomorrow.", say: "Your standing grows by itself, and you give less ground.", fx: { shun: -1, def: 4 }, breaks: "Leave your village, or help its enemies.", how: "turned away from the village" },
  life: { n: "Never Take a Life", d: "You will stop people, but you will not kill them.", say: "You heal well. People you beat are spared, always.", fx: { heal: 3, hp: 8 }, breaks: "Go into a fight meaning to kill.", how: "took a life" },
  vengeance: { n: "Vengeance", d: "Somebody took a person from you. You are going to find them.", say: "You hit harder. Somebody out there did something to you, and you will find them.", fx: { atk: 6 }, breaks: "Forgive the one you swore to kill.", how: "forgave the one they had sworn to kill" },
  strength: { n: "Strength Above All", d: "You want to be the strongest there is, and to meet everybody who might be stronger.", say: "All training goes a little faster.", fx: { learn: { all: 0.06 } } },
  own: { n: "Walk My Own Path", d: "You decide how to live. No clan, village or teacher decides it for you.", say: "Harder to read, harder to hit.", fx: { eva: 3, read: 4 } },
  knowledge: { n: "Seek All Knowledge", d: "You want to learn every technique there is, and everything the archives keep locked.", say: "You take up techniques much faster.", fx: { study: 0.22 } },
  teacher: { n: "Surpass My Teacher", d: "The best way to thank the person who taught you is to become better than they are.", say: "Every skill comes a little further by itself.", fx: { pot: { all: 3 } } },
  wrong: { n: "Prove Them Wrong", d: "They said you would never amount to anything. You are going to show them.", say: "Skills you have no gift for come more easily.", fx: { under: 8 } },
  regret: { n: "Live Without Regret", d: "You would sooner try something and be wrong than wonder about it for the rest of your life.", say: "Luck leans your way.", fx: { luck: 6 } },
};
export const WAY_IDS = Object.keys(NINDO);
/* shinobi out of the histories already have one */
export const CANON_WAY = { naruto: "giveup", narutoK: "comrades", sasuke: "vengeance", sakura: "wrong", hinata: "giveup", shikamaru: "village", neji: "wrong", gaara: "village", kakashiY: "comrades", kakashiK: "comrades", madara: "strength", hashirama: "village", tobirama: "village", hiruzen: "village", minatoK: "village", tsunadeK: "life", rocklee: "wrong" };
export const CANON_TEMPER = { naruto: "stubborn", narutoK: "loyal", sasuke: "jealous", sakura: "blunt", hinata: "gentle", shikamaru: "patient", neji: "suspicious", gaara: "suspicious", kakashiY: "loyal", kakashiK: "patient", madara: "stubborn", hashirama: "merciful", tobirama: "blunt", hiruzen: "patient", minatoK: "gentle", tsunadeK: "blunt" };
