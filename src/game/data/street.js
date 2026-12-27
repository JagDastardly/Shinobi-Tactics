/* The people of your village whom you meet when you walk through it (life/folk.js has the rules, modals/walk.jsx the page).
     PLACES   where people are to be found, each with a large picture and three of the nine
     SAY      what they do or say when you stop by, by how well known you are, from a child of the Academy to somebody whom the whole country knows
     ASK      what they ask of you. min: how well known you have to be. need: one more thing that has to be true
     MEET     what happens on the way: once a year in each place
   {he} {him} {his} {He} stand for the person, {V} for the village, {food} for what people there eat. In MEET a role in braces is the first name of whoever has it */
const pic = (place, time, back, who, front) => ({ stage: "land", place, time, back, front: front || "", who: who.map(([id, x, tall, l]) => ({ id, x, tall, y: 0, left: !!l })) });
export const PLACES = {
  market: { n: "The Market", d: "Food, blades and everything else that can be bought.", roles: ["cook", "merchant", "smith"], pic: pic("village", "day", "stall 250 402 112,stall 770 402 112", [["fk:cook", 250, 235], ["me", 455, 240], ["fk:merchant", 640, 240, 1], ["fk:smith", 850, 250, 1]], "") },
  gate: { n: "The Gate and the Academy", d: "Whoever comes home passes here, and so do the children after school.", roles: ["guard", "veteran", "teacher"], pic: pic("village", "day", "arch 545 345 190", [["fk:guard", 230, 250], ["me", 420, 240], ["fk:veteran", 660, 235, 1], ["fk:teacher", 840, 240, 1]], "") },
  lane: { n: "The Quiet Streets", d: "Houses, cats, the hospital and the old shrine.", roles: ["medic", "elder", "apprentice"], pic: pic("village", "evening", "light 330 290 9,light 690 290 9", [["fk:medic", 220, 240], ["me", 420, 240], ["fk:elder", 640, 230, 1], ["fk:apprentice", 830, 225, 1]], "") },
};
export const SAY = {
  cook: ["{He} pushes a bowl over the counter and asks whether you are getting enough to eat at home.", "{He} puts an extra egg into your bowl and wants to hear about your last mission.", "{He} begins to cook when {he} sees you at the corner. Two customers ask whether it is really you.", "There is a picture of you behind the counter now. {He} says that the customers asked for it."],
  teacher: ["{He} remembers the hand seal that you always got wrong, and shows it to you again.", "{He} asks whether you could visit the class one day. The children have never met anybody who does this for a living.", "{He} says that half of the class wants to become like you, and that the other half wants to beat you.", "{He} tells the children about you when one of them wants to give up. {He} hopes that you do not mind."],
  smith: ["{He} looks at your kunai, shakes {his} head, and sharpens it without being asked.", "{He} wants to know whom you are fighting, so that {he} knows what to make.", "A blade on the wall is not for sale, {he} says. {He} has looked from it to you three times.", "{He} has orders from four countries for the same blade that you use."],
  veteran: ["{He} tells you the story about the bridge. You have heard it before, and it is a little longer today.", "{He} asks what it looks like at the border now, and listens to the end.", "{He} stands up when you come. {He} does not do that for many people.", "{He} says that {he} has met three people like you in {his} life, and that two of them have a stone with their name on it."],
  medic: ["{He} looks at the bandage that you made yourself, takes it off, and makes a new one.", "{He} asks you to come before it hurts, and not afterwards.", "{He} counts the scars on your arm and tells you which of them {he} has sewn. It is most of them.", "{He} sends you home to sleep. {He} is one of the few people who still tell you what to do."],
  merchant: ["{He} tries to sell you an umbrella and a pot, and gives you a plum when you say no.", "{He} gives you the price for friends, and says what it is for others.", "{He} says that more people buy something on the days when you walk through the market.", "Your name is on a sign above the stall. {He} asked for your permission, and is glad that you laughed."],
  guard: ["{He} waves you through and tells you to be home before dark.", "{He} asks how the mission was, and waits for the answer although others are standing in line.", "{He} straightens {his} back when you come, and then grins, because {he} has known you for years.", "{He} says that {he} sleeps better in the weeks in which you are in the village."],
  elder: ["{He} tells you which two neighbors do not talk to each other, and what it was about.", "{He} has heard what you did, and thinks that you should have worn a scarf.", "{He} says that the whole street talks about you, and counts on {his} fingers who said what.", "{He} says that {he} always knew it. Your neighbors remember that {he} used to say something else."],
  apprentice: ["{He} walks behind you and asks how to hold a kunai.", "{He} shows you a technique that {he} has practiced. It is nearly right.", "{He} has a jacket like yours now, two sizes too large.", "{He} introduces you to all of {his} friends, one after the other."],
};
export const ASK = {
  cook: [
    { id: "rush", min: 0, n: "Help on the night of the festival", d: "Three hundred people are coming, and {he} has two hands.", stat: "spd", dc: 30, bond: 14, hp: 6, gain: { spd: 1 }, ok: "You carried bowls until midnight. Afterwards {he} cooked for you alone.", no: "You dropped a tray with twelve bowls. {He} swept up the pieces with you, and the next tray was smaller." },
    { id: "racket", min: 1, n: "Talk to the men who want money from the stall", d: "Every evening at closing time three men come and say that something could happen to the stall.", fight: "thug", ftitle: "Blackmailer", bond: 20, stand: 3, ok: "The men have left the village. You do not have to pay for your food this year.", no: "The men ran away when the guard came. {He} has told the guard everything now, and is less afraid." },
    { id: "bowl", min: 3, n: "Let {him} name a bowl after you", d: "Your name would stand on the board, and you would eat the first one while everybody watches.", bond: 15, stand: 4, ok: "People stood in line down to the corner. It tastes of ginger, as you do not like it.", news: "The noodle stall next to the gate of {V} has named its largest bowl after {name}." },
  ],
  teacher: [
    { id: "lecture", min: 1, n: "Answer the questions of the class", d: "Twenty children want to know what the job is really like.", stat: "int", dc: 30, bond: 14, stand: 2, gain: { int: 1 }, ok: "They asked for two hours. One girl wanted to know what you are afraid of, and you told her.", no: "They only wanted to know how many people you have fought. The teacher changed the subject, and thanked you afterwards." },
    { id: "demo", min: 2, n: "Show the class a real technique", d: "In the yard, and slowly, so that everybody can see the hand seals.", stat: "nin", dc: 50, bond: 16, gain: { nin: 1 }, ok: "You did it four times, slower each time. By the evening every child in the village was practicing the first seal.", no: "It was larger than you had meant it to be. You came back the next day and built a new fence.", news: "Students of the Academy in {V} have watched {name} at work. The fence of the yard is being repaired." },
    { id: "speech", min: 3, n: "Speak at the graduation", d: "The whole village comes to it.", bond: 18, stand: 6, ok: "You spoke for three minutes. An old man in the last row asked for a copy.", news: "{name} spoke at the graduation of the Academy in {V} this year." },
  ],
  smith: [
    { id: "test", min: 0, n: "Try out a new blade", d: "{He} wants to know whether it holds before {he} sells it.", stat: "tai", dc: 35, bond: 12, gain: { tai: 1 }, ok: "It held. {He} wrote down everything that you said about its weight.", no: "It broke on the third blow. {He} was glad that it had happened here." },
    { id: "ore", min: 1, n: "Bring metal from the old mine", d: "Nobody has gone down since something large moved in.", fight: "beast", ftitle: "Animal from the mine", fname: "Thing in the Mine", bond: 18, gain: { tai: 1 }, ok: "{He} held the metal against the light for a long time, and then began to work without a word.", no: "You came back without the metal and with a torn sleeve. {He} sewed the sleeve." },
  ],
  veteran: [
    { id: "story", min: 0, n: "Listen to what the war was really like", d: "{He} has never told it to anybody.", bond: 12, gain: { int: 2 }, ok: "It took the whole afternoon. It was different from what is in the books, and there were more names in it." },
    { id: "grave", min: 1, n: "Go with {him} to the grave of a friend", d: "It is a long way, and {his} knee is bad.", stat: "str", dc: 35, bond: 18, gain: { str: 1 }, ok: "{He} talked to the stone for an hour. You waited at the gate, and carried {his} bag on the way home.", no: "You had to carry {him} for the last mile, and rested four times. {He} told you about the friend while you did." },
    { id: "drill", min: 2, n: "Train the young Chunin together", d: "{He} has the plan, and you have the voice.", stat: "int", dc: 45, bond: 15, stand: 3, ok: "In the evening they did in ten seconds what had taken them a minute in the morning.", no: "Two groups attacked each other by mistake. {He} said that this happens in every war, and that it is better to learn it here." },
  ],
  medic: [
    { id: "ward", min: 0, n: "Help in the hospital for a week", d: "Many people are ill, and the healers have no chakra left.", stat: "con", dc: 35, bond: 14, stand: 2, gain: { con: 2 }, ok: "You slept for a whole day afterwards. Everybody with whom you had sat is at home again.", no: "Your chakra was used up before the healers' was. {He} gave you a bed and a blanket." },
    { id: "herb", min: 1, n: "Fetch a herb from the cliffs", d: "It only grows where nobody can stand.", stat: "spd", dc: 35, bond: 14, hp: 8, ok: "You came back with a full basket. {He} smelled it, and called the others.", no: "You found three stems. {He} said that they are enough for one child, and that one child needs them." },
  ],
  merchant: [
    { id: "haggle", min: 0, n: "Come along to the traders from the river", d: "They are more polite when a shinobi is in the room.", stat: "int", dc: 35, bond: 12, ryo: [5000, 15000], ok: "You sat in the corner and said nothing. The price fell by a third, and you got a part of it.", no: "The traders offered you tea and kept their price." },
    { id: "escort", min: 1, n: "Bring a caravan to the coast", d: "Last year it was robbed on the second day, and the year before as well.", fight: "bandit", ftitle: "Robber", bond: 16, ryo: [15000, 40000], ok: "All of the wagons arrived. {He} paid you more than you had agreed on.", no: "One wagon is gone. {He} says that it is cheaper than losing all of them." },
    { id: "hall", min: 3, n: "Open the new market hall", d: "Somebody has to cut the ribbon.", bond: 15, stand: 4, ok: "You cut the ribbon. Above the door there is a face made of wood, and people say that it is yours.", news: "{name} has opened the new market hall of {V}. Traders from three countries came for the day." },
  ],
  guard: [
    { id: "shift", min: 0, n: "Take over a night at the gate", d: "{His} child has a fever.", bond: 16, gain: { cha: 1 }, ok: "The night was long and quiet. In the morning {he} came with breakfast, and the fever was gone." },
    { id: "spar", min: 0, n: "Fight {him} after work", d: "{He} wants to know how far you have come.", fight: "chunin", spar: true, bond: 14, ok: "{He} lost, and wants to try it again next year.", no: "{He} won, and bought you dinner with the money that {he} had bet on {himself}." },
    { id: "wall", min: 2, n: "Find out who climbed over the wall", d: "{He} saw somebody last night, and nobody believes {him}.", fight: "hunter", ftitle: "Intruder on the wall", bond: 18, stand: 5, ok: "{He} had been right. {His} captain has apologized to {him} in front of everybody.", no: "The intruder got away, but you both saw him. {He} is glad that {he} is not the only one any more.", news: "An intruder was stopped on the wall of {V}. The guard at the gate had reported him the night before." },
  ],
  elder: [
    { id: "cat", min: 0, n: "Look for the cat", d: "It is called Mochi, and it has been gone since yesterday.", stat: "spd", dc: 30, bond: 15, ok: "Mochi was sitting on the roof of the Kage's office. You have three scratches on your hand.", no: "Mochi came home alone after three days, fatter than before." },
    { id: "shrine", min: 0, n: "Clean the old shrine", d: "{He} is the only one who still does it.", bond: 12, gain: { int: 1 }, ok: "Under the leaves there was a row of names. {He} knew something about each of them." },
  ],
  apprentice: [
    { id: "teach", min: 0, n: "Show {him} a technique", d: "{He} has practiced the wrong hand seals for a month.", bond: 15, mentor: 1, ok: "It worked on the fortieth try. {He} did it again on the way home, at every corner." },
    { id: "throw", min: 0, n: "Watch {him} throw", d: "{He} says that eight of ten hit the target.", stat: "tai", dc: 25, bond: 12, mentor: 1, ok: "It was four of ten in the morning, and seven in the evening.", no: "One of them landed in the river. The two of you waded in and looked for it until it was dark." },
    { id: "exam", min: 0, need: (c, f) => f.rank === 1, n: "Come to the Chunin Exams", d: "{He} has not said that it matters to {him}.", bond: 18, mentor: 2, ok: "Before every match {he} looked up to the seats, and then went on." },
  ],
};
/* what you come across. when: what has to be true. Every answer: text | what it changes | what came of it.
   changes: a skill and a number, hp, like (standing), money in thousands, or bond and a role */
