/* What somebody has to decide who has an office: one day now and then, told in full (systems/officeDays.js). Every office has its own, so none of them feels like another one.
     key|title|what happens
       ?finder             who or what it needs from this life (FIND in systems/officeDays.js). Without it, it can always happen
       -answer|what it asks for (core/lean.js)|how it is decided|what it does|what came of it
            how it is decided: nothing, "int 48" for how hard it is, or "flag" for something that is true or not, and that nobody can see beforehand. What stands behind "flag" is the note under the button.
              Then what came of it has two halves: when it works // when it does not, and so has what it does. What stands before "&" happens in both cases
            what it does: "unrest -8,money -300000,t 6,c -6". The change, the note under the button and the last sentence all come from it, so none of them can say something else than what happens
       =picture (data/decisionPics.js). ct:t, ct:c and so on are the people of the court
     The first word of the key is the office: lord (the daimyo), case (one petition on a day in court), kage, head (the Jonin Commander), mask (a captain of ANBU, or its commander).
     {n} and {o} are whoever the finder has found, {N} and {O} their first names, {a} and {A} the person whom the scene is about. {t} {c} {h} {m} {p} are the people of the court, {x} one of them.
     {H} is the village, {V} another one, {L} the country, {K} another one, {W} what a Kage is called there */
