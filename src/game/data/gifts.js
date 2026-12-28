/* What people are born with and what life makes of them. A trait has three strengths, 0 to 2. For a gift 2 is
   the most of it; for a flaw 2 is the worst. up(y, c) and down(y, c) say what this year did to it: y counts
   what happened (see yearOf in systems/nature.js). A flaw worn down past 0 is gone, and leaves `turns` behind.
   fx: pot (how far a stat comes naturally), learn (how fast), study, bear (powers a body can carry), fate
   (opens the rarest), bond (how quickly people come round to you, in percent), pay (what work pays, in percent),
   and anything gearVal understands: hp ck atk def nin gen eva read poise. say: the effect in words, where the numbers
   would not read well. temper: one of the twelve temperaments. broken: left by a broken Ninja Way. */
const T = (n, kind, cost, d, fx, o) => ({ n, kind, cost, d, fx, born: true, ...(o || {}) });
const x3 = (f) => [f(0.5), f(1), f(1.6)].map((v) => v); const r = Math.round; const x1 = (f) => [f, f, f];
export const TRAITS = {
  /* ---- gifts ---- */
  prodigy: T("Generational Prodigy", "gift", 14, "A talent seen once in a generation. People travel to watch you train.", x3((m) => ({ pot: { all: r(20 * m) }, learn: { all: 0.35 * m }, study: 0.5 * m, bear: 1, fate: true })), { rare: true, up: (y) => (y.wins + y.study > 1 ? 1 : 0), down: (y) => (y.idle ? 2 : 0), un: ["genius", "slow", "quick"] }),
  genius: T("Genius", "gift", 8, "You understand things the first time you see them.", x3((m) => ({ pot: { all: r(10 * m) }, learn: { all: 0.22 * m }, study: 0.35 * m })), { up: (y) => (y.study > 0 ? 1 : 0), down: (y) => (y.idle ? 2 : 0), un: ["slow", "quick"], w: 1.6 }),
  quick: T("Quick Study", "gift", 4, "You learn new techniques faster than most people your age.", x3((m) => ({ learn: { all: 0.1 * m }, study: 0.4 * m })), { up: (y) => (y.study > 0 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), un: ["slow"] }),
  reserves: T("Deep Reserves", "gift", 3, "You were born with far more chakra than you need, and it shows no sign of running out.", x3((m) => ({ pot: { cha: r(18 * m) }, ck: r(22 * m) })), { up: (y) => (y.t("cha") > 1.2 ? 1 : 0), down: (y) => (y.age > 60 ? 1 : 0), un: ["thin"] }),
  control: T("Fine Control", "gift", 3, "You waste almost no chakra. Your first seal was neater than your teacher's.", x3((m) => ({ pot: { con: r(18 * m) }, learn: { con: 0.25 * m }, poise: r(5 * m) })), { up: (y) => (y.t("con") > 1.2 ? 1 : 0), down: (y) => (y.rage ? 1 : 0), un: ["leaky"] }),
  body: T("Born Fighter", "gift", 3, "Fighting comes naturally to you. You knew how to fall before you could walk.", x3((m) => ({ pot: { tai: r(18 * m), str: r(6 * m) }, atk: r(4 * m) })), { up: (y) => (y.t("tai") + y.wins > 1.5 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), un: ["clumsy"] }),
  feet: T("Quick Feet", "gift", 3, "You have always been fast. Nobody has beaten you in a race since you were five.", x3((m) => ({ pot: { spd: r(18 * m) }, eva: r(3 * m) })), { up: (y) => (y.t("spd") > 1.2 ? 1 : 0), down: (y) => (y.hurt ? 1 : 0), un: ["clumsy"] }),
  ox: T("Ox-Strong", "gift", 2, "You are much stronger than you look, and you have broken several doors finding out.", x3((m) => ({ pot: { str: r(20 * m) }, hp: r(20 * m) })), { up: (y) => (y.t("str") > 1.2 ? 1 : 0), down: (y) => (y.age > 50 ? 1 : 0), un: ["frail"] }),
  mind: T("Sharp Mind", "gift", 3, "You think quickly and plan ahead. You usually know how a game will end by the third move.", x3((m) => ({ pot: { int: r(18 * m) }, study: 0.15 * m, read: r(6 * m) })), { up: (y) => (y.study + y.t("int") > 1 ? 1 : 0), down: (y) => (y.idle ? 1 : 0) }),
  dream: T("Gifted at Illusions", "gift", 3, "You have a gift for illusions. You could always make other children see things in the dark.", x3((m) => ({ pot: { gen: r(20 * m) }, gen: r(4 * m) })), { up: (y) => (y.t("gen") > 1.2 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), un: ["literal"] }),
  spark: T("Gifted with Elements", "gift", 3, "Your chakra took to its element at once. You burned the test leaf, the table and part of a curtain.", x3((m) => ({ pot: { nin: r(18 * m) }, nin: r(4 * m) })), { up: (y) => (y.t("nin") > 1.2 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), un: ["mute"] }),
  wide: T("Quick with New Releases", "gift", 3, "Your chakra changes easily. You can learn releases that you were not born with, and sooner than other people.", x3((m) => ({ rel: 1, pot: { nin: r(7 * m), con: r(5 * m) } })), { say: "You can learn one more release than others, and it takes sooner.", w: 0.6, up: (y) => (y.t("nin") > 1.2 ? 1 : 0), down: () => 0, un: ["pure", "dull"] }),
  iron: T("Iron Constitution", "gift", 3, "Your body can take a great deal. You have been ill once in your life, for a morning.", x3((m) => ({ hp: r(34 * m), heal: r(3 * m) })), { up: (y) => (y.hurt ? 1 : 0), down: (y) => (y.age > 60 ? 1 : 0), un: ["frail", "wasting"] }),
  vessel: T("Holds More Power", "gift", 6, "Your body can hold more power than other people's. Sealing masters notice it before you say a word.", x3((m) => ({ bear: 1, pot: { cha: r(6 * m) } })), { w: 0.3, up: (y) => (y.power ? 2 : 0), down: () => 0 }),
  star: T("Lucky", "gift", 4, "You are lucky, and always have been. Arrows miss you and dice like you.", x3((m) => ({ luck: r(10 * m), eva: r(2 * m) })), { up: (y) => (y.brink ? 2 : 0), down: (y) => (y.kills > 5 ? 1 : 0), un: ["illstar"] }),
  senses: T("Keen Senses", "gift", 2, "Your hearing and eyesight are sharper than other people's. It is very hard to creep up on you.", x3((m) => ({ read: r(10 * m), eva: r(2 * m) })), { up: (y) => (y.wins > 1 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), un: ["eyesight"] }),
  healer: T("Quick Healer", "gift", 2, "Your own wounds close in half the usual time. The medics have asked to study you.", x3((m) => ({ heal: r(3 * m), hp: r(10 * m) })), { up: (y) => (y.hurt ? 1 : 0), down: (y) => (y.age > 60 ? 1 : 0), un: ["wasting"] }),
  sleeper: T("Light Sleeper", "gift", 2, "You wake at the smallest sound, and you wake up ready.", x3((m) => ({ poise: r(6 * m), luck: r(4 * m) })), { up: (y) => (y.brink ? 2 : 0), down: (y) => (y.idle ? 1 : 0) }),
  animal: T("Animal Friend", "gift", 2, "Animals trust you right away. Dogs you have never met will follow you home.", x3((m) => ({ bond: r(10 * m), pot: { cha: r(9 * m) } })), { up: (y) => (y.t("cha") > 1.2 ? 1 : 0), down: () => 0 }),
  /* ---- both at once ---- */
  late: T("Late Bloomer", "mixed", 2, "You will be slow to show what you can do, and hard to stop once you have.", x3((m) => ({ late: true, pot: { all: r(11 * m) } })), { up: (y) => (y.age > 20 && y.work > 2 ? 1 : 0), down: () => 0 }),
  hot: T("Hot-Blooded", "mixed", 1, "You feel everything strongly, and you fight that way. It makes you powerful and easy to provoke.", x3((m) => ({ atk: r(6 * m), pot: { tai: r(8 * m), con: -r(8 * m) }, poise: -r(5 * m) })), { up: (y) => (y.wins > 2 ? 1 : 0), down: (y) => (y.t("con") > 3 ? 1 : 0) }),
  pure: T("One Release", "mixed", 2, "Your chakra does one thing. You have one release and will never learn another, and nobody else's is as strong.", x3((m) => ({ pure: r(7 * m), pot: { nin: r(5 * m) } })), { say: "Techniques of your release hit harder. You are born with only one, and cannot learn another.", w: 0.7, up: (y) => (y.t("nin") > 1.2 ? 1 : 0), down: () => 0, un: ["wide", "dull", "mute"] }),
  host: T("Born a Jinchuriki", "mixed", 7, "A tailed beast was sealed inside you as a baby. The village needs you for it, and has never forgiven you for it.", x3((m) => ({ pot: { cha: r(18 * m) }, ck: r(18 * m), shun: 1 })), { beast: true, up: (y) => (y.bond ? 1 : 0), down: () => 0 }),
  /* ---- flaws: cost is what they give back ---- */
  frail: T("Frail", "flaw", -3, "You have a weak body and always have had. You are the one who is sent home early.", x3((m) => ({ hp: -r(26 * m), pot: { str: -r(14 * m) } })), { turns: "enduring", down: (y) => (y.t("str") > 1.4 ? 1 : 0), up: (y) => (y.hurt ? 1 : 0), un: ["iron", "ox"] }),
  wasting: T("A Wasting Illness", "flaw", -4, "You have an illness that will not go away. The medics can slow it down.", x3((m) => ({ heal: -r(4 * m), hp: -r(18 * m) })), { turns: "enduring", down: (y) => (y.age > 14 && y.con >= 45 && y.health > 65 ? 1 : 0), up: (y) => (y.hurt ? 2 : y.age % 3 === 0 ? 1 : 0), un: ["iron"] }),
  thin: T("Thin Chakra", "flaw", -3, "You were born with very little chakra. Two techniques and you are nearly empty.", x3((m) => ({ pot: { cha: -r(18 * m) }, ck: -r(20 * m) })), { turns: "thrift", down: (y) => (y.t("cha") > 1.4 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), un: ["reserves"] }),
  leaky: T("Wasteful Chakra", "flaw", -2, "You cannot hold your chakra in properly. Some of it is wasted in everything you do.", x3((m) => ({ pot: { con: -r(18 * m) }, poise: -r(5 * m) })), { turns: "control", down: (y) => (y.t("con") > 1.4 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), un: ["control"] }),
  clumsy: T("Clumsy", "flaw", -3, "You are slow on your feet and you trip over things. You have broken three chairs at the Academy.", x3((m) => ({ pot: { tai: -r(13 * m), spd: -r(13 * m) } })), { turns: "drilled", down: (y) => (y.t("tai") + y.t("spd") > 2.4 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), un: ["body", "feet"] }),
  mute: T("No Gift for Ninjutsu", "flaw", -4, "Ninjutsu hardly works for you. You make the right seals, and very little happens.", x3((m) => ({ pot: { nin: -r(24 * m), tai: r(10 * m) }, learn: { nin: -0.4 * m } })), { turns: "drilled", down: (y) => (y.t("nin") > 2 ? 1 : 0), up: () => 0, un: ["spark"] }),
  dull: T("Weak Affinity", "flaw", -2, "The elements do not come easily to you. It took the chakra paper a whole minute to do anything at all.", x3((m) => ({ dull: r(11 * m) })), { say: "Ninjutsu with a release hits less hard.", turns: "drilled", down: (y) => (y.t("nin") > 1.4 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), un: ["spark", "pure", "wide"] }),
  literal: T("Weak at Illusions", "flaw", -2, "You have no feel for illusions. You see what is there, and cannot picture anything else.", x3((m) => ({ pot: { gen: -r(22 * m) }, poise: r(4 * m) })), { turns: "drilled", down: (y) => (y.t("gen") > 1.4 ? 1 : 0), up: () => 0, un: ["dream"] }),
  slow: T("Slow Learner", "flaw", -4, "It takes you longer to learn things than it takes other people. You do get there.", x3((m) => ({ learn: { all: -0.18 * m }, study: -0.25 * m })), { turns: "drilled", down: (y) => (y.study > 0 || y.work > 2 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), un: ["genius", "quick", "prodigy"] }),
  timid: T("Timid", "flaw", -2, "You are easily frightened. In any new room you look for the way out first.", x3((m) => ({ poise: -r(9 * m), atk: -r(3 * m) })), { turns: "steady", down: (y) => (y.wins > 1 || y.brink ? 1 : 0), up: (y) => (y.fled ? 2 : 0) }),
  outcast: T("Outcast", "flaw", -2, "People in the village avoid you, and always have. Mothers call their children in when you pass.", x3((m) => ({ shun: r(2 * m) })), { turns: "beloved", down: (y) => (y.standing > 70 ? 1 : 0), up: (y) => (y.standing < 35 ? 1 : 0) }),
  illstar: T("Unlucky", "flaw", -3, "You are unlucky, and always have been. If a roof tile falls in this village, it falls near you.", x3((m) => ({ luck: -r(18 * m) })), { turns: "star", down: (y) => (y.brink ? 2 : 0), up: (y) => (y.lost ? 1 : 0), un: ["star"] }),
  eyesight: T("Poor Eyesight", "flaw", -2, "You do not see well at a distance. You often wave at strangers by mistake.", x3((m) => ({ read: -r(9 * m), eva: -r(2 * m) })), { turns: "coolhead", down: (y) => (y.t("int") > 1.4 ? 1 : 0), up: (y) => (y.age > 45 ? 1 : 0), un: ["senses"] }),
  blood: T("Fear of Blood", "flaw", -3, "The sight of blood makes you dizzy. It is a hard thing to be in this line of work.", x3((m) => ({ atk: -r(3 * m), poise: -r(7 * m) })), { turns: "steady", down: (y) => (y.wins > 1 || y.hurt ? 1 : 0), up: (y) => (y.fled ? 1 : 0) }),
  temper: T("Short Temper", "flaw", -2, "You lose your temper quickly, and you say things you have to apologize for.", x3((m) => ({ poise: -r(6 * m), pot: { con: -r(10 * m) }, bond: -r(8 * m) })), { turns: "coolhead", down: (y) => (y.t("con") > 1.2 || y.close ? 1 : 0), up: (y) => (y.losses > 1 ? 1 : 0) }),
  liar: T("Bad Liar", "flaw", -2, "You cannot tell a convincing lie. Your ears go red before you have finished.", x3((m) => ({ pot: { gen: -r(14 * m) }, learn: { gen: -0.1 * m } })), { turns: "silver", down: (y) => (y.t("gen") > 1.4 ? 1 : 0), up: () => 0, un: ["dream"] }),
  /* ---- how somebody was brought up: systems/raising.js hands these out, and they do not run in the blood ---- */
  raisedhard: T("Raised Hard", "mixed", 0, "You were brought up strictly. You were training before sunrise at five, and you still are.", x3((m) => ({ pot: { tai: r(6 * m), str: r(6 * m), spd: r(4 * m) }, poise: r(4 * m), heal: -r(1 * m) })), { born: false, up: (y) => (y.wins > 2 ? 1 : 0), down: () => 0 }),
  raisedkind: T("Raised Gently", "mixed", 0, "You were brought up with kindness. You expect the best of people, and often get it.", x3((m) => ({ heal: r(2 * m), poise: r(5 * m), pot: { con: r(5 * m), cha: r(5 * m) }, atk: -r(3 * m) })), { born: false, up: (y) => (y.close ? 1 : 0), down: () => 0 }),
  raisedbook: T("Bookish Childhood", "mixed", 0, "You were brought up around books. You could read before you could catch a ball.", x3((m) => ({ study: 0.18 * m, pot: { int: r(8 * m), gen: r(4 * m), spd: -r(5 * m) } })), { born: false, up: (y) => (y.study > 0 ? 1 : 0), down: () => 0 }),
  raisedtry: T("Raised by Trial and Error", "mixed", 0, "You were allowed to try things and to fail at them. You learn quickly, and you have some old injuries.", x3((m) => ({ learn: { all: 0.07 * m }, pot: { spd: r(4 * m) }, heal: -r(1 * m) })), { born: false, up: (y) => (y.hurt ? 1 : 0), down: () => 0 }),
  raisedshow: T("Raised by Example", "mixed", 0, "You trained beside a parent and copied what they did. It is harder for you to find your own way.", x3((m) => ({ pot: { nin: r(4 * m), tai: r(4 * m), con: r(4 * m) }, poise: r(3 * m), study: -0.06 * m })), { born: false, up: (y) => (y.work > 2 ? 1 : 0), down: () => 0 }),
  raisedbond: T("Raised in a Group", "mixed", 0, "You learned everything together with your brothers and sisters. People like you quickly, and you are used to having help.", x3((m) => ({ bond: r(12 * m), poise: r(4 * m), heal: r(1 * m), atk: -r(2 * m) })), { born: false, up: (y) => (y.close ? 1 : 0), down: () => 0 }),
  raisedtest: T("Raised with Tests", "mixed", 0, "You had to pass a test before every new lesson. You check everything twice, and it takes you a while to trust people.", x3((m) => ({ learn: { all: 0.1 * m }, poise: r(3 * m), bond: -r(6 * m) })), { born: false, up: (y) => (y.study > 0 ? 1 : 0), down: () => 0 }),
  raisedrace: T("Raised in Competition", "mixed", 0, "You were compared with your brothers and sisters every day. You fight harder than others, and you find it difficult to be a friend.", x3((m) => ({ atk: r(4 * m), pot: { tai: r(4 * m), nin: r(4 * m) }, bond: -r(9 * m) })), { born: false, up: (y) => (y.wins > 2 ? 1 : 0), down: () => 0 }),
  /* ---- earned: nobody is born with these ---- */
  enduring: T("Enduring", "gift", 0, "You were weak once and worked your way out of it. Very little wears you down now.", x3((m) => ({ hp: r(30 * m), pot: { str: r(8 * m) }, heal: r(2 * m) })), { born: false, up: (y) => (y.hurt ? 1 : 0), down: (y) => (y.idle ? 1 : 0) }),
  thrift: T("Efficient Chakra", "gift", 0, "You learned to manage on very little chakra. You still do not waste any.", x3((m) => ({ ck: r(24 * m), pot: { con: r(10 * m) } })), { born: false, up: (y) => (y.t("con") > 1.2 ? 1 : 0), down: (y) => (y.idle ? 1 : 0) }),
  drilled: T("Hard Practice", "gift", 0, "You practiced what you were bad at until you were good at it. Ten thousand times, or close to it.", x3((m) => ({ learn: { all: 0.12 * m }, pot: { all: r(5 * m) } })), { born: false, up: (y) => (y.work > 2 ? 1 : 0), down: (y) => (y.idle ? 2 : 0) }),
  steady: T("Steady Hands", "gift", 0, "You used to be easily frightened. You taught yourself to stay calm, and now it is a habit.", x3((m) => ({ poise: r(11 * m), read: r(4 * m) })), { born: false, up: (y) => (y.wins > 2 ? 1 : 0), down: (y) => (y.fled ? 1 : 0) }),
  beloved: T("Beloved", "gift", 0, "People in the village are fond of you. Somebody has usually paid for your lunch already.", x3((m) => ({ shun: -r(2 * m), pot: { all: r(3 * m) } })), { born: false, up: (y) => (y.standing > 80 ? 1 : 0), down: (y) => (y.standing < 45 ? 2 : 0), when: (y, c) => y.standing >= 90 && c.rank >= 4 && 25 }),
  hardened: T("Battle-Hardened", "gift", 0, "You have been in so many fights that they no longer frighten you.", x3((m) => ({ def: r(4 * m), poise: r(6 * m) })), { born: false, up: (y) => (y.wins > 3 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), when: (y, c) => (c.wins || 0) >= 15 && 35 }),
  scholar: T("Well-Read", "gift", 0, "You spend your free time in the archives. The librarian has given you your own key.", x3((m) => ({ study: 0.3 * m, pot: { int: r(10 * m) } })), { born: false, up: (y) => (y.study > 0 ? 1 : 0), down: (y) => (y.idle ? 1 : 0), when: (y, c) => c.jutsu.length >= 14 && y.study > 0 && 40 }),
  unbroken: T("Survivor", "gift", 0, "You have come back from fights that should have killed you. You believe you can do it again.", x3((m) => ({ hp: r(24 * m), poise: r(5 * m), luck: r(5 * m) })), { born: false, up: (y) => (y.brink ? 2 : 0), down: () => 0, when: (y) => y.brink && 60 }),
  teacher: T("Teacher's Heart", "gift", 0, "You are good at teaching, and you enjoy it. Your students improve faster than they expected to.", x3((m) => ({ pot: { int: r(6 * m), con: r(6 * m) }, raise: 1 })), { born: false, up: (y) => (y.taught ? 1 : 0), down: () => 0, when: (y, c) => ((c.formerStudents || []).length || (c.kids || []).some((k) => (k.trained || 0) >= 3)) && 30 }),
  coolhead: T("Cool Head", "gift", 0, "You stay calm when things go wrong. You think more clearly when you are hurt.", x3((m) => ({ poise: r(9 * m), read: r(3 * m) })), { born: false, up: (y) => (y.brink ? 1 : 0), down: (y) => (y.idle ? 1 : 0), when: (y, c) => (c.brinks || 0) >= 2 && y.brink && 45 }),
  leader: T("Natural Leader", "gift", 0, "People follow you without being told to. In a crisis they look at you before they look at the map.", x3((m) => ({ poise: r(4 * m), pot: { int: r(9 * m) }, bond: r(8 * m) })), { born: false, up: (y) => (y.close ? 1 : 0), down: (y) => (y.lost ? 1 : 0), when: (y, c) => c.rank >= 3 && (c.missions || 0) >= 20 && !(c.lostMates || 0) && 18 }),
  silver: T("Silver Tongue", "gift", 0, "You are good at changing people's minds. You have ended fights without anybody drawing a weapon.", x3((m) => ({ pot: { gen: r(8 * m), int: r(4 * m) }, bond: r(10 * m) })), { born: false, up: (y) => (y.close ? 1 : 0), down: (y) => (y.idle ? 1 : 0), when: (y, c) => (c.talked || 0) >= 3 && 40 }),
  drinker: T("Heavy Drinker", "flaw", 0, "You drink more than you should. It began after somebody died, and it has not stopped.", x3((m) => ({ heal: -r(3 * m), hp: -r(10 * m), poise: r(2 * m) })), { born: false, turns: "coolhead", down: (y) => (y.close ? 1 : 0), up: (y) => (y.lost ? 1 : 0), when: (y, c) => c.age >= 20 && y.lost && 16 }),
  gambler: T("Gambler", "flaw", 0, "You cannot walk past a game of dice. You are sure the next night will win it all back.", x3((m) => ({ pay: -r(12 * m), luck: r(2 * m) })), { born: false, down: (y) => (y.work > 2 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), when: (y, c) => c.age >= 20 && (c.ryo || 0) > 250000 && y.idle && 12 }),
  homesick: T("Homesick", "flaw", 0, "You miss the place you came from. The food here is wrong, and so is the sound of the rain.", x3((m) => ({ heal: -r(1 * m), poise: -r(5 * m) })), { born: false, down: (y) => (y.close ? 2 : 1), up: () => 0, when: (y, c) => c.movedY && c.year - c.movedY <= 2 && 55 }),
  grudge: T("Grudge-Holder", "flaw", 0, "You do not forget what people have done to you. You say it is forgiven, and then bring it up.", x3((m) => ({ atk: r(3 * m), bond: -r(14 * m) })), { born: false, turns: "coolhead", down: (y) => (y.close ? 1 : 0), up: (y) => (y.lost ? 1 : 0), when: (y, c) => c.wronged && c.year - c.wronged <= 2 && 40 }),
  haunted: T("Haunted", "flaw", 0, "You have lost people, and you still dream about it. You count heads before you leave a room.", x3((m) => ({ poise: -r(8 * m), heal: -r(2 * m), pot: { gen: r(7 * m) } })), { born: false, turns: "unbroken", down: (y) => (y.close || y.peace ? 1 : 0), up: (y) => (y.lost ? 1 : 0), when: (y) => y.lost && 45 }),
  cold: T("Cold-Blooded", "flaw", 0, "You have killed so often that it does not trouble you anymore.", x3((m) => ({ atk: r(5 * m), shun: r(2 * m), pot: { cha: -r(5 * m) } })), { born: false, turns: "steady", down: (y) => (!y.kills && y.close ? 1 : 0), up: (y) => (y.kills > 4 ? 1 : 0), when: (y, c) => (c.kills || 0) >= 25 && y.kills > 2 && 35 }),
  proud: T("Arrogant", "flaw", 0, "You have won so often that you have stopped taking opponents seriously. You let them go first.", x3((m) => ({ atk: r(3 * m), learn: { all: -0.14 * m }, def: -r(3 * m) })), { born: false, turns: "drilled", down: (y) => (y.losses > 0 ? 2 : 0), up: (y) => (y.wins > 3 && !y.losses ? 1 : 0), when: (y, c) => y.wins >= 5 && !y.losses && c.rank >= 3 && 22 }),
  rusty: T("Out of Practice", "flaw", 0, "You have not trained properly for a long time, and it shows. The stairs have gotten harder.", x3((m) => ({ learn: { all: -0.12 * m }, pot: { spd: -r(7 * m), tai: -r(7 * m) } })), { born: false, turns: "drilled", down: (y) => (y.work > 2 ? 1 : 0), up: (y) => (y.idle ? 1 : 0), when: (y, c) => y.idle && c.idleYears >= 3 && c.age >= 18 && 50 }),
  oldwound: T("An Old Wound", "flaw", 0, "You have an old injury that never healed properly. It aches before rain.", x3((m) => ({ hp: -r(16 * m), pot: { spd: -r(9 * m) } })), { born: false, turns: "enduring", down: (y) => (!y.hurt && y.health > 80 ? 1 : 0), up: (y) => (y.hurt ? 1 : 0), when: (y, c) => y.hurt && (c.injuries || []).length && 40 }),
  /* ---- temperament: chosen at four, one to a person, and theirs for life. No more of it and no less ---- */
  loyal: T("Loyal", "mixed", 0, "You always stand by your friends.", x1({ bond: 14, poise: 3, atk: -2 }), { born: false, temper: true, say: "People trust you sooner. Your attacks are a little weaker." }),
  stubborn: T("Stubborn", "mixed", 0, "Once you have decided something, nobody can talk you out of it. Several people have tried.", x1({ poise: 8, study: -0.06 }), { born: false, temper: true, say: "You stay calm in a fight. You learn new techniques more slowly." }),
  curious: T("Curious", "mixed", 0, "You want to know how everything works. You have been told off for opening a great many boxes.", x1({ study: 0.12, hp: -8 }), { born: false, temper: true, say: "You learn techniques sooner, and have a little less HP in a fight." }),
  merciful: T("Merciful", "mixed", 0, "You do not like hurting people, and you will let somebody go if you can.", x1({ heal: 1, shun: -1, atk: -3 }), { born: false, temper: true, say: "People think well of you. Your attacks are a little weaker." }),
  jealous: T("Jealous", "mixed", 0, "You cannot bear somebody else being better than you. You compare everything, down to the size of the slices.", x1({ learn: { all: 0.05 }, bond: -10 }), { born: false, temper: true, say: "You train harder when somebody is better than you. Your friends find it difficult." }),
  reckless: T("Reckless", "mixed", 0, "You act first and think afterward. Your plans rarely last past the first minute.", x1({ atk: 5, def: -4 }), { born: false, temper: true, say: "You hit harder, and leave yourself open." }),
  patient: T("Patient", "mixed", 0, "You are willing to wait for the right moment. You could watch a fishing line all day.", x1({ poise: 5, read: 4, eva: -2 }), { born: false, temper: true, say: "You read people well and stay calm. You dodge a little less well." }),
  charming: T("Charming", "mixed", 0, "People like you at once. Shopkeepers give you extra without being asked.", x1({ bond: 12, pot: { gen: 4, str: -4 } }), { born: false, temper: true, say: "People like you quickly. You are not very strong." }),
  blunt: T("Blunt", "mixed", 0, "You say exactly what you think, whether or not anybody asked.", x1({ read: 6, bond: -6 }), { born: false, temper: true, say: "You notice illusions sooner. Not everybody likes to hear what you think." }),
  greedy: T("Greedy", "mixed", 0, "You always want more, and you always know what things are worth.", x1({ pay: 12, shun: 1 }), { born: false, temper: true, say: "You are paid better for everything. People notice it, and like you a little less." }),
  gentle: T("Gentle", "mixed", 0, "You are soft-spoken and careful with people. Small children trust you with their treasures.", x1({ heal: 2, pot: { con: 5 }, atk: -3 }), { born: false, temper: true, say: "You mend well and have a light touch, in fights too." }),
  suspicious: T("Suspicious", "mixed", 0, "You do not trust people easily. You check the tea before you drink it.", x1({ read: 5, eva: 2, bond: -8 }), { born: false, temper: true, say: "It is hard to surprise you. You trust people more slowly." }),
  /* ---- what is left when somebody breaks their Ninja Way. See data/nindo.js ---- */
  broken_giveup: T("Gave Up Once", "mixed", 0, "You swore never to give up, and then you did. You know now that you can.", x1({ poise: -7, eva: 3 }), { born: false, broken: true, say: "You have less composure, but you get away more easily." }),
  broken_word: T("Broken Word", "mixed", 0, "You broke a promise you had sworn to keep. People ask you to put things in writing now.", x1({ bond: -14, read: 5 }), { born: false, broken: true, say: "People trust you more slowly. You notice sooner when somebody is lying." }),
  broken_comrades: T("Abandoned a Comrade", "mixed", 0, "You left a comrade behind to finish something, and you have never forgotten it.", x1({ bond: -10, poise: -4, eva: 3 }), { born: false, broken: true, say: "It is harder to be close to you, and you are faster." }),
  broken_village: T("Betrayed the Village", "mixed", 0, "You turned against the village that you had sworn to protect, and you cannot go back.", x1({ poise: -4, atk: 3 }), { born: false, broken: true, say: "You have less composure, and hit harder." }),
  broken_life: T("Broke a Vow Not to Kill", "mixed", 0, "You swore never to kill, and then you did.", x1({ heal: -2, atk: 4 }), { born: false, broken: true, say: "You sleep badly, and hit harder." }),
  broken_vengeance: T("Gave Up Revenge", "mixed", 0, "You found the person you had sworn to kill, and forgave them.", x1({ atk: -3, heal: 3 }), { born: false, broken: true, say: "You hit a little less hard, and you sleep well." }),
};
/* what you have a head for, one step at a time: [word, points it costs in all, what comes naturally] */
export const APT = { "-1": ["Poor", -1, 32], 0: ["Ordinary", 0, 46], 1: ["Gifted", 2, 60], 2: ["Exceptional", 5, 74], 3: ["Unheard of", 9, 88] };
export const TEMPERS = Object.keys(TRAITS).filter((k) => TRAITS[k].temper);
/* MAX_TRAITS counts gifts and mixed traits. Flaws are not counted: what holds a character back is the ten points */
export const BUDGET = 10, MAX_TRAITS = 6, MAX_BACK = 7;
/* Great Gifts. One to a person. Each asks for drawbacks, and those drawbacks pay for it, so they give no points back */
export const GREAT = { prodigy: 10, host: 7 }, GREAT_FLAWS = 3, SERIOUS = ["frail", "wasting", "thin", "mute"];
export const greatOf = (list) => (list || []).find((id) => GREAT[id]) || null;
/* what is still missing before this list may hold a Great Gift, or null */
export function greatNeeds(list) { const fl = (list || []).filter((id) => TRAITS[id] && TRAITS[id].kind === "flaw"); if (fl.length < GREAT_FLAWS) return "Pick " + (GREAT_FLAWS - fl.length) + " more flaw" + (GREAT_FLAWS - fl.length === 1 ? "" : "s") + " first"; return fl.some((id) => SERIOUS.includes(id)) ? null : "One flaw has to be serious: " + SERIOUS.map((id) => TRAITS[id].n).join(", "); }
export const clanCost = (cl) => (!cl || cl.n === "Civilian-born" ? -3 : cl.celestial ? 12 : (cl.kg ? 2 : 0) + (cl.made && cl.made.old > 2 ? 1 : 0));

