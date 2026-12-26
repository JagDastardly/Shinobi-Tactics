/* The trees of the other clans, in the form of data/trees.js. One more field at the end of a line for the year (Y): what somebody reads afterwards, two versions with / between them.
   In the header a name with ~ is the lost style. always:key is a rule in tactics/steps.js (PASSIVE) that several clans share. For the year: what it changes, such as money 10 30,like 3,int 1 */
export const CLAN_TREES = `
@Uchiha|Fire, and eyes that see everything.|Copying|Illusions|Fire and Wire|~Sacred Tools
0|F|Great Fireball|nin 20 40 burst4 burn ~Fire|You breathe a ball of fire at a tile up to four tiles away. It burns there and on the tiles around it. The clan treats you as grown up once you can do it.
A1|F|Copy a Technique|nin 16 30 one5 !copy|You use the last ninjutsu or taijutsu that an enemy has used in this fight against an enemy up to five tiles away. It works again after three turns.
A2|Y|Learn by Watching|nin 1,copy|Once a year you watch somebody from another clan train, and learn a technique from it if you can.|You watched a shinobi from another clan train for a week, and nobody noticed how closely you were looking./You sat on a roof above a training ground until you had understood every movement.
B1|F|Eye Contact|gen 22 0 one4 !stop|You put an enemy up to four tiles away under an illusion, without hand seals. They lose their next turn. It works again after three turns.
B2|F|Return an Illusion|always:mirrorgen|When somebody puts you under an illusion, they are caught in it instead of you. Once in a fight.
C1|F|Burning Wire|nin 18 26 one3 burn !root ~Fire|You throw a wire around an enemy and send fire along it. They burn, and they cannot move on their next turn.
C2|F|Blades That Meet|tai 12 38 one5 crack !far|You throw two blades so that they hit each other in the air, and one of them strikes an enemy from behind. A guard or a wall in between does not help.
M|F|Read Ahead|free 24 0 self !readall|You see what every enemy is going to do. For two turns each of their attacks on you has only half of its chance to hit, and you are told what they have planned. Once in a fight.
N|F|Ring of Fire|nin 34 30 ring2 burn !ring ~Fire|You set fire to everything within two tiles of you, except your own tile. It burns for a long time, and enemies who want to reach you have to walk through it.
1|Y|Police Case|like 3,int 1|Once a year you take on a case for the police of your village, and decide what happens to the people in it.|You found out who had set fire to a warehouse. It was the owner, and you had to tell his family./You found a boy who had run away from home, and brought him to his grandmother instead of back to his father.
2|Y|Notice a Lie|int 1,money 8 20|You see small movements in a face. Once a year, when you question somebody for the village, you notice whether they lie.|You questioned a merchant who said that he had never been to the harbor, and saw that he was lying./You questioned three witnesses, and two of them told you the same lie.
L1|F|Mirror and Sword|buff 30 0 self !sword|A shape of chakra stands around you, with a shield and a sword. The shield stops the next attack, and if the attacker is within two tiles, the sword strikes them.
L2|Y|Read the Stone|int 2,gen 1|Once a year you go to the stone of the clan, which only a Sharingan can read, and understand one more line of it.|You understood one more line on the stone. It is about two brothers./You sat in front of the stone for three nights, and have read four words that you did not know.
@Hyuga|Eyes that see chakra, and open hands.|Gentle Fist|Defense|~The Moon Branch
0|F|Byakugan|always:seeall|You see through smoke and mist, and almost all the way around you. Nobody gets a better chance against you by standing behind you or beside you.
A1|F|Gentle Fist|tai 10 30 one1 seal|Your palm strikes close the points where chakra leaves the body. The ninjutsu and illusions of an enemy you hit are weaker for two turns.
A2|F|Sixty-Four Palms|tai 26 66 one1 seal,flurry !sealed|You strike sixty-four chakra points in a row. It only works on an enemy whose chakra points you have already closed, and they lose their next turn.
B1|F|Rotation|buff 20 0 self !spin|You spin and release chakra on all sides. The next two attacks on you do nothing before your next turn, and enemies next to you are pushed back. It works again after two turns.
B2|F|Wider Circle|always:wider|Your Rotation also protects teammates who stand next to you from one attack each.
M|F|Palm at a Distance|tai 18 44 one4 seal,push|You push chakra through the air with your palm. It closes chakra points from up to four tiles away and pushes the enemy back.
1|F|Survey|always:first|You have looked over the area with your Byakugan before a fight begins. In the first round, all of you act before the enemies.
2|Y|The Branch Family's Seal|clan 6,like 2|Children of the branch family get a seal that can be used to hurt them. Once a year you ask the clan to end this.|You spoke about the seal in front of the whole clan, and some of the elders agreed with you./You asked the head of the clan to end the seal. He listened to the end, and did not say no.
L1|F|Floating Stones|nin 16 30 one6 snap !decoy|You lift stones with your chakra, throw one at an enemy up to six tiles away, and keep the others around you. They stop the next attack on you.
L2|Y|Letter to the Moon|int 1,gen 1|Relatives of the clan left this world long ago and live on the moon. Once a year you write to them.|You wrote a letter to the moon, and got an answer for the first time. They want to know how many of you there are./There was no answer from the moon this year. You wrote again.
@Senju|A strong life force, and many skills.|Life Force|Many Skills|~Wood
0|F|Strong Life Force|always:guardheal|When you guard, some of your health comes back, and a little for each teammate who stands next to you.
A1|F|Give Life|buff 8 0 pal1 !givelife|You touch a teammate and give them some of your own health. You need no medical training for it, and they get more than you lose.
A2|F|Share Chakra|free 26 0 pal2 !lend|You give chakra to a teammate up to two tiles away. They get more than you spend, and you can still act this turn.
B1|F|Change Technique|free 0 0 self !fresh|Once in a fight you change your plan completely. Every technique that you would have to wait for can be used again at once, except those that work only once.
B2|F|Follow with Another Release|always:combo|When your ninjutsu has a different release from the one you used before, it does a fifth more damage.
M|F|Stay on Your Feet|always:revive|Once in a fight, when you would be knocked out, you stand up again with a third of your health.
1|Y|Teach Other Clans|like 4,int 1|The Senju share what they know. Once a year you teach something to people from another clan.|You taught a family of weavers how to walk on water, and they use it to get to the market on the island./You showed a young man from another clan how he can save chakra, and his father sent you a basket of fish.
2|Y|Alliance|clan 5,like 3|Once a year you bring two families together that have not talked to each other for a long time.|You invited two families who had quarreled about a well. They have agreed on days for using it./You brought two old women to the same table. They had not spoken for thirty years because of a loan, and it is paid back now.
L1|F|Growing Wood|nin 24 42 burst5 !wood ~Wood Release|Roots and trunks grow out of the ground at a tile up to five tiles away. Enemies there cannot move on their next turn, and the ground stays rough.
L2|Y|Plant a Forest|like 5,cha 1|Once a year you grow a piece of forest, and choose where.|You grew a forest on a field where a battle had been fought./You grew trees along the northern road. An army would need two days longer now.
@Uzumaki|Long lives, much chakra, and seals.|Sealing|Chains|~Feeling from Afar
0|F|Vitality|free 0 0 self !blood|When you have hardly any chakra left, you pay with your health and get 45 chakra for it. You can still act this turn.
A1|F|Protective Seal|buff 16 0 pal3 !ward|You draw a seal on yourself or a teammate up to three tiles away. It stops the next attack on them, and is used up by it. It works again after two turns.
A2|F|Sealed Technique|always:scroll|You have stored a technique in a scroll before the fight. Your first ninjutsu in every fight costs no chakra.
B1|F|Healing Bite|heal 18 48 pal1|A teammate next to you bites your arm and takes in your chakra. They get back a large part of their health.
B2|F|Chakra Chains|nin 26 14 one4 !stop|Chains of chakra come out of your back and hold an enemy up to four tiles away. They lose their next turn. It works again after three turns.
M|F|Barrier of Chains|nin 48 18 burst4 !stop3|Your chains form a cage around a tile and those next to it. Every enemy in it loses the next turn. It works again after four turns.
1|Y|Stored Chakra|cha 2|Once a year you seal some of your chakra into a mark on your skin, and get used to holding more.|You put chakra into the mark on your forehead every evening for three months, and it is a little darker now./You used up what you had stored in the mark when you were injured, and have begun to fill it again.
2|Y|Care for a Tailed Beast|con 1,like 3|The village has always asked the Uzumaki to look after the seals of tailed beasts. Once a year you check them.|You checked the seal of a tailed beast, and drew one line again that had become thin./You checked the seal of a tailed beast, and the beast behind it spoke to you for the first time.
L1|F|Closed Heart|free 0 0 self !closed|You stop your own chakra completely. No enemy can aim at you for two rounds, and you cannot use any technique in your next turn. Once in a fight.
L2|Y|Sense from Another City|bond 8|Once a year you feel for somebody you know, wherever they are.|You felt that {n} was unhappy, although {n} was far away, and wrote a letter the same evening./You felt that {n} was happy, and heard later that there had been a wedding on that day.
@Akimichi|Bodies that grow, and good food.|Human Boulder|Protector|~Without Pills
0|F|Partial Expansion|tai 13 52 one2 crack|One of your arms grows to several times its size. You hit an enemy up to two tiles away, and a guard does not stop it.
A1|F|Human Boulder|tai 20 54 line5 push|You roll up and cross the field in a straight line. Everybody in your way is hit and pushed aside.
A2|F|Steer|always:safe|You can turn while you are rolling. Your techniques do not hurt teammates who are in the way.
B1|F|Full Expansion|buff 26 0 self !grow|Your whole body grows for two turns. You hit harder, get a shield, and nobody can push you.
B2|F|Lift a Teammate|buff 6 0 pal2 !fetch|You pick up a teammate up to two tiles away and put them down next to you. It also works when they are held or knocked out.
M|F|Three Pills|free 0 0 self !pills|Once in a fight you take the pills of your family. For three turns you hit much harder and all of your chakra comes back. After that you cannot use a technique for a turn, and you lose a fifth of your health.
1|F|Cook for the Squad|always:meal|You have cooked for your squad before the fight. Everybody on your side begins with a shield and is harder to frighten.
2|Y|Feast|like 3,bond 6|Once a year your family gives a feast, and you choose the guests.|Forty people came to your feast, and two families who had not been talking sat next to each other./You cooked for two days. {n} stayed to wash the dishes with you.
L1|F|Slow Fire|buff 10 0 self !slowfire|You burn the fat of your own body. For three turns your hits go through a guard, and you cannot be held.
L2|Y|Kitchen of the Old Cook|str 1,cha 1|One old cook knew how to do without the pills. Once a year you work in his kitchen.|The old cook let you cut onions for a month. In the last week he showed you how he breathes./You carried water for the old cook for a season. He says that you use too much strength for small things, and wants you to come back next year.
@Yamanaka|Minds that can leave the body.|Control|Communication|~Many Minds
0|F|Mind Transfer|gen 26 0 one4 !control|You send your mind into an enemy up to four tiles away. On their next turn they attack one of their own people, and until then you cannot act. It works again after three turns.
A1|F|Confuse the Mind|gen 20 0 one4 !wrong|You disturb an enemy's thoughts. On their next turn they take their own people for you, and attack them. It works again after three turns.
A2|F|Look Around Inside|always:insight|When you have been in the mind of an enemy, or have confused them, you know their habits. They have a harder time hitting you for the rest of the fight.
B1|F|Mind Link|buff 0 0 pal9 !order|Your squad can speak to each other in thoughts. You give up your own action, and a teammate anywhere near acts at once. It does not work on the same person in two of your turns in a row.
B2|F|Shared Sight|buff 14 0 self !mark|What one of you sees, all of you see. The next hit on each enemy within five tiles cannot miss.
M|F|Voice over the Field|gen 40 0 burst4 !stop3|You speak in the thoughts of every enemy on a tile and those next to it, all at once. They lose their next turn. It works again after four turns.
1|Y|Question a Prisoner|int 2,like 1|Once a year you look into the memories of a prisoner for the village, and decide how much of it you report.|You saw a prisoner's memory of his daughter. You reported the names that you had been asked for, and did not mention her./In the memories of a prisoner you found the place where the weapons are hidden.
2|Y|Flower Shop|money 10 24,int 1|The family sells flowers, and customers like to talk. Once a year you help in the shop.|You sold flowers for a month, and heard from the customers which two families are going to be joined by a wedding./A man bought the same flowers every week. You found out that they were for a grave, and stopped taking money from him.
L1|F|Split Mind|gen 30 0 burst4 !root|You enter all enemies on a tile and those next to it at once. They cannot move on their next turn.
L2|Y|Stay Behind|bond 12|A part of your mind stays in a friend who agrees. Once a year you visit it there.|You spent an evening in the memories of {n}, and saw yourself from the outside./{n} says that it is strange to have somebody else's favorite song in their head.
@Inuzuka|People and dogs who fight together.|Attacking Together|Tracking|~The Wild Pack
0|F|Fight as Two|buff 20 0 self !dog|Your dog fights beside you. When the two of you stand on opposite sides of an enemy, a guard is no help against you. Once in a fight.
A1|F|Beast Clone|buff 12 0 self !decoy|Your dog takes on your appearance. The next attack on you hits the wrong one, and does nothing. It works again after two turns.
A2|F|Twin Fangs|tai 26 56 dash3 flurry,bleed|You and your dog spin through an enemy up to three tiles away. They are hit three times and bleed.
B1|F|Scent|always:track|You can smell where everybody is. Enemies cannot avoid your attacks by hiding in mist or by slipping away at the last moment.
B2|F|Send the Dog|buff 8 0 pal6 !fetch|Your dog runs to a teammate up to six tiles away and brings them back to you. It also works when they are held or knocked out.
M|F|Two-Headed Wolf|free 34 0 self !wolf|You and your dog turn into one large wolf for three turns. You act twice in this turn, and all of your hits are harder. You cannot use ninjutsu or genjutsu in that time. Once in a fight.
1|Y|Puppies|like 2,bond 7|Once a year your dog may have puppies, and you decide who gets them.|There are three puppies this year. {n} has taken the smallest one./There are five puppies this year, and you gave one of them to {n}.
2|Y|Animal Doctor|money 10 26,con 1|You learn to treat animals. Once a year people bring you theirs, and pay you for it.|You set the wing of a messenger hawk, and it can fly again./You treated a horse, four dogs and a goose, and all of them recovered.
L1|F|Call of the Pack|buff 34 0 self !pack|Three wild wolves come and fight for you. Once in a fight.
L2|Y|Year in the Forest|spd 1,str 1|Once a year you live with the wolves for a while.|You slept between wolves for two months. When you came home, your own dog did not want to come near you for a day./The wolves let you hunt with them. You were the slowest of them, and they waited.
@Aburame|Insects that live with people.|Tracking|Defense|~The Small Ones
0|F|Insect Swarm|nin 16 24 one4 poison,seal|You cover an enemy with insects that eat chakra. They lose health every turn, and their ninjutsu and illusions are weaker for a while.
A1|F|Marking Insect|nin 8 10 one6 mark|You put a single insect on an enemy up to six tiles away. The next hit on them cannot miss, and is harder.
A2|F|Hidden Nest|nin 14 20 burst5 poison !root|You have left insects in the ground at a tile up to five tiles away. They cover everybody there, and nobody whom they cover can move on the next turn. Teammates are not hurt.
B1|F|Insect Wall|buff 18 0 pal3 !ward|The swarm forms a wall in front of you or a teammate up to three tiles away. It stops the next attack. It works again after two turns.
B2|F|Insect Double|buff 14 0 self !double:poison|You prepare a copy of yourself that is made of insects. The next enemy who attacks you hits the copy and is poisoned. It works again after two turns.
M|F|Unseen Swarm|nin 40 40 ring3 poison,seal !root|Insects so small that nobody sees them come from you in every direction. Every enemy within three tiles is poisoned and cannot move on the next turn. Teammates are not hurt.
1|Y|Listening Insects|int 2|Once a year you send insects into a house and learn what is said there.|Your insects sat in the ceiling of a councillor for a month. He has debts, and nobody else in the village knows about them./Your insects heard two men agree on a price for a map of the gate, and you told the guard.
2|Y|Search for Traces|like 3,int 1|Once a year your insects help to find out who was in a room, or what somebody died of.|Your insects found out that a man had been poisoned, and that the poison had been in the salt./Your insects found traces of a child in an empty house. She was asleep in the cupboard, and well.
L1|F|Poisonous Touch|tai 16 50 one1 poison,sunder|You take off your gloves and touch an enemy next to you. The insects are too small to see, and destroy armor as well as skin.
L2|Y|Life with Gloves|con 2|With Poisonous Touch you always have to wear gloves. Once a year you practice living with it.|You held a glass of water with your bare hand for an hour, and it did not break./You planted a tomato with bare hands. It lived for nine days.
@Sarutobi|Every release, and friends among the monkeys.|Five Releases|Monkeys|~The Old King
0|F|Ash Cloud|nin 18 26 cone3 blind,burn !fog ~Fire|You breathe out hot ash over the tiles in front of you. Enemies in it are burned and see badly, and the ash stays for a while.
A1|F|Switch Release|always:suit|Your ninjutsu always has the release that suits the enemy best, if you know one that is strong against them.
A2|F|Two at Once|nin 34 58 one4 soak,rattle ~Lightning|You use water and lightning in one attack. The enemy is soaked and hit by the lightning at the same time.
B1|F|Monkey Partner|buff 24 0 self !monkey|A monkey from the family's contract fights at your side. Once in a fight.
B2|F|Monkey Staff|tai 14 40 one3 push|The monkey turns into a staff that can grow. You hit an enemy up to three tiles away and push them back.
M|F|Five Nature Volley|nin 60 88 burst5 rattle,crack|You attack with all five releases in one turn, so a guard does not help, and no release is strong against it.
1|Y|Teach at the Academy|like 4,int 1|Once a year you teach a class.|You taught a class of thirty. The girl who asked why after every sentence has the best marks now./You taught a class for a season, and nineteen of thirty can throw a knife straight.
2|Y|Speak at the Council|like 5|People listen to the name Sarutobi. Once a year you speak at the council, even if you have no seat there.|You spoke at the council about the price of rice, and it was lowered before the winter./You told the council that the old bridge has to be closed. They closed it a week later.
L1|F|King's Staff|buff 34 0 self !kingstaff|The king of the monkeys becomes your staff. For three turns, one attack on you in each turn is stopped, and whoever attacks you from the next tile is hurt.
L2|Y|Live on the Mountain|tai 1,nin 1|Once a year you study with the monkeys on their mountain.|The monkeys let you carry stones for a season, and you can stand on one hand on a wet branch now./You lost against the king's youngest son, who showed you your mistake afterwards.
@Hatake|A fast blade, and dogs who come when you call.|Sword|Captain|~White Chakra
0|F|Quick Draw|always:draw|You draw your blade before the first turn of a fight and cut one enemy who is up to four tiles away.
A1|F|Lightning on the Blade|tai 14 40 one1 numb ~Lightning|Lightning runs along your sword. An enemy you cut is numb, and moves more slowly.
A2|F|Cut a Technique|always:cutnin|You cut through the first ninjutsu that would hit you in a fight. It does nothing.
B1|F|Hounds|nin 24 18 one5 bleed !stop|Your dogs come out of the ground and hold an enemy up to five tiles away by the arms and legs. They lose their next turn. It works again after three turns.
B2|F|Cover the Retreat|buff 20 0 self !fog9|Your dogs bark, run between the enemies and throw up dust. Mist covers everything within three tiles of you.
M|F|Lightning Strike|nin 40 92 dash4 snap,finish,crack ~Lightning|You gather lightning in your hand, run at an enemy up to four tiles away and strike through any guard.
1|Y|Your Squad First|bond 10|Once a year you put the people of your squad before everything else.|You turned back on a mission because {n} was ill. Somebody else finished it, and got the money./You waited for {n} at the gate all night, because the squad was late, and took {n} to the hospital.
2|Y|Family Sword|tai 1,str 1|The family's sword is passed on from parent to child. Once a year you work on it.|You ground the family's sword for three evenings. There are marks on it from people whose names you do not know./You had a new handle put on the family's sword, because the old one had split.
L1|F|White Blade|tai 22 60 one1 crack,sunder|You put pure chakra around a blade, without any release. It goes through a guard and through armor.
L2|Y|Mend the Blade|like 3|The broken sword of your grandfather is being repaired, piece by piece. Once a year you take it to the smith.|The smith has put another piece of the old blade in its place. He asked who had broken it, and you told him./Somebody asked you about your grandfather, and you told the whole story for the first time.
@Sabaku|Sand that moves by itself.|Attack|Support|~Living Sand
0|F|Sand Shield|always:firsthit|You always carry sand with you. It moves by itself and stops the first attack on you in every fight.
A1|F|Sand Grip|nin 16 16 one3 !root2|Your sand holds an enemy up to three tiles away by the legs. They cannot move for two turns, but they can still attack.
A2|F|Crush|nin 28 62 one4 sunder,crack !finish|You press together the sand that is holding an enemy. It only works on somebody who is held or cannot move, and it breaks their armor.
B1|F|Shield Others|buff 14 0 pal3 !ward|Your sand protects a teammate up to three tiles away, or you, from the next attack. It works again after two turns.
B2|F|Sand Platform|buff 14 0 tile8 !fly|You fly on a cloud of sand to any free tile up to eight tiles away. A teammate next to you comes along.
M|F|Gold Dust|nin 48 52 burst5 crack !root|You throw gold dust, which is heavier than any sand, on a tile up to five tiles away and those next to it. It goes through a guard, and enemies there cannot move on their next turn. Teammates are not hurt.
1|Y|Speak for the Village|like 6|The village is used to being led by your family. Once a year you speak for it in another country.|You spoke for the village at a meeting about a river. The river now belongs to both sides./You ate with a minister who does not like the desert, and he agreed to buy carpets from your village.
2|Y|Hold Back the Desert|like 4,con 1|Once a year you move the sand away from the walls and fields of the village.|You moved the dunes away from the northern wall for eleven days./A field that had been under the sand for years is free again, and a family has begun to work it.
L1|F|Guard Somebody|buff 30 0 pal6 !ward2|Your sand protects you or a teammate up to six tiles away from the next two attacks. It works again after four turns.
L2|Y|Glass House|like 4,money 8 20|Together with somebody who knows Fire Release you turn sand into glass. Once a year you build another part of it.|You finished another wall of the glass house, and cucumbers grow behind it./A hailstorm broke eleven panes of the glass house, and you replaced them.
@Yuki|Ice, and winters that come when they are called.|Ice Mirrors|Cold|~Ice That Thinks
0|F|Freeze|nin 16 28 one4 chill !root ~Ice Release|You freeze the ground under an enemy up to four tiles away. They are cold and cannot move on their next turn.
A1|F|Mirror Step|free 12 0 tile6 !blink|You step into a mirror of ice and come out of another one, on any free tile up to six tiles away. You can still act this turn. It works again after two turns.
A2|F|House of Mirrors|nin 36 60 one4 flurry,bleed !stop ~Ice Release|You surround an enemy up to four tiles away with mirrors and attack from every side. They are hit three times and lose their next turn. It works again after three turns.
B1|F|Icy Ground|nin 16 10 ring2 chill !root ~Ice Release|You cover the tiles around you with ice. Everybody within two tiles is cold and cannot move on the next turn. Teammates are not hurt.
B2|F|Falling Temperature|buff 20 0 self !coldall|The field gets colder. For three turns every enemy is slower and dodges worse.
M|F|Snowfall|buff 40 0 self !snow|Heavy snow falls until the fight is over. Nobody can see further than four tiles, and every enemy is cold for three turns.
1|Y|Hide Your Bloodline|gen 1,int 1|Once a year you make sure that nobody finds out what you can do.|Somebody asked why your tea was cold on a hot day, and you found an excuse./You lived in another town under another name, until the people who had asked about your family were gone.
2|Y|Keep Cold|like 4,con 1|Once a year you keep people alive on the way to a hospital by cooling them.|You carried a woman with a fever for two days and kept her cool. She reached the hospital alive./The hospital called you at night. You held your hands over a wound until the doctor came.
L1|F|Ice Companion|buff 28 0 self !figure|You form an animal of ice. It fights for you. Once in a fight.
L2|Y|A Year in the Cave|con 1,cha 1|In a cave in the north stands a figure of ice that nobody has made. Once a year you visit it.|The figure in the cave had moved its hand since last year./You sat next to the figure for a whole day. Toward evening it turned its head to you.
@Hoshigaki|Water, sharks, and the smell of blood.|Sharks|Hunting|~The Living Sword
0|F|Flood|nin 18 20 ring2 soak !flood ~Water|You flood the tiles around you. Enemies within two tiles are hurt and soaked, and the water stays. Teammates are not hurt.
A1|F|Water Sharks|nin 20 44 one5 soak,bleed ~Water|Sharks made of water attack an enemy up to five tiles away. They bite, and leave the enemy soaked and bleeding.
A2|F|Chakra-Eating Shark|nin 30 52 one5 snap,leech ~Water|You send one large shark at an enemy up to five tiles away. It eats the technique that they are preparing, and you get chakra from it.
B1|F|Smell of Blood|always:blood|You smell blood. Your attacks on an enemy who is bleeding do a fifth more damage and cannot be dodged by slipping away.
B2|F|Shark Form|free 22 0 self !shark|For three turns you look half like a shark. You hit harder, move further, and whoever attacks you with a fist or a blade is hurt by your skin. Once in a fight.
M|F|Water Dome|nin 60 30 field soak !dome ~Water|Water covers the whole field. Every enemy is soaked, and loses health for three turns because they cannot breathe. Once in a fight.
1|Y|Harbor Watch|money 10 26,like 2|Once a year you guard the harbor and decide which ship is searched.|You searched a ship full of oranges. Under them were eleven people who had fled from a war, and you let them go ashore./You searched a ship and found forty swords in barrels of salted fish.
2|Y|Messenger Sharks|int 1,like 2|Sharks carry your letters and tell you what they have seen. Once a year you go through all of it.|A shark told you about four warships behind the western islands. The village knew it before anybody else./A shark found a ship that had been missing for a month, and led the fishermen to it.
L1|F|One with the Sword|free 30 0 self !living|For three turns the living sword grows together with your body. Each time you hit somebody, some of your health comes back. Once in a fight.
L2|Y|Feed the Sword|cha 2|The living sword needs chakra every season. Once a year you feed it properly.|You fed the sword for a week, and it is lighter in your hand now./The sword did not want your chakra this spring. It took some from a friend instead.
@Kaguya|Dances with blades, and for some of them, with their own bones.|Turning|Clematis|Close Steps|~Bones That Heal
0|F|Dance of the Camellia|tai 10 38 one1 bleed,snap|You stab somebody next to you again and again with a short sword, each time from another side. They bleed, and a technique that they are preparing is stopped.
A1|F|Dance of the Willow|tai 16 34 ring1 bleed|You turn between your enemies with a blade in each hand and cut everybody who stands next to you.
A2|F|Spinning Dance of the Larch|buff 16 0 self !thorns|You spin close to the ground with your blades turned outward. For two turns, whoever attacks you from the next tile is cut, and nobody can pin you.
B1|F|Vine of the Clematis|tai 18 16 one2 !stop|You throw a chain and dance around an enemy up to two tiles away. They lose their next turn. It works again after three turns.
B2|F|Flower of the Clematis|tai 30 74 one1 crack,sunder|You put your whole weight into one thrust with a spear. It goes through any guard and breaks armor.
C1|F|Finger Bullets|tai 8 26 one4 snap|You flick lead balls from between your fingers at an enemy up to four tiles away. It stops a technique that they are preparing.
C2|F|Catch the Blade|always:catch|You trap the first weapon or fist that hits you in a fight. It does nothing, and its owner loses the next turn.
M|F|Dance over the Field|tai 44 60 ring3 bleed,rattle|You dance through everybody within three tiles of you in a single turn and cut each of them.
1|Y|The Child in the Cage|like 1,clan 4|The clan locks up children whose power it fears. Once a year you look after one of them.|You opened a cage and sat down in it, because the child did not want to come out./You brought a child in a cage a kite, and the guards let the two of you fly it in the yard.
2|Y|Bone Illness|bond 6,con 1|Some of those who can shape their bones become ill because of it. Once a year you examine your relatives.|You found the illness in a cousin early enough. She has to take a powder every morning./You examined eleven relatives, and all of them are well.
L1|F|Bone Splint|heal 16 50 pal2|You set a teammate's broken arm or leg during a fight, up to two tiles away. It also works when they have been knocked out.
L2|Y|A Quiet Village|like 4,con 1|A healer in the mountains sets broken bones without splints. Once a year you help her.|You helped the healer in the mountains for a month. She used to have a famous name, and does not want to hear it./You carried an old man up the mountain on your back. He walked down by himself.
@Terumi|Lava and acid mist.|Lava|Acid Mist|~Boiling Skin
0|F|Lava|nin 18 44 burst4 burn ~Lava Release|You spit lava onto a tile up to four tiles away and those next to it. It burns everybody there, and stays hot.
A1|F|Rock Wall|buff 14 0 wall3 def|You let your lava cool down. It turns into a wall on three tiles that is too high to climb, and you get a shield. It stands for three turns, or until something heavy hits it. It works again after two turns.
A2|F|Melt Armor|nin 22 58 one4 burn,sunder ~Lava Release|Lava sticks to the armor of an enemy up to four tiles away and burns through it.
B1|F|Acid Mist|nin 22 42 burst4 sunder,blind !fog|You breathe out a mist over a tile up to four tiles away and those next to it. It damages armor and eyes, and stays for a while.
B2|F|Harmless to Friends|always:safe|You control how strong the acid and the heat are. Your techniques do not hurt teammates who stand in the way.
M|F|Lava Under Mist|nin 48 82 burst5 burn,blind,sunder !fog ~Lava Release|You use lava and acid mist in the same turn. Enemies there are burned, see badly and lose their armor.
1|Y|Protect a Bloodline|like 3,bond 4|Once a year you take in somebody who is hunted because of their bloodline.|A boy slept in your kitchen for a winter. He can make ice, and people had hunted him for it./You brought a woman and her brother over the border at night, and found them a house.
2|Y|Mediator|like 5|Once a year you suggest terms to two families who are quarreling.|You suggested that the wall should be built in the middle. Neither family likes it, and both have signed./You talked to two brothers for nine hours. They divided the boat, and share the nets.
L1|F|Steam Strength|free 26 0 self !boil|Your body boils from the inside for three turns. Your hits go through a guard, and whoever attacks you from the next tile is hurt. Once in a fight.
L2|Y|Healing Baths|heal 25|Once a year you run baths with warm mist that harms nobody.|You ran the baths for a month. An old soldier could move his fingers again afterwards./You sat in your own baths for a week, and slept better than in years.
@Yotsuki|Lightning on the skin, and partners for life.|Lightning Coat|Partner|~Black Lightning
0|F|Lightning Charge|tai 14 40 dash3 push,numb ~Lightning|You run at an enemy up to three tiles away with lightning around your shoulder, and push them back.
A1|F|Lightning Coat|free 20 0 self !coat|You cover your body with lightning for three turns. You move further, and whoever attacks you with a fist or a blade is hurt. It works again after five turns.
A2|F|Hit and Move|always:hitmove|After every hit with your body or a weapon you can move one more tile.
B1|F|Pass to a Partner|always:pass|When you push an enemy, a teammate who then stands next to them hits them at once.
B2|F|From Both Sides|tai 24 58 dash3 rattle !both|You and a teammate run at an enemy together from two sides. It only works if a teammate is within three tiles of them, and the enemy loses the next turn.
M|F|Full Current|free 20 0 self !two|You raise the current to its limit and use two techniques in this turn. On your next turn you cannot use any. It works again after four turns.
1|Y|Partner for Life|bond 14|You have one partner, and once a year you do something together that has nothing to do with work.|You and {n} went fishing. Neither of you caught anything, and you are going again next year./You and {n} painted a fence. It took three days, because you kept talking.
2|Y|Open the Family|like 3,clan 4|The clan does not only accept people who were born into it. Once a year you look after somebody new.|A girl from the harbor trains with your clan now, and is one of the strongest already./You told the clan about a boy who has no family, and they took him in.
L1|F|Black Lightning|nin 30 70 one5 crack,rattle ~Lightning|You send black lightning at an enemy up to five tiles away. It goes through any guard.
L2|Y|One Student|bond 6,int 1|You can teach black lightning to one person in your life. Once a year you look for them, or teach them.|You watched twelve people train, and have written down two names./Your student used black lightning for the first time, and burned a hole into the wall.
@Kurogane|Light, clouds and storms.|Beams|Weather|~Eye of the Storm
0|F|Light Beam|nin 14 34 one6 !far ~Storm Release|You fire a beam of light at an enemy up to six tiles away. It can bend, so what stands in between does not stop it.
A1|F|Split Beam|nin 22 30 burst6 ~Storm Release|Your beam splits and hits everybody on a tile up to six tiles away and those next to it.
A2|F|Charged Tiles|nin 20 34 line6 numb !charged ~Lightning|Your beam crosses six tiles in a straight line. Everybody on them is hit and numb, and the ground stays charged.
B1|F|Storm Cloud|nin 18 8 burst5 soak,blind !fog|A dark cloud covers a tile up to five tiles away and those next to it. Everybody under it is soaked and sees badly.
B2|F|Catch Lightning|always:catchbolt|You catch lightning techniques. The first one that would hit you in a fight does nothing, and gives you 30 chakra.
M|F|Thunderstorm|buff 46 0 self !storm|A storm hangs over the field for three turns. At the beginning of each of your turns lightning strikes an enemy, soaked ones first. Once in a fight.
1|Y|Weather Forecast|like 4,int 1|Once a year you warn the village about the weather.|You said that the frost would come early, and the farmers believed you. The harvest was in before the first night./You warned the village about a flood. It came to the second step of the town hall.
2|Y|Raikage's Bodyguard|money 14 30,like 2|Once a year you accompany the leader of the village to a meeting.|You stood behind the leader's chair for six hours, and the meeting ended without a fight./On the way to a meeting somebody threw a stone. You caught it before it reached the leader.
L1|F|Quiet Center|buff 18 0 pal4 !ward2|You make one place in the storm quiet. The next two attacks on yourself or a teammate up to four tiles away do nothing. It works again after three turns.
L2|Y|Light the Coast|like 3,int 1|Once a year you keep the lighthouse for a season.|You kept the light burning for a season, and no ship was lost./From the lighthouse you saw a boat without a lamp three nights in a row, and the guard caught the smugglers in it.
@Kamizuru|Bees, honey and patience.|Traps|Protection|~Truce with the Beetles
0|F|Bees|nin 14 20 one5 poison|Your bees follow an enemy up to five tiles away and sting them. The poison gets worse every turn.
A1|F|Honey Trap|nin 14 8 burst4 !root2|You pour sticky honey over a tile up to four tiles away and those next to it. Enemies there cannot move for two turns.
A2|F|Exploding Bees|nin 24 48 burst5 rattle,tag|You tie small paper bombs to your bees and send them to a tile up to five tiles away. They explode there and on the tiles next to it.
B1|F|Wax Shell|buff 14 0 pal3 !ward|You cover yourself or a teammate up to three tiles away with hard wax. It stops the next attack. It works again after two turns.
B2|F|Inside the Swarm|buff 14 0 self !double:poison|You disappear in a swarm of bees. The next enemy who attacks you hits only bees, and is poisoned. It works again after two turns.
M|F|Queen Bee|nin 44 30 field poison !queen|You call a queen the size of a dog, and your bees follow every enemy on the field at once. Once in a fight.
1|Y|Honey and Wax|money 14 32|Once a year the family sells honey, candles and a salve for burns.|You sold honey at the market, and by noon the last jar was gone./Your bees found a field of lavender. People paid twice as much for the honey.
2|Y|Old Rivals|like 3,clan 3|The defeat by the Aburame still divides the two clans. Once a year you challenge them to a contest.|You won the contest against the Aburame by one hive, and they congratulated you./You lost the contest against the Aburame. Their youngest explained to you how they had done it.
L1|F|Shared Hive|nin 26 44 one5 poison,leech|Bees and insects work together. They sting an enemy up to five tiles away, and bring you some of their chakra.
L2|Y|Honey for Peace|like 5|You keep a hive together with somebody from the Aburame. Once a year you harvest it.|You and an Aburame harvested honey together, and each family got half of it./The shared hive swarmed, and the two of you caught it again three gardens away.
@Gansaku|Explosions, in the hand and in clay.|Charges|Distance|~The Last Blast
0|F|Exploding Fist|tai 14 38 one1 crack,push|Your punch explodes when it lands. It goes through a guard and throws the enemy back.
A1|F|Delayed Charge|nin 14 14 one2 tag|You put a charge on an enemy up to two tiles away. It explodes two turns later, or at once if fire touches it.
A2|F|Chain Reaction|nin 26 40 burst4 rattle,tag|You set off several charges at once, at a tile up to four tiles away and those next to it. Some of them stick to the enemies and explode later.
B1|F|Clay Bird|nin 22 46 burst6 rattle !far|You press a charge into clay and shape it into a small bird. It flies to a tile up to six tiles away and explodes there.
B2|F|Blast Step|free 10 0 tile3 !blaststep|An explosion under your feet throws you to a free tile up to three tiles away. Enemies who stood next to you are pushed back. You can still act this turn. It works again after two turns.
M|F|Great Blast|nin 58 104 ring3 rattle,crack !late|Everything within three tiles of you explodes, your teammates included. Your next turn comes later than usual.
1|Y|Roads and Tunnels|money 14 30,like 2|Once a year you blast a way through the mountains for the village.|You blasted a tunnel through the northern ridge, and nobody was hurt./The new road is finished. The merchants need one day less now.
2|Y|Join the Explosion Corps|money 12 24,str 1|Once a year the corps calls you for a season.|You blew up an old bridge for the corps, and it fell exactly where you had drawn it./You taught the recruits how long a fuse has to be.
L1|F|Clay Giant|buff 38 0 self !giant|You form a large figure of clay. It fights for you, and when it is destroyed, it explodes and hurts every enemy next to it. Once in a fight.
L2|Y|Finish a Sketch|like 2,con 1|A relative of yours was banned for turning explosions into art. Once a year you finish one of his sketches.|You set off one of his sketches over the lake at night. It was a bird with nine colors./You finished a statue from one of his sketches. It is meant to explode in a hundred years, and stands outside the walls.
@Akabane|Heat that can be shaped.|Drought|Hot Air|~Cool Fire
0|F|Heat Orb|nin 14 42 one4 burn ~Scorch Release|You create a ball of heat that follows an enemy up to four tiles away and burns them.
A1|F|Evaporate|nin 18 36 ring3 burn !dry ~Scorch Release|You dry up all water, mist and mud within three tiles. Enemies there are burned. Teammates are not hurt.
A2|F|Dehydrate|nin 22 60 one4 wind,sunder ~Scorch Release|You take the water out of an enemy up to four tiles away. They hit less hard, and their defense is weaker.
B1|F|Shimmering Air|buff 12 0 self !decoy|The hot air around you bends the light. The next attack on you goes through a picture, and does nothing. It works again after two turns.
B2|F|Updraft|buff 12 0 pal3 !combine|Hot air rises under a teammate up to three tiles away. Their next technique does half as much damage again.
M|F|Desert Sun|buff 42 0 self !sun|For three turns the whole field is as hot as the desert at noon. At the beginning of each of your turns every enemy loses health. Once in a fight.
1|Y|Find Water|like 5|You feel where there is water under the ground. Once a year you look for it.|You found water under a rock where everybody had walked past./You dug for eleven days and found a spring. The village has named the well after your clan.
2|Y|Work at the Kilns|money 12 26,con 1|Once a year you keep the fires of the potters at the right heat.|You kept a kiln at the same heat for four days. Not one of two hundred bowls cracked./A potter gave you the first cup out of the fire to thank you.
L1|F|Draw Heat|nin 18 48 one3 chill,drain|You take the heat out of an enemy up to three tiles away. They become cold and slow, and some of your health comes back.
L2|Y|Winter Work|like 5|You draw heat into stones that stay warm for months. Once a year you give them to people who need them.|You gave warm stones to forty households, and nobody in them froze this winter./You brought warm stones to the orphanage, one for every bed.
@Kanagi|Skin that turns to steel.|Weapon|Shield|~Black Steel
0|F|Steel Skin|buff 10 0 self !steel|You turn your skin to steel. Until your next turn, fists and weapons do not hurt you. It works again after two turns.
A1|F|Blade Arms|tai 10 44 one1 bleed,sunder|You sharpen your steel arms and cut an enemy next to you. It damages their armor.
A2|F|Hammer Blow|tai 17 68 one1 rattle,push|You hit an enemy with a steel fist. It shakes them badly and throws them back.
B1|F|Step in Front|always:saver|Once in a fight, when an attack would knock out a teammate up to three tiles away, you take it in their place. It does half the damage to you.
B2|F|Immovable|always:rooted|Nobody can push, pull or pin you.
M|F|Walking Armor|free 34 0 self !steel3|Your skin stays steel for three turns, and fists and weapons do not hurt you in that time. Once in a fight.
1|Y|Forge Chakra Steel|money 14 34,str 1|Once a year you make a weapon out of your own steel.|You forged a short sword. The smith next door wanted to know what the metal was, and you did not tell him./You forged a knife for a cook, and it has never had to be sharpened.
2|Y|Gate Guard|like 4|The family decides who enters the village. Once a year you guard the gate.|You stopped a man who had stolen letters in his boots./You let in a family without papers because the youngest was ill, and got papers for them later.
L1|F|Black Skin|free 30 0 self !black|Your steel becomes black. Until your next turn, nothing hurts you except lightning. Once in a fight.
L2|Y|Find the Relative|bond 5,int 1|A blacksmith abroad has the bloodline of your family. Once a year you write to him or visit him.|The blacksmith answered your letter. He is a grandson of your grandfather's brother./You worked next to the blacksmith for a week, and he showed you how he holds the glowing iron.
@Kazama|Runners who are gone before you see them.|Attack|Rescue|~Standing Still
0|F|Passing Cut|tai 8 32 dash3 bleed !pass|You run past an enemy up to three tiles away, cut them on the way, and stop behind them.
A1|F|Afterimage|free 12 0 self !decoy|You leave an image of yourself behind when you move. The next attack on you hits the image. You can still act this turn. It works again after two turns.
A2|F|Again|always:again|When your attack knocks out an enemy, you can act again at once, once in each of your turns.
B1|F|Take Somebody Along|buff 10 0 tile6 !fly|You run to a free tile up to six tiles away, and take a teammate who stands next to you along.
B2|F|Pull Away|always:saver|Once in a fight, when an attack would knock out a teammate up to three tiles away, you are there first and take it. It does half the damage to you.
M|F|Top Speed|free 26 0 self !two|You act twice in this turn. On your next turn you cannot use a technique. It works again after four turns.
1|Y|Courier|money 16 34|Once a year you bring a letter to another country on the same day.|You ran to another country with a letter, and were back with the answer before evening./You brought medicine over two borders in one night, and it came in time.
2|Y|Evacuation|like 5,spd 1|Once a year you practice with the village how everybody gets to safety.|The whole village was in the shelter in eleven minutes. Last year it took nineteen./You practiced with the old people of the village, and know now who has to be carried.
L1|F|Slow World|free 24 0 self !fast|You are so fast that no enemy can aim at you for two rounds. Once in a fight.
L2|Y|Deliver the Letter|like 3,bond 4|A runner of your family once stopped on the way and never delivered his letter. Once a year you deliver one that somebody else has given up on.|You delivered a letter that was thirty years old. The woman read it at once, and then asked you to come in./The house on the envelope no longer exists. You found the daughter two towns away.
@Suisho|Crystal that grows where you want it.|Mirrors|Enclosing|~Light in the Crystal
0|F|Crystal Wall|buff 12 0 wall3 def|You grow a wall of crystal on three tiles up to three tiles away. It is too high to climb, and you get a shield. It stands for three turns, or until something heavy hits it. It works again after two turns.
A1|F|Reflect|always:mirrornin|The first ninjutsu that would hit you in a fight bounces off your crystal and hits whoever used it.
A2|F|Crystal Double|buff 14 0 self !double:bleed|You create a reflection of yourself. The next enemy who attacks you hits the crystal and is cut by it. It works again after two turns.
B1|F|Crystal Armor|buff 20 0 pal3 !ward2|You cover yourself or a teammate up to three tiles away with crystal. It stops the next two attacks. It works again after three turns.
B2|F|Enclose|nin 26 10 one3 !stop|You close an enemy up to three tiles away in crystal. They lose their next turn. It works again after three turns.
M|F|Crystal Field|nin 46 58 ring3 bleed,sunder !root|Crystal grows on every tile within three tiles of you. Enemies there are cut and cannot move on their next turn. Teammates are not hurt.
1|Y|Preserve|like 3,con 1|Things that you enclose in crystal do not change. Once a year you keep something for the village.|You enclosed medicine in crystal for a bad year. It will still be good in fifty years./You enclosed the last pear of an old tree for the woman who had planted it.
2|Y|Crystal Cutter|money 14 34|Once a year you make jewelry from crystal and sell it.|You sold a crystal comb to a bride. Her mother came back the next day and wanted one too./You cut a crystal the size of a fist, and it broke at the last stroke. The pieces sold well.
L1|F|Prism|nin 32 44 burst5 rattle|Your crystal splits light and chakra. It hits everybody on a tile up to five tiles away and those next to it.
L2|Y|Test the Children|like 2,int 1|Some children of the family see colors in a crystal that nobody else sees. Once a year you find out which.|Three children looked at the crystal, and one of them described every color in it correctly./None of the children saw any colors in the crystal this year.
@Doroki|Mud that listens to you.|Sinking|Shaping|~River Bed
0|F|Mud|nin 14 14 burst4 !mud ~Earth|You turn a tile up to four tiles away and those next to it into mud. It slows down everybody who walks through it, until the fight is over.
A1|F|Sink|nin 16 24 one4 !root2 ~Earth|An enemy up to four tiles away sinks into the ground up to the knees. They cannot move for two turns.
A2|F|Move Underground|free 10 0 tile7 !blink|You dive into the ground and come up on any free tile up to seven tiles away. You can still act this turn. It works again after two turns.
B1|F|Mud Double|buff 14 0 self !double:stuck|A copy of you made of mud takes the next attack, and the attacker is stuck in it and cannot move on the next turn. It works again after two turns.
B2|F|Bake|buff 14 0 wall4 def|You harden mud into a wall on three tiles up to four tiles away. It is too high to climb, and you get a shield. It stands for three turns, or until something heavy hits it. It works again after two turns.
M|F|Mudslide|nin 44 54 cone4 push,rattle !mud ~Earth|A river of mud comes from you over the tiles in front of you. It pushes everybody back and leaves mud behind.
1|Y|Better Fields|like 5|Once a year you improve the soil around the village.|You worked the soil in the eastern fields for a month, and the harvest was twice as large as last year./The soil in the northern fields is loose again, and the farmers have sown wheat there for the first time.
2|Y|Earthworks|like 4,str 1|Once a year you build ditches and dams around the village.|You built a dam in nine days, and the lower streets stayed dry this spring./You dug a ditch around the northern wall, so that nobody can come close to it without being seen.
L1|F|Swamp|nin 40 10 field !swamp ~Earth|The whole field turns to deep mud. No enemy can move on the next turn, and the mud stays until the fight is over. Once in a fight.
L2|Y|Move a River|like 4,con 1|Once a year you change the course of a stream, so that it reaches people who need it.|You moved a stream by two hundred steps, and two more farms have water now./A village in the hills has water again. Another one has asked you for the same.
@Tsuchigumo|Barriers of chakra, and threads like a spider's.|Barriers|Webs|~Silk
0|F|Barrier|buff 14 0 pal4 !ward|You put a wall of chakra in front of yourself or a teammate up to four tiles away. It stops the next attack. It works again after two turns.
A1|F|Closed Room|nin 34 22 burst4 !room|Your barrier closes around a tile up to four tiles away and those next to it. Enemies in it cannot move on the next turn, and lose health for three turns because the air runs out.
A2|F|Let Friends Through|always:safe|Your teammates can pass through your barriers. Your techniques do not hurt them when they stand in the way.
B1|F|Web Line|nin 16 10 line5 !root2|You stretch strong threads along five tiles. Every enemy there is stuck and cannot move for two turns.
B2|F|Feel the Web|always:track|You feel every step on your threads. Enemies cannot avoid your attacks by hiding in mist or by slipping away at the last moment.
M|F|Release the Power|nin 60 90 field rattle !power|You use a part of the forbidden technique that your clan guards. It wounds every enemy on the field, and you lose a third of your health. Once in a fight.
1|Y|Protect the Carrier|clan 6|One person in each generation carries a forbidden technique. Once a year you decide how they are guarded.|You hung bells on every thread around the carrier's house, so that nobody gets close without being heard./You moved the carrier to another room, because somebody had drawn a map of the old one.
2|Y|Call for Help|like 3|The clan has the promise of a Hokage. Once a year you make sure that it is still remembered.|You brought the old letter with the promise to the village, and the clerk had it copied./You trained with the squad that would come if your clan needed help. They know every way into the fort now.
L1|F|Cocoon|heal 24 70 pal3|You wrap a teammate up to three tiles away in silk. Their wounds close in it. It also works when they have been knocked out.
L2|Y|Threads Through the Fort|int 2|The oldest woman of the clan feels everything that happens in the fort. Once a year you sit with her.|You sat with the old woman and held a thread, and could feel who was walking in the next room./The old woman told you a story about your grandmother that nobody else knows.
`;