const DECK = `
lord:money|{N} Asks for More Money|{n}, who leads {H}, has come to see you in person. The village has more missions than last year, and not enough money to pay everybody on time. “I wouldn't ask if there were another way,” {N} says.
?kage
-Pay what is missing|kind 1,trust 1||money -300000,village 8,c 4,t -6|+You paid for the whole year. {N} thanked you in front of the court, and everybody in {H} has been paid on time since then.
-Pay half, and look at the books|wait 1,thrift 1||money -150000,village 3,t 7|You paid half. {t} read the books of the village together with {N} for three days, and found two bridges that had been paid for twice.
-Say that there is no money for it|thrift 2,kind -1||village -8,t 8|-You said no. {N} had to tell the shinobi of {H} that they would be paid late this year.
-Send samurai to help them|bold 1,wonder 1||money -80000,village 4,c 8|+Two hundred samurai guard the roads around {H} now. The village needs fewer patrols, and {N} can pay everybody else.
=hall|day|lamp 90 100 14,lamp 910 100 14|me 300 thinking,n 610 224 < worried,ct:t 810 232 < guarded|desk 455 392 90,scroll 455 316 50
lord:harvest|A Bad Harvest|It has rained for six weeks, and half of the rice in the {L} has rotted in the fields. {p} says that people in three valleys will have nothing to eat before the spring. {m} says that the merchants have enough, for twice the price.
?poor
-Open the storehouses|kind 2||money -120000,unrest -14,p 8,m -6|+The storehouses of the country were opened in the first week of the winter, and everybody in the three valleys had enough to eat. {m} is angry, because nobody had to buy from the merchants.
-Buy the rice of the merchants|trust 1,kind 1||money -400000,unrest -12,m 9,p 5|+You bought everything that the merchants had, and gave it to the three valleys. It cost more than their taxes of a whole year.
-Take no taxes from them this year|kind 1,wait 1||money -90000,unrest -7,t -6|Nobody in the three valleys had to pay taxes this year. Some families moved away all the same, because they had no rice to sow.
-Keep the storehouses closed|trust -1,thrift 1||unrest 14,c 7,p -9|-The storehouses stayed closed in case there is a war. Eleven people in the valleys died that winter, and their neighbors know who decided it.
=hall|day||ct:p 150 230 sad,me 340 thinking,ct:m 640 < content,ct:t 800 235 < guarded|desk 480 392 90,scroll 480 316 50
lord:roads|Who Guards the Roads|{c} wants the samurai to guard the roads of the {L} from now on, and not the shinobi of {H}. “We're here anyway, and we don't send a bill,” {c} says. For {H} it would mean three hundred fewer missions every year.
-Give the roads to the samurai|thrift 1||money 120000,c 9,village -8|The samurai guard the roads now. The country saves a lot of money, and many Genin of {H} have nothing to do.
-Leave them to the shinobi|trust 1||c -7,village 5|Nothing changes on the roads. {c} did not say a word for the rest of the day.
-Let them do it together|wait 1,kind 1|int 50|c 5,village 4,unrest -4 // c -5,village -3|+Every patrol has two samurai and one shinobi now. They argued for a few weeks, and then began to eat together. // -They could not agree on who gives the orders, and two patrols fought with each other at an inn. You had to end it after a month.
=hall|day|lamp 90 100 14,lamp 910 100 14|me 300 thinking,ct:c 570 240 < resolved,ct:m 780 235 < thinking|desk 450 392 90,scroll 450 316 50
lord:heir|What Becomes of the Heir|{h} was raised to rule the country, and {how}. {h} has stayed at court all the same, and asks you tonight what will become of somebody who has learned nothing else.
?heir
-“You'll come after me. I'll write it down.”|trust 2||h 18,unrest -4|+You wrote it down and put your seal under it. {h} sits next to you in court from now on, and learns how you do it.
-Give {h} a province to look after|trust 1,wonder 1||h 10,prosper 3,t -3|+{h} moved to the north with two servants, and writes to you every week. The province pays its taxes on time.
-Say that you do not know it yet|wait 1||h -3|You said that you had not decided it yet. {h} thanked you for the honest answer, and left early.
-Say that this is not your problem|kind -1||h -20,unrest 5|-{h} bowed and left without a word. Many people at court like {h} more than you, and all of them have heard about it.
=hall|night|lamp 250 100 18,lamp 750 100 18|me 320 thinking,ct:h 660 230 < sad|table 490 395 120
lord:letter|A Letter With a Red Ribbon|{o}, the daimyo of the {K}, suggests a wedding: {h} and somebody from {O}'s family. It would make a war between the two countries much less likely. Nobody has asked {h} yet.
?match
-Ask {h} first|trust 1,kind 1|int 40|h 12,press -14,do wed // h 9|+{h} wanted to meet them before saying anything. They got along well, and the wedding was in the autumn. The two countries have not been this friendly for years. // {h} did not want it, and you wrote a polite letter. {O} was not angry about it.
-Agree to it at once|bold 1||press -18,h -14,m 5,do wed|The wedding was in the autumn. The two countries are allies now, and {h} does not talk to you outside of court.
-Refuse, and offer cheap salt instead|wait 1,thrift -1||money -60000,press -7,m 4|+{O} had expected a no, and was happy about the salt. The merchants of both countries earn more now.
=hall|day||ct:h 170 230 surprised,me 360 thinking,envoy 680 < content,ct:m 850 230 < content|desk 520 392 90,scroll 520 316 50
lord:knife|The Tea Was Poisoned|The man who tastes your food has been ill since noon. The doctor says that it was poison, and that he will live. It was in the tea that {x} had sent you as a present.
?angry
-Have {x} arrested|trust -1,bold 1|flag If {x} did it, somebody else gets the post. If not, {x} will not forgive you for it.|unrest 2,do jail // unrest 5,xt -28|+{x} said for two days that it was a mistake, and then told you the names of the others. All of them are in prison, and somebody else has the post now. // -It was not {x}. A servant had used the name, and ran away while you were asking the wrong person. {x} is free again, and has not eaten at your table since.
-Talk to {x} alone|wait 1,trust 1|flag If {x} did it, somebody else gets the post. If not, {x} will trust you more.|do jail // xt 14|+{x} denied it for an hour, and then did not deny it anymore. You let {x} leave the country, and somebody else has the post now. // +{x} was as shocked as you were, and found out within a week who had used the name: a servant who had lost his land because of your taxes.
-Say nothing, and watch who asks how you are|wait 1,wonder 1|int 54|c 6,unrest -2 // unrest 3|+One of the cooks asked twice whether you had liked the tea. A landowner had paid him, and both of them are in prison now. // Nobody asked. You still do not know who it was, and two guards sleep in front of your door.
-Lower the taxes|kind 1,trust 1||tax -1,unrest -14,t -5|+You did not look for anybody. You lowered the land tax in the same week, and it has been quiet in the residence since then.
=hall|evening|lamp 250 100 18,lamp 750 100 18|me 320 resolved,medic 560 < worried,ct:{x} 800 < guarded|cup 440 392 40
lord:seat|{H} Has Chosen|{H} has chosen {n} to lead the village. Nobody can be {W} without your signature, and the scroll is on your desk.
?chosen
-Sign it|trust 1||village 7|+You signed it, and {N} took office on the next morning. The village is glad that it was so quick.
-Invite {N} first, and ask questions|wait 1,wonder 1||village 4,t 3|You talked until midnight. {N} said no to you twice and gave you the reasons, and that is why you signed.
-Refuse, and name {o}|trust -1,bold 1||village -14,unrest 6,do seat|-{H} had to accept {o}, because you pay for everything there. {N} went back to the Jonin, and most of the village is on {N}'s side.
=hall|day||me 320 thinking,n 640 232 < resolved,old 810 < rest|desk 480 392 90,scroll 480 316 50
lord:friend|An Old Friend at the Gate|{a} has come to see you. The guards let {him} wait for two hours, because nobody had announced {him}. You have known each other since you were a shinobi, and now {A} does not know whether to bow.
?old
-Send the guards away, and make tea|kind 1,trust 1||rel 14|+The two of you sat in the kitchen until late, and nobody bowed. {A} told you everything that had happened in {H} since you left.
-Ask {him} to work for you|trust 1,bold 1||rel 6|{A} thought about it for one night and said no. “You need somebody who tells you the truth,” {he} said. “That can't be somebody you pay.”
-Say that you have no time today|kind -1||rel -14|-{A} waited in the yard until the evening, and then went home. It is a long way, and you have not heard from {him} since then.
=hall|day||me 330 surprised,p 630 < content,guard 850 < ashamed|
lord:war|The War Costs Money|{H} is at war with {V}. {n} writes that the front will hold until the spring if you pay for it, and until the winter if you do not. {c} wants to send the samurai as well.
?war
-Pay for the war|trust 1||money -450000,village 8,t -7,front 6|You paid. {H} has enough food and steel at the front until the spring.
-Send the samurai as well|bold 2||c 10,unrest 8,village 5,front 10|Twelve hundred samurai marched to the front. Two hundred of them did not come back, and their families ask what the war is for.
-Write to {o}, and ask for talks|wait 2,kind 1|int 52|press -18,p 6 // unrest 3,village -4|+{o}, the daimyo of the {K}, had been waiting for such a letter. The two countries have exchanged their prisoners, and there is less fighting now. // -{o}, the daimyo of the {K}, did not answer. In {H} they say that you want to give up.
=hall|evening|lamp 250 100 18,lamp 750 100 18|me 300 worried,ct:c 570 240 < resolved,ct:t 790 235 < worried|table 440 395 120
case:bridge|One Bridge, Two Villages|There is money for one bridge. Two villages on the same river want it, and both of their mayors have brought a map. In the first one there is a market, and in the second one a doctor.
-The village with the market|thrift 1||m 6,prosper 3,p -3|The bridge stands at the market now. The people from the other village walk an hour longer to get there, and pay less for salt.
-The village with the doctor|kind 1||p 6,unrest -6,m -3|+The bridge leads to the doctor now. In the first winter forty people were carried across it.
-Two small bridges, only for people on foot|wait 1,wonder 1|int 44|unrest -9 // money -90000,unrest 3|+Both villages have one now. No wagon can use them, and both mayors have thanked you. // -One of the two was washed away by the first high water, and you had to pay for it a second time.
=hall|day||me 280 thinking,old 580 < resolved,woman 750 < resolved|desk 450 392 90,scroll 450 316 50
case:son|A Father and His Son|A potter wants the court to forbid his son to become a shinobi. The boy is ten and has been accepted at the Academy of {H}. “I've only got one,” says the father. The boy has not said anything yet.
-Ask the boy|kind 1,trust 1||unrest -5,h 5|+The boy said that he wanted to know how far he could get. His father listened to him for the first time, and then signed the paper himself.
-Forbid it until he is twelve|wait 1||unrest -4,village -3|The boy makes bowls for two more years, and trains in the yard in the evening. His father pretends not to see it.
-Say that the father has no say in it|bold 1,kind -1||village 5,unrest 4|-The boy left with a teacher on the same day. His father walked home alone, and other parents have heard about it.
=hall|day||me 280 thinking,man 600 < worried,child 740 205 < guarded|desk 440 392 90
case:weight|The Baker's Weights|A baker has used false weights for three years. Every loaf was a little too light, and two hundred people have signed the complaint. She says that flour had become so expensive that she would have had to close.
-She has to pay all of it back|trust -1,thrift 1||unrest -5,t 4|She sold the bakery to pay for it, and works for the new owner now. Nobody in the town has used false weights since then.
-Free bread on every seventh day for one year|kind 1,wonder 1||unrest -10,p 5|+On every seventh day the bread was free for a whole year. When it was over, she went on with it.
-Ask why flour is so expensive|wonder 1,wait 1||m -8,unrest -7,prosper 2|+{m} had known the answer. Three houses had bought all the flour and waited. They may not do that anymore, and bread is cheaper now.
=hall|day||me 280 thinking,woman 600 < ashamed,ct:m 800 235 < guarded|desk 440 392 90,coin 440 318 40
case:well|Water for Money|It has not rained in the south since the spring. A farmer there has the only deep well, and sells the water by the bucket. His neighbors ask you to take the well away from him.
-Take it away from him|bold 1,trust -1||unrest -8,m -6|The well belongs to the whole village now. The farmer had dug it himself for two years, and has left the country.
-Pay him for the water|kind 1,thrift -1||money -70000,unrest -7,p 4|+You paid the farmer until it rained, and everybody could take what they needed. He was content with it, and so were his neighbors.
-Leave it as it is|wait 1||m 6,unrest 6|-Everybody in the village has paid for water this summer. Most of them have debts now, and two families have sold their fields to him.
=hall|day||me 280 thinking,man 590 < guarded,oldw 760 < worried|desk 440 392 90
kage:money|{N} Wants to Pay Less|{n}, the daimyo, has invited you to dinner. Over the soup {N} says that the country pays too much for {H}, and that it should be a fifth less from next year on.
?ruler
-Put the numbers on the table|wait 1,wonder 1|int 52|treas 200000,stand 5 // treas -150000|+You showed {N} what the missions bring into the country every year. {N} counted twice, and then paid for the last winter as well. // -{N} had brought other numbers. The village gets less this year, and you had to explain it to the council.
-“Then we'll guard a fifth less.”|bold 2|int 58|stand 9 // treas -250000,stand -4|+{N} laughed, and then saw that you did not. Nobody at court has mentioned it since. // -{N} stood up and left the table. The money for this year came late, and a large part of it was missing.
-Agree, and ask the clans for the rest|trust 1||stand -4,treas 100000|The clans pay what is missing. They have reminded you of it in every meeting since then.
-Agree, and save money in your own office|kind 1,thrift 1||treas -60000,stand 6,morale 4|You gave three of your clerks to the Academy, and write your letters yourself. People in the village have noticed it.
=hall|evening|lamp 250 100 18,lamp 750 100 18|me 310 guarded,ct:d 670 226 < content|table 490 395 120
kage:night|What ANBU Saw|Somebody from ANBU kneels in front of your desk at night. {a} has met somebody from {V} at the river, three times in one month. Nobody knows what it was about, and {he} has not told you.
?watched
-Ask {him} yourself|trust 1,bold 1|flag If there is nothing behind it, {A} will like you more. If there is, {he} is warned.|rel -6,do flee // rel 7|-{A} told you a long story, and none of it was true. On the next morning {he} was gone, and the plans of the walls with {him}. {A} is a missing-nin now. // +It was {why}. {A} told you about it at once, and is glad that you asked {him} and nobody else.
-Let ANBU go on watching|trust -1,wait 1|flag If there is something behind it, they find it. If there is not, {A} may be hurt.|stand 4,do flee // rel -10|ANBU found the plans of the walls in {his} coat before {he} could sell them. {A} got away in the night, and is a missing-nin now. // It was only {why}. {A} has found out that you had {him} watched for two months, and is hurt.
-Tear up the report|trust 2,kind 1|flag If there is nothing behind it, nobody ever hears of it. If there is, it is your fault.|stand -7,defense -8,do flee // rel 4|-In the autumn {A} was gone, and the plans of the walls with {him}. The council knows that there had been a report. // It was only {why}. {A} told you about it in the summer, and has never heard that there was a report.
=office|night|lamp 700 180 20|me 330 worried,mask 650 <|desk 480 395 92
kage:family|Somebody Has to Tell Them|{d} was killed this year. The family lives behind the market, and nobody from your office has been there yet. Usually an officer goes.
?fallen
-Go yourself, and tell them how it happened|trust 1,bold 1||stand 4|You sat in their kitchen for an hour, and answered every question. They thanked you at the door.
-Go yourself, and say that it was quick|kind 1,trust -1||stand 3|You said that {D} had not felt anything. One of them looked at you and knew that it was not true, and asked nothing.
-Write a letter, and pay for the funeral|wait 1||treas -20000,stand 1|The letter was read out at the funeral, and the family has kept it.
-Send an officer, as usual|thrift 1||stand -4|-The officer was there for five minutes. In the evening people at the market asked why you had not come.
=land village|evening||me 330 sad,woman 640 < worried,child 750 205 < worried|
head:team|{A} Does Not Want a Team|Three children have graduated and need a Jonin. {a} would be the best one for it, and has said no. “I've seen what happens to Genin,” {he} says. “I don't want to be the one who tells their parents.”
?jonin
-Order {him} to do it|bold 1,kind -1||rel -10,stand 3|{A} has the team now. {He} is strict with them, and has not said a word to you since then that was not about work.
-“Then teach them how to come home.”|trust 1,kind 1|int 44|rel 12,stand 4 // rel 3,stand -2|+{A} thought about it for a week, and then came to meet the three. They are the most careful team in the village. // {A} still said no. The three have a Jonin now who had two teams already.
-Take the three yourself|kind 1||health -5,rel 8,stand 2|+You train with them on three mornings a week, before your own work begins. {A} watches from the fence, and has begun to correct them.
-Find somebody else|wait 1||rel 5,stand -3|It took you a month to find somebody. Until then the three had waited at home, and their parents had asked about it every day.
=land train|day||me 290 thinking,p 540 < guarded,child 740 215 glad,child2 810 205 content,child3 880 200 worried|
head:two|Two Reports About One Night|A mission has failed, and nobody was hurt. {a} writes that {O} fell asleep on watch. {O} writes that {A} never said whose turn it was.
?two
-Believe {A}|trust 1||rel 8,rel2 -12|{O} has to stand the night watch for two months. {A} is relieved, and the two of them do not go on missions together anymore.
-Believe {O}|trust 1||rel -12,rel2 8|{A} has to stand the night watch for two months. {O} is relieved, and the two of them do not go on missions together anymore.
-Send both of them out together again|bold 1,wonder 1|int 48|rel 5,rel2 5,stand 3 // rel -6,rel2 -6,stand -3|+They did not speak on the way there, and argued about the food on the way back. The mission went well, and neither of them has mentioned the watch since then. // -They lost the trail on the second day, because each of them had thought that the other one had the map. Both of them are angry with you now.
-Write that your own plan was wrong|kind 1,trust 1||stand -6,rel 8,rel2 8|The council read your report, and asked no more questions. Both of them know that it was not true, and are grateful to you.
=office|day||me 290 thinking,p 620 < angry,o 790 < angry|desk 455 395 92,scroll 455 330 46
head:rest|Nine Months Without a Day Off|The mission desk wants {a} for another A-rank mission. {He} has been away for nine months with only a few nights at home, and says that {he} is fine. {His} hand shakes when {he} signs the paper.
?tired
-Send {him} home for a month|kind 1||rel 5,stand -2|+{A} slept for three days, and was angry with you for two weeks. {His} hand does not shake anymore.
-Let {him} go|trust 1,bold 1|chance 58|stand 4 // rel -4,do hurt|{A} came back after two weeks with everything the client had wanted, and slept for two days. // -{A} came back on a cart, with a broken arm. The medics say that it will take until the spring.
-Go yourself|kind 1,bold 1||health -14,money 60000,rel 10,stand 3|+You did the mission yourself, and came home with a cut on your shoulder. {A} had done all of your paperwork in the meantime.
=office|evening||me 320 worried,p 650 < tired|desk 480 395 92,scroll 480 330 46
head:plan|A Plan That Could Go Wrong|{n} wants to send two squads across the border to see what {V} is building in a valley there. You know the valley. There is only one way out of it.
?plan
-Say it in front of the whole council|bold 2|int 50|stand 6 // stand -8|+The council asked {N} about the way out, and there was no answer. The squads stay at home. {N} is less friendly to you than before. // -{N} said that the decision had been made. The squads went, and came back without having seen anything. The council thinks that you were afraid.
-Say it to {N} alone|trust 1,wait 1|int 42|stand 4 // stand -1|+{N} thought about it, and then drew another way on the map. Both squads came home, and know now what {V} is building: a bridge. // {N} thanked you for it, and changed nothing. One squad came home two days late, and two of them were wounded.
-Lead the two squads yourself|bold 1,kind 1||health -12,stand 7,press 4|+You went in at night, and were out again before dawn. Nobody was hurt except you. {V} is building a bridge there that is wide enough for an army.
-Do what {N} wants|wait 1||stand -3|The two squads came back late, and three people were wounded. Nobody blames you, and you had known it before.
=office|day||me 290 worried,n 640 230 < resolved,chief 820 235 < thinking|table 480 395 120
mask:face|A Boy Has Seen Your Face|The strap of your mask broke on a roof, and a boy at a window has seen your face. He is about eight, and he has not shouted. By the rules of ANBU he has to be brought in, and somebody takes this evening out of his memory.
-Put a finger to your lips|trust 1,kind 1|chance 70| // stand -6|+The boy did the same, and closed the curtain. Nobody has ever asked you about it. // -The boy told his whole class. The village moved his family to another district, and you got a warning.
-Bring him in|wait 1||stand 3|It took ten minutes, and he was asleep again before his parents had noticed anything. When you meet him in the street, he does not know you.
-Tell him that he is dreaming|wonder 1,kind 1|int 42| // stand -2|+You told him that he was dreaming about {beast}, and that he would have forgotten it in the morning. He believed you. // He did not believe a word of it, and wanted a mask of his own. You have carved him one out of wood, and he has kept quiet since then.
=land village|night||me 330 surprised,child 640 205 < surprised|
mask:friend|A Name in the File|There is a new file on your desk: your squad is to watch somebody for a month. It is {a}. The file does not say why. You are allowed to ask for another task.
?close
-Ask for another task|trust 1||stand -3|Another squad did it. After a month the file was closed, and nobody has told you what was in it.
-Do it, and do it properly|wait 1,trust -1||stand 5,rel -3|You watched {A} for a month. There was nothing to report. You know things about {him} now that {he} has never told you, and find it harder to talk to {him}.
-Warn {him}|kind 1,bold 1|chance 58|rel 14 // rel 8,stand -14|+You put a note into {his} pocket at the market. {A} was careful for a month, and has never asked who it was. {He} thinks that {he} knows. // -Somebody from your squad saw you with the note. {A} was careful for a month, and you have had only night watches for three.
=office|night|lamp 700 180 20|me 330 worried,mask 660 <|desk 480 395 92,scroll 480 330 46
mask:new|The New One|There is somebody new in your squad, and you knew the voice behind the mask at once: it is {a}. After the first mission {he} sits on the edge of a roof, and looks at {his} hands. Nobody had told {him} what this kind of mission is like.
?young
-Sit down next to {him}|kind 1,wait 1||rel 14|+You sat there until it was light. “Does it stop?” {he} asked. You said that it does not, and that it gets easier to live with.
-Tell {him} about your own first mission|trust 2||rel 11|+You had never told anybody about it. {A} listened to the end, and then went home and slept.
-Send {him} back to the ordinary squads|kind 1,trust -1||rel -6,stand -2|{A} was angry with you for a year. {He} sleeps well.
-Say that the next mission is tomorrow|kind -1,bold 1||rel -9,stand 4|-{A} was there on time the next evening, and made no mistake. {He} has not said anything since then that was not a report.
=land village|night||me 350 tender,p 620 sit sad|
mask:order|An Order Without Paper|{n} has sent everybody else out of the room. A merchant from {V} is leaving in the morning, and {N} wants him to have an accident on the way. {N} does not want to write that down.
?order
-Ask for it in writing|wait 1,bold 1||stand -3|{N} looked at you, and then told you to forget it. The merchant went home, and does not know anything.
-Do it|kind -1,trust 1||money 80000,stand 6,dark 1|-A wheel of his wagon broke on a mountain road. {N} has never talked about it, and paid you twice as much as usual.
-Say that ANBU does not do this|bold 2,kind 1||stand -7|{N} said that it had only been a question, and does not call you as often as before. Your squad has heard about it, and agrees with you.
-Warn the merchant|kind 2,trust -1|chance 62| // press 12,stand -6|+The merchant left in the night, by another road. {N} thinks that he was lucky. // -The merchant told everybody at home about it. {V} demands an explanation, and {N} knows that one of you has talked.
=office|night|lamp 700 180 20|me 330 guarded,n 650 230 < guarded|desk 480 395 92
`;
const half = (t) => t.split(" // ").map((x) => x.trim()), lean = (t) => Object.fromEntries(t.split(",").map((q) => q.trim().split(" ")).filter((q) => q.length === 2).map(([k, n]) => [k, +n]));
/* what an answer does, as a list: [["unrest", -8], ["do", "jail"]] */
export const doesOf = (t) => t.split(",").map((q) => q.trim().split(" ")).filter((q) => q.length === 2).map(([k, n]) => [k, k === "do" ? n : +n]);
/* how it reads in the story: + good, - bad, nothing in between */
const told = (t) => ({ k: t[0] === "+" ? "g" : t[0] === "-" ? "b" : "n", t: t.replace(/^[+-]/, "") });
export const OFFICE_DAYS = DECK.trim().split("\n").reduce((l, line) => {
  const last = l[l.length - 1];
  if (line[0] === "?") last.find = line.slice(1);
  else if (line[0] === "=") last.pic = line.slice(1);
  else if (line[0] === "-") { const [t, le, how, fx, r] = line.slice(1).split("|"), [both, own] = fx.includes("&") ? fx.split("&") : ["", fx]; last.a.push({ t, lean: lean(le), how: how || null, both: doesOf(both), fx: half(own).map(doesOf), r: half(r).map(told) }); }
  else { const [k, t, d] = line.split("|"); l.push({ k, of: k.split(":")[0], t, d, a: [] }); } return l;
}, []);

