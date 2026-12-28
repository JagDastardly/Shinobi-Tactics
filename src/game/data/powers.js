/* What a family of your own is special for. A bloodline has three parts, and each of them can be combined with each of the others:
     SPECIALTY  what it can do. Four steps of a tree and the names of its own techniques     POWERS, one block each
     CALLING    what the family uses it for. Two steps for a fight and two for the year       CALLINGS
     PRICE      what it asks for                                                              data/blood.js PRICES
   Out of the three comes a tree like the one every old clan has (treeText, clans/founding.js), so nothing here needs a rule of its own.
     = kind | id | short name | what it does, as in "It ..." | usual price | who in the story can do something like it | picture | its techniques, as Name@shape, one for each time it grows
     and then the steps, in the form of data/trees.js. ~* is the chakra release of the clan */
export const POWER_TEXT = `
=dojutsu|read|Read Movement|sees what a body is about to do|sight|eye 0 0 1|Caught Mid-Step@one3/Three Openings@one2/Every Opening@ring2
0|F|Small Movements|always:parry|You see how the muscles move before a blow comes. One in four attacks with a fist or a weapon does nothing to you.
A1|F|Early Answer|free 6 0 self !trap|You see an attack coming and wait for it. If an enemy next to you attacks you before your next turn, you hit them first, and hard. You can still act this turn. It works again after two turns.
A2|F|Watch Everybody|free 24 0 self !readall|You see what every enemy is going to do. For two turns each of their attacks on you has only half of its chance to hit, and you are told what they have planned. Once in a fight.
M|F|The Open Side|tai 24 82 one2 crack,first|You strike where the guard will be open in a moment. A guard does not help, and it is strongest against somebody whose Composure is still whole.
=dojutsu|pierce|See Through|sees through walls, and sees chakra|strain|paleeye 0 0 1|Thin Line@one6/Straight Through@line5/Nothing Between@line6
0|F|No Walls|always:track|You see through mist, smoke and walls. Enemies cannot avoid your attacks by hiding, or by slipping away at the last moment.
A1|F|Find the Crack|free 6 0 one6 !weak|You tell your squad where an enemy up to six tiles away is weak. Their guard is gone, and their defense is weaker for two turns. You can still act this turn. It works again after two turns.
A2|F|Point Them Out|buff 14 0 self !mark|You tell your squad where everybody is. The next hit on each enemy within five tiles cannot miss.
M|F|Through the Wall|nin 34 68 one6 crack !far|Your chakra goes where your eyes go. You hit an enemy up to six tiles away, and a guard or a wall in between does not help.
=dojutsu|bind|Bind the Mind|holds whoever meets your eyes|sight|redeye 0 0 1|Heavy Limbs@one4/Closed Door@one5/A Room without Doors@burst5
0|F|Held Gaze|gen 22 0 one4 !stop|Whoever meets your eyes cannot move. An enemy up to four tiles away loses their next turn. It works again after three turns.
A1|F|Heavy Eyes|gen 14 20 one5 fear|An enemy up to five tiles away feels weak under your gaze, and hits softer for two turns.
A2|F|Do Not Move|gen 30 0 burst4 !root|You look at a tile up to four tiles away. Enemies there and next to it cannot move on their next turn.
M|F|All Eyes on You|gen 42 0 burst4 !stop3|Everybody on a tile up to four tiles away and next to it has to look at you. They lose their next turn. It works again after four turns.
=dojutsu|burn|Burning Gaze|sets fire to whatever it looks at|sight|eye 0 -14 .7 / flame 0 16 .7|First Spark@one4/White Flame@one5/Fire without Smoke@burst5
0|F|Catch Fire|nin 18 34 one4 burn|You look at an enemy up to four tiles away, and their clothes catch fire.
A1|F|Burning Ground|nin 14 24 burst4 burn !blaze|You set a tile up to four tiles away and those next to it on fire. The ground burns for a while, and hurts everybody who stands on it.
A2|F|Behind the Smoke|free 10 0 burst4 !smoke|You burn wet leaves on a tile up to four tiles away. The smoke covers it and those next to it, and hides whoever stands in it. You can still act this turn. It works again after two turns.
M|F|Fire That Stays|nin 44 76 one5 burn,sunder|A fire that water does not put out. It burns an enemy up to five tiles away and eats through armor.
=dojutsu|copy|Copy|copies techniques that are done in front of you|strain|mirror 0 0 1|Same Hand@one3/Same Moment@one5/The Better Copy@burst4
0|F|Do the Same|nin 20 8 one5 !copy|You use the last ninjutsu or taijutsu that an enemy has used in this fight against an enemy up to five tiles away. It works again after four turns.
A1|Y|Watch a Lesson|nin 1,copy|Once a year you watch people from another family train, and learn a technique from them if you can.|You watched another family train from the top of a wall. They let you, because you had asked./A traveling shinobi showed you a technique once, and laughed when you could do it.
A2|F|Mirror Image|always:mirrorhalf|You copy the first ninjutsu that would hit you in a fight while it is still in the air. It hits whoever used it with half of its strength, and does nothing to you.
M|F|Yours and Theirs|free 14 0 self !two|You can use two techniques in this turn, one with each hand. On your next turn you cannot use any. It works again after four turns.
=dojutsu|warp|Step Away|takes you to another place in a moment|sight|swap 0 0 1|Half a Step@one4/From Behind@one6/Cut Space@burst5
0|F|Another Place|free 12 0 tile6 !blink|You disappear, and stand on any free tile up to six tiles away. You can still act this turn. It works again after two turns.
A1|F|Not Quite There|buff 12 0 self !decoy|A part of you is somewhere else. The next attack on you goes through you, and does nothing. It works again after two turns.
A2|F|Take Them Along|nin 12 0 pal4 !fetch|You bring a teammate up to four tiles away to your side. It also works when they are held or have been knocked out.
M|F|A Piece of Space|nin 44 80 one5 crack,sunder|You move a small piece of space, together with whatever is in it. An enemy up to five tiles away is hit, and neither a guard nor armor helps.
=dojutsu|gravity|Push and Pull|pushes and pulls whatever is in front of you|chakra|orb 0 0 1|Push@one4/Pull@one5/Heavier Than Stone@burst5
0|F|Push Away|nin 16 56 one4 push|You push an enemy up to four tiles away with nothing but your eyes, and they fly back.
A1|F|Come Here|nin 16 54 one5 pull|You pull an enemy up to five tiles away toward you.
A2|F|Heavy Ground|nin 26 50 burst4 !root|Everything on a tile up to four tiles away and those next to it becomes heavy. Enemies there cannot move on their next turn. Teammates are not hurt.
M|F|Everything Away|nin 42 88 ring3 push,rattle !spare|You push in every direction at once. All enemies within three tiles are hit and thrown back. Teammates are not hurt.
=dojutsu|sever|Sever Chakra|cuts off the chakra of a body without touching it|strain|chain 0 -4 .8 / no 0 0 .5|Cut Thread@one4/Empty Channel@one4/The Last Thread@burst4
0|F|Cut the Flow|nin 14 66 one4 seal|You cut a stream of chakra in a body up to four tiles away. The ninjutsu and illusions of that enemy are weaker for two turns.
A1|F|Lost Seal|nin 14 66 one5 snap|You cut the chakra of an enemy up to five tiles away while they form a technique, and it falls apart.
A2|F|Running Dry|nin 14 64 one4 leech|The chakra of an enemy up to four tiles away runs out of them, and some of it comes to you.
M|F|Close Every Channel|nin 34 96 one3 seal !lockall|You close every point where an enemy up to three tiles away releases chakra. They cannot use ninjutsu or illusions for the rest of the fight. Once in a fight.
=dojutsu|foresee|Foresight|shows you the next few seconds|sight|glass 0 0 1|Already Here@one4/Where You Will Be@one5/The Only Way Out@burst5
0|F|A Moment Early|always:ahead|You have seen the beginning of the fight before it happens. You act before everybody else, and are told what each enemy is planning first.
A1|F|Already Gone|free 14 0 self !decoy|You know where the next attack will land, and are not there. It does nothing to you. You can still act this turn. It works again after three turns.
A2|F|Look Out|free 12 0 pal3 !ward|You call out to a teammate up to three tiles away, a moment before it happens. The next attack on them does nothing. You can still act this turn. It works again after three turns.
M|F|Two Turns Ahead|free 26 0 self !fast|Once in a fight no enemy can aim at you for two rounds, because you have already seen it. They can only hit you with a technique that covers an area.
=dojutsu|command|Command|gives an order that a body has to follow|health|lips 0 0 1|Stop@one4/Kneel@one4/Drop Everything@burst5
0|F|Stand Still|gen 22 0 one3 !stop|You give an order to an enemy up to three tiles away. They stand still and lose their next turn. It works again after three turns.
A1|F|Put It Down|gen 14 18 one4 wind,fear|An enemy up to four tiles away lets go of the weapon. They hit softer for two turns, with everything they have.
A2|F|Against Your Own|gen 26 0 one4 !wrong|You tell an enemy up to four tiles away who the enemy is. On their next turn they attack their own people. It works again after three turns.
M|F|All of You|gen 46 0 burst5 !stop3|You give one order to everybody on a tile up to five tiles away and those next to it. They lose their next turn. It works again after four turns.
=release|crush|Crush|falls on people with its whole weight|chakra|rock 0 0 1|Falling Stone@one4/Two Walls@one4/Buried@burst5
0|F|Falling Weight|nin 16 32 one4 rattle ~*|You let your release fall on an enemy up to four tiles away. It costs them much of their Composure.
A1|F|Break the Guard|nin 20 42 one4 crack,sunder ~*|You press until something gives way. A guard does not help an enemy up to four tiles away, and their armor cracks.
A2|F|From Above|nin 30 38 burst5 rattle ~*|It comes down on a tile up to five tiles away and those next to it.
M|F|All of the Weight|nin 0 62 burst4 rattle !all ~*|You use all of your chakra in one attack. The more you had, the harder it hits. For the rest of the fight you get none back.
=release|corrode|Corrode|eats through whatever it lands on|chakra|drop:o 0 0 1|Slow Drop@one4/Eaten Through@one4/Nothing Left@burst5
0|F|It Eats|nin 16 32 one4 poison ~*|Your release sticks to an enemy up to four tiles away, and does more damage every turn until it is treated.
A1|F|Holes in the Armor|nin 18 40 one4 sunder,bleed ~*|It eats through the armor of an enemy up to four tiles away, and through the skin below.
A2|F|Bad Air|nin 24 26 burst4 poison !fog ~*|A cloud covers a tile up to four tiles away and those next to it. Whoever breathes it is poisoned, and the cloud stays for a while.
M|F|Down to the Bone|nin 42 58 burst4 poison,sunder ~*|It covers a tile up to four tiles away and those next to it. Armor is of no use, and whoever was in it is poisoned.
=release|freeze|Enclose|closes around people and holds them|chakra|cube 0 0 1|Caught Foot@one4/Up to the Neck@one4/Closed In@burst5
0|F|Caught Feet|nin 14 16 one4 !root2 ~*|Your release closes around the feet of an enemy up to four tiles away. They cannot move for two turns, but they can still attack.
A1|F|Close Around Them|nin 28 26 burst4 !root ~*|It grows around a tile up to four tiles away and those next to it. Enemies there cannot move on their next turn. Teammates are not hurt.
A2|F|Squeeze|nin 26 60 one4 crack !finish ~*|You press together what is holding an enemy up to four tiles away. It only works on somebody who is held or cannot move. You cannot attack on your next turn.
M|F|No Way Out|nin 44 30 burst4 !stop3 ~*|It closes over a tile up to four tiles away and those next to it. Everybody in it loses their next turn. It works again after five turns.
=release|shield|Shield|makes walls for you and for others|chakra|wall 0 0 1|Pushed Back@one2/Moving Wall@line4/Walls on Every Side@ring2
0|F|In Front of You|buff 14 0 wall3 def|Your release rises as a wall that is three tiles wide, up to three tiles away. It is too high to climb and blocks the view, and you get a shield. It stands for three turns, or until something heavy hits it. It works again after two turns.
A1|F|Sent Back|always:mirrorhalf|The first ninjutsu that would hit you in a fight is thrown back, and hits whoever used it with half of its strength.
A2|F|Around Somebody Else|buff 30 0 pal6 !ward|You close your wall around yourself or a teammate up to six tiles away. It stops the next attack. It works again after four turns.
M|F|Nobody Falls Today|always:saver|Once in a fight, when an attack would knock out a teammate up to three tiles away, your wall takes it, and you hold the wall. It does half the damage to you.
=release|shapes|Living Shapes|takes the shape of animals that move by themselves|chakra|bird 0 0 1|Small Birds@one5/The Hunter@line5/The Whole Herd@burst5
0|F|A Figure like You|buff 14 0 self !decoy|You form a figure that looks like you. The next attack on you hits it, and does nothing. It works again after two turns.
A1|F|An Animal of It|buff 28 0 self !helper:Your_animal;0.5|You form an animal from your release. It fights for you. Once in a fight.
A2|F|Long Hands|nin 18 28 one5 pull ~*|Hands of your release take hold of an enemy up to five tiles away and drag them to you.
M|F|The Large One|buff 42 0 self !helper:The_large_one;0.56;1;1|You form something as tall as a house. It fights for you, and when it is destroyed, it bursts and hurts every enemy next to it. Once in a fight.
=release|ground|Shape the Ground|changes the ground that people fight on|chakra|mount 0 0 1|Loose Ground@one4/Open Ground@line5/The Ground Itself@burst5
0|F|Lift the Ground|free 8 0 tile4 !raise|You raise a tile up to four tiles away by two levels, together with whoever stands on it. People on higher ground hit better. You can still act this turn. It works again after two turns.
A1|F|Soft Ground|nin 14 50 burst4 rattle !mud|A tile up to four tiles away and those next to it become soft, and whoever stands there sinks in. It slows down everybody who walks through it, until the fight is over.
A2|F|Know Every Step|always:ground|You know the ground that you have made. Burning ground does not hurt you, and mud and water do not slow you down.
M|F|No Firm Ground|nin 36 46 field !swamp|The whole field gives way. No enemy can move on the next turn, and the ground stays soft until the fight is over. Once in a fight.
=body|blade|Living Weapons|grows weapons out of the body|health|bone 0 0 1|Bare Edge@one1/Ten Points@cone2/The Whole Body@ring2
0|F|Grow a Blade|tai 6 72 one1 bleed|A blade grows out of your hand. You cut an enemy next to you, and the wound goes on bleeding.
A1|F|Throw Splinters|tai 12 64 cone3 bleed|You throw a handful of sharp pieces of yourself at everybody in front of you, up to three tiles away.
A2|F|Points Outward|free 10 0 self !thorns|Points grow on every side of you. For two turns, whoever attacks you from the next tile is cut, and nobody can pin you. You can still act this turn. It works again after three turns.
M|F|Every Edge|tai 30 110 ring2 bleed,crack !spare|You turn once, with everything that your body can grow. All enemies within two tiles are cut, and a guard does not help. Teammates are not hurt.
=body|harden|Hard Skin|makes the skin too hard to cut|health|armor 0 0 1|Stone Fist@one1/Shoulder First@line3/Like a Wall Falling@ring1
0|F|Too Hard to Cut|free 8 0 self !hardskin|Your skin gets hard. Until your next turn, fists and weapons do not hurt you. You can still act this turn. It works again after three turns.
A1|F|Heavy Fist|tai 11 64 one1 sunder|You hit an enemy next to you with a fist as hard as stone, and their armor cracks.
A2|F|Stand Firm|always:rooted|Nobody can push, pull or pin you.
M|F|Harder Still|free 18 0 self !hardskin3|Your skin stays hard for three turns, and fists and weapons do not hurt you in that time. You also get a shield against everything else. Once in a fight.
=body|surge|Surge|makes the body much faster|health|run 0 0 1 / fast -30 0 .5|One Breath@dash3/Three Steps@dash4/Nobody Saw It@dash5
0|F|Run Past Them|tai 7 47 dash3 !pass|You hit an enemy up to three tiles away while you run past them, and stop behind them.
A1|F|Quick Hands|tai 10 58 one1 flurry|You hit an enemy next to you three times before they can lift an arm.
A2|F|Never Stand Still|always:hitmove|After every hit with your body or a weapon you can move one more tile.
M|F|Already Past You|free 26 0 self !fast|Once in a fight no enemy can aim at you for two rounds. They can only hit you with a technique that covers an area.
=body|regrow|Regrow|closes wounds quickly|health|heart 0 0 1|Warm Hands@one1/Closed Wound@self/Whole Again@self
0|F|Wounds That Close|always:guardheal|When you guard, some of your health comes back, and a little for each teammate who stands next to you.
A1|F|Share Your Blood|buff 8 0 pal1 !givelife|You give a teammate next to you some of your own health. They get more than you lose.
A2|F|Out of the Blood|free 6 0 pal3 !clean|You draw poison, cold and burns out of a teammate up to three tiles away. They are free of everything that hurts or slows them. You can still act this turn.
M|F|Get Up Again|always:revive|Once in a fight, when you would be knocked out, you stand up again with a third of your health.
=body|grow|Giant|makes the body as large as it needs to be|strain|lift 0 0 1.1|Long Arm@one2/One Step@one3/Under the Heel@burst3
0|F|A Longer Arm|tai 10 68 one2 crack|One of your arms grows. You hit an enemy up to two tiles away, and a guard does not stop it.
A1|F|Full Height|free 24 0 self !grow|Your whole body grows for two turns. You hit harder, get a shield, and nobody can push you. You can still act this turn. It works again after four turns.
A2|F|Stamp|tai 20 58 ring2 rattle !root !spare|You stamp on the ground so hard that enemies within two tiles fall down. They cannot move on their next turn. Teammates are not hurt.
M|F|Straight Ahead|tai 30 102 line5 push,crack|You run in a straight line for up to five tiles, as large as a house. Everybody in your way is hit and pushed aside.
=body|loose|Loose Body|can turn to water, smoke or sand|weak|ripple 0 0 1|Around the Guard@one2/Into the Lungs@one3/Everywhere at Once@ring3
0|F|Nothing to Hit|always:firsthit|Your body comes apart where somebody hits you. The first attack on you in every fight does nothing.
A1|F|Go Through|tai 10 54 dash3 !pass|You go through an enemy up to three tiles away, hurt them from the inside, and come together behind them.
A2|F|Nothing to Hold|always:rooted|Nobody can push, pull or pin you, because there is nothing to hold.
M|F|Around All of Them|nin 38 68 ring3 blind,rattle !spare|You come apart completely. Enemies within three tiles cannot see or breathe well, and are hurt. Teammates are not hurt.
=body|beast|Wild Blood|has something of an animal in it|temper|paw 0 0 1|Claws@one1/Teeth@one1/The Whole Animal@dash4
0|F|Use Your Claws|tai 8 32 one1 flurry|You hit an enemy next to you three times, faster than a person can.
A1|F|Follow the Scent|always:track|You can smell where everybody is. Enemies cannot avoid your attacks by hiding in mist or by slipping away at the last moment.
A2|F|Blood in the Air|always:blood|You smell blood. Your attacks on an enemy who is bleeding do a fifth more damage and cannot be dodged by slipping away.
M|F|Let It Out|free 26 0 self !change|For three turns you are more animal than person. You hit harder, move further, and whoever attacks you with a fist or a blade is hurt. Once in a fight.
=sensory|track|Track|finds anybody within a day's walk|strain|aim 0 0 1|Found You@one6/Behind the Wall@one6/Wherever You Go@burst6
0|F|Where They Are|always:track|You feel where everybody is. Enemies cannot avoid your attacks by hiding in mist or by slipping away at the last moment.
A1|F|A Mark on Them|nin 8 22 one6 mark|You leave a bit of your chakra on an enemy up to six tiles away. The next hit on them cannot miss, and is harder.
A2|F|Known by Their Steps|always:notes|You can tell how somebody was trained from the way they walk. The first technique that each enemy uses against you misses.
M|F|Nowhere to Run|gen 28 72 one6 finish !far|You find the place where an enemy up to six tiles away is already hurt. It is much stronger against somebody below a third of their health, and a wall in between does not help.
=sensory|invade|Enter a Mind|enters a mind and turns it around|strain|mind 0 0 1|First Doubt@one4/Someone Else's Voice@one5/All Their Fears@burst5
0|F|Behind Their Eyes|gen 26 0 one4 !control|You send your mind into an enemy up to four tiles away. On their next turn they attack one of their own people, and until then you cannot act. It works again after three turns.
A1|F|An Old Fear|gen 22 0 one4 !memory|An enemy sees what they fear most and loses their next turn. If they had lost their Composure already, they run away from the fight, unless they are the leader.
A2|F|Nobody Is Here|gen 14 0 one5 !unseen,free|An enemy cannot see you until you attack somebody. They cannot aim at you, but others still can. You can still act this turn.
M|F|Through All of Them|free 26 0 self !everyone|Your next illusion works on every enemy on the field. Once in a fight.
=sensory|drain|Drain|draws chakra from whoever you touch|strain|hand 0 6 .9 / whirl 0 -20 .5|Cold Hand@one1/Empty Hands@one2/The Last Drop@ring2
0|F|Take a Little|nin 6 62 one1 leech,drain,seal|You touch an enemy next to you. You take some of their chakra, and a third of what they lose comes to you as health. Their ninjutsu and illusions are weaker for two turns.
A1|F|Take Their Strength|always:sip|Some of the strength of whoever you hit becomes yours. Every hit gives you a little health back, whatever you hit them with.
A2|F|From a Distance|nin 12 66 one4 leech,seal|You draw the chakra out of an enemy up to four tiles away. Their ninjutsu and illusions are weaker for two turns.
M|F|Take from Everybody|nin 26 110 ring3 leech,drain,seal !spare|You draw strength from every enemy within three tiles at once, and their ninjutsu and illusions are weaker for two turns. Teammates are not hurt.
=sensory|warp|Mislead|makes people doubt what they see|strain|mask 0 0 1|Wrong Side@one5/Which of You@one5/Nothing Is True@burst5
0|F|A Danger That Is Not There|gen 8 0 tile5 !false,free|You make enemies believe that a tile and those next to it are dangerous. For two rounds they walk around them. You can still act this turn.
A1|F|Blurred|gen 14 18 one5 blind|An enemy up to five tiles away sees you in three places, and misses much more often for two turns.
A2|F|The One on the Left|buff 14 0 self !decoy|The next attack on you hits the one of you who is not there, and does nothing. It works again after two turns.
M|F|Nobody Is Sure|gen 44 24 field blind,fear !spare|Every enemy on the field doubts what they see. They miss more often and hit softer for two turns. Teammates are not hurt. Once in a fight.
=sensory|feel|Read Feelings|feels what other people feel|temper|bubble 0 -8 .8 / heart 0 -10 .4|Their Worry@one5/Their Grief@one5/What Everybody Feels@burst5
0|F|Bad Intentions|always:ahead|You feel it when people want to hurt you. You act before everybody else when a fight begins, and are told what each enemy is planning first.
A1|F|Calm Somebody|free 6 0 pal4 !calm|You take the fear from a teammate up to four tiles away. They get their Composure back, and no illusion holds them anymore. You can still act this turn.
A2|F|Say What They Feel|buff 0 0 one6 !terms|You tell a wounded enemy what they are thinking. If they have less than a third of their health left, they may put down their weapon and leave the fight. It works again after two turns.
M|F|Give It Back|gen 44 30 field fear,rattle !spare|Every enemy feels at once how afraid all the others are. They hit softer for two turns and lose Composure. Teammates are not hurt. Once in a fight.
=sensory|voice|Voice|works through sounds and songs|strain|note 0 0 1|Low Note@one5/High Note@cone4/The Second Verse@burst5
0|F|A Strange Note|gen 14 24 one5 numb|A note goes through an enemy up to five tiles away. Their Composure does not come back for two turns, and they move less.
A1|F|Ringing Ears|gen 20 20 cone4 blind,rattle|You scream. Everybody in front of you, up to four tiles away, loses Composure and sees badly for two turns.
A2|F|Sing for Them|buff 10 0 self !courage|You sing for your whole squad. Everybody gets their Composure back and a small shield, and loses all fear. It works again after three turns.
M|F|The Song of the Family|gen 44 0 burst5 !stop3|Everybody on a tile up to five tiles away and those next to it has to listen until the song is over. They lose their next turn. It works again after four turns.
=bond|swarm|Swarm|lives with hundreds of small animals|chakra|bugs 0 0 1|A Few of Them@one5/Half of Them@one5/All of Them@burst5
0|F|Send a Few|nin 13 30 one4 poison|Some of your animals bite an enemy up to four tiles away, and it gets worse every turn until it is treated.
A1|F|One on Their Back|nin 6 18 one6 mark|A single animal sits on an enemy up to six tiles away. The next hit on them cannot miss, and is harder.
A2|F|A Wall of Wings|buff 18 0 pal3 !ward|The swarm gathers in front of you or a teammate up to three tiles away. It stops the next attack. It works again after two turns.
M|F|Empty the Nest|nin 38 50 ring3 poison !root|All of them come out at once. Every enemy within three tiles is poisoned and cannot move on the next turn. Teammates are not hurt.
=bond|partner|Animal Partner|grows up together with an animal|chakra|wolf 0 0 1|From Two Sides@one2/In One Jump@dash3/As One@line5
0|F|At Your Side|buff 20 0 self !helper:Your_partner;0.38;0.75|Your partner fights beside you. Once in a fight.
A1|F|Both at Once|tai 22 54 dash3 rattle !both|You and your partner, or a teammate, run at an enemy from two sides. It only works if one of them is within three tiles of the enemy, who then loses the next turn.
A2|F|A Better Nose|always:track|Your partner tells you where everybody is. Enemies cannot avoid your attacks by hiding in mist or by slipping away at the last moment.
M|F|One Animal|free 34 0 self !asone|You and your partner become one animal for three turns. You act twice in this turn, and all of your hits are harder. You cannot use ninjutsu or genjutsu in that time. Once in a fight.
=bond|second|Second Self|shares its body with somebody else|temper|shade -12 0 .8 / shade:d 14 0 .8|The Other Hand@one2/The Other Voice@one4/The Other One@dash4
0|F|Eyes in the Back|always:firsthit|Somebody lives in you, and is always awake. They stop the first attack on you in every fight.
A1|F|Two Pairs of Hands|free 14 0 self !two|Both of you act. You can use two techniques in this turn. On your next turn you cannot use any. It works again after four turns.
A2|F|One of You Is Awake|always:mind|Illusions do nothing to you, because the other one notices them.
M|F|Let Them Out|buff 40 0 self !helper:The_other_one;0.6|The other one leaves your body and fights beside you. Once in a fight.
=bond|plants|Plants|carries seeds that grow when it wants|weak|vine 0 0 1|Thorn@one4/Roots@one4/Overgrown@burst5
0|F|Throw a Seed|nin 14 18 one4 !root|A seed opens at the feet of an enemy up to four tiles away. They cannot move on their next turn.
A1|F|Long Vines|nin 16 22 one5 pull|Vines take hold of an enemy up to five tiles away and drag them to you.
A2|F|Healing Leaves|heal 18 44 pal2|You put leaves on the wounds of a teammate up to two tiles away. They get back a large part of their health.
M|F|A Garden in a Moment|nin 40 44 burst5 !wood|Everything grows at once on a tile up to five tiles away and those next to it. Enemies there cannot move on their next turn, and the ground stays rough. Teammates are not hurt.
=art|seals|Written Seals|writes seals that nobody else can read|chakra|tag 0 0 1|One Character@one4/Three Characters@one5/The Whole Page@burst5
0|F|Prepared Scroll|always:scroll|You have prepared a technique in a scroll before the fight. Your first ninjutsu in every fight costs no chakra.
A1|F|A Seal in the Grass|free 8 0 tile5 !mine:seal|You put a seal on a free tile up to five tiles away. The first enemy who comes onto it or next to it cannot move on their next turn, and their ninjutsu and illusions are weaker. You can still act this turn. It works again after two turns.
A2|F|Written Down|always:catchscroll|Once in a fight you catch a ninjutsu in a scroll. It does nothing to you, and your next ninjutsu is half as strong again.
M|F|The Closed Page|nin 48 20 burst4 !stop3|Characters run over a tile up to four tiles away and those next to it. Every enemy there loses the next turn. It works again after four turns.
=art|thread|Threads|works with threads that are too thin to see|strain|threads 0 0 1|Thin Line@one4/Pulled Tight@one4/The Net@burst5
0|F|A Thread on Them|nin 10 16 one4 pull|You fix a thread to an enemy up to four tiles away and pull them to you.
A1|F|Across the Path|free 4 0 tile4 !mine:wire|You stretch a thread over a free tile up to four tiles away. The first enemy who comes onto it or next to it falls, and cannot move on their next turn. You can still act this turn. It works again after two turns.
A2|F|Pull Them Out|nin 10 0 pal4 !fetch|You fix a thread to a teammate up to four tiles away and pull them to you. It also works when they are held or have been knocked out.
M|F|Net over All of Them|nin 44 24 burst5 !stop3|A net falls on a tile up to five tiles away and those next to it. Whoever is under it loses the next turn. It works again after four turns.
=art|puppet|Puppets|builds puppets that fight|strain|puppet 0 0 1|Hidden Needle@one4/Second Arm@one4/The Full Stage@burst5
0|F|Unfold a Puppet|buff 28 0 self !puppet|You bring a wooden puppet into the fight. It attacks from its own tile, and you are not hurt when it is hit. Once in a fight.
A1|F|Climb Inside|buff 10 0 self !armor|You climb into a puppet that is up to two tiles away. It takes damage in your place until it breaks. Once in a fight.
A2|F|Saw Blades|nin 16 32 one4 bleed|A blade comes out of a sleeve and cuts an enemy up to four tiles away. The wound goes on bleeding.
M|F|The Whole Cast|buff 62 0 self !puppets|You bring puppets that your family has built into the fight, until three of them are on the field. Once in a fight.
=art|ink|Living Ink|paints things that come off the paper|chakra|brush 0 0 1|Quick Stroke@one5/The Tiger's Leap@line5/A Page Full of Birds@burst5
0|F|Painted Animal|buff 24 0 self !helper:Painted_animal;0.31|You paint an animal that comes off the paper and fights for you. Once in a fight.
A1|F|Black Water|free 4 0 one6 !paint|You throw ink at an enemy up to six tiles away. For three turns they cannot hide, and everybody hits them more easily. You can still act this turn.
A2|F|Portrait of You|buff 14 0 self !double:stuck|You paint yourself. The next enemy who attacks you hits the picture, is stuck in the wet ink, and cannot move on the next turn. It works again after three turns.
M|F|The Long Painting|nin 44 58 line6 push,rattle|You unroll the longest scroll of the family. Everything on it runs across six tiles in a straight line and pushes everybody aside.
=art|brew|Medicine and Poison|knows what every plant does|chakra|bottle 0 0 1|Bitter Powder@cone2/Red Bottle@one4/The Last Shelf@burst4
0|F|Coated Needle|tai 6 54 one4 poison|You throw a needle at an enemy up to four tiles away. The poison on it gets worse every turn until it is treated.
A1|F|Sleeping Powder|buff 16 0 self !sleep|You throw a powder into the air. Every enemy within two tiles of you falls asleep and loses the next turn. Once in a fight.
A2|F|The Right Bottle|free 8 0 pal3 !cure|You drink from the right bottle, or throw it to a teammate up to three tiles away. It gives back some health and ends everything that hurts or slows them. You can still act this turn. It works again after two turns.
M|F|Drink It Yourself|free 22 0 self !drink|You drink what the family never sells. For three turns, some of your health comes back each time you hit somebody. Once in a fight.
=art|arms|Weapon Masters|has a weapon for every occasion|chakra|kunai 0 0 1|Five at Once@one5/Blade and Shadow@one4/Rain of Steel@burst5
0|F|Out of the Scroll|wep 7 64 one4 flurry|You throw three weapons at an enemy up to four tiles away before they have seen the first one.
A1|F|Draw First|always:draw|You draw before the first turn of a fight and cut one enemy who is up to four tiles away.
A2|F|The Longer Blade|always:edge|You always have a weapon that is long enough. Your blows reach one tile further.
M|F|Every Weapon We Own|wep 32 100 burst5 bleed,crack|You open the great scroll. Weapons rain on a tile up to five tiles away and those next to it, and a guard does not help.
`;
/* what the family uses it for */
export const CALLING_TEXT = `
=guard|Protecting|People ask this family when something must not get lost.|shield 0 0 1
1|F|Step in Between|buff 14 0 pal3 !ward|You step in front of a teammate up to three tiles away, or raise your own guard. The next attack does nothing. It works again after two turns.
2|F|I Will Take It|always:saver|Once in a fight, when an attack would knock out a teammate up to three tiles away, you take it in their place. It does half the damage to you.
y|Y|Night Watch|like 3,bond 5|Once a year you watch over a house, a road or a person who is afraid.|You sat on the roof of a merchant's house for eleven nights. Nobody came, and he slept./You walked an old woman home every evening for a month, because she was afraid of the bridge.
z|Y|Teach Them to Fall|str 1,like 2|Once a year you show the children of your street how to fall without getting hurt.|You taught nine children how to fall. One of them fell from a roof in autumn, and got up again./You showed the children of your street how to hold a door shut with one foot.
=hunt|Hunting|This family finds people, and does not lose them again.|bird 0 0 1
1|F|Between the Trees|free 10 0 self !vanish|You disappear between trees, rocks and people. No enemy can aim at you until your next turn. You can still act this turn. It works again after three turns.
2|F|On to the Next|always:again|When your attack knocks out an enemy, you can act again at once, once in each of your turns.
y|Y|Follow a Trail|money 14 32,spd 1|Once a year you look for somebody nobody else could find.|You found a man who had left his family with their savings. He still had most of the money./You followed a horse thief for six days, and brought back the horse.
z|Y|Live in the Forest|heal 14,int 1|Once a year you spend some weeks outside, with only a knife.|You lived in the forest for three weeks. On the last morning, a deer stood next to your fire./You spent three weeks in the hills, and know now where the water is.
=heal|Healing|People come to this family with what the hospital cannot help.|medic 0 0 1
1|F|Hands on a Wound|heal 18 46 pal2|You close the wounds of a teammate up to two tiles away. They get back a large part of their health.
2|F|Keep Them Going|always:guardheal|When you guard, some of your health comes back, and a little for each teammate who stands next to you.
y|Y|Open Door|like 4,con 1|Once a year your house is open for everybody who is ill.|Sixty people sat in your yard in one week. Most of them had the same cough./A man came with a splinter that he had carried for nine years. He cried when it was out.
z|Y|The Herb Garden|heal 18,money 6 14|Once a year you work in the garden where the family grows its medicine.|You dried herbs for a week, kept some, and sold the rest to the hospital./You planted the beds again after a hard winter. Two old plants had survived.
=duel|Single Combat|This family settles things one against one.|sword 0 0 1
1|F|Only You and Me|free 16 0 one5 !duel|You challenge an enemy up to five tiles away. For three turns nobody except this enemy can hurt you, and nobody except you can hurt them. Once in a fight.
2|F|First Blood|always:firstcut|The first time you hit an enemy with a fist or a weapon in a fight, a guard does not help them, and you do a third more damage.
y|Y|An Open Challenge|tai 1,like 2|Once a year anybody may challenge you in front of the gate.|Four people came to your gate this year. The last one stayed for dinner./A girl of twelve challenged you. She lost, and asked whether she could come back next year.
z|Y|Train at Dawn|spd 1,str 1|Once a year you train before sunrise, every day for a season.|You trained before sunrise for a whole season. The baker knows your name now./You trained in the snow until your hands were blue, and your feet stopped slipping.
=lead|Leading|People from this family give the orders.|flag 0 0 1
1|F|You First|buff 0 0 pal6 !order|You give up your own action, and a teammate up to six tiles away acts at once. It does not work on the same person in two of your turns in a row.
2|F|Quiet Approach|always:late|You have led your squad here without a sound. When the fight begins, every enemy needs one more turn until they understand where you are.
y|Y|A Seat at the Table|clan 5,int 1|Once a year you speak for the family where decisions are made.|You spoke for a quarter of an hour about a well, and got it./You were asked for your opinion twice this year. The second time they listened.
z|Y|Family Exercise|bond 7,int 1|Once a year you lead an exercise for everybody in the family who can walk.|The whole family tried to take a hill from your grandmother. She held it./You led an exercise with {n}, who has better ideas than you had expected.
=secret|Secrets|This family knows more than it says.|key 0 0 1
1|F|Something Large|buff 4 0 self !bluff|You pretend to prepare something large. Every enemy within six tiles guards on their next turn instead of attacking. It works again after four turns.
2|F|Know Who They Are|always:file|You have read what is known about the strongest enemy. They have a harder time hitting you for the whole fight.
y|Y|Listen at the Inn|int 2|Once a year you sit at an inn for some weeks, and nobody pays attention to you.|You sat at an inn for two weeks, and know now who is buying iron./Two men at the next table talked about a letter that should not exist. You know who wrote it.
z|Y|Sell What You Know|money 14 34|Once a year you sell something that you have found out.|You told a merchant which of his partners was lying. He paid well, and did not ask how you knew./You sold a list of names. Before that, you had crossed out one.
=craft|Craft|This family makes things that others need.|hammer 0 0 1
1|F|Hidden Charge|free 10 0 tile4 !mine:bomb|You hide a charge that you have made on a free tile up to four tiles away. It explodes as soon as an enemy comes onto it or next to it. You can still act this turn. It works again after two turns.
2|F|Made for Your Hand|always:forged|You fight with a weapon that you have made for your own hand. Your hits with fists and weapons do a tenth more damage.
y|Y|Orders from Outside|money 16 36,con 1|Once a year you make something for people from another village.|You made two hundred nails, and one lock that nobody will open./A theater ordered a dragon from you that breathes smoke. It worked on the third try.
z|Y|Take an Apprentice|like 3,int 1|Once a year you show your craft to somebody who wants to learn it.|You showed a boy how to sharpen a blade. He cut himself twice, and came back the next day./Your apprentice broke your best tool, told you at once, and has made you a new one.
`;
/* what an old relative still knows. One for each kind, and the family has to live long enough to hear about it */
export const LOST_TEXT = `
=dojutsu|The Old Eyes|Your grandmother has told you that she could do more with her eyes than she ever showed anybody. She had been afraid of it.
L1|F|Look at All of Them|gen 34 14 ring3 fear,rattle !spare|You open your eyes completely. Every enemy within three tiles loses Composure and hits softer for two turns. Teammates are not hurt.
L2|Y|A Day without Sight|int 1,heal 8|Once a year you cover your eyes for a whole day, and find out what you had stopped noticing.|You covered your eyes for a day. The house is louder than you had known./You walked through the market with your eyes covered, and nobody noticed.
=release|The First Shape|A cousin of your grandfather had written down how the family began. The first page is about you, or somebody who was very much like you.
L1|F|Without a Sign|nin 22 50 one5 snap ~*|You need no hand sign for it. You hit an enemy up to five tiles away before they have finished their own technique.
L2|Y|Write It Down|int 1,nin 1|Once a year you write down what you have learned about your release, for those who come after you.|You wrote six pages about the release of your family. Four of them are about mistakes./You read what you had written last year, and crossed out half of it.
=body|The Quiet Year|An aunt has told you that her brother stopped fighting for a year, and came back stronger. He never explained it to anybody.
L1|F|Everything You Have|free 28 0 self !allout|You stop holding back for three turns. Your hits go through a guard, and whoever attacks you from the next tile is hurt. Once in a fight.
L2|Y|A Soft Week|heal 24|Once a year you do nothing for a week, as the body asks you to.|You slept for most of a week, and ate the rest of the time./You lay in the grass for five days. A cat came on the second one, and stayed.
=sensory|The Far End|An old man of the family always knew who was at the door. He told you how, shortly before he left on a journey.
L1|F|Hear All of Them|free 18 0 self !readall|You hear what every enemy is about to do. For two turns each of their attacks on you has only half of its chance to hit, and you are told what they have planned. Once in a fight.
L2|Y|Send a Thought|bond 10|Once a year you send a thought to somebody you know, and they know that it was you.|You thought of {n} for an evening. {n} was at your door the next morning./You sent {n} a thought, and got back a picture of a bowl of soup.
=bond|The First One|In the oldest part of the house you have found a small grave with a name on it. It belongs to the first one who ever lived with your family.
L1|F|Call the Old Ones|buff 36 0 self !helpers:Old_friend;0.22;0.45|Three of those who lived with your family before come and fight for you. Once in a fight.
L2|Y|Sit with Them|heal 10,con 1|Once a year you do nothing but sit with those who live with you, until they have forgotten that you are there.|You sat still for an afternoon, and found out what they do when they think that they are alone./They fell asleep on you, and you did not move until it was dark.
=art|The Missing Page|A page was torn out of the family's book. Somebody has kept it, and wants to give it to you before it is too late.
L1|F|From the Missing Page|nin 34 56 burst5 snap,sunder !spare|You do what is written on the missing page. It hits every enemy on a tile up to five tiles away and next to it, interrupts them and cracks their armor. Teammates are not hurt.
L2|Y|Copy the Book|int 1,con 1|Once a year you copy a part of the family's book by hand, so that it does not get lost.|You copied forty pages. In one margin, somebody had drawn a frog three hundred years ago./You copied a chapter that nobody understands anymore, with all of its mistakes.
`;
const split = (t) => t.trim().split("\n=").map((b) => { const [h, ...l] = b.replace(/^=/, "").split("\n"); return [h.split("|"), l]; });
/* { "kind:id": { kind, id, t, n, cost, pic, forms: [[name, shape]], steps: [lines] } } */
export const POWERS = {}; split(POWER_TEXT).forEach(([[kind, id, t, n, cost, pic, forms], steps]) => { POWERS[kind + ":" + id] = { kind, id, t, n, cost, pic: pic.replace(/ \/ /g, " | "), forms: forms.split("/").map((f) => f.split("@")), steps }; });
export const CALLINGS = {}; split(CALLING_TEXT).forEach(([[id, t, d, pic], steps]) => { CALLINGS[id] = { id, t, d, pic, steps }; });
export const LOST = {}; split(LOST_TEXT).forEach(([[kind, t, rumor], steps]) => { LOST[kind] = { t, rumor, steps }; });
export const powerOf = (kg) => POWERS[(kg || {}).kind + ":" + (kg || {}).power] || Object.values(POWERS).find((p) => p.kind === (kg || {}).kind) || POWERS["dojutsu:read"];
/* families from before there were callings get the one that suits what they can do */
const OLDER = { read: "duel", pierce: "hunt", bind: "guard", burn: "duel", copy: "secret", warp: "secret", gravity: "guard", sever: "duel", foresee: "lead", command: "lead", crush: "duel", corrode: "craft", freeze: "guard", shield: "guard", blade: "duel", harden: "guard", surge: "hunt", regrow: "heal", track: "hunt", invade: "secret", drain: "duel" };
export const callingOf = (kg) => (CALLINGS[(kg || {}).calling] ? kg.calling : OLDER[(kg || {}).power] || "guard");
/* the tree of a family, as text in the form of data/trees.js */
export function treeText(name, kg) {
  const p = powerOf(kg), a = CALLINGS[callingOf(kg)], b = CALLINGS[kg.also], l = LOST[p.kind], rel = kg.rel || (kg.nats || [])[0], r = (x) => x.replace(/ ~\*/g, rel ? " ~" + rel.replace(" Release", "").replace(/ /g, "_") + (/ Release/.test(rel) ? "_Release" : "") : ""), as = (x, at) => at + x.slice(1), out = p.steps.map(r);
  out.push(as(a.steps[0], "B1"), as(a.steps[1], "B2"), as(a.steps[2], "1"), as(b ? b.steps[2] : a.steps[3], "2"));
  if (b && b !== a) out.push(as(b.steps[0], "C1"), as(b.steps[1], "C2"));
  return ["@" + name + "|" + p.n.replace(/^./, (x) => x.toUpperCase()) + ".|" + p.t + "|" + a.t + (b && b !== a ? "|" + b.t : "") + "|~" + l.t].concat(out, l.steps.map(r)).join("\n");
}
