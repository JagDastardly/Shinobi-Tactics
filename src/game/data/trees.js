/* The trees (Update 21): what somebody can learn step by step, for a clan and for each of the eight skills. One line for one step:
     place | where it is used: F fight, Y year | name | how it is done in a fight, or - | what it does
   place: 0 is the first step, A1 A2 B1 B2 C1 C2 are the styles, M is the mastery, 1 and 2 are the clan's work, L1 and L2 the lost style.
   how: "always" for something that works by itself, otherwise kind, chakra, damage, shape and roles as in data/techniques.js. What a step does beyond damage is
   tactics/steps.js for the field and systems/trees.js for the year. The text says exactly what those two do, and tests/v21.cjs plays every one of them. */
import { CLAN_TREES } from "./treesClans.js";
import { SHARED_TREES } from "./treesShared.js";
const T = `
@Nara|Shadows that hold people, and plans.|Shadows|Planning|~Hands of Shadow
0|F|Shadow Imitation|nin 20 0 one3 !hold|Your shadow joins an enemy up to three tiles away. They lose their next turn, and until then they have to take every step that you take. It works again after two turns.
A1|F|Through a Friend's Shadow|always|Your shadow can also start from a teammate who is up to three tiles away from you, and reach three tiles from there.
A2|F|Shadow Needles|nin 24 34 burst4 bleed !root|Your shadow rises from the ground in sharp points and hits enemies who stand close together. They bleed and cannot move on their next turn. Teammates are not hurt.
B1|F|Agreed Signal|always|When your shadow catches an enemy, the teammate closest to them attacks at once, if they stand up to four tiles away from the enemy.
B2|F|Flash Bomb|free 12 0 self !flash|You throw a light that makes all shadows longer. In this turn, your shadow reaches across the whole field. You can still act.
M|F|One Shadow|nin 70 0 field !oneshadow|All shadows on the field join. Every enemy loses their next turn. Once in a fight, and only in a forest, or in fog, rain or a storm, where shadows touch each other.
1|Y|Medicine from the Forest|-|Once a year you make medicine from the antlers that the deer of your family have shed. You get much healthier, or somebody close to you who is injured recovers.
2|F|Mission Plan|always|You plan every fight with your squad before it begins. In the first round, all of you act before the enemies.
L1|F|Shadow Hands|nin 18 30 one5 !choke|Your shadow climbs up an enemy who is held or cannot move, and chokes them. They lose health on each of their next three turns. It ends when somebody hits you.
L2|Y|Speak for the Uncle|-|Your uncle was thrown out of the clan because he had killed with its shadows. Once in your life you ask the clan to forgive him. If they agree, he comes home, and the clan thinks better of you.
@Hozuki|Bodies that turn into water.|Strength of Water|Moving as Water|~Steam
0|F|Water Body|always|Your body turns to water where a fist or a weapon hits you, and you are not hurt. It works again after two of your turns. Lightning still hurts you.
A1|F|Water Shot|nin 10 32 one5 snap ~Water|You shoot a drop of water from your finger. It hits an enemy up to five tiles away, and nothing that stands in between stops it.
A2|F|Heavy Arm|tai 14 46 one1 soak,push ~Water|You fill an arm with water until it is as heavy as a rock. Your hit throws the enemy back and soaks them.
B1|F|Flow Past|always|You can move through tiles where enemies stand, and nothing can pin you to the ground.
B2|F|Join the Water|buff 10 0 tile30 !water|You disappear into water on your own tile or next to you, and come out of any other water on the field.
M|F|Wave|nin 38 44 line6 soak,push !wave ~Water|You turn into a wave that crosses up to six tiles. It carries everybody along, friends too, and leaves water behind. Your next turn comes later than usual.
1|Y|Slip Through|-|Once a year you turn to water, run under the door of a guarded house, and bring back something small that is worth money. If you are in prison, you leave it that way.
2|Y|Train with the Seven|-|Once a year you train with one of the Seven Swordsmen of Kirigakure. You learn a sword technique, and later you get better with every kind of blade.
L1|F|Steam Double|buff 26 0 self !steam|You leave a hot copy of yourself on a tile next to you. When it is hit, it bursts, burns every enemy next to it and leaves mist. It works again after three turns.
L2|Y|Leave a Copy|-|You leave a small copy of yourself in a well, where it stays cool. Once a year it tells you what it has heard. You learn something, or you can warn the village.
@Kazekari|Puppets, threads and poison.|Puppets|Threads|~A Puppet with a Heart
0|F|Chakra Thread|nin 10 14 one4 pull|You fix a thread of chakra to an enemy up to four tiles away and pull them to you.
A1|F|Puppet|buff 24 0 self !puppet|You bring a wooden puppet into the fight. It attacks from its own tile, and you are not hurt when it is hit. Once in a fight.
A2|F|Hidden Weapons|always|There are poisoned needles inside your puppets. Whoever is hit by one of them is poisoned.
B1|F|Move a Teammate|nin 10 0 pal4 !fetch|You fix threads to a teammate up to four tiles away and pull them to you. It also works when they are held or have been knocked out.
B2|F|Puppet Armor|buff 10 0 self !armor|You climb into a puppet that is up to two tiles away. It takes damage in your place until it breaks. Once in a fight.
M|F|Many Puppets|buff 55 0 self !puppets|You bring puppets that you have built into the fight, until three of them are on the field. Once in a fight.
1|Y|Puppet Workshop|-|Once a year you work on your puppets. Each time they get stronger, up to six times, and your children inherit them like that.
2|Y|Poison and Antidote|-|Once a year you make poisons and antidotes. You keep some for your next fights and sell the rest to the puppet corps.
L1|F|Free Puppet|always|One of your puppets moves by itself. It is on the field from the beginning, and you cannot give it orders.
L2|Y|Ask Its Name|-|In your Free Puppet lives the mind of somebody who died. Once in your life you find out who it was, and take it to visit their family.
@Ninjutsu|Techniques that shape chakra outside of the body.|Power|Teamwork|Invention
0|F|Build Up|buff 6 0 self !charge|You prepare your next ninjutsu for a turn. It does nearly twice the damage. If you wait longer than two turns, it is lost.
A1|F|Wide Technique|free 8 0 self !wide|Your next ninjutsu also covers the tiles around its target. It does only two thirds of its damage. You can still act this turn.
A2|F|Two Techniques|free 12 0 self !two|You can use two techniques in this turn. On your next turn you cannot use any. It works again after four turns.
B1|F|Combine|buff 14 0 pal2 !combine|You add your chakra to the next technique of a teammate up to two tiles away. It does half as much damage again and leaves your chakra release on the ground.
B2|F|Hand Over|buff 22 0 pal6 !handover|You begin a technique, and a teammate up to six tiles away finishes it. They act at once, get chakra from you, and hit harder this time.
C1|Y|Useful at Home|-|Once a year you use techniques for ordinary work, such as watering fields or heating a forge. The village likes you more, and you are paid for it.
C2|Y|Change a Technique|-|Once a year you improve one of your techniques, so that it costs less chakra from then on.
M|F|Signature|always|The technique that you have made your own needs no preparation and costs a third less chakra. You choose it on the page where you prepare your techniques.
@Taijutsu|Hitting, dodging and training the body.|Attack|Defense|Training
0|F|Push|tai 0 18 one1 push|You hit an enemy next to you and push them back.
A1|F|Series|tai 10 34 one1 flurry !open|You hit three times in one turn. Until your next turn you cannot guard.
A2|F|Finish|tai 14 78 one1 push !finish|You hit an enemy who is held, cannot move or has lost their Composure, and they fly back. You cannot attack on your next turn.
B1|F|Counter|always|When an enemy next to you misses you, you hit back at once.
B2|F|Read the Body|always|You watch how somebody moves. After two of their attacks on you, the third one misses.
C1|Y|Contest|-|Once a year you take part in a contest of strength in another village. If you win, you earn money and become known.
C2|F|Heavy Weights|free 0 0 self !weights|You always wear weights. Once in a fight you drop them and act twice in this turn. The ground breaks where they fall.
M|F|Only My Body|free 0 0 self !body|Once in a fight you use only your body for three turns. Your hits are harder, nobody can hold you, and after each hit you can move one more tile. You cannot use ninjutsu or genjutsu in that time.
@Genjutsu|Illusions that work on the mind.|Fear|Disguise|Mind
0|F|False Tile|gen 8 0 tile5 !false,free|You make enemies believe that a tile and those next to it are dangerous. For two rounds they walk around them. You can still act this turn.
A1|F|Worst Memory|gen 22 0 one4 !memory|An enemy sees what they fear most and loses their next turn. If they had lost their Composure already, they run away from the fight, unless they are the leader.
A2|F|Illusion Inside an Illusion|always|Your illusions have a second layer. An enemy who breaks out of one is still caught in the next, once in a fight.
B1|F|Unseen|gen 14 0 one5 !unseen,free|An enemy cannot see you until you attack somebody. They cannot aim at you, but others still can. You can still act this turn.
B2|F|Wrong Friend|gen 22 0 one4 !wrong|On their next turn, an enemy takes their own people for you, and attacks them. It works again after three turns.
C1|F|Wake Up|buff 6 0 pal2 !wake|You free yourself or a teammate up to two tiles away from an illusion, and calm them. Whoever had lost a turn gets it back.
C2|Y|Show a Memory|-|Once a year you show somebody close to you one of your memories. They see what you saw, and you become closer.
M|F|Wide Illusion|free 26 0 self !everyone|Your next illusion works on every enemy on the field. Once in a fight.
@Chakra|How much chakra you have.|Outburst|Support|Endurance
0|F|Overcharge|free 14 0 self !over|Your next ninjutsu goes through guards and does a third more damage. You can still act this turn.
A1|F|Pressure|buff 12 0 self !pressure|You let everybody within three tiles feel how much chakra you have. Weaker enemies are afraid and cannot move on their next turn.
A2|F|Release Everything|nin 0 60 burst4 rattle !all|You use all of your chakra in one attack. The more you had, the harder it hits. For the rest of the fight you get none back.
B1|F|Lend Chakra|buff 24 0 pal2 !lend|You give chakra to a teammate up to two tiles away. They get more than you spend.
B2|F|Shared Technique Cost|always|When a teammate stands next to you, they pay half of every technique that costs you 30 chakra or more, as long as they have enough.
C1|Y|Train Longer|-|You need less rest than others. Once every three years you get one more action for yourself.
C2|F|Second Fight|always|You know how to rest before a fight. You begin every fight with full chakra, and your teammates with some more than usual.
M|F|Breathe In|buff 0 0 self !breath|Once in a fight you stand still for a turn and get back half of your chakra.
@Control|How precisely you use chakra.|Hands|Thrift|Craft
0|F|Walk on Water|always|You can stand and walk on water. On the field, deep water costs you no chakra, and water and mud do not slow you down.
A1|F|One-Handed Seals|always|You make hand seals with one hand. You can use large techniques while you carry somebody.
A2|F|Break Off|always|When you stop a technique that you have been preparing, and do something else, you get its chakra back.
B1|F|Exact Amount|always|When a technique knocks out an enemy, you get back half of its chakra.
B2|F|Save Chakra|always|When a technique misses, you get back most of its chakra.
C1|Y|Precise Work|-|Once a year you repair damaged seals and the inside of puppets for other people. They pay you well for it.
C2|F|Hide Your Chakra|always|Nobody can feel your chakra. Enemies cannot aim at you until you have attacked, or until your third turn.
M|F|Perfect Form|always|Your techniques pass through your teammates without doing any harm, even if they stand in the middle.
@Speed|How fast you move and react.|Attack|Rescue|Travel
0|F|Move Again|always|After you have acted, you can still move one tile, even if you have already moved.
A1|F|Passing Hit|tai 8 28 dash3 !pass|You hit an enemy up to three tiles away while you run past them, and stop behind them.
A2|F|Act First|always|You act before everybody else at the beginning of a fight.
B1|F|Reach a Friend|always|Once in a fight, when an attack would knock out a teammate up to three tiles away, you take it in their place. It does half the damage to you.
B2|F|Out of the Way|always|Once in a fight, when an attack hits an area with you and a teammate next to you in it, you carry them out of it. Neither of you is hurt.
C1|Y|Short Trips|-|You travel so fast that a mission leaves you time for something else. Every second year you get one more action.
C2|Y|Two Places|-|Once a year you do a second job in another village and are paid for it.
M|F|Too Fast to See|free 24 0 self !fast|Once in a fight no enemy can aim at you for two rounds. They can only hit you with a technique that covers an area.
@Strength|How hard you hit and how much you can carry.|Destruction|Protection|Work
0|F|Throw Objects|tai 0 26 one4 push !throw|You pick up a rock, a crate or a gravestone next to you and throw it at an enemy up to four tiles away. The tile where it was is free afterward.
A1|F|Break Through|tai 6 0 tile1 !break|You run through a rock, a wall, a tree or crates next to you, and stand where they were. They are gone for the rest of the fight.
A2|F|Break the Ground|tai 18 22 ring2 rattle !ground|You hit the ground so hard that everybody within two tiles falls down, friends too. They cannot move on their next turn, and neither can you.
B1|F|Carry Somebody|always|You can carry somebody who has been knocked out without getting slower.
B2|F|Hold the Door|always|While you guard, no enemy can walk past you on the tiles next to you, and nobody can push you.
C1|Y|Heavy Work|-|Once a year you help to build walls, dams and houses. The village thinks better of you, and you get stronger.
C2|F|Heavy Weapon|tai 12 42 cone2 sunder|You fight with a weapon that others cannot lift. It hits everybody in front of you.
M|F|Bare Hands|always|You catch a fist or a weapon that comes at you from the next tile, and throw the attacker back. You are not hurt. It works again after three of your turns.
@Intellect|How well you understand people, plans and ideas.|Command|Deception|Study
0|F|Recognize a Plan|always|After an enemy has acted twice, you are told at the beginning of your turn what they are going to do next.
A1|F|Give Orders|buff 0 0 pal6 !order|You give up your own action, and a teammate up to six tiles away acts at once. It does not work on the same person in two of your turns in a row.
A2|F|Planned Opening|always|You choose where your squad begins. In the first round your teammates act before the enemies, and every one of them has a shield.
B1|F|Bluff|buff 4 0 self !bluff|You pretend to prepare something large. Every enemy within six tiles guards on their next turn instead of attacking. It works again after four turns.
B2|F|Leave a Weak Spot|buff 0 0 self !trap|You leave an opening on purpose. If an enemy next to you attacks you before your next turn, you hit them first, and hard.
C1|Y|Find a Mistake|-|Once a year you find a mistake in a report. The village is grateful, because nobody else had noticed it.
C2|Y|Lead a Project|-|Once a year you lead a team that works on something for the village. You become known for it, and learn from the others.
M|Y|Ten Moves Ahead|-|You choose a great goal and work toward it for ten years. When the time is over, the whole village knows your name.
`;
const SHAPE = { wall: (r) => ({ r, a: "wall", s: 1, sight: false, on: "tile" }), one: (r) => ({ r, a: "one", s: 0, sight: true, on: "foe" }), big: (r) => ({ r, a: "burst", s: 2, sight: true, on: "foe" }), burst: (r) => ({ r, a: "burst", s: 1, sight: true, on: "foe" }), line: (r) => ({ r, a: "line", s: r, sight: true, on: "foe" }), cone: (r) => ({ r, a: "cone", s: r, sight: true, on: "foe" }), dash: (r) => ({ r, a: "one", s: 0, sight: true, on: "foe", dash: true }), ring: (r) => ({ r: 0, a: "ring", s: r, sight: true, on: "self" }), field: () => ({ r: 0, a: "ring", s: 40, sight: false, on: "self" }), self: () => ({ r: 0, a: "one", s: 0, sight: false, on: "self" }), pal: (r) => ({ r, a: "one", s: 0, sight: false, on: "friend" }), tile: (r) => ({ r, a: "one", s: 0, sight: false, on: "tile" }) };
function how(t, id) {
  if (t === "-") return null; if (t === "always") return "always"; if (t.startsWith("always:")) return t; const [k, cost, pow, shape, ...more] = t.replace(/~(\w+) Release/, "~$1_Release").split(" "), [, a, r] = shape.match(/^([a-z]+)(\d*)$/), m = { kind: k === "free" ? "buff" : k, cost: +cost, pow: +pow, aim: SHAPE[a](+r || 0), roles: [], step: id, seals: 0, tier: 3 };
  if (k === "free") m.free = true; more.forEach((x) => { if (x[0] === "!") { const [q, f] = x.slice(1).split(","), [o, arg] = q.split(":"); m.op = o; if (arg) m.arg = arg; if (f) m.free = true; } else if (x[0] === "~") m.nature = x.slice(1).replace("_", " "); else m.roles = x.split(","); }); if (id === "Hozuki:A1" || m.op === "far") m.aim.sight = false; if (more.includes("def")) { m.eff = "def"; m.roles = []; } if (!m.pow && k !== "buff" && k !== "free") m.quiet = true; if (m.kind === "buff" && m.eff !== "def") m.eff = "step"; if (m.kind === "heal") m.quiet = false; return m;
}
export const TREES = {}; export const STEPS = {};
const NUM = { two: 2, three: 3, four: 4, five: 5 };
/* a tree from its text. Families that players have made get theirs in the same way, when a life begins or is opened (clans/founding.js) */
export const addTrees = (text) => text.trim().split("\n").forEach((l) => {
  if (!l.trim()) return; if (l[0] === "@") { const [n0, d, ...rest] = l.slice(1).split("|"), n = n0.replace(/^[%&]/, ""), lost = rest.find((x) => x[0] === "~"); TREES[n] = { n, d, styles: rest.filter((x) => x[0] !== "~"), lost: lost ? lost.slice(1) : null, steps: [], clan: !!lost, k: lost ? "clan" : n0[0] === "%" ? "release" : n0[0] === "&" ? "work" : "skill" }; how.tree = n; return; }
  const [p, w, n, h, d, said] = l.split("|"), tr = TREES[how.tree], id = tr.n + ":" + p, s = { id, tree: tr.n, p, w, n, d, how: w === "Y" ? null : how(h, id), g: p === "M" || p === "N" ? "B" : /2$/.test(p) || p === "L1" ? "C" : "D" };
  if (w === "Y" && said) { s.year = h; s.said = said.split("/"); }
  /* how long somebody has to wait is written in the sentence, and only there */
  if (s.how && !quietly(s)) { const m = d.match(/again after (two|three|four|five) turns/); s.how.wait = /Once in a fight/.test(d) ? 99 : m ? NUM[m[1]] + 1 : 0; }
  tr.steps.push(s); STEPS[id] = s;
});
addTrees(T + CLAN_TREES + SHARED_TREES);
export const shapeOf = (t) => { const [, a, r] = t.match(/^([a-z]+)(\d*)$/); return SHAPE[a](+r || 0); };
/* the step before it. A mastery needs one finished style, and the second step of a lost style comes after the first */
export const before = (id) => { const s = STEPS[id], t = s.tree + ":"; return s.p === "0" ? [] : s.p === "M" || s.p === "N" ? null : /^[ABCL]2$/.test(s.p) ? [t + s.p[0] + "1"] : s.p === "2" ? [t + "1"] : [t + "0"]; };
export const SKILL_TREES = Object.keys(TREES).filter((n) => TREES[n].k === "skill");
/* works by itself */
export function quietly(s) { return typeof s.how === "string"; }
export const STAT_OF = { Ninjutsu: "nin", Taijutsu: "tai", Genjutsu: "gen", Chakra: "cha", Control: "con", Speed: "spd", Strength: "str", Intellect: "int", Nara: "int", Hozuki: "nin", Kazekari: "con", Uchiha: "nin", Hyuga: "tai", Senju: "cha", Uzumaki: "cha", Akimichi: "str", Yamanaka: "gen", Inuzuka: "spd", Aburame: "con", Sarutobi: "nin", Hatake: "tai", Sabaku: "con", Yuki: "nin", Hoshigaki: "cha", Kaguya: "tai", Terumi: "nin", Yotsuki: "tai", Kurogane: "nin", Kamizuru: "con", Gansaku: "nin", Akabane: "nin", Kanagi: "str", Kazama: "spd", Suisho: "con", Doroki: "nin", Tsuchigumo: "con", Fire: "nin", Wind: "nin", Lightning: "nin", Earth: "nin", Water: "nin", Healer: "con", Sealer: "con", Blade: "tai", Fist: "str", Trapper: "int", Scout: "spd", Deceiver: "gen", Summoner: "cha", Teacher: "int", Speaker: "int", Trader: "int", Smith: "str", Archivist: "int", Artist: "int", Grower: "con", Monk: "con" };
/* the ones that a player has made: what is known about them besides the steps */
export const OWN_TREES = {};
/* steps that only somebody with the eye of the clan can do */
export const NEEDS_EYE = { "Uchiha:A1": 1, "Uchiha:B1": 1, "Uchiha:B2": 1, "Uchiha:M": 1, "Uchiha:L1": 1, "Uchiha:L2": 1 };
