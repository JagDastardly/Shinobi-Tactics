/* What a village can find out (Update 21): eight fields, five questions in each, one for every age. systems/discover.js has the rules.
   A line is an answer: name | the values that speak for it | what it changes | what it is, and what it means for you.
   What it changes, for everybody who lives there (fxHere in systems/discover.js reads it, and the sentence has to say the same):
     heal n    health back every year            ryo n     thousand ryo a year                pay n     missions pay n percent more
     safe n    assassins and attacks are n percent rarer                                       medic n   teammates who go down die n percent less often
     all n     practicing any step goes better   Tree n    practicing that tree goes better     kids n    children in the family get stronger faster
     young:x   children learn x at school        shield n  you begin a fight with a shield      ck n      n percent more chakra in a fight
     first n   you act sooner in a fight         name n    people think better of you every year    trip    one more action every third year       bond n    your squad grows closer */
export const YEARS = [870, 900, 945, 985, 1012];
const T = `
@Medicine|Healing people, and keeping them healthy.
#How are the wounded treated on the field?
Bandages and Herbs|Endurance,Craft|heal 2,Grower 6|Somebody in every squad can stop a bleeding without chakra, and herbs are collected everywhere. You recover a little faster, and herbs are easier to learn about.
Healing Palm|Compassion,Knowledge|medic 15,Healer 8|People with good chakra control can close wounds with their hands. Fewer teammates die of their injuries, and healing is easier to learn.
#Where do sick people go?
Village Hospital|Compassion,Order|heal 4,Healer 6|One hospital treats everybody. You recover faster from every injury, and you can learn there.
Clan Healers|Community,Secrecy|heal 3,safe 6|Each clan treats its own people behind its own walls. You recover faster, and no stranger learns that you are injured.
Traveling Doctors|Freedom,Trade|heal 2,pay 4|Doctors go from place to place and take squads along for protection. You recover a little faster, and missions pay a little more.
#How do doctors keep a squad alive on dangerous missions?
Medic in Every Squad|Compassion,Duty|medic 30|Every squad takes a medic along. Far fewer teammates die on missions.
Antidote for Every Poison|Craft,Knowledge|medic 15,safe 8|Doctors look for a cure for each poison. Teammates survive more often, and poison in a cup is rarely deadly now.
Soldier Pills|Strength,Endurance|ck 8|A pill gives back chakra in the middle of a fight. You have more chakra in every fight.
#What can medicine do that it could never do before?
Replaced Limbs|Craft,Knowledge|medic 15,Smith 6|A lost arm or leg can be replaced. Fewer injuries end a career, and the people who build the limbs share what they know about metal.
Healing the Mind|Community,Compassion|bond 1,heal 3|Doctors treat fear and grief. You recover faster, and squads talk to each other about what has happened.
Stronger Bodies|Strength,Secrecy|shield 5|The village lets its doctors make bodies stronger, and nobody outside may hear of it. You begin every fight with a small shield.
#What should medicine do in the future?
Grown Organs|Knowledge,Freedom|heal 6|Organs are grown from a person's own cells. You recover from injuries that used to stay for life.
Illnesses Found Early|Order,Compassion|heal 4,kids 1|Every child is examined once a year. Illnesses are found before they are dangerous, and the children in your family grow up stronger.
Copied Bloodlines|Strength,Knowledge|ck 8,name -1|Doctors give people parts of bloodlines that they were not born with. Your body holds more chakra, and the other villages think worse of your village.
@Sealing|Storing, blocking and binding with written seals.
#What are seals used for?
Storage Scrolls|Trade,Craft|pay 5,Sealer 6|Large objects fit into a scroll. Squads carry more home from a mission, and it is easier to learn sealing.
House Seals|Secrecy,Community|safe 12|A seal at the door tells you who came in while you were away. Assassins are found out more often.
#How does the village protect itself?
Barrier Around the Village|Order,Duty|safe 20,Sealer 5|A barrier reports everybody who crosses it. Attacks on houses and assassins become much rarer.
Seals on the Skin|Strength,Secrecy|safe 10,ck 4|Members of secret units wear a seal that stops them from talking. Plans against you leak less often, and the seal also stores a little chakra.
Protective Charms|Faith,Compassion|shield 5|Temples give out charms before each mission. You begin every fight with a small shield.
#What happens to a tailed beast?
Sealed in a Person|Strength,Duty|safe 8,Sealer 5|Somebody carries the beast. Other villages are careful around yours, and the seal has to be studied by many people.
Sealed in an Object|Order,Faith|safe 5,Monk 6|The beast is kept in a temple, and nobody has to carry it. Monks guard it and teach others.
An Agreement with the Beast|Freedom,Compassion|Summoner 8,name 1|Somebody talks to the beast until it agrees to live near the village. People learn how to talk to animals from it, and other villages respect it.
#What is the strongest thing a seal can do?
Marked Places|Freedom,Knowledge|trip|People can jump to a place that they have marked. Missions end sooner, so you have one more action every third year.
Summoned Help|Community,Trade|medic 20,bond 1|A squad in danger can call another one to its side. Fewer teammates die, and squads get to know each other.
Locked Techniques|Order,Secrecy|safe 8,Sealer 8|A dangerous technique can be sealed for good. Fewer people can use one against you, and sealing is easier to learn.
#What should seals preserve?
Chakra Batteries|Craft,Trade|ck 10|Chakra can be stored and used later. You have more chakra in every fight.
Stored Memories|Knowledge,Community|all 4|A person can leave memories behind in a seal. Whatever you practice, somebody has left advice about it.
The Seal of the Dead|Faith,Duty|name 1,Monk 6|The village seals the bodies of its dead, so that no enemy can use them. Families trust the village more, and monks teach how it is done.
@Weapons|Blades, tools and armor.
#Where do weapons come from?
Smiths for Everybody|Craft,Trade|Smith 8,ryo 3|Smiths sell to everybody. Repairs are cheap, and it is easy to learn the craft.
Family Weapons|Duty,Endurance|Blade 8|Each family makes its own weapons and passes them on. The swordsmanship of a family is easier to learn.
#What does every shinobi carry?
Paper Bombs|Strength,Craft|Trapper 8|Every Genin gets paper bombs and learns to hide them. Traps are easier to learn.
Wire and Smoke|Secrecy,Freedom|Trapper 4,Scout 6|Every Genin learns to set wires and to disappear. Scouting and traps are easier to learn.
Uniform Vests|Order,Community|shield 5|From Chunin on, everybody wears the same vest. You begin every fight with a small shield.
#How do you win against a stronger village?
Chakra Blades|Knowledge,Strength|Blade 8|A weapon can hold a chakra release. Swordsmanship is easier to learn here than elsewhere.
Puppets|Craft,Endurance|Trapper 5,Control 6|Anybody can learn to move a simple puppet. Chakra control and traps are easier to learn.
Poisoned Weapons|Secrecy,Endurance|Grower 8,first 6|Small wounds become dangerous. You get into a fight a little sooner, and it is easier to learn about herbs and poisons.
#How does the village make missions safer?
Light Armor|Compassion,Duty|shield 7|Armor no longer slows anybody down. You begin every fight with a shield.
Two Squads per Mission|Community,Duty|medic 30,pay -8|Two squads go on every dangerous mission. Far fewer teammates die, and the payment is shared.
Refuse the Worst Missions|Compassion,Freedom|medic 20,name 1|The village turns down the most dangerous missions. Fewer teammates die, and people respect the village for it.
#Do people still need ninjutsu?
Ninja Tools for Everybody|Trade,Knowledge|pay 10,name -1|Somebody without talent can use a tool that contains a technique. Missions pay more, and old clans think less of the village.
Tools That Block Chakra|Order,Strength|safe 20|The police can switch off chakra in a room. Assassins and attackers have a hard time here.
Tools Only for Emergencies|Faith,Duty|all 4|A tool that contains a technique may only be used to save a life. Everybody practices more instead, and with better results.
@Intelligence|Finding things out, and keeping them secret.
#How does news travel?
Messenger Birds|Freedom,Trade|bond 1,Summoner 6|A letter reaches another country in a few days. You stay closer to people who are away, and animals are easier to learn to work with.
Coded Scrolls|Secrecy,Order|safe 8,Archivist 6|Only your own side can read your letters. Fewer plans get out, and it is easier to learn how archives work.
#How do you learn about other villages?
Open Embassies|Community,Compassion|Speaker 8,name 1|Each village sends an ambassador. It is easier to learn how to speak for others, and the village is respected.
Spies Under False Names|Secrecy,Duty|Deceiver 8,safe 6|Agents live in other villages for years. Disguises are easier to learn, and you hear of some attacks before they happen.
Bought Information|Trade,Freedom|pay 6,Trader 6|You can buy a report before a mission. Missions pay off better, and trading is easier to learn.
#How do you find an enemy?
Sensor Teams|Community,Knowledge|first 10,Scout 6|People who can feel chakra watch the borders. You are warned earlier, and act sooner in a fight.
Files on Everybody|Order,Secrecy|first 6,Archivist 8|The village keeps a file on every known fighter. You are better prepared for a fight, and working in an archive is easier to learn.
Tracking Animals|Craft,Freedom|Summoner 8,safe 6|Dogs, insects and birds follow a trail for days. Animals are easier to work with, and people who are after you are found sooner.
#What happens to prisoners?
Reading Memories|Knowledge,Secrecy|safe 18,name -1|Specialists read the memories of prisoners. You learn in time who is after you, and people outside are afraid of your village.
Fair Trials|Order,Compassion|name 1,Speaker 6|A court decides what happens to each prisoner. The village is respected for it, and it is easier to learn how to speak for others.
Exchange|Trade,Community|name 1,medic 10|Prisoners are exchanged. Teammates who are lost abroad come home more often.
#Who may know what?
Only the Leader Knows|Secrecy,Duty|safe 15|Only the leader of a squad knows what a mission is really for. Hardly anything gets out.
Watched Streets|Order,Strength|safe 28,name -1|Cameras watch the whole village. Nobody attacks you unseen, and nobody likes to be watched.
Open Archives|Freedom,Knowledge|Archivist 8,all 3|Old secrets are published, and with them many old notes about techniques. Everything is a little easier to practice.
@Teaching|How people learn, and who may.
#Who teaches children?
Parents and Uncles|Community,Duty|kids 1,Teacher 6|Children learn from their relatives. The children in your family get stronger faster, and it is easier to learn how to teach.
Monks|Faith,Knowledge|young:con,Monk 6|Temples teach reading, calm and chakra control to every child who asks. Children here have better chakra control.
#What does a school look like?
The Academy|Order,Compassion|young:nin,Teacher 6|Every child can go to school. Children here are better at ninjutsu.
Apprentices|Craft,Freedom|kids 1,all 2|A child follows one shinobi from the age of 8. The children in your family get stronger faster, and practice goes a little better for everybody.
Survival Tests|Strength,Endurance|young:str,kids 1|At 8, children spend a month in the wild. Those who come back are stronger than others.
#How is a squad put together?
One of Each Kind|Community,Knowledge|medic 15,first 5|A squad gets one fighter, one thinker and one medic. Fewer teammates die, and squads react sooner.
Friends Together|Freedom,Compassion|bond 2|You choose for yourself who you form a squad with. Squads grow close much faster.
Rivals Together|Strength,Order|all 3|The best and the worst of a class share a squad, and drive each other on. Practice goes better for everybody.
#Who gets promoted?
Promotion by Judges|Community,Knowledge|young:int,name 1|Several Jonin watch how somebody decides in an exam. Children learn to think things through, and people trust the result.
Promotion by Merit|Duty,Order|pay 6,name 1|Missions count for a promotion. They pay better, and people trust whoever has been promoted.
Promotion by Combat|Strength,Endurance|Fist 8,Taijutsu 5|You can challenge somebody of the next rank. Everybody practices close combat, so it is easier to learn.
#What should school teach in peacetime?
Many Professions|Trade,Freedom|ryo 6,Smith 5|Pupils can also become engineers, doctors or traders. Families earn more.
Theory of Chakra|Knowledge,Craft|young:cha,Ninjutsu 6|Children spend one more year at school. They can hold more chakra, and ninjutsu is easier to practice.
Old Ways|Faith,Duty|all 4,name 1|People learn without tools or machines, as their grandparents did. Practice goes better, and old families approve of it.
@Building|Houses, fields and water.
#Where do people live?
Hidden Camps|Secrecy,Freedom|safe 15,Scout 5|The camp moves twice a year. Hardly anybody can attack what they cannot find, and children learn early to read tracks.
Walled Villages|Order,Endurance|safe 8,ryo 3|People stay in one place, behind a wall. They can own houses and fields, and are a little safer.
#How is the village fed?
Shared Fields|Community,Compassion|heal 3,Grower 6|Everybody gets the same food. Nobody goes hungry, so you recover faster, and work in the fields is easy to learn.
Markets|Trade,Freedom|ryo 5,Trader 8|You buy what you need, and can sell what you have. Families earn more, and trading is easier to learn.
Water Works|Craft,Endurance|heal 2,ryo 3|Canals and wells make dry land useful. The harvests are better, and people are healthier.
#What is built after a war?
Homes First|Compassion,Community|heal 3,name 1|Whoever has lost a house gets a new one within a year. People recover sooner, and think well of the village.
Defenses First|Duty,Strength|safe 15|Walls and towers are rebuilt first. Attacks on houses are rarer.
Bridges and Roads|Trade,Knowledge|pay 6,trip|Trips abroad are shorter. Missions pay more, and you have one more action every third year.
#What does a rich village build?
Theater and Library|Knowledge,Freedom|Artist 8,Archivist 5|People can work as writers or actors. Art and research are easier to learn.
Training Grounds|Strength,Duty|all 5|Everything that can be practiced has a place of its own. Practice goes better for everybody.
Hot Water and Light|Craft,Compassion|heal 5|Houses have hot water and electric light. People are ill less often.
#What becomes of the old village?
A Modern City|Trade,Craft|ryo 8,name -1|Tall houses, shops and many newcomers. Families earn more, and the old clans have less to say.
A Protected Old Town|Faith,Community|name 1,Artist 6|The old streets stay as they were. Clans keep their quarters, and old crafts are easier to learn.
Green Roofs|Endurance,Compassion|heal 4,Grower 8|Gardens grow on every roof. People are healthier, and gardening is easier to learn.
@Travel|Roads, ships and trade.
#How do you get to another country?
On Foot|Endurance,Freedom|young:spd,Scout 5|People walk, whatever the distance. Children here are fast, and scouting is easier to learn.
River Boats|Trade,Craft|ryo 3,pay 4|Goods and people travel by water. Families earn a little more, and so do squads.
#Who may enter?
Open Gates|Trade,Freedom|ryo 6,safe -10|Anybody may come in. There is more work and more trade, and also more thieves and spies.
Passes at the Gate|Order,Secrecy|safe 12|Visitors need a paper. It is harder for assassins to get in.
Guests of a Family|Community,Compassion|name 1,bond 1|Somebody from the village answers for each visitor. People get to know each other, and trust each other more.
#What travels on the roads?
Caravans with Guards|Trade,Duty|pay 8,Trader 5|Traders pay for protection in every season. Missions pay more.
Shared Money|Order,Trade|pay 5,ryo 4|Several countries use the same coins. You earn a little more, at home and abroad.
Pilgrims|Faith,Community|Monk 8,heal 2|People walk from temple to temple. The roads are safe, and there is always somebody who treats the ill.
#How fast can you be somewhere?
Railway|Craft,Trade|trip,ryo 4|Neighboring countries are a day away. You have one more action every third year, and trade brings in more.
Fast Ships|Knowledge,Strength|trip,pay 4|Missions to islands take half as long. You have one more action every third year.
Riding Animals|Freedom,Endurance|trip,Summoner 8|Large animals carry squads across any ground. You have one more action every third year, and animals are easier to work with.
#How close do the villages become?
A Union of Villages|Community,Compassion|safe 10,name 1|The great villages decide together. There are fewer attacks, and people here are welcome abroad.
Free Trade|Trade,Freedom|ryo 9,pay 5|Anybody can live and work anywhere. Families and squads earn more.
Closed Borders|Secrecy,Endurance|safe 22,ryo -4|Foreigners stay outside, and learn nothing about the village. It is safer, and trade brings in less.
@Chakra|What people understand about chakra itself.
#Where does chakra come from?
A Gift|Faith,Duty|Monk 6,Control 5|People pray before they use chakra. They learn to be calm, and control their chakra better.
A Force of the Body|Strength,Knowledge|young:cha,Chakra 5|People train chakra like a muscle, from an early age. Children here can hold more of it.
#How is a technique written down?
Hand Seals for Everybody|Knowledge,Order|Ninjutsu 8,young:nin|All villages use the same twelve seals. Children can learn techniques from a scroll, and ninjutsu is easier to practice.
Secret Seals|Secrecy,Duty|Sealer 6,safe 8|Every clan uses its own hand seals. Nobody can read your hands, and sealing is easier to learn.
Learned by Feeling|Freedom,Craft|all 3|Techniques are passed on from person to person and not on paper. Practice goes better for everybody who has a teacher.
#How many releases should somebody learn?
Working Together|Community,Trade|bond 1,Ninjutsu 5|Everybody learns one release, and squads put them together. Squads grow closer, and ninjutsu is easier to practice.
Second Release|Knowledge,Strength|ck 5,Ninjutsu 6|It is usual to learn a second release. People can hold more chakra, and ninjutsu is easier to practice.
One Release, Mastered|Endurance,Duty|Fire 8,Wind 8,Lightning 8,Earth 8,Water 8|Everybody learns one release and no other. The trees of the five releases are easier to practice.
#Where can people find more power than their own chakra?
Natural Energy|Faith,Freedom|ck 8,Summoner 5|People know how to collect energy from nature. You have more chakra in every fight.
Inner Gates|Strength,Endurance|Taijutsu 8,Strength 5|People know that the body holds back its own strength. Taijutsu and strength are easier to practice.
Mind and Dream|Secrecy,Knowledge|Genjutsu 10|People study illusions. Genjutsu is easier to practice here than anywhere else.
#What do people do with what they know about chakra?
Measured Chakra|Knowledge,Order|kids 2,all 2|A machine shows the talents of every child. The children in your family get stronger faster, because everybody knows what suits them.
Shared Chakra|Community,Compassion|ck 6,bond 1|Many people can lend their chakra to one. You have more chakra in every fight, and squads grow closer.
Quiet Chakra|Faith,Secrecy|safe 18,Scout 6|Everybody in the village learns to hide their chakra. Hardly anybody finds you who should not.
`;
export const FIELDS = [];
T.trim().split("\n").forEach((l) => { if (l[0] === "@") { const [n, d] = l.slice(1).split("|"); FIELDS.push({ n, d, q: [] }); } else if (l[0] === "#") FIELDS[FIELDS.length - 1].q.push({ t: l.slice(1), a: [] }); else { const [n, v, fx, d] = l.split("|"), q = FIELDS[FIELDS.length - 1].q; q[q.length - 1].a.push({ n, v: v.split(","), fx: Object.fromEntries(fx.split(",").map((x) => { const i = x.lastIndexOf(" "), m = Number(x.slice(i + 1)); return i < 0 || Number.isNaN(m) ? [x, 1] : [x.slice(0, i), m]; })), d }); } });
export const ANSWER = {}; FIELDS.forEach((F, f) => F.q.forEach((q, i) => q.a.forEach((a, j) => { ANSWER[a.n] = { ...a, f, q: i, i: j }; })));
/* laws change how everybody has to live, so a council agrees to them less easily than to a thing */
export const LAWS = ["Seals on the Skin", "Refuse the Worst Missions", "Tools Only for Emergencies", "Only the Leader Knows", "Watched Streets", "Open Archives", "Survival Tests", "Promotion by Combat", "Promotion by Merit", "Old Ways", "Passes at the Gate", "Open Gates", "Closed Borders", "Free Trade", "A Union of Villages", "One Release, Mastered", "Reading Memories", "Files on Everybody", "Shared Fields", "Locked Techniques"];
