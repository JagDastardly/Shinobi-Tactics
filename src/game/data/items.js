/* Things you use once. f says which effect in combat/fight.js useItem() it has. */
export const ITEMS = {
  pill:    { n: "Soldier Pill", f: "ck", v: 45, cost: 8000, rank: 1, d: "Gives back 45 chakra." },
  bigpill: { n: "Three-colour Pill", f: "ck", v: 110, cost: 26000, rank: 3, d: "Gives back 110 chakra. The red one is the problem." },
  food:    { n: "Food Pill", f: "hp", v: 50, cost: 11000, rank: 1, d: "Heals 50 HP." },
  salve:   { n: "Field Dressing", f: "hp", v: 110, cost: 30000, rank: 3, d: "Heals 110 HP." },
  antidote:{ n: "Antidote", f: "cure", v: 15, cost: 9000, rank: 1, d: "Takes off poison, bleeding, burning and anything else that is on you, and heals 15 HP." },
  salts:   { n: "Smelling Salts", f: "wake", cost: 9000, rank: 1, d: "Wakes you from any illusion and clears your eyes." },
  tea:     { n: "Flask of Tea", f: "calm", cost: 8000, rank: 1, d: "Your composure is whole again, and holds for two turns." },
  smoke:   { n: "Smoke Bomb", f: "evade", cost: 7000, rank: 1, d: "You slip the next attack, and mist covers the field." },
  tag:     { n: "Explosive Tag", f: "dmg", v: 38, cost: 13000, rank: 1, d: "38 damage. It cannot be dodged." },
  bigtag:  { n: "Tag Bundle", f: "dmg", v: 85, cost: 38000, rank: 3, d: "85 damage. It cannot be dodged." },
  senbon:  { n: "Paper-weight Senbon", f: "snap", v: 16, cost: 10000, rank: 1, d: "16 damage, and it stops a technique they are forming." },
  poison:  { n: "Vial of Poison", f: "poison", cost: 15000, rank: 2, d: "Poison that gets worse every turn." },
  wire:    { n: "Trip Wire", f: "pin", cost: 12000, rank: 2, d: "They cannot dodge or move away for two turns." },
  flash:   { n: "Flash Bomb", f: "blind", cost: 12000, rank: 2, d: "They miss much more for three turns. May stop a technique they are forming." },
  breaker: { n: "Breaching Charge", f: "crack", v: 24, cost: 18000, rank: 3, d: "Takes away a guard and any shield, and shakes them badly." },
  sealward:{ n: "Barrier Scroll", f: "ward", v: 0.16, cost: 24000, rank: 3, d: "A shield worth a sixth of your health." },
  oil:     { n: "Toad Oil Flask", f: "ground", g: "fire", cost: 11000, rank: 2, d: "Sets the ground burning. Fire and Wind hit harder." },
  water:   { n: "Water Scroll", f: "ground", g: "water", cost: 11000, rank: 2, d: "Floods the field. Water and Lightning hit harder." },
  rod:     { n: "Lightning Rod", f: "ground", g: "charge", cost: 11000, rank: 2, d: "Charges the air. Lightning hits harder and composure breaks sooner." },
  jar:     { n: "Jar of Lamp Oil", f: "lay", k: "oil", t: 4, cost: 9000, rank: 1, d: "Covers them in oil for three turns. The next fire goes up all at once." },
  frost:   { n: "Frost Tag", f: "lay", k: "chill", t: 4, cost: 14000, rank: 2, d: "Chilled for three turns: they dodge worse, move much less, and a heavy blow shatters it." },
  chalk:   { n: "Chalk Ball", f: "lay", k: "mark", t: 3, cost: 9000, rank: 1, d: "Marks them. The next hit cannot miss, and lands a quarter harder." },
  heart:   { n: "Forbidden Pill", f: "atk", v: 30, cost: 32000, rank: 4, d: "Attack far up for three turns. Costs 30 HP." },
};
/* the shop sells them in threes */
export const ITEM_STOCK = Object.entries(ITEMS).map(([id, i]) => ({ id, n: i.n + " ×3", d: "Battle item. " + i.d, cost: i.cost, kind: "item", ct: 3, rank: i.rank }));
