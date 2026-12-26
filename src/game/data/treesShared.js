/* Trees that belong to no clan: one for each of the five releases, for people who have that release, and one for each of the sixteen professions.
   The form is that of data/treesClans.js. A header with % is a release, one with & is a profession. */
export const SHARED_TREES = `
@%Fire|Burns and spreads. Strong against Wind, weak against Water.|Flames
0|F|Set Alight|nin 10 12 burst4 burn !blaze ~Fire|You set a tile up to four tiles away and those next to it on fire. The ground burns for a while, and hurts everybody who stands on it.
A1|F|Smoke Screen|free 10 0 burst4 !smoke|Thick smoke rises on a tile up to four tiles away and those next to it. It hides whoever stands in it. You can still act this turn. It works again after two turns.
A2|Y|Warm the Village|like 5|In a hard winter you heat houses with your chakra. Once a year you choose which families get the warmth.|You heated eleven houses through the winter, and nobody in them fell ill./You kept the school warm for two months, so that it did not have to close.
M|F|Growing Fire|nin 46 64 big5 burn !blaze ~Fire|A fire as large as a house lands on a tile up to five tiles away. It burns everybody within two tiles of it, and the ground stays on fire.
@%Wind|Cuts, carries and blows away. Strong against Lightning, weak against Fire.|Gusts
0|F|Clear the Air|free 6 0 self !clear|A gust blows away all mist and smoke within five tiles of you, and nobody can hide in it any more. You can still act this turn. It works again after two turns.
A1|F|Sharp Edge|always:edge|You cover your weapon and your hands with wind. Your blows reach one tile further.
A2|Y|With the Wind|money 12 28,spd 1|You sail and glide with your own wind. Once a year you use it to reach a place that has no road.|You brought medicine to a farm on a rock in the sea that no boat can reach in winter./You flew over the northern pass with a sail on your back, and were two days faster than on the road.
M|F|Lift Off|free 24 0 self !aloft|For two turns you stand on the air above the field. Fists and blades cannot reach you there, but ninjutsu can. Once in a fight.
@%Lightning|Fast, precise and good against armor. Strong against Earth, weak against Wind.|Currents
0|F|Conduct|always:conduct|Your lightning runs through water. When you hit an enemy who stands in water, it also hits every other enemy in the water within four tiles.
A1|F|Numb Hands|nin 16 26 one4 numb,seal ~Lightning|You hit an enemy up to four tiles away with a short shock. They move more slowly, and their ninjutsu and illusions are weaker for two turns.
A2|Y|Restart|money 12 28,int 1|With a small shock you make broken machines and old seals work again. Once a year people bring you theirs.|You repaired an old water pump, and a whole street has water again./Somebody brought you a clock that had stood still for forty years, and it is running now.
M|F|Call Lightning|nin 42 106 one6 crack !late ~Lightning|You call real lightning out of the sky onto an enemy up to six tiles away. No guard stops it. Your next turn comes later than usual.
@%Earth|Slow, heavy and good for shaping the ground. Strong against Water, weak against Lightning.|Shaping
0|F|Raise a Wall|buff 12 0 wall3 def|You raise the ground on three tiles up to three tiles away. It is too high to climb and blocks the view, and you get a shield. It stands for three turns, or until something heavy hits it. It works again after two turns.
A1|F|Shape the Ground|free 8 0 tile4 !raise|You raise a tile up to four tiles away by two levels, together with whoever stands on it. People on higher ground hit better. You can still act this turn. It works again after two turns.
A2|Y|Build|like 5,str 1|Once a year you raise walls, a road or a house out of the ground.|You raised a house for a family whose own had burned down./You built a road to the eastern farms in four days. The farmers had been asking for it for years.
M|F|Go Under|buff 22 0 self !under|You disappear into the ground, and no enemy can aim at you. On your next turn you come up next to the nearest enemy, and your next hit on them cannot miss. It works again after two turns.
@%Water|Flexible, and it changes the field for everybody. Strong against Fire, weak against Earth.|Tides
0|F|Flood the Ground|nin 10 12 burst4 soak !wet ~Water|You flood a tile up to four tiles away and those next to it. Enemies there are soaked, and the water stays for a while.
A1|F|Current|buff 14 0 self !current|You move the water that is already on the field. Every enemy who stands in water is pushed two tiles away from you, and cannot move on their next turn. It works again after two turns.
A2|Y|Bring Water|like 5|You find, clean and move water. Once a year you decide which fields get it first.|You brought water to the southern fields first, because it had not rained there for two months./You cleaned the old well, and people can drink from it again.
M|F|Mist|buff 34 0 self !mistall|Mist covers the whole field until the fight is over. Nobody can see further than four tiles, and only you find your way in it as if it were not there. Once in a fight.
@&Healer|Medical techniques, in a fight and in a hospital.|In a Fight|At Home
0|F|Emergency Treatment|heal 8 24 pal1|You close the wound of a teammate next to you. They get some health back, and stop bleeding.
A1|F|Extract Poison|free 6 0 pal3 !clean|You draw poison, cold and burns out of a teammate up to three tiles away. They are free of everything that hurts or slows them. You can still act this turn.
A2|F|Triage|heal 22 46 pal5|You see who will not last much longer, and treat a teammate up to five tiles away. It also works when they have been knocked out.
B1|Y|Work at the Hospital|like 3,con 1|Once a year you work at the hospital for a while.|You worked at the hospital for two months, and set the leg of a boy who can walk again./You worked nights at the hospital, and most of the time you sat with people who could not sleep.
B2|Y|Prevent an Illness|like 5,heal 10|Once a year you stop an illness before it spreads.|Four people in one street had the same cough. You closed the well that they shared, and nobody else fell ill./You made the whole village wash its hands for a month, and fewer people had a fever than last winter.
M|F|Save a Life|heal 40 160 pal2 !savelife|You bring back a teammate up to two tiles away, even if they have been knocked out, with nearly all of their health. It costs you a fifth of yours. Once in a fight.
@&Sealer|Writing seals that store, block or protect something.|In a Fight|At Home
0|F|Prepared Seal|free 8 0 tile5 !mine:seal|You put a seal on a free tile up to five tiles away. The first enemy who comes onto it or next to it cannot move on their next turn, and their ninjutsu and illusions are weaker. You can still act this turn. It works again after two turns.
A1|F|Catch in a Scroll|always:catchscroll|Once in a fight you catch a ninjutsu in a scroll. It does nothing to you, and your next ninjutsu is half as strong again.
A2|F|Chain Seals|always:chainseal|Your seals, wires and paper bombs on the ground also work on every other enemy within two tiles of the one who sets them off.
B1|Y|House Seal|guard 1,con 1|Once a year you renew the seals on your house. They tell you who enters, and assassins are found out much more often before they reach you or your family.|You drew the seals over every door again, and showed your family where they must not step./The seal on the window had changed its color. It had only been a cat this time.
B2|Y|Keep Something Safe|money 14 32|People pay you to seal things away for them. Once a year you decide whether you want to know what they are.|A widow gave you a small box to seal. You did not ask what was in it, and she paid you well./You sealed a letter for a councillor, and read it before. He is planning to leave the village.
M|F|Seal a Technique|nin 46 26 one2 seal !lockall|You close every point through which an enemy up to two tiles away releases chakra. They cannot use ninjutsu or illusions for the rest of the fight. Once in a fight.
@&Blade|Swords and other weapons.|Defense|Duels
0|F|Parry|always:parry|You turn a blow aside with your own weapon. One in four attacks with a fist or a weapon does nothing to you.
A1|F|Cut Free|free 4 0 pal3 !freeing|You cut through whatever holds a teammate up to three tiles away. They can move and act again. You can still act this turn.
A2|F|Disarm|tai 12 30 one1 wind,snap|You knock the weapon out of an enemy's hand. They hit less hard for a while, and a technique that they are preparing is stopped.
B1|Y|Settle by Duel|like 4,tai 1|Once a year you offer to settle a quarrel by a duel. It ends with the first scratch, and the loser accepts the result.|You fought a duel about a piece of land, and won. The other family has kept its word./You lost a duel about an insult, and apologized.
B2|F|First Cut|always:firstcut|The first time you hit an enemy with a fist or a weapon in a fight, a guard does not help them, and you do a third more damage.
M|F|Single Combat|free 16 0 one5 !duel|You challenge an enemy up to five tiles away. For three turns nobody except this enemy can hurt you, and nobody except you can hurt them. Once in a fight.
@&Fist|Grabbing, throwing and taking hits.|Throws|Endurance
0|F|Throw|tai 10 30 one1 push,rattle|You grab an enemy next to you and throw them back.
A1|F|Follow Up|always:pass|When you push or throw an enemy, a teammate who then stands next to them hits them at once.
A2|F|Human Shield|buff 8 0 one1 !screen|You hold an enemy next to you in front of yourself. The next attack on you hits them. It works again after two turns.
B1|Y|Training Group|bond 7,str 1|You train with others every morning. Once a year you look back on it together.|You and {n} ran up the hill every morning for a year. {n} was faster on most days./You and {n} trained every morning, and {n} has learned how to throw somebody who is twice as heavy.
B2|F|Take the Hit|buff 0 0 self !take|You do not dodge until your next turn, and remember every blow. Your next hit with a fist or a weapon is stronger by what you have suffered, up to about twice as strong.
M|F|Keep Standing|always:revive|Once in a fight, when you would be knocked out, you stay on your feet with a third of your health.
@&Trapper|Wires, paper bombs and prepared ground.|Wires|Preparation
0|F|Tripwire|free 4 0 tile4 !mine:wire|You stretch a wire over a free tile up to four tiles away. The first enemy who comes onto it or next to it falls, and cannot move on their next turn. You can still act this turn. It works again after two turns.
A1|F|Hidden Paper Bomb|free 10 0 tile4 !mine:bomb|You hide a paper bomb on a free tile up to four tiles away. It explodes as soon as an enemy comes onto it or next to it. You can still act this turn. It works again after two turns.
A2|F|Drop Net|buff 16 0 one4 !stop|You let a net fall on an enemy up to four tiles away. They lose their next turn. It works again after three turns.
B1|Y|Secure a House|guard 1,money 6 14|Once a year you put new traps around your home. Assassins are found out much more often before they reach you or your family.|You put new wires around your house, and showed your neighbors where they are./You secured your own house and four others in the street, and the people there paid you for it.
B2|F|Read the Ground|always:ground|You see where it is safe to step. Burning ground does not hurt you, and mud and water do not slow you down.
M|F|Choose the Battlefield|always:field|You have decided where the fight takes place. When it begins, three of your paper bombs lie hidden between you and the enemies.
@&Scout|Finding people and not being found.|Finding|Hiding
0|F|Look Ahead|always:ahead|You have gone ahead of your squad and seen who is waiting. You act before everybody else when a fight begins, and are told what each enemy is planning first.
A1|F|Mark a Target|free 4 0 one6 !paint|You throw paint at an enemy up to six tiles away. For three turns they cannot hide, and everybody hits them more easily. You can still act this turn.
A2|F|Call the Shot|buff 4 0 one9 !shot|You point at an enemy. The teammate who is nearest to them attacks at once, and cannot miss.
B1|Y|Draw a Map|money 10 24,int 1|Once a year you draw a map of a region, and decide who gets it.|You drew a map of the southern swamps, with a path that is not on any other map./You sold a map to the village. You left one house out of it, because the woman who lives there had asked you to.
B2|F|Out of Sight|free 10 0 self !vanish|You disappear between trees, rocks and people. No enemy can aim at you until your next turn. You can still act this turn. It works again after three turns.
M|F|Lead Them Past|always:late|You have led your squad here without a sound. When the fight begins, every enemy needs one more turn until they understand where you are.
@&Deceiver|Disguises, clones and false information.|Clones|People
0|F|Leave a Clone|free 10 0 tile3 !clonestep|You step to a free tile up to three tiles away and leave a clone in your place. The next attack on you hits it, and does nothing. You can still act this turn. It works again after two turns.
A1|F|Disguise a Teammate|buff 8 0 pal4 !ward|You make somebody else look like a teammate up to four tiles away. The next attack on them hits the wrong one, and does nothing. It works again after two turns.
A2|F|Exploding Clone|buff 16 0 self !double:boom|You leave a clone with a paper bomb inside it. The next enemy who attacks you hits the clone, and it explodes. It works again after two turns.
B1|Y|Spread a Rumor|like 3,int 1|Once a year you tell a story about somebody, and watch how far it gets.|You told one person that the new inspector could not be bribed. By the end of the month nobody tried it any more./You spread the rumor that the old bridge was about to fall down, and people stopped using it before it did.
B2|Y|Borrowed Voice|clan 5,like 2|You can write exactly like somebody you know well. Once a year you write a letter that prevents a quarrel.|You wrote an apology in the hand of a stubborn uncle. The other family has accepted it, and he has not said that it was not his./You wrote a letter that somebody should have written years ago, and the answer came the next morning.
M|Y|Undercover|money 26 54,int 2|Once a year you live in another village for some months, under a false name.|You sold fish in a foreign harbor for half a year, and know every guard there by name now./Under a false name you worked as a clerk in a foreign town, and copied the plans of its walls.
@&Summoner|Animals that you have a contract with.|Together|Friendship
0|F|Call an Animal|buff 20 0 self !animal|You call an animal that has a contract with you. It fights beside you. Once in a fight.
A1|F|Ride|buff 12 0 tile7 !fly|A large animal carries you to a free tile up to seven tiles away. A teammate next to you comes along. It works again after two turns.
A2|F|Joint Attack|tai 22 54 one3 crack|You and your animal attack an enemy up to three tiles away from two sides, so a guard does not help.
B1|Y|Visit the Animals|cha 1,con 1|Once a year you travel to the place where the animals live, and help them with something.|You helped to dig a new well at the place where the animals live./You lived among the animals for a month, and learned to understand the ones who do not speak.
B2|Y|Messenger|bond 9|Your animal finds anybody, even somebody who is hiding. Once a year you send it with a message.|Your animal took a letter to {n}, and came back with an answer on the same day./Your animal found {n} in the middle of a mission, and waited until the fight was over.
M|Y|Pass On the Contract|like 4,bond 12|Once a year you take somebody to the animals, so that they can decide what they think of them.|You took {n} to the animals. They asked questions for three days, and want to see {n} again./You took {n} to the animals again, and they still knew the name.
@&Teacher|Passing on what you know.|In the Squad|Pupils
0|Y|Private Lessons|bond 8,int 1|Once a year you teach somebody something that they cannot learn anywhere else.|You taught {n} something that is in no book, and {n} could do it after three weeks./{n} asked you to explain something from the beginning, and you understood it better yourself afterwards.
A1|F|Call Out|buff 4 0 pal6 !ward|You see an attack coming before it happens, and warn a teammate up to six tiles away. The next attack on them does nothing. It works again after two turns.
A2|F|Show How|buff 8 0 pal5 !combine|You show a teammate up to five tiles away how to do it. Their next technique does half as much damage again.
B1|Y|Difficult Pupil|like 5|Once a year you take on a child whom other teachers have given up on.|A girl whom two teachers had sent away trained with you for a year, and is allowed to take the exam now./A boy who had not spoken in class for a year spoke with you, and has joined a squad.
B2|Y|Exam Preparation|like 3,int 1|Once a year you prepare somebody for an exam.|You prepared three children for the exam. Two of them passed, and the third one wants to try again with you./You prepared a man of forty for the exam that he had missed as a boy, and he passed.
M|Y|Found a School|like 9,money 14 30|You run a school of your own. Once a year you decide what it teaches.|Your school has eleven pupils now, and one of them is older than you./Your school taught swimming this year, because two children had nearly drowned in the river.
@&Speaker|Talking to people, on the council and in a fight.|In a Fight|In the Village
0|Y|Speak for Somebody|bond 9,like 2|Once a year you speak at the council for somebody who cannot do it themselves.|You spoke at the council for {n}, and the accusation was dropped./You asked the council to give {n} a better post, and they will decide in spring.
A1|F|Offer Terms|buff 0 0 one6 !terms|You offer a wounded enemy a way out. If they have less than a third of their health left, they may put down their weapon and leave the fight. It works again after two turns.
A2|F|Give Courage|buff 10 0 self !courage|You talk to your whole squad at once. Everybody gets their Composure back and a small shield, and loses all fear. It works again after three turns.
B1|Y|Pass On a Favor|clan 4,like 2|People owe you favors. Once a year you ask one of them to help somebody else instead of you.|A carpenter who owed you something built a bed for an orphan./You asked a ship's captain to take a sick woman to her sister, and he did it without taking money.
B2|Y|Settle a Quarrel|like 5|Once a year you bring two people to one table.|You brought two brothers to one table who had not agreed about their father's house. They will live in it together./You got two neighbors to talk about a tree on the border between their gardens, and it stays.
M|Y|Council Seat|like 10,int 1|You speak at the council like somebody who belongs there. Once a year you propose something, and it is voted on.|Your proposal to light the streets was accepted by one vote./Your proposal to lower the toll was turned down, and you will bring it again next year.
@&Trader|Money, goods and contacts in other countries.|Abroad|At Home
0|Y|Buy Abroad|money 8 20|Once a year you buy goods abroad that nobody sells in your village.|You brought home two carts of salt, and sold them in a week./You bought glasses in a foreign city, and many old people in the village can read again.
A1|Y|Local Contact|money 10 22,int 1|You know somebody in every large town. Once a year you visit them.|Your contact in the capital knew about the new toll before it was decided./An innkeeper whom you know told you which bandits are paid by whom.
A2|Y|Pay a Ransom|like 6|Once a year you buy the freedom of somebody whom the village cannot get back in another way.|You bought a woman free who had been held for eight months, and walked home with her./You bargained for a prisoner for four days, and got him for half of what they had wanted.
B1|Y|Open a Shop|money 20 46|You own a shop. Once a year you decide what it sells.|Your shop sold lamps this year, and you have none left./Your shop sold hats. Not many people wanted one, and you know better now what they need.
B2|Y|Lend Money|bond 7,money 6 18|Once a year you lend money to somebody who needs it.|You lent {n} money for a roof, and got it back in small coins./You lent {n} money, and were paid back a year early.
M|Y|Village Treasurer|like 6,money 20 42|Once a year you divide the money of the village between food, defense and schools.|You gave more to the schools this year, and the general has complained about it./You kept something back for a bad harvest, and it was needed.
@&Smith|Weapons, armor and tools.|Weapons|Tools
0|F|Forge a Weapon|always:forged|You fight with a weapon that you have made for your own hand. Your hits with fists and weapons do a tenth more damage.
A1|F|Repair|always:meal|You have repaired everybody's armor before the fight. Everybody on your side begins with a shield, and is harder to shake.
A2|Y|Sharpen for a Friend|bond 8|Once a year you sharpen a blade that belongs to somebody else.|You sharpened the knife of {n}, and {n} would not use another one any more./You worked on the sword of {n} for three evenings, until the last notch was gone.
B1|Y|Fitted Equipment|money 12 28|Once a year you make equipment for one person, and measure everything twice.|You made a glove for a man with four fingers, and he can hold a sword again./You made light armor for a woman who has to climb.
B2|Y|Take Something Apart|int 2|Once a year you take a foreign tool apart until you could build it yourself.|You took a foreign lock apart, and can open any lock of this kind now./You took a music box apart, and built a second one.
M|F|Masterpiece|always:masterpiece|Once in your life you make a weapon like no other. Your hits with fists and weapons do a sixth more damage, and go through a guard.
@&Archivist|Reports, history and research.|In the Field|In the Archive
0|F|Read the File|always:file|You have read what the village knows about the strongest enemy. They have a harder time hitting you for the whole fight.
A1|F|Known Weakness|free 6 0 one6 !weak|You tell your squad where an enemy up to six tiles away is weak. Their guard is gone, and their defense is weaker for two turns. You can still act this turn. It works again after two turns.
A2|F|Compare Notes|always:notes|You know how people fight who were trained like them. The first technique that each enemy uses against you misses.
B1|Y|Research|int 2|Once a year you look into something that happened long ago.|You found out who had really built the old wall. It was the prisoners, and their names are on the back of a bill./You looked for a village that is on no map any more, and found its foundations.
B2|Y|Write a Report|like 4,int 1|Once a year you write down what you know, so that others can use it.|A squad came home because they had read your report about the ford./You wrote a report about snakes, and the hospital uses it.
M|Y|Restricted Files|copy|You may read files that are closed to others. Once a year you study a technique from them, and somebody writes down what you read.|You spent a week with a file that had been closed for fifty years./You studied a file that you were not allowed to copy, and learned the most important page by heart.
@&Artist|Painting, music, theater and writing.|Ink and Paper|Stage and Book
0|Y|Create a Work|like 4,money 6 20|Once a year you make a picture, a play or a song about something that has happened.|You wrote a song about the flood, and people sing it when it rains./You painted the market, and everybody who works there wants to see whether they are in the picture.
A1|F|Ink Drawing|buff 18 0 self !ink|You paint an animal that comes off the paper and fights for you. Once in a fight.
A2|Y|Quick Sketch|like 3,int 1|Once a year you draw somebody who has escaped, from memory.|A thief was recognized in another town because of your drawing./You drew a face from the description of three witnesses, and the guard knew the man.
B1|Y|Portrait|bond 10|Once a year you paint somebody.|You painted {n}. {n} has hung the picture above the door./You painted {n} together with the family, and everybody had to sit still for four evenings.
B2|Y|Hidden Message|int 2|Once a year you put a message into a work that only one person understands.|You hid a warning in the pattern of a carpet. The right person understood it, and left the city in time./You hid the name of a traitor in a play, and the right person was in the second row.
M|Y|Change Opinions|like 10|Once a year you show a work that changes what people think.|Your play about the war was shown nine times, and the council has begun to talk about pensions for the wounded./The council wanted to forbid your picture. By then half the village had seen it.
@&Grower|Fields, herbs and poisons.|Herbs|Land
0|Y|Herb Garden|heal 12,money 6 14|You grow herbs. Once a year you decide what is made from them.|You made cough syrup from your herbs, and it helped you through the winter./The mint grew better than everything else, and you sold it.
A1|F|Sleeping Smoke|buff 26 0 self !sleep|You burn herbs, and every enemy within two tiles of you falls asleep and loses the next turn. Once in a fight.
A2|F|Fast Vines|nin 14 12 burst4 !root|You throw seeds that grow at once on a tile up to four tiles away and those next to it. Enemies there cannot move on their next turn.
B1|Y|Farm|money 16 36|You own a farm that feeds your family. Once a year you bring in the harvest.|The harvest was good. A family who had nowhere to go helped with it, and has stayed./Hail destroyed the cabbages, and the pumpkins made up for it.
B2|Y|Plant a Tree|bond 6,like 2|Once a year you plant a tree for somebody.|You planted a cherry tree for {n}. It will have fruit in six years./You planted a tree for {n} at the place where you had met.
M|Y|Feed the Village|like 10|Your stores are full. Once a year you decide what happens to them.|You gave a third of your stores away in a bad spring, and nobody in your street went hungry./You traded your rice for seed, and gave it to everybody who had a field.
@&Monk|Temple training, calm and faith.|In a Fight|In the Village
0|F|Restore Calm|free 6 0 pal4 !calm|You help a teammate up to four tiles away to concentrate. They get their Composure back, and no illusion holds them any more. You can still act this turn.
A1|F|Stand Between|buff 12 0 pal4 !ward2|You step in front of a teammate up to four tiles away for a moment. The next two attacks on them do nothing. It works again after three turns.
A2|F|Steady Mind|always:mind|Illusions do nothing to you.
B1|Y|Care for the Dying|like 3,con 1|Once a year you stay with people in their last days.|You sat with an old woman for nine days. She wanted her garden to be watered, and you do it now./You sat with a man who had once been your enemy, until he died.
B2|Y|Fasting|con 1,int 1|Once a year you live at the temple for a while and eat simply.|You swept the steps of the temple for a month, and know now who comes there in the evening, and why./You lived at the temple for a month, and learned to sit still for a whole day.
M|Y|End a Feud|clan 8,like 5|Once a year you work on ending an old feud between two families.|Two families who had been enemies for sixty years came to the same funeral, because you had asked them to./You found the letter with which the feud had begun. It had been read out wrong.
`;
