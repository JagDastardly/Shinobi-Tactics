/* The three days on which somebody becomes a shinobi, or more than that (systems/trials.js plays them, data/trialScenes.js draws them):
     yard    the graduation exam of an Academy            first   the first battle, before there were Academies
     head    the judgment of the head of a clan, before there were Chunin Exams
   A day has three parts. For every part there are several versions, and which one comes depends on the year, on what you have seen before, and on what your clan cares about.
     part|number of the part|id|Name|what happens|for "head": which values it belongs to. For the others: where it can happen ("suna", "not suna")
     -answer|how|what comes of it|what comes of it if it goes wrong|what it changes
       how       a skill and how hard it is ("con 18"), what kind of person does that ("kind 2,trust 1"), or both with ; between them. Without a skill it cannot go wrong
       changes   F+6: how much somebody likes you. hp-8: health. st+2: standing. know: you know more in the last part. sword: a better blade for it. iron: what hits you hurts half as much. save: {O} is alive because of you, and will remember it
     eye|value|what a judge who cares about it looks at|what they say if they liked it|what they say if they did not
   {T} your teacher, {R} somebody from your class, {V} who leads the war band, {F} somebody as old as you, {M} who has raised you, {H} the head of the clan, {E} the oldest one, {L} who speaks for the lord, {O} somebody of the {foe}, {K} a child.
   {t} is the first name, {T.he} {T.him} {T.his} {T.He} {T.His} {T.himself} follow from who it is. {clan} is clan or band, {pl} the place */