/* the special powers. A body can only carry so many. need: how high Destiny must be for it to open at all, higher for what
   is stronger. The number opens a door and promises nothing: the years and the trial are still to come. The Gates have none,
   because they belong to whoever works hardest, and the ones who opened them were never the lucky ones */
export const POWERS = {
  blood: { n: "Bloodline", has: (c) => (c.eye && c.eye.t ? c.eye.t : c.kg) || null },
  eye: { n: "The Sage's Eye", need: 72, has: (c) => (c.eye && (c.eye.rinnegan ? "Rinnegan" : c.eye.tenseigan ? "Tenseigan" : null)) || null },
  beast: { n: "Tailed Beast", has: (c) => (c.beast ? c.beast.name : null) },
  sage: { n: "Sage Mode", need: 25, has: (c) => (c.sage ? c.sageType || "Sage Mode" : null) },
  six: { n: "The Six Paths", need: 85, has: (c) => (c.sixPaths ? "Six Paths" : null) },
  curse: { n: "Curse Mark", has: (c) => (c.curse ? (c.curse > 1 ? "Second state" : "First state") : null) },
  gates: { n: "The Eight Gates", has: (c) => ((c.gates || 0) >= 4 ? c.gates + " open" : null) },
  tota: { n: "Kekkei Tota", need: 45, has: (c) => c.tota || null },
  far: { n: "A Family's Art", need: 0, has: (c) => { const l = Object.keys(c.far || {}); return l.length ? l.join(", ") : null; } },
  palm: { n: "A Mark on the Palm", need: 30, has: (c) => (c.palm ? "Dark Release" : null) },
  tree: { n: "The God Tree", need: 85, has: (c) => (c.fruit ? "Ate the fruit" : null) },
};