const M = `
market|The Wrong Change
{merchant} has given you far too much change, and is already talking to the next customer.
-Give it back|bond merchant 9,like 1|{merchant} counted it twice and gave you a pear. Since then you get the good ones from the back.
-Keep it|money 4,bond merchant -3|You bought {food} with it. In the evening {merchant} asked everybody whether they had noticed anything.
-Buy something for the children at the corner|bond apprentice 5,like 2|You bought sesame cakes. The children wanted to know what was being celebrated, and you said that it was Tuesday.
market|A Boy with Quick Fingers
You feel a hand in your pocket. It belongs to a boy who is no older than eight.
-Hold him, and ask where he lives|like 2,int 1|He lives with an uncle who had sent him. The guard has talked to the uncle, and {cook} needs somebody to wash bowls.
-Let him have the coins|money -2,bond elder 5|He ran three streets before he noticed that you were not following him. {elder} had seen it from the window.
-Take his purse without him noticing|spd 1,bond apprentice 4|You gave both purses back to him, his and yours, and he stared at you. He is in the class of {apprentice}, who has heard all about it.
market|Two Buckets of Fish
{cook} and a fisherman are arguing about whether the fish is from today. Both of them look at you.
-Smell it|int 1,bond cook 6|The fish was from yesterday. The fisherman gave {cook} half of the money back, and gave you a dirty look.
-Say that you know nothing about fish|bond cook 2,bond merchant 3|They agreed at once that shinobi never know anything about food, and stopped arguing.
-Buy both buckets, and invite the street|money -6,like 4,bond cook 6|The fish was from yesterday, and {cook} made a soup from it that people still talk about.
market|The Blade in the Window|power 30
In the window of {smith} there is a blade that you have not seen before. {smith} says that it is waiting for somebody.
-Ask for whom|bond smith 6,int 1|It was ordered by somebody who did not come home from the border. {smith} polishes it every month.
-Ask what it costs|bond smith 2|“More than you have,” said {smith}, and then showed you how it was made, from the first fold to the last.
-Offer to carry it to the family|bond smith 9,like 2|You carried it through the village in a cloth. The mother hung it over the door, and gave you tea.
market|Everything Costs More|war
Rice costs twice as much as last month, because of the war. In front of the stall of {merchant} people are shouting.
-Stand next to {merchant}|bond merchant 9|It became quieter. {merchant} opened the books and showed everybody what the rice had cost.
-Stand with the people|like 3,bond merchant -4|You asked for one sack per family, and nobody got two. {merchant} earned less than on any other day.
-Bring some rice to those who did not get any|money -5,like 4,bond elder 5|{elder} knew where to go. There were eleven doors.
gate|A Bundle at the Gate
In the morning a bundle was lying in front of the gate. {guard} has not touched it, and wants to call somebody.
-Look into it from a distance|int 1,bond guard 5|There was a cat in it with four kittens. {guard} has one of them in the guardhouse now.
-Open it|bond guard 3,spd 1|There were four kittens in it, and a cat who did not like you. {guard} laughed so loudly that the captain came out.
-Send everybody away first|like 2,bond guard 7|Thirty people waited behind the corner while you opened it. It was kittens. {guard} wrote in the report that the procedure had worked.
gate|The Last One of a Squad|grown
A squad comes through the gate, and there is one person less in it than in the morning. Nobody says anything.
-Take their bags|bond guard 5,like 1|You carried the bags to the office. One of them was much too light.
-Stay with {veteran}|bond veteran 9|{veteran} stood at the wall until they had gone. “That is the walk that nobody teaches you,” {veteran} said.
-Fetch {medic}|bond medic 7,bond guard 3|{medic} came with a blanket and no questions. In the evening you saw the four of them on the steps of the hospital.
gate|The Child Who Does Not Go In
Everybody has gone into the Academy, and one girl is sitting on the wall outside.
-Sit down next to her|bond teacher 6,like 1|She had forgotten her homework for the third time. You went in with her, and {teacher} did not ask for it.
-Tell her about your own first year|bond teacher 5,int 1|You told her how you once fell into the pond during roll call. She went in, because she wanted to see the pond.
-Send her in|bond teacher 2|She went in slowly. At noon {teacher} came out and asked you what you had said to her.
gate|An Old Soldier and a Young One
{veteran} and a new Genin are looking at the same map, and each of them says that the other one holds it upside down.
-Turn it round|int 1,bond veteran 5|It was the wrong map. {veteran} had fought there, and the village on it does not exist any more.
-Ask {veteran} to tell what happened there|bond veteran 8|The Genin sat down on the ground and listened until noon, and came back the next day.
-Ask the Genin for the way|bond veteran 3,like 1|The Genin found the way in a minute. {veteran} said that it had taken his whole company three days.
gate|Strangers with an Empty Cart|war
A family from the other side of the border is standing at the gate. {guard} has an order not to let anybody in.
-Speak for them|like -1,bond guard 4,bond elder 7|You signed for them. They live behind the hospital now, and the grandmother bakes on Fridays.
-Bring them something to eat|money -2,bond guard 6|They ate outside. In the night {guard} forgot to lock the small door, and it was not mentioned in any report.
-Leave it to {guard}|bond guard 2|{guard} let them sleep in the guardhouse and sent them on in the morning, with a map.
lane|The Light That Is Still On
It is late, and in the hospital one window is still bright. {medic} is sitting behind it with the head on the table.
-Bring {food}|bond medic 9,money -1|{medic} ate standing up, and told you about a boy who had walked again today.
-Turn off the lamp, and lock the door|bond medic 6|In the morning {medic} asked everybody who had done it. Nobody had seen anything.
-Take over the round|con 1,bond medic 7|You looked into eleven rooms. In the last one an old man was awake and wanted to play cards.
lane|Mochi on the Roof
{elder} is standing in the street and calling. On the roof sits the cat, and it looks in the other direction.
-Climb up|spd 1,bond elder 7,hp -2|You brought the cat down. It has scratched you, and purred at {elder}.
-Wait with {elder} until it comes down|bond elder 9|It took two hours. You know now who built this street, and who paid for it.
-Open a tin of fish|int 1,bond elder 6|The cat was down before the tin was open.
lane|A Fight behind the House|grown
Three children are holding {apprentice} by the jacket, and one of them has the lunch.
-Step in|bond apprentice 5,like 1|They ran away at once. {apprentice} thanked you, and did not look happy about it.
-Stay where {apprentice} can see you|bond apprentice 9|{apprentice} saw you, stood up straight, and got the lunch back alone.
-Ask all four to show you what they can do|bond apprentice 6,bond teacher 4|They showed you for an hour. In the end they shared the lunch, and {teacher} wondered why they were all late.
lane|A House for Sale
The house at the end of the street is empty. {elder} says that the family has moved away because the father was afraid.
-Ask of what|int 1,bond elder 5|Somebody had asked questions about his brother, who left the village years ago. {elder} has not told anybody else.
-Sweep in front of the door|like 2,bond elder 6|You swept, then somebody else did, and it has not looked empty since.
-Look inside|int 1,bond elder -2|There was a drawing on the wall of a child's room: five people in front of this house, and all of them were smiling.
lane|The Same Song Every Evening
Somebody is practicing the flute, always the same four bars, and always with the same mistake.
-Find out who it is|bond medic 5,like 1|It was {medic}. {medic} has asked you not to tell anybody, and plays with the window closed now.
-Whistle the next bar|cha 1,like 2|There was silence, and then the four bars came again, without the mistake. Two windows opened, and somebody clapped.
-Close your window|hp 2|You slept well. After a month the fifth bar came.
lane|Snow on the Shrine|cold
It has snowed all night, and the roof of the old shrine is bending. {elder} is sweeping it with a broom that is much too short.
-Climb onto the roof|str 1,bond elder 7|You shoveled until noon. Under the snow you found a coin that is older than the village.
-Call the neighbors|like 4,bond elder 6|Fourteen people came, and somebody brought soup. {elder} says that it has not been so loud here for thirty years.
-Hold up the beam with chakra|con 1,bond elder 6|You stood there for an hour while {elder} swept, slowly and very thoroughly.
`;
export const MEET = []; let cur = null;
M.split("\n").map((x) => x.trim()).filter(Boolean).forEach((l) => {
  if (l.startsWith("-")) { const [t, fx, r] = l.slice(1).split("|"); cur.a.push({ t, fx: fx.split(",").map((x) => x.trim().split(" ")), r }); return; }
  const h = l.match(/^(market|gate|lane)\|(.*)$/); if (h) { const [t, when] = h[2].split("|"); cur = { id: h[1] + ":" + t, at: h[1], t, when: when || null, d: "", a: [] }; MEET.push(cur); return; } cur.d = l;
});