const DECK = `
# yard
part|1|clone|Another of You|{T} sits at the table with the list. You have to make a clone of yourself, and it has to stay until {T.he} has walked around it once.
-Take your time|con 18|It stood there and blinked, and it even had the scratch on your knee. {T} walked around it twice and put a mark on the list.|It had your face, but it lay on the floor and was gray. Somebody behind you laughed.|
-Make three at once|nin 22|Three of you stood in a row, and all of them scratched their heads at the same moment. The class clapped.|All three fell over each other and were gone. One would have been enough.|
-Put it in the doorway|int 20|It was half in the shade, so the class did not see that it had no ears. {T} did, and let you pass for the idea.|{T} opened the shutters. In the light everybody could see that your clone had no ears.|
part|1|change|Somebody Else|You have to turn into {T}. {T.He} stands next to you, so that everybody can compare.
-Look at the small things|con 19|The ink on the sleeve was there, and so was the crooked collar. {T} straightened {T.his} own, and put a mark on the list.|The face was right. The hair was still yours.|
-Get the voice right|int 20|You said “Sit down, all of you” in {T}'s voice, and the whole class sat down.|You looked like {T} and sounded like yourself. The class laughed until {T} hit the table.|
-Turn into {t}, asleep|gen 19|You sat down with your mouth open and snored. {T} had to look out of the window for a while, and then you had passed.|It was not funny, and it did not look like {T.him} either.|
part|1|log|The Wooden Log|{T} throws a wooden ball at you. When it arrives, a log has to stand where you were.
-Wait until the last moment|spd 20|The ball hit the log and flew out of the window. You were standing behind {T}.|You waited too long. It hit you on the forehead.|
-Hide the log beforehand|int 19|You had put it behind the curtain before the exam began. {T} thought about whether that was allowed, and decided that it was.|Somebody had tidied up during the break, and your log was gone.|
-Swap with {r}'s chair|nin 22|You sat in the second row, and {r} was standing there without a chair. It counted.|The chair came, and you stayed where you were. The ball hit both of you.|R-2
part|1|rope|Tied Up|Your arms are tied to your body, and a candle burns on the table. You have to be free before it has burned down.
-Pull until it gives|str 20|The rope was old, and tore at the third try. You had red marks on both arms, and were free.|The knots only became tighter. When the candle was out, {T} needed a knife to free you.|
-Slip out of it|con 20|You had held your breath when they tied you. Now there was room, and you pulled out one hand after the other.|One hand came out, and the other one did not. The candle was faster.|
-Ask about the candle|int 21|There was a small knife under it. {T} said that hardly anybody ever asks.|{T} only said that it shows you how much time you have. You had lost too much of it with the question.|
part|2|targets|Ten Targets|Ten wooden targets hang in the trees behind the yard, and you stand on a branch. One of them hangs behind a trunk.|not suna
-Throw fast|spd 20|You hit nine of ten before anybody had counted to six. You never saw the tenth.|You were quick, and hit four. The rest of your knives are still in the trees.|
-Take them one by one|con 20|It took a long time, and every knife was in the middle. For the last one you climbed down first.|You took so long that {T} ended it after the sixth.|
-Throw around the trunk|int 23|You threw two knives. The second hit the first in the air, and that one went around the trunk. It was quiet in the yard after that.|Both knives fell into the grass, and you had none left.|
part|2|dunes|Against the Wind|They have left you behind the dunes, and the wind has covered all footprints. You have to be back at the gate before the next morning.|suna
-Look at the dunes|int 19|Their steep side points to the east here. You walked along it, and came out right in front of the gate.|All of them were steep. You walked in a circle, and in the evening {T} came to get you.|
-Run straight ahead|spd 20|You went over every dune instead of around it, and were the first one at the gate.|You ran in the right direction until noon. Then you had no water left, and somebody had to carry you.|hp-4
-Wait for the stars|con 19|It was cold, but you knew the stars. You were at the gate long before the morning.|You fell asleep in the warm sand. When you woke up, the sun was there again.|
part|2|pier|Under the Pier|A bell hangs under the pier, and the tide is coming in. You have to ring it and come back, and nobody on the pier may see you.|kiri
-Hold your breath|con 20|You swam under water the whole way. The bell rang, and nobody knew where you were.|You came up for air right in front of {T}'s feet.|
-Swim with the tide|str 20|The water carried you in, and you let it carry you out again on the other side.|The water carried you past the bell, and a fisherman pulled you out.|
-Wait for the fog|int 20|You waited until you could not see your own hand anymore. Then you climbed down, rang the bell and walked home.|The fog was gone before you had reached the ladder.|
part|2|gorge|The Rope Across the Gorge|A rope hangs from one rock to the other, and a small flag is tied to the middle of it. You have to bring the flag to the other side.|kumo
-Walk on the rope|con 20|You put one foot in front of the other and looked only at the flag. When you were on the other side, you remembered to breathe.|In the middle you looked down. You hung on the rope with both hands until {T} came to get you.|
-Hang below it|str 20|You went across hand over hand, with the flag between your teeth.|Your hands gave way in the middle of the rope, and you fell into the net below.|
-Count the gusts|int 20|Between two gusts of wind there was enough time for the whole way. You had counted it, and it was true.|You had counted wrong, and the rope swung from side to side with you on it.|
part|2|stone|The Rolling Stone|{T} lets a round stone roll down the slope. It is as tall as you, and you have to stop it before the white line.|iwa
-Stand in front of it|str 21|It pushed you down half of the slope, and stopped a hand's width before the line.|You jumped aside at the last moment. That was wise, but it did not count.|
-Dig a ditch|int 19|You had seen where the stone of the others had rolled. Yours fell into the ditch and stayed there.|This time it rolled down the other side of the slope.|
-Raise the ground|nin 22|A small wall of earth came up, no higher than your knee. It was enough.|The ground came up behind the stone instead of in front of it, and the stone only became faster.|
part|2|letter|A Dry Letter|It is raining as always. You have to carry a letter from the lower gate to the tower, and the ink must not run.|ame
-Run from roof to roof|spd 20|You were never in the rain for longer than three steps. {T} opened the letter and could read every word.|You slipped on the last roof. What is left of the letter is blue.|
-Wrap it up|int 19|You used the leather of your own bag. The letter was dry, and your lunch was wet.|The leather had a hole, and the rain found it.|
-Keep the drops away|con 21|You let a little chakra run through your hand, and the drops rolled off. {T} could read every word of the letter.|It worked until you had to sneeze.|
part|2|fall|Behind the Waterfall|There is a door behind the waterfall, and {T} is waiting on the other side of it. The water falls so hard that hardly anybody can stand in it.|taki
-Go straight through|str 21|You went in bent over, and came out on the other side with red shoulders.|It pushed you down and washed you out at the bottom, twice.|
-Walk up the rock|con 20|You walked up the wet wall next to it, and came in from the side.|The moss was too slippery, and you landed in the water.|
-Look for another way|int 20|The water has to come from somewhere, and behind the mill there was a passage. Not even {T} had known about it.|You found three caves, and a bear that was asleep. The door was in none of them.|
part|2|grass|The Tall Grass|The grass is taller than you, and somewhere in it {R} is hiding with a small bell. You have to find {R.him} before {R.he} finds you.|kusa
-Listen|con 19|The wind moved the grass everywhere except in one place. {r} was sitting there.|You listened to the grass in front of you, and {r} was behind you.|
-Climb on a mushroom|str 19|From up there you saw a line in the grass, and {r} at the end of it.|It was one of those that burst when somebody steps on them. {r} could not stop laughing.|
-“I've hurt my foot!”|gen 20|You called it in {T}'s voice, and {r} came running.|“You're a bad liar,” said {r} behind you, and rang the bell.|
part|2|fire|A Fire in the Snow|Everybody gets a flint and a wet log. Before the sun is down, water has to boil on your fire.|yuki
-Cut the log open|int 19|It was dry inside. The thin pieces burned first, and then everything else did.|It was wet inside as well. Somebody had pulled it out of the lake.|
-Build a wall first|str 19|You piled up snow against the wind, as high as your chest. Behind it one spark was enough.|The wall was good, until it fell onto your fire.|
-Share it with {r}|rel R|Two logs burned better than one. {T} had waited the whole day for somebody to have that idea.|{r} wanted to do it alone, and you had lost an hour with the question.|R+3
part|2|box|Three Knots|{T} has closed a box with a seal that is made of three knots. Your lunch is in it, and you have to get it out.|uzu
-Read it backward|int 20|Whoever ties a seal ties the last knot at the end. You opened that one first, and the lid came up.|You opened the wrong one first, and the other two became tighter.|
-Paint over it|nin 21|You drew one line through the middle. The seal stopped working, and the lid came up.|Your brush shook. Now the box has four knots.|
-Take the box apart|str 20|The seal was on the lid. Nobody had said anything about the bottom.|There was a seal on the bottom as well. {T} has had pupils like you before.|
part|2|spring|The Old Woman's Key|An old woman sits at the hottest spring of the village with a key around her neck. You have to bring the key to {T}, and she does not like people who are in a hurry.|yu
-Sit down with her|con 19|You put your feet into the water and said nothing for an hour. Then she gave you the key, because you had not asked for it.|After ten minutes you asked how long it would take. She went home with the key.|
-Carry her buckets|str 19|There were eleven of them. She laid the key on the last one.|You dropped the fourth one on her foot.|
-Ask about her youth|int 20|She had taken the same key from somebody forty years ago, and told you how. It still worked.|She had a lot to tell. When she was finished, it was dark.|
part|2|leaves|Without a Sound|Dry leaves lie in the whole yard, and {T} sits in the middle of them with closed eyes. You have to put a stone into {T.his} hand.|oto
-Jump from stone to stone|spd 20|There were nine stones on the way. {T} opened one eye when the tenth one was in {T.his} hand.|The seventh stone was loose, and everybody heard it.|
-Move with the wind|con 19|Whenever the wind moved the leaves, you moved as well. It took you an hour.|The wind stopped when you were in the middle.|
-Make another noise|gen 20|Something ran through the leaves on the other side. {T} turned toward it, and you came from behind.|“Is that supposed to be a cat?” asked {T}, and turned around to you.|
part|2|map|A Map Without Names|They have left you in the forest with a map on which no names are written. You have to be back in the yard before the sun is behind the wall.|not suna
-Run toward the smoke|spd 20|It came from the kitchen of the Academy. You were back before the soup was ready.|It was somebody who makes charcoal, an hour in the wrong direction.|
-Follow the stream|int 19|It runs past the wall of the village. You came back in time, with wet feet.|There were two streams on the map, and you had followed the other one.|
-Climb a tree|str 19|From the top you saw the roof of the Academy, and a straight way to it.|The branch broke. You came back in the dark, and your arm hurt for a week.|hp-4
part|2|flag|The Flag on the Roof|A flag stands on the roof of the Academy, and two teachers walk around below it. You have to bring it down without being seen.
-Climb the back wall|str 20|You came up between the chimney and the gutter, and took the flag while they were talking about lunch.|The gutter came off. Both teachers looked up, and you were holding it.|
-Wait for the evening|con 19|You sat under the stairs for three hours. Then you took the flag, and the teachers thought that the wind had done it.|You fell asleep under the stairs. When you woke up, somebody else had the flag.|
-Send them away|gen 20|One of them saw smoke in the library that was not there. Both ran, and you walked up the stairs.|One of them saw the smoke. The other one saw you.|
part|2|arm|A Broken Arm|{R} lies on the ground and says that {R.his} arm is broken. It is not, but you have to treat it as if it were, and bring {R.him} back to the yard.
-Carry {r}|str 20|You carried {R.him} the whole way. {R.He} is heavier than {R.he} looks.|You had to put {R.him} down three times, and once it was in a puddle.|R+2
-Make a splint first|int 19|You used two sticks and your belt. The medic looked at it and said that it would have held.|You tied up the wrong arm. {r} had not said which one it was.|R+2
-Keep {r} talking|con 19|You asked {R.him} about {R.his} family until {R.he} forgot to cry. The medic said that this is a treatment as well.|{r} cried louder with every question.|R+3
part|3|fight|The Practice Fight|The last part is a fight in the yard. {T} has drawn two names, and they are yours and {R}'s. It ends when {T.he} says so.
-Fight {r}|fight||
-Ask for points|tai 21|Three touches decided it. You touched {R.him} three times, and {R.he} touched you twice.|Three touches decided it, and {r} was faster with the third one.|R+1
-Offer a draw|rel R|{r} nodded. You fought for as long as it looked good, and stopped at the same moment. {T} saw through it, and let it count for both of you.|{r} said yes, and hit you as soon as {T} had turned around.|R+4
# first
part|1|armor|Armor for Somebody Else|Nobody makes armor for somebody of your age. {M} has taken out the one from {M.his} own first battle, and it reaches down to your knees.
-Tie it up with rope|wait 1|It took an hour, and {V} pulled at every knot. Whatever hits you today will hurt less.||iron
-Wear only the shoulders|bold 1|You can move now, and your back is open. {V} told you to keep somebody behind you.||
-Leave it here|bold 2|You run faster without it. {M} put the armor back into the chest and did not say anything.||M-2
part|1|rice|Rice for Three Days|The field is two hours away, and {M} has packed rice for three days. {M.He} is afraid that you will be gone for longer than one day.
-Take all of it|kind 1,wait 1|You took all of it. {M} held on to the bag for a moment before {M.he} let go.||M+3
-Leave half of it here|kind 1|{M} took half of it out again, and laughed because you had thought of the others.||M+4
-“I'll be back tonight.”|bold 1|“Then bring the bag back,” said {M}. You promised it.||M+3
part|1|name|No Names|{V} goes along the row and cuts the mark of the {clan} off every sleeve. “Nobody out there needs to know whose children you are,” {V.he} says.
-Hold your arm out|trust 1|There is a hole now where the mark was. {V} did the same with {V.his} own sleeve.||V+2
-Hide it in your shoe|wonder 1|You put the piece of cloth into your sandal. Nobody saw it, and you felt it with every step.||
-“They should know.”|bold 2|“My brother kept his, and they hunted him down because of it,” {V} answered, and cut it off.||V+3
part|1|friend|{f} Is Sick|{F} is as old as you, and it is {F.his} first battle as well. {F.He} has been behind the storehouse since sunrise and cannot keep anything down.
-Sit with {f}|kind 2|You sat next to each other until the horn blew. {f} asked you not to tell anybody.||F+8
-Tell {v}|trust 2|{V} put {f} into the last row. “I was sick before mine,” {V.he} said to {F.him}.||F+2,V+2
-“Me too.”|kind 1,trust 1|It was only half true. After that it was easier for both of you.||F+6
part|2|river|Somebody at the River|{V} has sent you for water. On the other side stands {O}, who is as old as you and fills bottles as well. {O.He} has the mark of the {foe} on {O.his} back and has not seen you.
-Throw a stone|kind 2|It fell into the water next to {O.him}. {O.He} looked up, saw you, and ran. The bottles are still there.||save
-Take {o} prisoner|spd 20;bold 1|You swam across under water, and had your knee on {O.his} back before {O.he} could shout. {V} was pleased, and in the autumn the {foe} gave eight sacks of rice for {O.him}.|{o} was faster and hit you with a bottle. You came back wet, and without water.|st+2
-Go back and report it|wait 1,trust 1|“Then they're closer than we thought,” said {V}, and sent everybody up the hill.||know
part|2|fog|Drums in the Fog|There are drums on the other side of the field, and you see nothing. Nobody knows how many people are there.
-Count the drums|int 19|There were four, and all of them in the same place. “A hundred people at most,” said {V}, and that was right.|You counted nine. There were three, and the rest came back from the hill.|know
-Climb a tree|str 19|From above the fog you saw the tips of their spears. They had fewer than your side.|The branch was wet. You came down faster than you had gone up.|know
-Stay close to {v}|trust 2|{V} held the spear with both hands and hummed something. You stayed where you could hear it.||V+3
part|2|wounded|An Arrow in the Leg|{O} lies under a tree, with an arrow in {O.his} leg. {O.He} must have been there since yesterday, and asks you for water.
-Give {o} yours|kind 2|{O.He} drank half of it and gave the rest back. Then {O.he} told you where {O.his} people had dug holes for you.||save,know
-Take {O.his} sword first|wait 1|{O.He} held it out to you. You gave {O.him} water after that, and kept the sword. It is better than yours.||sword
-Call {v}|trust 1|{V} knelt down and talked to {O.him} for a long time. Two people carried {O.him} away, and in the spring the two sides exchanged their prisoners.||V+2
part|2|pit|Fresh Earth|Somebody has dug in the ground in front of you, not long ago. {V} is far behind, and {F} and the others are waiting for you to go on.
-Throw a branch on it|int 18|The branch fell through, onto stakes. You showed the others where to walk.|Nothing happened, so you went on. The hole was two steps further, and {f} fell into it and hurt {F.his} foot.|F+2
-Walk around it|wait 2|It took you half an hour longer, and nobody was hurt.||
-Jump over it|spd 20;bold 2|You landed on the other side, and the edge broke away behind you. The others walked around it.|You almost made it. {f} pulled you out by your collar, and you have a scar on your leg now.|F+2,hp-8
part|3|line|When the Horn Blows|Both sides run at each other. {O} comes straight toward you. {O.He} is as old as you, and holds a blade that is too long for {O.him}.
-Fight {o}|fight||
-Stay behind {v}|safe|You stayed two steps behind {V} and did what {V.he} told you. When it was over, you had not hurt anybody, and you were still standing.||V+2
-Pull {f} out of there|str 20;kind 2|{f} had fallen. You dragged {F.him} back by the belt, and the line closed in front of you.|You had {F.him} by the belt when somebody hit you from the side. {V} carried both of you.|F+12,hp-14
# head
eye|Community|who comes back with you|“Everybody who went out with you came back with you.”|“You did well. I had to ask where the others were.”
eye|Compassion|what you do with people who cannot fight back|“You had the time to be cruel, and did not take it.”|“You won something out there. It cost people who had nothing to do with it.”
eye|Freedom|whether you wait to be told|“Nobody had to tell you.”|“You always looked back to see whether somebody nods.”
eye|Strength|whether you go to the front|“You were where it was worst.”|“I did not see you at the front.”
eye|Secrecy|what you keep to yourself|“You talk little, and people talk to you.”|“Too many people knew what you were going to do.”
eye|Order|whether things go as they were planned|“You did what was planned, and what was missing in the plan.”|“There was a plan. You had another one.”
eye|Duty|whether a job is finished|“You finish what you begin.”|“Somebody else had to finish it.”
eye|Endurance|how long you last|“You were the last one who sat down.”|“You were quick, but you were tired long before the day was over.”
eye|Craft|how you use what is there|“You made something out of nothing, twice.”|“Everything that you needed was lying there, and you did not use it.”
eye|Knowledge|what you know before you act|“You knew more than the scouts.”|“You found out afterward what you could have asked before.”
eye|Trade|what it costs|“It cost the lord less than he had feared.”|“The lord will ask what all of that was for.”
eye|Faith|how you behave when nobody is winning|“You were calm, and the others became calm.”|“You were loud where you should have been quiet.”
part|1|watch|The Last Watch|You have the last watch before the battle. Toward morning somebody comes through the grass to the camp, and does not know the password.|Duty,Endurance,Order
-Call out and wait|wait 2|It was {V}, who tests every post in the night before a battle. {V.He} nodded and went on to the next one.||V+2
-Get behind {V.him}|bold 1,trust -1|You had your knife at the neck of {V}, who tests every post in the night before a battle. “Good,” said {V.he}. “Now take it away.”||V+3
-Wake the others|trust 2|Thirty people stood there with their weapons, and {V} stood in the middle of them. {V.He} tests every post in the night before a battle.||
part|1|letter|Letters Home|Half of the band cannot write. They stand in a row in front of you, because you can.|Compassion,Community
-Write all of them|kind 2|You wrote until there was no more oil in the lamp. Most of them only wanted to say that the roof has to be mended.||st+1
-Write one for everybody|trust 1,wonder 1|There were eleven names under it. At home somebody read it aloud, and everybody heard all of it.||st+1
-“Tell them yourself.”|bold 1,kind 1|“Tomorrow night, at home,” you said, and most of them went to sleep. One old man stayed, and for him you wrote a letter.||
part|1|offer|A Man at the Well|Somebody waits for you at the well. The {foe} would pay you three years' wages if you told them where your side will cross the river.|Secrecy,Strength,Duty
-Take him to {h}|trust 2|{H} listened to him, gave him something to eat, and sent him back without an answer.||
-Tell him the wrong place|trust -2,wonder 1|In the morning forty of them stood where nobody crossed. {H} heard about it from the scouts, and wanted to know why you had not told {H.him}.||know
-Send him away|bold 1|He put the money on the edge of the well and left. You did not touch it, and told {V} about it in the morning.||V+2
part|1|map|The Old Map|There is a bridge on the map. {E} says that it burned down thirty years ago, and that nobody has drawn a new map since then.|Knowledge,Craft
-Go and look|bold 1,wonder 1|You were back before sunrise. There were six posts in the water and no bridge, so everybody crossed further down.||know
-Ask who was there last|trust 1,wonder 1|A woman who carries salt had crossed there in the spring, on two planks. She drew it for you on the ground.||know
-Take planks along|wait 2|Twenty people carried a plank each, and cursed you for it. At the river they stopped.||
part|1|feast|The Last Evening|There is rice wine tonight. {H} sits among the others, and whoever wants to say something may stand up.|Freedom,Faith,Trade
-Say who you fight for|trust 1,kind 1|You said four names. After you others stood up as well, and one of them said yours.||st+1
-Fill the cups|wait 2|You went around with the jar and said nothing. {E} remembered that {H} had done the same in {H.his} first year.||
-Sing|bold 1,wonder 1|You knew half of the words. The others knew the rest.||st+1
part|2|field|The Rice Field|The shortest way leads through a field that is almost ripe. The farmer and his children are standing in front of it.|Compassion,Trade,Community
-Go around it|kind 2,wait 1|It took you an hour longer. The farmer sent his son with you, who knew a better way for the rest.||know
-Go through in one line|wait 1,thrift 1|You went one behind the other. He lost one row of rice, and you lost no time.||
-Go through and pay|bold 1,thrift -1|He took the money, and said that nobody can eat it. {L} had seen it, and put it on the bill.||
part|2|child|{k} Has Followed You|{K} is eleven, and has walked behind the band since yesterday with {K.his} brother's knife.|Duty,Endurance,Strength
-Send {k} home|kind 1,wait 1|{K.He} went back as far as the next bend of the road and sat down there. In the evening you found {K.him} in the same place, and took {K.him} home.||
-Let {k} carry water|trust 1,kind 1|{K.He} was the only one whose bottles were still full when you needed them.||
-“Stay behind me.”|bold 1,trust 1|{K.He} stayed behind you the whole day. {E} said that somebody had done the same for {H} once.||
part|2|birds|No Birds|The road goes down between two slopes, and no bird is singing there. {V} has noticed it as well, and looks at you.|Strength,Freedom,Knowledge
-Climb the slope first|bold 2|There were eleven of them, and they had only watched the road. You stood behind them before they had turned around.||know
-Smoke them out|wonder 2,kind -1|The wind was right. They came down coughing, and put their weapons on the road.||
-Take another road|wait 2|It took you half a day longer. The {foe} waited there until the evening, and you lost nobody.||
part|2|truce|The White Cloth|Four people of the {foe} bring somebody across the field on a cart. They have tied a white cloth to a spear.|Faith,Order,Compassion
-Let them pass|kind 2|They bowed when they went past you. One of them was as old as you.||
-Walk next to them|kind 1,bold 1|You went with them as far as the trees, so that nobody would shoot. {H} saw it from the hill.||st+1
-Look under the cloth|trust -2,wait 1|It was an old woman. They waited until you had covered her again, and went on.||
part|2|bridge|The Rope Bridge|The bridge holds four people at a time, and there are a hundred of you. You can already hear the drums of the {foe}.|Craft,Endurance,Order
-Send the slow ones first|kind 1,wait 1|The old ones went first, and then those who were hurt. The fast ones ran at the end, and nobody was left on the wrong side.||
-Mend it while they cross|wonder 1,wait 1|You hung below the planks with a bundle of straw rope. After that it held eight.||
-Hold this side|bold 2|Ten of you stood in front of it until everybody else was over. Then you cut the ropes behind you, and swam.||hp-5
part|3|shout|They Are Shouting|The {foe} stand a stone's throw away, and shout what they are going to do to you. {H} lets them shout, and looks along your row.|Strength,Freedom,Community
-Shout back|bold 2|You had never shouted so loudly before. Your own side laughed, and then everybody shouted with you.||
-Sit down and eat|wait 2|One after another the others sat down as well. After a while the shouting stopped.||
-“Are you hungry?”|kind 1,wonder 1|Somebody over there said yes before he could stop himself. Both sides laughed, and it was quiet for a moment.||
part|3|banner|The Banner Falls|Whoever carried your banner has been hit. The banner lies in the grass, twenty steps in front of the line.|Duty,Community,Order
-Fetch the banner|bold 2|You ran there and back with your head down. There are two holes in the cloth now, and one in your sleeve.||hp-4
-Fetch the one who fell|kind 2|You dragged her back by the belt. She is alive, and somebody else picked up the banner.||st+2
-Close the gap|wait 1,trust 1|You took one step to the left, and everybody next to you did the same. The line held without a banner.||
part|3|order|The Wrong Signal|The signal tells you to go forward. From where you stand, you can see that the grass in front of you has been cut and put back.|Order,Duty,Secrecy
-Go forward|trust 2,bold 1|You went with the shields in front, and found the trap before anybody fell into it. {H} had seen it as well, and had chosen you for it because you are careful.||
-Send somebody back|wait 2|A boy ran to the hill and came back with another order. {H} had not been able to see it from there.||
-Go around with five|bold 1,wonder 2|You came out behind the trap. Whoever had dug it had not thought that somebody would come from that side.||
part|3|old|White Hair|Somebody with white hair and a good sword comes toward you. He stops in front of you, and waits until you are ready.|Compassion,Faith,Strength
-Bow to him|kind 1,wait 1|He bowed as well, and then you fought. He could have killed you twice, and lowered his sword both times. Then his side called him back.||
-“Go home, old man.”|kind 1,bold 1|“I'd like to,” he said. He put his sword into the ground, and sat down next to it.||
-Attack first|bold 2,kind -1|He stepped aside, and you fell over his foot. Then the lines came together, and you did not see him again.||hp-4
part|3|hill|The Empty Hill|There is a hill in the middle of the field, and nobody is on it. Whoever is up there first can see everything.|Endurance,Craft,Knowledge
-Run|bold 2|You were up there first, ten steps before them.||
-Burn the grass|wonder 1,kind -1|For an hour nobody could stand on the hill, and {H} moved the whole line forward in that time.||
-Let them have it|wait 2|They sent sixty people up there. After that there were sixty fewer in front of you.||
part|4|duel|Between the Lines|{O} steps out in front and asks for somebody who is worth {O.his} time. {H} looks at you.
-Step out|fight||
-Let {v} go|safe|{V} went, and the two of them fought until they were too tired to lift their arms. Both sides went home in the evening.||
-“What do they pay you?”|int 32|It was less than your lord pays you. {o} asked whether your side needed more people, and after that nobody felt like fighting.|{o} laughed, and so did everybody behind {O.him}. {V} had to fight instead of you.|
`;
export const TRIALS = { yard: { parts: [] }, first: { parts: [] }, head: { parts: [] } }, TRIAL_EYES = {};
const how = (t) => { const o = {}; String(t || "").split(";").forEach((x) => { const f = x.trim(); if (!f) return; if (["fight", "safe"].includes(f)) { o[f] = 1; return; } const l = f.split(",").map((q) => q.trim().split(" ")); if (l.length === 1 && l[0][0] === "rel") { o.rel = l[0][1]; return; } if (l.length === 1 && ["str", "spd", "con", "int", "tai", "nin", "gen"].includes(l[0][0])) { o.stat = l[0][0]; o.dc = +l[0][1]; return; } o.ask = Object.fromEntries(l.map(([k, n]) => [k, +n])); }); return o; };
const changes = (t) => String(t || "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^([A-Za-z]+)([+-]\d+)?$/.exec(x); return m ? [m[1], m[2] === undefined ? 1 : +m[2]] : null; }).filter(Boolean);
let day = null, part = null;
/* another file can add parts of its own in the same form */
export function dealTrials(text) {
  text.split("\n").map((x) => x.trim()).filter(Boolean).forEach((l) => {
    if (l.startsWith("# ")) { day = TRIALS[l.slice(2)] = TRIALS[l.slice(2)] || { parts: [] }; day.k = l.slice(2); return; } const f = l.split("|");
    if (f[0] === "eye") TRIAL_EYES[f[1]] = { value: f[1], looks: f[2], good: f[3], bad: f[4] };
    else if (f[0] === "part") { const w = /^(not )?([a-z ]+)$/.exec(f[5] || ""); part = { no: +f[1], id: day.k + ":" + f[2], n: f[3], t: f[4], v: f[5] && !w ? f[5].split(",") : [], ...(w ? { at: w[2].split(" "), but: !!w[1] } : {}), a: [] }; day.parts.push(part); }
    else if (l.startsWith("-")) part.a.push({ t: f[0].slice(1), ...how(f[1]), good: f[2] || "", bad: f[3] || "", fx: changes(f[4]) });
  });
}
dealTrials(DECK);
