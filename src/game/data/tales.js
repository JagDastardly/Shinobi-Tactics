/* Memories: what people tell each other years later, in parts (systems/tales.js puts them together). What a memory is about has always really happened in this life: a mission, an exam, a war, a wedding.
   Only the small thing in the middle of it comes from here, and once it has been told it stays the way it was.
     Words    {A} and {B}: two who were there. {C}: somebody who listens. {D}: the one who has died. {S}: the sensei. Each of them can be you.
              {A's}, {A.he}, {A.him}, {A.his}, {A.himself}, {A.was} follow from who it is. {n} is everybody who is there, and {nu} is everybody and you. Everything that happened is told in the past, so that the same sentence is right for you and for somebody else
     HAPS     [when it fits | how it is meant | the sentence | what {C} remembers differently | who stands where]
              when it fits   any, or a kind of place (placeKind in ui/decisionPic.jsx), or exam, vest, band, war, sensei, pupil, home, wed. Several with a space. "3" at the end: at least three people. "B": {B} is needed
              how            fun, warm or proud
              who            the same words as in data/decisionPics.js, with A, B, C and D for the people. |the things in front, |the place if it can only have been there, and |the weather
     WERE     what somebody was like who is dead, by temper. It is said by people who knew them
     HEARD    what somebody does while the dead are talked about, by temper        LAUGHED  the same when everybody is laughing
     OCCASION where and when people remember        ANSWERS  what you can say then
   To add something: a line here. Nothing else has to be changed */