/* legacy points, and what they buy. for: heir, new, or both */
/* costs: what each level costs. "both" can be bought on the creation screen and on the death screen */
const Bn = (n, d, costs, f) => ({ n, d, costs, cost: costs[0], max: costs.length, for: f });
export const BOONS = {
  gift: Bn("Extra Talent Point", "One more point for traits and aptitude.", [3, 3, 3, 3, 3], "new"),
  apt: Bn("Inherited Aptitude", "One step more aptitude in what you were best at.", [5, 8], "heir"),
  walls: Bn("Early Breakthrough", "One breakthrough to begin with.", [3, 4, 5, 6], "both"),
  whole: Bn("Inherited Gift", "Your strongest gifts go to them for certain, at the strength you left them. One for each level.", [5, 8, 12], "heir"),
  clean: Bn("Clean Bloodline", "They are born without any of the family's flaws.", [4], "heir"),
  star: Bn("Better Luck", "Destiny is rolled again and the best is kept. You still will not be told it.", [10, 16], "both"),
  vessel: Bn("Extra Power Slot", "The body can carry one more power. It stays in the family.", [14], "both"),
  tutor: Bn("Family Tutor", "Every skill is learned faster until sixteen.", [4, 7, 10], "both"),
  arch: Bn("Architect", "Compound rooms and repairs cost less. At level 2 the builders are a year quicker, and at level 3 one more work fits in a lifetime.", [3, 5, 7], "both"),
  wealth: Bn("Inheritance", "More money to start with.", [3, 5, 7], "both"),
  name: Bn("Respected Name", "Better standing in the village from the start.", [3, 5, 7], "both"),
  match: Bn("Good Match", "More people to choose from when looking for somebody to marry, and clans ask for less.", [3, 5], "both"),
  heal: Bn("Medical History", "Heal faster, and grow old a little later.", [4, 6], "both"),
  art: Bn("Family Technique", "They will know your best technique by the time they are old enough to use it. One you invented comes first.", [6], "heir"),
  friend: Bn("Old Friends", "Somebody you knew looks out for them: a teacher finds them early, and asks for nothing.", [4, 6], "heir"),
  seal: Bn("Sealing Tradition", "Seals are drawn better and hold for longer in your family. More at each level.", [4, 7, 10], "both"),
  keeper: Bn("Beast Keeper's Notes", "A tailed beast starts by trusting them a little more.", [4, 6], "both"),
  trail: Bn("Trail of Notes", "They begin with a lead toward a power you were working on, and some of the work already done. More at each level.", [4, 7, 10], "heir"),
  craft: Bn("Craftsman's Tools", "The workbench costs less.", [3, 5], "both"),
};
/* what n levels cost in all, and what the next one costs */
export const boonSum = (id, n) => (BOONS[id] ? BOONS[id].costs.slice(0, n).reduce((a, x) => a + x, 0) : 0);
export const boonNext = (id, n) => (BOONS[id] ? BOONS[id].costs[n] || 0 : 0);
export const boonsCost = (b) => Object.entries(b || {}).reduce((a, [id, n]) => a + boonSum(id, n), 0);
/* perks that last one life. They sit in c.kin.perks, and are read like a trait */
export const PERKS = ["tutor", "arch", "wealth", "name", "match", "heal", "craft", "trail", "art", "friend", "seal", "keeper"];
export const perk = (c, id) => ((((c || {}).kin || {}).perks) || {})[id] || 0;
/* Yin and Yang, learned as disciplines: systems/paths.js */
export const discFx = (c) => { const d = (c || {}).disc || {}; return { pot: { ...(d.yin ? { gen: 6 } : {}), ...(d.yang ? { cha: 4, str: 3 } : {}) }, learn: d.yin ? { gen: 0.12 } : {}, heal: d.yang ? 1 : 0, hp: d.yang ? 12 : 0 }; };
export const perkFx = (c) => { const t = perk(c, "tutor"), h = perk(c, "heal"); return { learn: t && (c.age || 0) <= 16 ? { all: 0.07 * t } : {}, heal: h, hp: h * 6 }; };