/* ---------- what a daimyo can decide (systems/ruling.js) ---------- */
/* one new law a year. r: what it has changed */
export const LAWS = {
  register: { n: "Every Mission Is Registered", d: "The court sees who pays the shinobi for what, and takes a fee.", fx: "money 90000,t 8,village -6", r: "Every mission has to be registered at court now. The country earns a fee from each of them, and {H} has to fill in the papers." },
  tolls: { n: "No Tolls on the Roads", d: "Nobody has to pay to use a road or a bridge.", fx: "m 9,prosper 5,t -6", r: "Nobody has to pay for a road or a bridge in the {L} anymore, and more merchants come through." },
  schools: { n: "Every Child Learns to Read", d: "The temples teach the children in the winter, and you pay for the paper.", fx: "money -150000,p 7,unrest -8,h 5", r: "Every child in the {L} learns to read for two winters. The temples teach them, and you pay for the paper." },
  blades: { n: "No Fights in the Towns", d: "Nobody may draw a blade in a town. That goes for shinobi as well.", fx: "c 7,unrest -5,village -3", r: "Nobody may draw a blade in a town anymore. The samurai take the blades away, from shinobi as well." },
  stores: { n: "A Tenth for the Storehouses", d: "A tenth of every harvest is kept for bad years.", fx: "p 6,prosper 3,m -7,unrest 3", r: "A tenth of every harvest goes into the storehouses of the country now. In a bad year nobody has to buy from the merchants." },
  rest: { n: "One Free Day in Every Ten", d: "Nobody has to work for somebody else on that day.", fx: "unrest -10,m -7,prosper -2", r: "On every tenth day nobody has to work for somebody else. The merchants lose money, and everybody else is happy about it." },
};
/* what the people of the court talk about with whoever rules */
export const WANTS = { t: "says that the country spends more than it earns, and that nobody wants to hear it", c: "thinks that there are too few samurai, and that the guards at the gate are too old", h: "has read every law that you have made, and asks why you made them", m: "talks about tolls for two hours, and about nothing else", p: "tells you how many people sleep in the temples, because they cannot pay their rent" };