const rows = (t) => t.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
export const HAPS = rows(`
any|fun|{A} put on the client's boots in the morning, and walked in them until noon.|“Until the evening,” says {C}. “The client had to go in slippers.”|A 400 surprised open,B 560 < glad lips,C 700 < glad
any|fun|{A} snored so loudly that a farmer came with a lantern to look for the bear.|“He'd brought a pitchfork,” says {C}.|A 380 asleep sit,B 540 < glad lips,man 720 < surprised|lamp 670 300 20
any|warm|There was one rice ball left for all of you. {A} said that {A.he} had already eaten, and everybody could hear {A's} stomach.|“It was from the day before,” says {C}. “I wouldn't have eaten it either.”|A 380 sit content low,B 540 < sit content,C 690 < sit tired|fire 460 408 34
any|fun|{A} held the map upside down, and nobody noticed until you were in the wrong village.|“It was only half a day,” says {C}.|A 400 thinking half,B 560 < surprised brow,C 700 < tired|map 480 340 60
any|warm|A dog followed {A} for two days. {A} gave it {A.his} dinner every evening and said that it had stolen it.|“Three days,” says {C}. “I counted them.”|A 420 sit tender low,B 640 < content cross|pet 520 408 70 1 dog brown
any|warm|{A} sang the whole way home, so that nobody would fall asleep.|“The same song,” says {C}. “The whole way.”|A 500 glad heart,B 360 tired,C 650 < tired
any B|fun|{A} cooked. Nobody could eat it, and {B} finished the bowl and asked for more.|“I was hungry,” says {B}.|A 380 sit surprised,B 540 < sit content low,C 700 < sit pain|fire 460 408 36,bowl 540 376 34
any|fun|The password was “plum”, and {A} whispered it to every tree between the road and the camp.|“One of the trees answered,” says {C}. “That was me.”|A 420 guarded lips,C 700 < glad half|bush 640 404 90
any 3|warm|There was one blanket too few. {A} said that {A.he} did not need any, and sat next to the fire until the morning.|“I was awake as well,” says {C}. “I saw it.”|A 440 sit tired knees,B 620 < sit asleep,C 760 < sit asleep|fire 530 408 40
any B|fun|{B} asked {A} to be quiet, and after that {A} could not stop laughing. You lay in the bushes until it was over.|“You laughed as well,” says {C}.|A 420 kneel glad lips,B 560 kneel < angry lips|bush 340 404 90,bush 660 404 100
any|warm|{A} walked at the very end on the way home, and counted the others again and again.|“I know,” says {C}. “I heard it.”|C 720 tired,B 580 tired,A 330 worried
any|fun|The client told the same joke every evening, and {A} laughed about it every evening.|“It was a terrible joke,” says {C}.|A 420 sit glad open,man2 600 < sit glad open,C 760 < sit tired brow|fire 510 408 36
any|warm|Nobody could sleep. {A} named all of the stars, and half of the names were wrong.|“More than half,” says {C}.|A 440 sit content half,B 600 sit content,C 740 < sit content
any|fun|{A} wrote a letter home every evening, and in the end carried all of them home {A.himself}.|“There were nine of them,” says {C}. “I had to hold the light.”|A 440 sit thinking low,C 620 < sit tired|letter 500 366 40,lamp 700 300 20
any|fun|The wind took {A's} hat, and {A} ran after it for a mile.|“And came back without it,” says {C}.|A 420 surprised wave,B 640 < glad hips,C 760 < glad|hat 270 230 46
any B|fun|{A} bet {B} a week of dinners that it would not rain. It began to rain in the same minute.|“I still get three of them,” says {B}.|A 420 ashamed half,B 580 < glad half
any|warm|{A} knocked at the wrong house, and {A.was} given dinner by people who had been expecting a cousin.|“And breakfast,” says {C}.|A 420 content low,oldw 580 < glad open,old 720 < glad
any|warm|A child wanted to know {A's} name, so that everybody could be told. {A} did not say a word for an hour afterward.|“Two hours,” says {C}. “It was very quiet.”|A 420 surprised low,child 540 200 < glad wave,B 720 < content cross
any|proud|{A} saw the wire before anybody else did, and held {B} back by the collar.|“My collar was never the same again,” says {B}.|A 440 resolved comfort,B 560 surprised,C 330 worried
any B|warm|{B} had the last watch, and {A} did not wake {B.him} up until the sun was there.|“I was so angry,” says {B}. “And I'd slept so well.”|A 420 sit tired low,B 620 < sit asleep|fire 510 408 24
pass snow|fun|{A} slid down the whole slope on {A.his} back, stood up in front of the client, and bowed.|“The client clapped,” says {C}.|A 420 sit surprised,man2 590 < surprised open,C 740 < glad lips
pass snow B|fun|You threw snowballs until your hands hurt, and {A} put one down {B's} neck.|“I haven't forgiven that,” says {B}.|A 440 glad wave,B 580 < surprised,C 720 < glad|||snow
harbor|fun|{A} {A.was} seasick before the boat had left the harbor.|“Before anybody had untied it,” says {C}.|A 400 pain wound,B 560 < worried comfort,C 710 < glad lips
harbor|fun|{A} bought a fish at the harbor to bring it home, and carried it for three days.|“We could smell it for four,” says {C}.|A 420 content low,B 580 < guarded lips,C 710 < pain lips
river marsh|fun|{A} fell into the river with all of the food.|“Not all of it,” says {C}. “We still had the salt.”|A 420 kneel ashamed,B 570 < surprised brow,C 700 < glad lips|pool 420 410 90
river harbor marsh B|warm|You dried your clothes at a fire, and {A} burned a hole into {B's} jacket.|“It was new,” says {B}.|A 420 surprised open,B 620 < angry hips,C 760 < glad|fire 510 408 48
marsh|fun|{A} lost a boot in the mud, and went back for it in the dark.|“And came back with somebody else's,” says {C}.|A 420 tired low,C 600 < glad lips
forest wild|fun|{A} climbed a tree to see where you were, and could not get down again.|“We had lunch first,” says {C}.|B 380 glad hips,C 640 < glad open,A 520 150 worried|bush 760 404 80
forest wild|fun|{A} swore that the mushrooms could be eaten. None of you slept that night.|“They tasted good,” says {C}. “I want to say that.”|A 400 ashamed low,B 560 < pain wound,C 700 < pain wound|pot 480 408 44
dunes|fun|{A} buried the water so that it would stay cool, and could not find the place again.|“It's still there,” says {C}.|A 400 kneel worried,B 580 < angry hips,C 720 < tired brow
dunes|fun|There was sand in everything, and {A} found some in {A.his} ear a month later.|“I found some last week,” says {C}.|A 420 tired brow,B 580 < tired,C 720 < tired
springs|fun|{A} fell asleep in the hot water, and came out as red as a crab.|“Redder,” says {C}.|A 420 ashamed low,B 580 < glad lips,C 720 < glad|steam 300 300 90,steam 800 300 90
mine B|warm|It was so dark in the mine that {A} held on to {B's} belt, and nobody talked about it afterward.|“I'd like to talk about it now,” says {B}.|A 420 afraid comfort,B 560 resolved|candle 650 330 30
fields|fun|{A} had to catch a pig, and the pig won.|“Twice,” says {C}.|A 420 kneel ashamed,B 600 < glad open,C 740 < glad lips
market inn village|warm|An old woman took {A} for her {A.grandson}. {A} did not correct her, and ate three bowls.|“Four,” says {C}. “I was waiting outside.”|A 420 sit content low,oldw 580 < glad|table 510 404 60
market inn village|fun|{A} lost the money for the inn in a dice game, and all of you slept in the stable.|“The horses were nice,” says {C}.|A 400 ashamed low,B 560 < angry cross,C 700 < tired|horse 860 404 120
post|fun|The guard at the border asked what you did for a living. {A} said that you were musicians, and then you had to play.|“They paid us to stop,” says {C}.|A 420 glad heart,B 560 worried brow,guard 740 < guarded cross
exam B|fun|{A} could not eat anything on the morning of the exams, and {B} ate both breakfasts.|“Somebody had to,” says {B}.|A 400 sit afraid wring,B 580 < sit content low|table 490 408 70
exam|warm|{A} sharpened {A.his} pencil in the night before the exams until there was nothing left of it.|“I lent you mine,” says {C}.|A 420 sit worried low,C 620 < sit content half|candle 700 330 26
exam|proud|{A} finished last, and {A.was} the only one who still helped somebody up on the way out.|“That was me,” says {C}.|A 440 tired comfort,C 560 sit tired
vest|warm|{A} slept in the new vest for a week.|“Two,” says {C}.|A 440 sit asleep,C 640 < glad lips
band|warm|{A} did not take off the new headband for a month, not even in the bath.|“You could see the line for a year,” says {C}.|A 420 glad hips,B 560 glad,C 700 < glad
band|fun|{A} looked at {A.himself} in every window on the way home.|“And walked into a lantern,” says {C}.|A 420 glad hips,B 600 < glad lips,C 740 < content
band|fun|The picture of your squad had to be taken three times, because {A} had {A.his} eyes shut.|“They're shut on the good one as well,” says {C}.|A 420 asleep hips,B 540 glad,C 660 < glad
war|warm|{A} divided the last tea, one mouthful for each of you.|“Mine was the biggest,” says {C}.|A 400 sit tired low,B 540 < sit tired,C 680 < sit tired|fire 470 408 24,cups 600 404 50
war|warm|{A} wrote letters for everybody who could not think of anything to write.|“My mother still talks about that letter,” says {C}.|A 440 sit thinking low,C 600 < sit sad,B 740 < sit tired|letter 500 366 36,candle 360 340 24
war|warm|On the quietest night of the war, {A} asked what everybody would eat first at home. You talked about soup until it was light.|“I had the soup,” says {C}. “It wasn't as good as the one we'd talked about.”|A 420 sit content half,B 560 < sit content,C 700 < sit content|fire 490 408 30
sensei|fun|{S} let the three of you catch fish with your bare hands, and after four hours you had one.|“It was a good fish,” says {S}.|S 240 content cross,A 460 kneel resolved,B 620 kneel tired,C 760 < kneel tired||land river
sensei|fun|{A} asked {S} how old {S.he} {S.was}, and ran twenty laps for it.|“Nineteen,” says {S}. “I counted.”|S 280 content cross,A 520 tired low,B 680 < glad lips
sensei|warm|{S} fell asleep during your first night watch, and the three of you stood there and did not dare to wake {S.him} up.|“I wasn't asleep,” says {S}. “I heard everything you said about me.”|S 480 sit asleep,A 320 worried lips,B 640 < worried lips,C 760 < content
pupil|fun|{A} brought {S} flowers on the first morning. They had been growing in front of {S's} own house.|“They were the best ones,” says {A}.|A 420 210 glad open,S 580 < surprised low|flower 470 330 40
pupil|fun|{A} hid in a tree for a whole afternoon to surprise {S}, and fell asleep in it.|“I'd nearly had you,” says {A}.|S 380 content cross,A 620 190 asleep sit
pupil|warm|{A} practiced the same throw until it was dark, and thought that nobody was watching.|“I knew that you were there,” says {A}.|A 440 resolved wave,S 760 < tender cross|target 160 372 80
pupil|warm|{A} asked {S} whether it was normal to be afraid, and {S} said yes.|“That was the day when I decided to stay,” says {A}.|A 440 sit worried knees,S 580 < sit tender comfort
pupil|fun|{A} carried {A.his} own bag and {S's}, fell over after ten steps, and did not give either of them back.|“Twelve steps,” says {A}.|A 440 kneel resolved,S 600 < glad lips|sack 380 408 50,sack 510 408 44
home|warm|{A} put a lamp into the window every evening until you were home.|“It's still in the kitchen,” says {C}.|A 480 content low|lamp 620 260 26
home|fun|{A} cut your hair on the evening before the festival, and one side was longer than the other.|“I remember,” says {C}. “You wore a hat.”|me 420 sit worried,A 540 < thinking half
home|warm|{A} always cooked for one person more than there were.|“There was always one more,” says {C}.|A 480 content low,me 640 < sit glad|pot 560 408 50
home|fun|{A} taught you to whistle, and nobody in the house had a quiet day for a month.|“A year,” says {C}.|A 420 glad half,me 580 < glad lips
wed|fun|{A} stepped on {A.his} own clothes at your wedding, and pulled half of the table down.|“The better half,” says {C}.|A 440 surprised open rite,me 580 < glad lips|table 760 404 60 1
wed|warm|You had an argument about a cupboard in the first year, and neither of you said a word for two days. Then it fell off the wall.|“I'd told you both,” says {C}.|me 380 angry cross,A 640 < angry cross
`).map(([on, m, t, alt, who, front, stage, weather]) => ({ on: on.split(" "), m, t, alt, who, front: front || "", stage: stage || "", weather: weather || "", three: / 3$/.test(on), two: / B$/.test(on) }));
/* people who are dead, by temper: what others say about them */
export const WERE = {
  loyal: ["{D} always walked behind everybody else, to see whether you were all there.", "{D} never forgot a birthday, not even the ones of people {D.he} did not like.", "Whoever had {D} on their side had {D.him} there for good."],
  stubborn: ["{D} never once took the short way because somebody had told {D.him} to.", "{D} carried a broken umbrella for four years and said that it only needed a repair.", "Nobody ever won an argument against {D}. People only stopped."],
  curious: ["{D} asked questions in the middle of an ambush.", "{D} had to touch everything that said that one should not touch it.", "{D} knew the name of everybody in the street, and of most of the cats."],
  merciful: ["{D} gave away {D.his} food to every dog between here and the border.", "{D} always tied knots so that nobody was hurt by them.", "{D} could not pass anybody who was sitting on the ground."],
  jealous: ["{D} always had to know who had been faster, and by how much.", "{D} counted who had gotten more meat, and then gave {D.his} own away.", "{D} never said that you were good. {D.He} said it to everybody else."],
  reckless: ["{D} jumped first, and asked on the way down how deep it was.", "{D} had a new bandage every week and a different story about it every time.", "{D} was never late, because {D.he} was always already there."],
  patient: ["{D} could stand in the rain for a whole day, and tell you afterward how many birds there had been.", "{D} let everybody finish speaking. It took you years to notice how rare that is.", "{D} fished without a hook when {D.he} wanted to be left alone."],
  charming: ["{D} could borrow money from people who could not stand {D.him}.", "{D} talked to every guard until the guard had forgotten what the question was.", "Everybody thought that they were {D's} best friend, and everybody was right."],
  blunt: ["{D} told a daimyo's cousin that his hat was ridiculous.", "{D} never said anything behind your back. {D.He} said it to your face, before breakfast.", "When {D} said that something was good, you could believe it."],
  greedy: ["{D} counted the change twice, and then gave it to a child.", "{D} knew what everything cost, and paid for everybody without mentioning it.", "{D} never threw away a piece of string. You used all of them."],
  gentle: ["{D} closed doors so quietly that nobody knew whether {D.he} was home.", "{D} apologized to trees when {D.he} walked into them.", "{D} spoke so quietly that everybody else became quiet as well."],
  suspicious: ["{D} never sat with {D.his} back to a door, not even at home.", "{D} counted the exits of every room, and told you which one was yours.", "{D} trusted four people. All of them were at the funeral."],
};
export const HEARD = {
  loyal: ["{C} fills the cup in front of the empty seat.", "{C} says {D's} name out loud once, and nods."], stubborn: ["{C} says that something got into {C.his} eye, and that it is the smoke.", "{C} turns away and looks for something in {C.his} bag for much too long."],
  curious: ["{C} wants to know every detail, also the ones that hurt.", "{C} asks what {D} would be doing now."], merciful: ["{C} puts a hand on your shoulder.", "{C} moves a little closer to you."],
  jealous: ["“You always talk about {D},” says {C}. Then {C.he} tells something as well.", "“{D} liked you better,” says {C}. “I minded that for years.”"], reckless: ["{C} laughs too loudly, and stops in the middle of it.", "{C} hits the table with {C.his} hand, and nobody asks why."],
  patient: ["{C} waits until you have finished. Then {C.he} says that it has never been quite as loud since then.", "{C} does not say anything, and does not leave either."], charming: ["{C} imitates the way in which {D} walked, and for a moment everybody sees {D.him}.", "{C} begins a joke that {D} used to tell, and lets you finish it."],
  blunt: ["“It was a stupid way to die,” says {C}. Nobody contradicts {C.him}.", "“I miss {D.him},” says {C}, and goes on eating."], greedy: ["{C} says that {D} still owed {C.him} money, and puts some of {C.his} own on the table.", "{C} has kept a coin that {D} once gave {C.him}, and shows it to you."],
  gentle: ["{C} has not touched {C.his} food.", "{C} says very quietly that {C.he} still sets the table for one more sometimes."], suspicious: ["{C} looks at the door while you talk.", "{C} says that {C.he} never believed the report about it."],
};
export const LAUGHED = {
  loyal: ["{C} has heard it twenty times, and still laughs in the same place."], stubborn: ["{C} says that it was completely different, and does not say how."], curious: ["{C} asks a question about it that nobody had ever thought of."], merciful: ["{C} says that it could have happened to anybody."],
  jealous: ["{C} says that something much worse has happened to {C.him}, and looks almost proud."], reckless: ["{C} stands up and shows how it looked."], patient: ["{C} smiles into {C.his} cup."], charming: ["{C} tells it a second time for the next table."],
  blunt: ["“It was stupid,” says {C}, and grins."], greedy: ["{C} still knows what it cost."], gentle: ["{C} laughs without a sound, until there are tears."], suspicious: ["{C} wants to know who has told you that."],
};
/* where and when. w: how often. now: who is where today; me and T0 are the people at the table. {y}: years ago. {pl}: the place in the memory
   dead: it is about somebody who has died. set: the answers. head: the small line above. Every sentence is one of several, and the first is what one sees */
