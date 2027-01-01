/* What a clan has in its blood: one thing for each clan, always on, that nobody else can do. It costs no slot and is not learned.
     { n, d: what it does, in one sentence, fx: anything gearVal understands, gp: a gear perk, and rules for a fight: }
       start(b, f, k)          before the first turn
       turn(b, f, k, foe)      at the end of every turn. Returns a line for the record, or nothing
       out(b, f, d, m, k)      what f does to d is multiplied by this
       into(b, a, f, m, k)     what f takes from a is multiplied by this
       landed(b, f, d, m, k)   after f has hit d. Returns a line, or nothing
       aim(m, k)               percent that f misses less often
   k: how far it has come, 0.5 for a child to 1.25 for a master (combat/clanGifts.js). f.gm: a place to remember things during one fight
   A new clan needs one entry here, one in ui/signs.js for its pictures, and nothing else */
const PHYS = ["tai", "ken", "wep"], fist = (m) => PHYS.includes(m.kind), roll = (n) => Math.random() * 100 < n;
const once = (f, key) => { if (f.gm[key]) return false; f.gm[key] = 1; return true; };
/* what somebody has in its place who was born into a clan without its release */
export const WITHOUT = {
  Kaguya: { n: "Sword Dance", d: "Every time in a row that you hit somebody with your fists or a weapon, the next hit of that kind does more damage, up to three times.", out: (b, f, d, m, k) => (fist(m) ? 1 + 0.05 * k * Math.min(3, f.gm.dance || 0) : 1), landed: (b, f, d, m) => { f.gm.dance = fist(m) ? (f.gm.dance || 0) + 1 : 0; return ""; } },
};
export const CLAN_GIFTS = {
  /* Konohagakure */
  Uchiha: { n: "Eyes That Learn", d: "Once you have been hit by a technique in a fight, it does much less to you for the rest of that fight.", into: (b, a, f, m, k) => { const s = f.gm.seen || (f.gm.seen = {}), was = s[m.name]; s[m.name] = 1; return was ? 1 - 0.18 * k : 1; } },
  Hyuga: { n: "Gentle Fist", out: (b, f, d, m, k) => (fist(m) ? 1 + 0.07 * k : 1), d: "Your fists hit the points where chakra leaves the body. Now and then an opponent cannot use techniques for a turn.", landed: (b, f, d, m, k) => { if (!fist(m) || d.fx.seal > 0 || !roll(24 * k)) return ""; d.fx.seal = 2; return "The hit closes a chakra point. {d} can hardly use any techniques for a turn."; } },
  Senju: { n: "Living Body", d: "Your wounds close while you are still fighting. You get a little health back every turn.", turn: (b, f, k) => { f.hp = Math.min(f.max, f.hp + Math.round(f.max * 0.016 * k)); } },
  Uzumaki: { n: "Hard to Kill", d: "You have more chakra than others. Once in a fight, when you are badly hurt, your body pulls itself together.", fx: { ck: 16 }, turn: (b, f, k) => { if (f.hp <= 0 || f.hp > f.max * 0.32 || !once(f, "up")) return ""; const n = Math.round(f.max * 0.13 * k); f.hp += n; return "{f} should not be able to stand anymore, and gets up all the same. +" + n + " health."; } },
  Nara: { n: "Three Moves Ahead", d: "You have thought about the fight before it begins. The attacks of the first turns do less to you, and whatever holds an opponent holds a turn longer.", fx: { long: 1 }, into: (b, a, f, m, k) => ((b.turn || 1) <= 3 ? 1 - 0.18 * k : 1) },
  Akimichi: { n: "Reserves", d: "You have more health than others, and hit harder in the first turns, while you have not used up your last meal.", fx: { hp: 20 }, out: (b, f, d, m, k) => ((b.turn || 1) <= 3 && fist(m) ? 1 + 0.13 * k : 1) },
  Yamanaka: { n: "An Open Mind", d: "You feel what other people are about to do, so that attacks do a little less to you, and your illusions go deeper.", fx: { read: 14 }, out: (b, f, d, m, k) => (m.kind === "gen" ? 1 + 0.12 * k : 1), into: (b, a, f, m, k) => 1 - 0.07 * k },
  Inuzuka: { n: "Blood on the Wind", d: "You smell a wound. You hit harder whenever your opponent is bleeding or below half health.", out: (b, f, d, m, k) => (d.fx.bleed > 0 || d.hp < d.max * 0.5 ? 1 + 0.12 * k : 1) },
  Aburame: { n: "The Colony Eats", d: "Your insects sit on the opponent from the first turn. They bring you a little chakra every turn, and make the opponent tired in a long fight.", turn: (b, f, k, foe) => { f.ck = Math.min(f.ckMax, f.ck + Math.round(f.ckMax * 0.03 * k)); void foe; }, out: (b, f, d, m, k) => 1 + Math.min(0.16, 0.018 * Math.max(0, (b.turn || 1) - 2)) * k },
  Sarutobi: { n: "Nothing Twice", d: "You know so many techniques that nobody can get used to you. A technique hits harder when the one before it was a different kind.", out: (b, f, d, m, k) => { const key = m.nature || m.kind, was = f.gm.last; f.gm.last = key; return was && was !== key ? 1 + 0.16 * k : 1; } },
  Hatake: { n: "One Clean Strike", d: "Your first hit in every fight does a great deal more than any other.", out: (b, f, d, m, k) => (once(f, "first") ? 1 + 0.4 * k : 1) },
  Suisho: { n: "Facets", d: "Techniques break on you like light. Ninjutsu does less to you, and a part of it goes back.", into: (b, a, f, m, k) => (m.kind === "nin" ? 1 - 0.12 * k : 1), struck: (b, a, f, m, k, n) => (m.kind === "nin" ? Math.round(n * 0.1 * k) : 0) },
  /* Sunagakure */
  Sabaku: { n: "The Sand Is Faster", d: "Every third turn the sand gets in the way of an attack by itself, and it does a third less to you.", into: (b, a, f, m) => { const t = b.turn || 1; if (f.gm.sand !== undefined && t - f.gm.sand < 3) return 1; f.gm.sand = t; return 0.68; } },
  Kazekari: { n: "Something on the Blade", d: "Everything you own has been dipped in something. Your hits often poison.", out: (b, f, d, m, k) => (d.fx.poison > 0 ? 1 + 0.08 * k : 1), landed: (b, f, d, m, k) => { if (!fist(m) || d.fx.poison > 0 || !roll(34 * k)) return ""; d.fx.poison = 3; d.fx.poisonN = Math.max(1, d.fx.poisonN || 1); return "There was poison on it."; } },
  Akabane: { n: "Dry Air", d: "The air around you is so hot that opponents get tired. Whoever is burning takes more from everything you do.", out: (b, f, d, m, k) => (d.fx.burn > 0 ? 1 + 0.24 * k : 1 + 0.03 * k), landed: (b, f, d, m, k) => { if (m.kind !== "nin" || d.fx.burn > 0 || !roll(26 * k)) return ""; d.fx.burn = 2; return "{d} is burning."; } },
  /* Kirigakure */
  Yuki: { n: "Cold Hands", d: "Whoever you hit gets colder. Now and then somebody freezes to the ground for a turn.", out: (b, f, d, m, k) => 1 + (d.fx.pin > 0 ? 0.12 : 0.02) * k, landed: (b, f, d, m, k) => { if (m.kind === "gen" || d.fx.pin > 0 || !roll(28 * k)) return ""; d.fx.pin = 2; d.fx.open = Math.max(d.fx.open || 0, 1); return "{d} is frozen to the ground."; } },
  Hozuki: { n: "Body of Water", d: "Fists and blades go through you, and do much less than they should. Lightning does more.", into: (b, a, f, m, k) => (/Lightning|Storm/.test(m.nature || "") ? 1.18 : fist(m) ? 1 - 0.22 * k : 1) },
  Hoshigaki: { n: "Blood in the Water", d: "You have a great deal of chakra, and get stronger with every wound that you give. You hit bleeding opponents harder.", fx: { ck: 12 }, gp: { serrated: 1 }, out: (b, f, d, m, k) => (d.fx.bleed > 0 ? 1 + 0.13 * k : 1) },
  Kaguya: { n: "Bones Like Blades", d: "Whoever hits you with fists or a weapon is cut on your bones.", struck: (b, a, f, m, k, n) => (fist(m) ? Math.max(2, Math.round(n * 0.2 * k)) : 0) },
  Terumi: { n: "Two Bloods", d: "Heat does little to you, and your techniques often burn.", into: (b, a, f, m, k) => (/Fire|Lava|Boil|Scorch/.test(m.nature || "") ? 1 - 0.32 * k : 1), landed: (b, f, d, m, k) => { if (m.kind !== "nin" || d.fx.burn > 0 || !roll(18 * k)) return ""; d.fx.burn = 2; return "{d} is burning."; } },
  /* Kumogakure */
  Yotsuki: { n: "Charged", d: "There is always lightning on your skin. Whoever touches you loses their composure, and your fists hit a little harder.", out: (b, f, d, m, k) => (fist(m) ? 1 + 0.09 * k : 1 + 0.03 * k), jolt: (m, k) => (fist(m) ? 10 * k : 3 * k) },
  Kurogane: { n: "Light Turns Corners", d: "Your techniques follow whoever tries to get out of the way. It is hard to dodge them.", aim: (m, k) => (m.kind === "nin" ? 14 * k : 0), out: (b, f, d, m, k) => (m.kind === "nin" ? 1 + 0.05 * k : 1) },
  Kazama: { n: "Already Gone", d: "You are harder to hit than anybody else, and hardest of all just after you have hit somebody.", fx: { eva: 6 }, into: (b, a, f, m, k) => (f.gm.gone === (b.turn || 1) ? 1 - 0.1 * k : 1), landed: (b, f) => { f.gm.gone = (b.turn || 1); return ""; } },
  /* Iwagakure */
  Kamizuru: { n: "Wax", d: "You begin every fight behind a layer of wax, and the bees go on mending it.", gp: { ward: 1 }, turn: (b, f, k) => { const top = Math.round(f.max * 0.08); if (f.shield < top) f.shield = Math.min(top, f.shield + Math.round(f.max * 0.013 * k)); } },
  Gansaku: { n: "Nothing Stands", d: "You know where a wall breaks. Shields and guards help much less against you.", out: (b, f, d, m, k) => (d.guard || d.shield > 0 ? 1 + 0.34 * k : 1 + 0.05 * k), landed: (b, f, d, m, k) => { if (!(d.poise > d.poiseMax * 0.5)) d.poise = Math.min(d.poiseMax || 99, (d.poise || 0) + 3 * k); return ""; } },
  Kanagi: { n: "Black Skin", d: "Your skin is harder than other people's armor. Everything does a little less to you, and you are a little slower.", fx: { eva: -3 }, into: (b, a, f, m, k) => (m.kind === "gen" ? 1 : 1 - 0.12 * k) },
  Doroki: { n: "It Was Only Mud", d: "Once in a fight, a hit that would have hurt you badly hits a copy of mud.", save: (b, f, n, k) => (n > f.max * 0.13 && once(f, "mud") ? Math.round(n * (1 - 0.7 * Math.min(1, k))) : n) },
  /* the others */
  Tsuchigumo: { n: "Threads", d: "There are threads on your fingers that nobody sees. Now and then somebody you hit is caught in them for a turn.", out: (b, f, d, m, k) => 1 + (d.fx.pin > 0 ? 0.16 : 0.03) * k, landed: (b, f, d, m, k) => { if (m.kind === "gen" || d.fx.pin > 0 || !roll(30 * k)) return ""; d.fx.pin = 2; d.fx.open = Math.max(d.fx.open || 0, 1); return "{d} is caught in threads."; } },
  Otsutsuki: { n: "Not From This World", d: "Your chakra is not the same as other people's. You have more of it, and the releases of this world do a little less to you.", fx: { ck: 14 }, into: (b, a, f, m, k) => (m.kind === "nin" && m.nature ? 1 - 0.08 * k : 1) },
  "Civilian-born": { n: "Nothing to Lose", d: "Nobody expects anything from you. You hit harder against people who are stronger than you, and when you are losing.", out: (b, f, d, m, k) => ((d.lvl && f.rate && d.lvl > f.rate) || f.hp < f.max * 0.4 ? 1 + 0.055 * k : 1) },
};