export const OCCASION = {
  table: { head: "A NIGHT OUT", w: 10, set: "fun", t: ["An Evening with Old Friends", "The Same Table as Always", "One More Round"], d: ["It is late, and you are still sitting {table} with {n}.", "You meet {n} in the evening, only for one bowl. That was three hours ago.", "{nu} had wanted to go home early tonight."], say: ["“{pl},” says {A}, and everybody at the table knows what is coming.", "Somebody only has to say “{pl}”, and all of you begin to talk at the same time.", "It takes less than an hour until somebody mentions {pl}."] },
  seat: { head: "ONCE A YEAR", w: 9, dead: 1, set: "sad", t: ["A Cup for {D}", "The Empty Seat", "On This Day"], d: ["{D} died on this day {y} years ago. You meet {n} {table}, and there is a cup for {D.him} as well.", "Once a year you sit {table} with {n}, on the day {D} died. That was {y} years ago.", "Nobody has reminded anybody, and all of you have come: {nu}. {D} died on this day {y} years ago."] },
  stone: { head: "ON THE HILL", w: 7, dead: 1, set: "stone", t: ["At {D's} Grave", "{y} Years Later"], d: ["{D} has been dead for {y} years. You have not been here since the spring, and there are leaves on the stone.", "You have come up here before work, because it is the day {D} died, {y} years ago.", "You had not planned to come here. You took the longer way home, and now you are standing in front of {D's} stone. It has been {y} years."] },
  place: { head: "ON THE ROAD", w: 6, set: "sad", t: ["You Have Been Here Before", "The Same Place"], d: ["Your way home from a mission leads past {pl}. You have not been here for {y} years.", "You stop at {pl}, although you had wanted to be home before dark. The last time you stood here was {y} years ago."], road: ["The road that you are on leads past {pl}. You have not been here for {y} years, and you were not alone then.", "You stop at {pl}, although you had wanted to be farther away before dark. The last time you stood here was {y} years ago."] },
  thing: { head: "AT HOME", w: 6, set: "sad", t: ["At the Bottom of a Drawer", "Behind the Winter Clothes"], d: ["You were looking for a needle, and have found {thing}.", "It is raining, and you are tidying up the closet. Behind the winter clothes there is {thing}."] },
  pupil: { head: "AT THE TRAINING GROUND", w: 8, set: "pupil", t: ["{A} Still Knows the Way", "The Marks Are Still There", "Somebody You Taught"], d: ["{A} has come to the training ground after work, as {A.he} did when {A.he} was your student. That was {y} years ago.", "You meet {A} in front of the old target. {y} years ago {A.he} stood here for the first time.", "{A} is a {rank} now. {A.He} sits down next to you on the fence, in the place where {A.he} used to sit {y} years ago."] },
  sensei: { head: "A VISIT", w: 7, set: "sensei", t: ["{S} Has Kept Everything", "Tea with Your Sensei", "What {S} Remembers"], d: ["{S} has invited you to tea. {S.He} is {age} now, and has cleared the table for you, which {S.he} does not do for everybody.", "You visit {S}, who was your sensei {y} years ago. {S.He} still pours the tea before {S.he} says hello."] },
  child: { head: "BEFORE BEDTIME", w: 7, dead: 1, set: "child", t: ["“What Was {D} Like?”", "A Name in Your Sleep"], d: ["{K} cannot sleep, and wants to know what {D} was like. {D} died {y} years ago, and {K} is {ka}.", "“You said that name in your sleep,” says {K}. “Who's {D}?” {D} died {y} years ago."] },
  letter: { head: "A LETTER", w: 6, set: "mail", t: ["A Letter from {A}", "“Do You Remember…”"], d: ["{A} lives in {to} now, and writes to you about once a year. This letter is longer than the others.", "There is a letter from {A}, who has lived in {to} since {since}. It begins in the middle, as if you had only been talking yesterday."] },
  rival: { head: "AT THE INN", w: 5, set: "fun", t: ["Who Had Won?", "You and {A} at One Table"], d: ["You have measured yourself against {A} for {y} years. Tonight it is raining, there is one free table, and both of you are too tired to go somewhere else."] },
  fire: { head: "WITHOUT A VILLAGE", w: 12, rogue: 1, set: "alone", t: ["A Fire in the Woods", "They Will Be Sitting There Now"], d: ["You are alone at a fire, far away from every road. It is the evening when you used to meet {n} {table}.", "It is too quiet to sleep. You think of {n}, and of the village that you left {y} years ago."] },
};
/* what one finds. for whom it is, and what is found */
export const THINGS = [["squad", "the picture of your squad, with a fold in the middle", "note 520 372 44"], ["squad", "three tickets for the ferry", "note 520 372 34"], ["dead", "a glove that belonged to {D}", "hand 520 372 34"], ["dead", "a letter from {D} that you had never answered", "letter 520 366 44"], ["any", "a map with a tea stain on it", "map 520 366 60"], ["any", "a flat stone with a date on it", "stone 520 372 34"], ["any", "a headband with a dent in it", "band 520 372 44"]];
/* what you can say: [the button, what it asks for (core/lean.js), what comes of it when it suits them, and when it does not]. Without the last one the first counts for everybody. {C} is whoever is closest to you there */
export const ANSWERS = {
  fun: [
    ["Tell how it really was", "trust 1,bold 1", ["You tell it from the beginning, and this time you do not leave anything out. {C} has to hold on to the table.", "You tell your half of it. {C} had never heard that part, and wants to hear it again."], ["“That's exactly what you said last time,” says {C}.", "Halfway through you notice that you have mixed up two stories. {C} lets you finish."]],
    ["Let somebody else tell it", "wait 1,kind 1", ["{C} tells it, and it gets better every year.", "You lean back. {C} does all of the voices, and yours is not bad."], ["{C} forgets the ending, and nobody else remembers it either.", "{C} tells it so quickly that nobody can follow, and then it is quiet for a moment."]],
    ["Tell something about {C}", "bold 1,wonder 1", ["{C} covers {C.his} face with both hands, and nobody has ever laughed so much about it.", "“I hoped that you'd forgotten that,” says {C}, and is glad that you have not."], ["{C} does not think that it is funny. It takes a while until {C.he} laughs again.", "“That was somebody else,” says {C}, and it was."]],
  ],
  sad: [
    ["Say what you have never told anybody", "trust 2", ["You say that you still think about the last thing you said to {D}. It was something about the weather. {C} says that {C.he} thinks about something like that as well.", "You say it, and it takes less than a minute. {C} does not let go of your hand for a while."], ["You say it, and {C} does not know what to answer. It is still good that you have said it.", "Your voice stops in the middle of the sentence. {C} looks at the table until it is over."]],
    ["Tell something funny about {D}", "kind 1,wonder 1", ["You tell something that {C} had never heard. {C.He} laughs until there are tears, and then it takes a while.", "You have not laughed about {D} since the funeral. {C} says that {D.he} would have liked it."], ["{C} smiles, and you can see that it costs {C.him} something.", "“Not today,” says {C}."]],
    ["Raise a cup, and say nothing", "wait 2", ["Everybody raises a cup. Nobody says anything, and nothing is missing.", "{C} looks at you over {C.his} cup, and nods. You stay until they put the chairs on the tables."], ["It is very quiet afterward. {C} says that {C.he} has to get up early.", "{C} would have liked to talk about it, and does not say so until much later."]],
  ],
  stone: [
    ["Tell {D} what has happened since", "trust 1", ["{news} It takes a long time, and afterward you feel lighter."]],
    ["Clean the stone", "kind 1", ["You wash the stone, pull out the weeds, and put {gear} straight. It looks as if somebody lives here again."]],
    ["Stay until it is dark", "wait 1", ["You stand there without saying anything. When you go, you are cold, and calmer than you have been for weeks."]],
  ],
  pupil: [
    ["Say that you were proud that day", "kind 1,trust 1", ["{C} looks at the ground, and then at you. “You never said that,” says {C}. “I know,” you say.", "{C} laughs and does not know where to look. {C.He} will tell it to everybody at home."], ["“You could've said that then,” says {C}. It is not a joke.", "{C} nods, and talks about something else very quickly."]],
    ["Ask what {C} remembers", "wonder 1,wait 1", ["{C} remembers something that you had forgotten: you had given {C.him} your gloves. {C.He} still has them.", "{C} remembers every word that you said that day. You had thought that {C.he} was not listening."], ["{C} remembers mostly that it was cold.", "{C} remembers it differently, and in {C.his} version you were shouting."]],
    ["Stand next to {C} and throw", "bold 1", ["You throw until you cannot see the target anymore. {C} wins by two, and does not mention it more than four times.", "It is a draw. Both of you say that the light was bad."], ["Your shoulder hurts after the third throw. {C} pretends not to see it.", "{C} lets you win, and you notice it."]],
  ],
  sensei: [
    ["Say thank you", "trust 1,kind 1", ["“You did it yourself,” says {S}. “I only stood next to it.” Then {S.he} has to look for the sugar for a long time.", "{S} waves it away. When you leave, {S.he} gives you the old report to keep."], ["“What for?” asks {S}, and really wants to know.", "{S} says that you should drink your tea before it gets cold."]],
    ["Ask what {S} had thought of you", "wonder 1,bold 1", ["“That you'd be dead within a year,” says {S}. “I've never been so glad to be wrong.”", "“That you were watching me more closely than I was watching you,” says {S}."], ["“The same as I think now,” says {S}, and does not say what that is.", "{S} thinks about it for so long that you are sorry that you have asked."]],
    ["Tell about your own work", "wait 1,trust 1", ["{S} asks questions that nobody else would have asked, and you leave with an idea.", "{S} listens with {S.his} eyes shut. At the end {S.he} says one sentence about it, and it is the right one."], ["{S} says that everything was simpler then, and you do not contradict {S.him}.", "{S} is asleep before you come to the end. You wash the cups and let yourself out."]],
  ],
  child: [
    ["Tell what made you laugh", "kind 1", ["You tell it, and {C} laughs so loudly that somebody knocks on the wall. {C.He} wants to hear it again tomorrow."]],
    ["Tell how {D} died", "trust 2", ["You tell it without the worst part. {C} is quiet for a while, and then asks whether it can happen to you as well. You say that you are careful."]],
    ["Show {C} where {D} is buried", "wait 1", ["You go there the next morning. {C} puts a stone on the grave that {C.he} has found on the way, and holds your hand on the way back."]],
  ],
  mail: [
    ["Write back on the same evening", "trust 1", ["You write four pages and laugh out loud at your own desk. {C} answers within two weeks.", "You write until the lamp is empty. {C} answers within two weeks, and the letter is just as long."], ["You write four pages. {C} answers in the spring, with half a page.", "You write four pages, and leave out how things really are. {C} notices it."]],
    ["Send something along", "kind 1", ["You put a leaf from the tree in front of the Academy into the envelope. {C} writes that it lies in the one book that {C.he} always carries.", "You send a bag of the sweets that you both used to buy. {C} writes that they do not taste as they used to, and that {C.he} ate all of them in one evening."], ["You send a bag of sweets. {C} writes that ants had found it first.", "You put in a leaf from the tree in front of the Academy. {C} writes that something had crumbled in the envelope, and asks what it was."]],
    ["Invite {C}", "bold 1", ["{C} comes in the autumn and stays for a week. By the second day it is as if {C.he} had never lived anywhere else.", "{C} comes for three days. You show {C.him} what has changed, and {C.he} finds the way without you."], ["{C} would like to come, and cannot get away.", "{C} comes for one night. Both of you had imagined it a little differently."]],
  ],
  /* nobody else is there, and it is about somebody who is alive ({F}). The last word says when an answer is there:
     near: {F} lives where you live. far: a letter has to go there. none: there is nobody left whom you could tell. home and road: with a village, and without one */
  found: [
    ["Show it to {F}", "trust 1,kind 1", ["You show it to {F} on the same evening. {F.He} remembers two things that you had forgotten."], 0, "near"],
    ["Write to {F} about it", "trust 1,kind 1", ["You write to {F} on the same evening. The answer comes within a month, and it is longer than your letter."], 0, "far"],
    ["Look at it for a while", "wonder 1", ["You sit on the floor with it until your legs fall asleep. You remember more than you thought."], 0, "none"],
    ["Put it where you can see it", "kind 1", ["You put it on the shelf next to your bed. In the evening you look at it before you blow out the lamp."]],
    ["Put it back", "bold 1", ["You put it back where it was. Somebody will find it there again one day, and that will probably be you."]],
  ],
  back: [
    ["Tell {F} about it at home", "trust 1,kind 1", ["You tell {F} about it on the same evening. {F.He} remembers two things that you had forgotten."], 0, "near"],
    ["Write to {F} about it", "trust 1,kind 1", ["You write to {F} on the same evening. The answer comes within a month, and it is longer than your letter."], 0, "far"],
    ["Look for the old spot", "wonder 1", ["You find it after a few minutes. It is smaller than you remember."], 0, "none"],
    ["Stay for a while", "wait 1", ["You sit down and eat what is left of your food. When you get up, you are not in a hurry anymore."]],
    ["Go on home", "bold 1", ["You go on. You smile for the rest of the way, and at the gate somebody asks you why."], 0, "home"],
    ["Go on", "bold 1", ["You go on, faster than before. You do not turn around until you cannot see it anymore."], 0, "road"],
  ],
  /* nobody else is there, and it is about somebody who is dead */
  still: [
    ["Sit there for an hour", "wait 1", ["You sit there for an hour. You can remember {D's} voice again, which you had not been able to for months."]],
    ["Say {D's} name out loud", "kind 1", ["You say it, and feel foolish. Then you say it again, and it is easier."]],
    ["Go on with your day", "bold 1", ["You go on. You think about {D} until the evening, and then you notice that you have been humming a song that {D.he} used to hum."]],
  ],
  alone: [
    ["Write a letter that you will not send", "trust 1", ["You write two pages and burn them. While they burn, you read the last line once more."]],
    ["Say their names out loud", "kind 1", ["You say all of the names, one after another. It is strange to hear them out here."]],
    ["Put the fire out and go on", "bold 1,wait -1", ["You put out the fire and walk through the night. By the morning you are far away, and it is quiet in your head."]],
  ],
};
/* who sits where today, for one to four people and you. "me" is always one of them */
export const TABLES = {
  table: ["land village|night|stall 850 402 120,wagasa 480 128 330,bench 480 404 330|{seats}|table 480 412 150", "land village|evening|hut 880 404 220,bench 480 404 330|{seats}|table 480 412 150"],
  seat: ["land village|night|stall 850 402 120,bench 480 404 330|{seats}|table 480 412 150,candle {gap} 356 24"],
  stone: ["land shrine|day|stone 650 396 130|me 430 {feel} low{more}|flower 590 406 44{gear}", "land shrine|evening|stone 650 396 130|me 460 kneel {feel}{more}|flower 590 406 44{gear}"],
  place: ["land @pl|evening||me 420 thinking{more}|", "land @pl|day||me 380 tender low{more}|"],
  thing: ["home|evening|chest 700 404 90|me 440 kneel tender low{more}|{thing}", "home|day|chest 680 404 90|me 420 kneel tender low{more}|{thing}"],
  pupil: ["land train|evening|target 860 372 84|me 380 tender cross,T0 560 < glad half|", "land train|evening|bench 470 404 130,target 860 372 84|me 400 sit tender,T0 550 < sit glad half|"],
  sensei: ["home|day||me 360 kneel content low,T0 640 < kneel tender half|table 500 412 90,scroll 500 362 44"],
  child: ["home|night|lamp 800 180 26|me 420 sit tender comfort,T0 560 200 < sit surprised|"],
  letter: ["home|day||me 440 sit tender low|letter 510 352 54,book 640 404 44", "home|evening|lamp 760 180 26|me 440 sit content low|letter 510 352 54"],
  rival: ["land inn|night|bench 480 404 200|me 380 sit content cross,T0 600 < sit resolved cross|table 490 412 90"],
  fire: ["land forest|night|log 360 408 44|me 440 sit sad knees|fire 560 410 46", "land wild|night||me 440 sit thinking low|fire 560 410 40"],
};
/* how it ended, where the picture of the question does not show it: the list of answers, and which one of them it was. "-" at the end: it did not suit them. F0: whom you have told about it. For things at home and for places it can say which of the two is meant.
   Everybody shows what the sentence says */
export const ENDS = {
  "found:0": "home|evening|lamp 820 180 26|me 400 kneel tender low,F0 650 < kneel glad half|{thing}",
  "found:1": "home|evening|lamp 760 180 26|me 440 sit glad low|letter 510 352 54",
  "found:3": "home|night|lamp 640 200 26|me 440 content low|{thing}",
  "found:4": "home|evening|chest 700 404 90|me 560 kneel content low|",
  "back:0": "home|evening|lamp 820 180 26|me 400 glad half,F0 600 < glad low|",
  "back:1": "home|evening|lamp 760 180 26|me 440 sit glad low|letter 510 352 54",
  "back:3": "land @pl|evening||me 430 sit content low|sack 520 408 40",
  "back:4": "land village|evening||me 420 glad half,man 620 < surprised|",
  "back:5": "land @pl|evening||me 640 resolved|",
  "still:0": "land @pl|evening||me 430 sit tender low|",
  "still:1": "land @pl|day||me 430 tender heart|",
  "still:2": "land @pl|evening||me 620 tender half|",
  "still:0:thing": "home|evening|chest 700 404 90|me 440 sit tender low|{thing}",
  "still:1:thing": "home|evening|chest 700 404 90|me 440 tender heart|{thing}",
  "still:2:thing": "home|evening|lamp 760 180 26|me 480 tender half|",
  "stone:0": "land shrine|evening|stone 650 396 130|me 470 sit relieved low|flower 590 406 44{gear}",
  "stone:1": "land shrine|day|stone 650 396 130|me 520 kneel tender low|flower 590 406 44{gear}",
  "stone:2": "land shrine|night|stone 650 396 130|me 440 sit tender low|candle 588 396 20{gear}",
  "child:0": "home|night|lamp 800 180 26|me 420 sit glad,T0 560 200 < sit glad|",
  "child:1": "home|night|lamp 800 180 26|me 420 sit tender comfort,T0 540 200 < sit sad low|",
  "child:2": "land shrine|day|stone 650 396 130|me 390 tender low,T0 500 200 tender low|flower 590 406 44",
  "pupil:0": "land train|evening|target 860 372 84|me 380 tender half,T0 560 < glad low|",
  "pupil:0-": "land train|evening|target 860 372 84|me 380 ashamed half,T0 560 < guarded cross|",
  "pupil:2": "land train|evening|target 860 372 84|me 400 resolved wave,T0 560 resolved wave|",
  "pupil:2-": "land train|evening|target 860 372 84|me 400 tired low,T0 560 < content half|",
  "mail:2": "home|day||me 400 glad half,F0 600 < glad low|",
};
