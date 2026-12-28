/* Small things that happen in an ordinary year. docs/WRITING.md has the rules; every line names something out of this life */
import { lines, unlessKage } from "../../systems/lines.js";
import { F, age, both, brother, clan, dog, job, jobWith, kid, kids, loss, loyal, mate, mates, neighbor, noclan, older, parent, rival, rogue, student, teacher, wife, he, his, him, kage, v } from "./who.js";

lines("hurt", [
  ["stitch", jobWith, (f) => "You were cut under the arm on a mission near " + f.pl + ", and " + f.w + " stitched it for you on the road."],
  ["ribs", job, (f) => "You cracked two ribs in a fight near " + f.pl + ". They have healed, but they ache when it rains."],
  ["burn", job, (f) => "A paper bomb went off too close to you near " + f.pl + ". The burns on your back took two months to heal."],
  ["fall", null, () => "You fell off a roof during a night exercise and sprained your ankle. You could not run for three weeks."],
  ["fever", null, () => "You had a fever for most of the winter and lost weight."],
  ["pull", null, () => "You trained through a pulled muscle, and it became a torn one. The medic told you that a week of rest would have been enough."],
  ["arrow", job, (f) => "An arrow went through your shoulder on the way back from " + f.pl + ". It did not hit the bone."],
  ["poison", null, () => "You were hit by a poisoned needle on patrol. The hospital had the antidote, but you were sick for ten days."],
  ["mate", mate(20), (f) => "You stepped in front of a kunai that was thrown at " + f.m + ". It hit your forearm, and the wound had to be cleaned twice."],
  ["spar", rival, (f) => f.r + " broke your nose in a training match. A medic put it back in place the same evening, and it has healed straight."],
  ["wife", wife(40), (f) => "You came home with a stab wound that you had bandaged badly yourself. " + f.s + " sent for a medic and did not let you argue."],
  ["kid", kid(4, 14), (f) => "You limped for a month after a bad mission. " + f.n + " carried your bag for you until it was over."],
  ["dog", dog, (f) => "You were thrown into a river on a mission and hit the rocks. " + f.d + " pulled you to the bank by your collar."],
  ["alone", rogue, () => "A hunter-nin caught up with you on the road and cut your leg before you got away. You had to sew it up yourself."],
  ["old", age(45), () => "You hurt your back lifting a training log that you have lifted a hundred times before."],
  ["cold", null, () => "You spent three nights in the snow waiting for a messenger who did not come. The tips of two fingers are still numb."],
  ["bees", null, () => "You ran into a swarm of bees on patrol. Your face was swollen for a week."],
  ["ice", null, () => "The ice on a lake broke under you, and it took you several minutes to get out. You were ill for three weeks."],
  ["trap", loyal, () => "You stepped into a trap that a squad from your own village had forgotten to take down. Your foot needed nine stitches."],
  ["tooth", null, () => "You lost a tooth in a training fight, and swallowed it."],
  ["smoke", null, () => "You breathed in too much smoke at a fire, and coughed until spring."],
  ["rope", null, () => "A rope broke while you were climbing, and you dislocated your shoulder."],
  ["heat", null, () => "You marched through the heat with too little water, and collapsed at the gate."],
  ["desk", kage, () => "You slept at your desk for a whole week, and could not turn your head for ten days."],
  ["office", kage, () => "Somebody got as far as your office with a knife. Your guards stopped him, but he had already cut your arm."],
  ["funeral", kage, () => "You stood in the rain for two hours at a funeral, without the hat, and were ill for a month."],
  ["stairs", kage, () => "You fell down the stairs of your own office, with a stack of files in your arms. Two people saw it."],
], ["You were hurt on duty this year and have recovered.", "You took an injury this year that kept you in bed for a while."]);

lines("fest", [
  ["wifekid", both(wife(), kid(1, 14)), (f) => "You went to the autumn festival with " + f.s + " and " + f.n + "."],
  ["wife", wife(), (f) => "You and " + f.s + " spent an evening at the summer festival and walked home along the river."],
  ["kid", kid(3, 12), (f) => "You took " + f.n + " to the festival. " + f.n + " won a paper fan at the shuriken stall and kept it."],
  ["mates", mates, (f) => "You met " + f.m + " and " + f.n + " at the festival, and the three of you stayed until the lamps were put out."],
  ["mate", mate(30), (f) => f.m + " talked you into going to the festival. You were glad afterward that you went."],
  ["parent", parent, (f) => "You went to the shrine with " + f.p + " at New Year and bought a charm for the house."],
  ["brother", brother, (f) => "You and your " + f.w + " " + f.b + " helped to carry the shrine through the streets this year."],
  ["neighbor", neighbor, (f) => f.f + " kept a seat for you at the festival, and introduced you to half the street."],
  ["loss", loss(3), (f) => "You lit a lantern for " + f.d + " at the summer festival and watched it float down the river with the others."],
  ["clan", clan, (f) => "The " + f.l + " opened their gates for the harvest festival, and you spent the evening pouring tea for visitors."],
  ["guard", both(loyal, age(15)), () => "You were on guard duty during the festival. Somebody brought you food, and you could see the fireworks from the wall."],
  ["quiet", null, () => "You stayed at home during the festival and slept for eleven hours. You needed it."],
  ["rogue", rogue, () => "You passed through a small town on its festival day. Nobody there knew your face, so you stayed until evening."],
  ["dog", dog, (f) => "You took " + f.d + " to the festival. The children on your street stood in line to pet him."],
  ["fish", age(5, 14), () => "You won a goldfish at the summer festival. It lived in a bowl on the kitchen table until winter."],
  ["paper", age(5, 14), () => "You wore a paper mask to the festival, and nobody recognized you except the woman at the dumpling stall."],
  ["lost", both(loyal, age(5, 11)), () => "You got lost at the festival. A guard with a very large sword carried you home on his shoulders."],
  ["skewers", null, () => "You ate five skewers at the autumn festival, because somebody had said that you could not."],
  ["rain", loyal, () => "It rained on the night of the festival. Everybody moved under the roof of the market hall, and stayed there until morning."],
  ["lantern", null, () => "You made your own lantern for the summer festival. It burned down to the wire before midnight, and the children clapped."],
  ["dance", age(14), () => "Somebody pulled you into the dance at the harvest festival. You stepped on two feet, and one of them was your own."],
  ["stage", both(loyal, age(15)), () => "You helped to build the stage for the festival. It held, although the carpenter had been against it."],
  ["empty", both(loyal, age(13)), () => "Everybody was at the festival, so you had the training ground to yourself for a whole evening."],
  ["drums", rogue, () => "You heard the drums of a festival across the valley, and slept with the window open."],
  ["tug", both(loyal, age(14)), () => "Your street won the tug-of-war at the spring festival. Nobody could hold a cup the next day."],
  ["song", null, () => "You were the only one at the festival who knew all the words of a song, so you had to sing it three times."],
  ["roof", null, () => "You watched the fireworks from the roof of your house, with a blanket and a bag of roasted nuts."],
  ["stall", age(10), () => "You helped at a noodle stall on the night of the festival, and were paid in noodles."],
  ["kite", age(5, 16), () => "Your kite flew higher than all the others at the spring festival, until the string broke."],
  ["boat", age(12), () => "You took part in the boat race at the summer festival. Your boat sank in front of everybody, and everybody clapped."],
  ["speech", kage, () => "You opened the summer festival with a speech. A child in the first row fell asleep, so you made it shorter."],
  ["soup", kage, () => "You had to judge the cooking contest at the festival. There were nineteen bowls of soup, and every cook was watching you."],
  ["coat", kage, () => "You went to the festival in an old coat, so that nobody would recognize you. The dumpling seller recognized you anyway, and would not take your money."],
  ["robe", kage, (f) => "A small girl at the festival asked you whether you are really the " + f.seat + ". You let her wear the hat for a while."],
  ["fort", loyal, () => "The children of your street built a fort out of snow for the winter festival. You helped them to defend it, and you lost."],
], ["You went to the festival for an hour, and stayed for four.", "You watched the festival from a roof this year.", "You went to the festival, and bought something you did not need.", "There was a festival in the summer, and you took the evening off."]);

lines("find", [
  ["uzu", null, () => "You found a sealing scroll with the Uzumaki mark in an old storehouse and sold it to a collector."],
  ["job", job, (f) => "You found a dead smuggler's cache near " + f.pl + " and handed it in. A part of it was paid out to you."],
  ["mate", mate(30), (f) => "You and " + f.m + " cleared out an abandoned guard post. You sold what was left in it and shared the money."],
  ["blade", null, () => "You bought a rusted sword for almost nothing. The smith who cleaned it found a maker's name under the rust, and it was worth a good deal more."],
  ["debt", null, () => "Somebody you had lent money to years ago paid it back."],
  ["client", loyal, () => "A merchant whose caravan you guarded last year sent you a purse of money at New Year."],
  ["parent", parent, (f) => "While you were helping " + f.p + " to clear out a closet, you found your grandfather's savings behind a loose board."],
  ["map", loyal, () => "You drew a better map of the road you patrol, and the map office bought it from you."],
  ["neighbor", neighbor, (f) => f.f + " asked you to appraise a scroll. It was real, and you were paid for the advice."],
  ["bounty", rogue, () => "You turned in a wanted man in a country where nobody asked who you were."],
  ["teach", null, () => "You gave lessons to the son of a rich family for two months. He learned very little, but they paid on time."],
  ["dice", age(18), () => "You won a game of dice against a traveling merchant, and stopped playing at the right time."],
  ["herbs", null, () => "You know where the rare herbs grow now, and the pharmacy bought two baskets of them from you."],
  ["book", loyal, () => "You found an account book on the road. The merchant who had lost it gave you a reward."],
  ["kunai", null, () => "You sharpened old kunai in the evenings and sold them to the weapon shop."],
  ["wedding", both(loyal, age(14)), () => "You guarded a wedding on your day off. Nothing happened, and the family paid you twice as much as you had asked for."],
  ["boar", null, () => "You caught the boar that had been eating the rice of a farmer. He paid you, and you got a part of the meat as well."],
  ["daimyo", kage, () => "The daimyo sent you a purse of money at New Year, with a letter of four pages about his new garden."],
  ["bet", kage, () => "An envoy lost a bet against you at dinner, and paid at once."],
  ["portrait", kage, () => "A merchant had your portrait painted for his shop, and sent you a part of what he has earned with it."],
  ["pot", null, () => "You broke a clay pot while you were digging in the garden. There were old coins in it."],
  ["song", age(12), () => "You played the flute at an inn for a week, because the musician was ill. People threw more coins than you had expected."],
], ["You earned some money on the side this year."]);

lines("read", [
  ["reports", kage, () => "You read every mission report of this year. In eleven of them somebody had lied, and you know who."],
  ["roads", kage, () => "You had the old maps of the border brought to your office, and found three roads that nobody uses anymore."],
  ["letters", kage, () => "Two hundred people wrote to you this year, and you answered all of them yourself. Your handwriting has not become better."],
  ["archive", loyal, () => "You read your way through a part of the village archive this year. You know the history of three old wars better than you did."],
  ["med", null, () => "You studied field medicine this winter. You can now set a bone without help."],
  ["teacher", teacher, (f) => f.t + " lent you a box of old mission reports and asked you what each squad had done wrong."],
  ["rival", rival, (f) => "You read the reports of every fight that " + f.r + " has won, and you think you have found a habit."],
  ["clan", clan, (f) => "The " + f.l + " let you into the family library this year. Some of the scrolls had not been opened since before the villages."],
  ["code", null, () => "You learned two of the codes that messengers use, and found a mistake in one of them."],
  ["sick", null, () => "The medic told you to rest for a month, and you spent it reading about sealing formulas."],
  ["kid", kid(6, 13), (f) => "You helped " + f.n + " with Academy homework this year and noticed how much of it you had forgotten."],
  ["wife", wife(50), (f) => f.s + " and you read the same book about the founding of the villages this winter, and you still disagree about the ending."],
  ["maps", null, () => "You learned the roads of the neighboring country by heart, down to the wells."],
  ["old", age(40), () => "You have started writing down what you know, because you noticed that nobody else had."],
  ["sky", null, () => "An old fisherman taught you to read the sky. You can tell a day ahead now when it will rain."],
  ["lock", null, () => "You took a lock apart and put it together again until you could do it with your eyes closed."],
  ["smell", null, () => "You learned to tell eleven poisons apart by their smell, and which ones have no smell at all."],
  ["stars", null, () => "You learned to find your way by the stars, and walked home across the mountains at night to test it."],
  ["shogi", null, () => "You played shogi against the same old man every week this year. You have beaten him once."],
  ["deer", null, () => "You followed the tracks of a deer for two days to learn how it is done. You never saw the deer, but you can read tracks now."],
  ["law", loyal, () => "You read the laws of the village from the first page to the last. You know now which of them nobody follows."],
  ["accent", null, () => "You learned to speak like somebody from another country. A merchant from there asked you which town you came from."],
], ["You studied this year and learned something from it."]);

lines("praise", [
  ["job", job, (f) => "The council read out your report from " + f.pl + " as an example of how to write one."],
  ["mate", jobWith, (f) => "You wrote in your report that " + f.w + " had saved the mission near " + f.pl + ". The council thanked you both."],
  ["client", null, () => "A client wrote to the mission desk to thank you, and the letter was added to your file."],
  ["kage", (f) => f.c.rank >= 4 && f.c.rank < 6, () => "The Kage asked for you by name when a mission had to be done quietly."],
  ["young", (f) => f.c.age < 18, () => "Your superiors noted that you are ahead of others of your age."],
  ["calm", null, () => "A squad panicked on the wall during an alarm, and you calmed them down. Their captain reported it."],
  ["teacher", teacher, (f) => f.t + " was asked about you at a meeting and spoke well of you."],
  ["neighbor", neighbor, (f) => "You put out a fire in " + f.f + "'s street before the brigade arrived, and people have been greeting you by name since."],
  ["clan", clan, (f) => "The head of the " + f.l + " mentioned you in front of the other clans this year."],
  ["lost", null, () => "Two children were lost in the forest. You found them before dark, and the whole street knew about it the next day."],
  ["bridge", null, () => "You saw a crack in a bridge on the way home and reported it. The builders say that it would not have lasted the winter."],
  ["night", null, () => "You took over the night watch for somebody who was ill, for two weeks, and the captain put it in your file."],
  ["thief", null, () => "You caught a thief at the market who had three purses on him. The people he had robbed came to the gate to thank you."],
  ["storm", null, () => "You carried a message through a storm in half the usual time. The captain of the guard still talks about it."],
  ["poles", null, () => "Two merchants were about to hit each other with poles. You talked to both of them until they laughed, and nobody was hurt."],
  ["quake", null, () => "You carried an old man out of his house during an earthquake. His daughter has a seat on the council."],
  ["drill", (f) => f.c.rank >= 3, () => "Your squad was the fastest one in the alarm drill this year."],
  ["families", kage, () => "You visited the family of everybody who did not come home this year. People have not forgotten it."],
  ["plums", kage, () => "Two clans asked you who owns the plum tree between their gardens. You had the plums brought to the Academy, and nobody complained."],
  ["watch", kage, () => "You stood guard on the wall yourself for one night. The guards were very quiet, and proud of it for weeks."],
  ["names", kage, () => "You know the name of every guard at the gate now, and the names of most of their children."],
  ["lamps", kage, () => "The council wanted to save money on oil for the lamps of the hospital. You said no, and the nurses have heard about it."],
  ["painter", kage, () => "A boy had painted on the wall of your office. You let him finish it, and he works for a sign painter now."],
  ["roof", kage, () => "The roof of your office leaked all winter. You put a bucket under it, and had the roof of the orphanage repaired instead."],
  ["clean", (f) => f.c.rank >= 3, () => "Not one client complained about you this year. That almost never happens."],
], ["The council was satisfied with your work this year."]);

lines("spar", [
  ["dawn", null, (f) => "You and " + f.x.m + " trained together every morning for a month, and you know each other's habits much better now."],
  ["talk", null, (f) => "You and " + f.x.m + " sat on the training ground until it was dark and talked about what you would do if you were not shinobi."],
  ["job", job, (f) => "You and " + f.x.m + " went over what had gone wrong near " + f.pl + " until you agreed on it."],
  ["signal", null, (f) => "You and " + f.x.m + " worked out a set of hand signals that nobody else on the wall can read."],
  ["home", null, (f) => f.x.m + " invited you to dinner at home, and you met the rest of the family."],
  ["loan", null, (f) => f.x.m + " was short of money this year. You helped, and you were asked not to tell anybody."],
  ["sick", null, (f) => "You were ill for a week, and " + f.x.m + " brought you food every day."],
  ["win", null, (f) => f.x.m + " beat you in a training match for the first time, and you asked to be shown how."],
], [(f) => "You trained with " + f.x.m + " this year and get along better than before."]);

lines("click", [
  ["skill", null, (f) => "You suddenly understood something in a fight that you had been taught years ago, and your " + f.x.k + " improved."],
  ["job", job, (f) => "You were outnumbered near " + f.pl + " and had to improvise. Your " + f.x.k + " improved because of it."],
  ["teacher", teacher, (f) => f.t + " corrected one small mistake in your stance, and your " + f.x.k + " has improved ever since."],
  ["rival", rival, (f) => "You lost to " + f.r + " in training and worked out why. Your " + f.x.k + " improved."],
  ["student", student, (f) => "You had to explain a technique to " + f.u + " five times. By the fifth time you understood it better yourself, and your " + f.x.k + " improved."],
  ["slow", null, (f) => "You practiced one single movement at half speed for a month. Your " + f.x.k + " improved."],
  ["wrong", null, (f) => "You found out that you had been doing an exercise wrong since you were a child. Since you changed it, your " + f.x.k + " has improved."],
  ["watch", null, (f) => "You watched somebody who is stronger than you train for a week, and asked a lot of questions. Your " + f.x.k + " improved."],
  ["blind", null, (f) => "You trained with your eyes covered this winter. Your " + f.x.k + " improved."],
  ["again", null, (f) => "You lost a training fight in front of everybody and asked for another one the next day. Your " + f.x.k + " improved."],
  ["sleep", null, (f) => "The medic insisted that you sleep enough for a whole month. Your " + f.x.k + " improved."],
], [(f) => "Your " + f.x.k + " improved noticeably this year."]);

lines("meet", [
  ["market", null, (f) => "You met " + f.x.n + " at the market when you both reached for the last bag of rice. You have seen each other twice since then."],
  ["hospital", null, (f) => "You met " + f.x.n + " in the waiting room of the hospital, and you were still talking when your name was called."],
  ["mate", mate(30), (f) => f.m + " introduced you to " + f.x.n + ", and has been asking you about it ever since."],
  ["rain", null, (f) => "You and " + f.x.n + " waited out a storm under the same roof. You would like to see each other again."],
  ["job", job, (f) => "You met " + f.x.n + " near " + f.pl + " on a mission. " + f.x.n + " wrote to you afterward, and you wrote back."],
  ["book", null, (f) => "You met " + f.x.n + " at the bookshop. You had both come for the same book, and you agreed to share it."],
], [(f) => "You met " + f.x.n + " this year and think about it often."]);

lines("genin", [
  ["yes", loyal, () => "A Genin asked you to help with shuriken practice, and you gave up your free afternoons for it until autumn."],
  ["fall", loyal, () => "A Genin froze on a mission that you were leading. You talked about it with them afterward, and they stayed in the service."],
  ["letter", loyal, () => "The parents of a young shinobi you had trained sent you a letter of thanks."],
  ["class", kage, () => "You taught a class at the Academy for one day. The children only wanted to know about your scars."],
  ["bands", kage, () => "You gave out the headbands at the Academy yourself this year. One of the children had practiced the bow for a week."],
  ["cat", kage, () => "A Genin squad had caught the wrong cat twice. You signed the report, and gave them the next mission anyway."],
  ["map", loyal, () => "A young squad was about to leave with the wrong map. You noticed it at the gate."],
  ["safe", loyal, () => "You showed a group of Genin how to fall without hurting themselves. The hospital has noticed the difference."],
  ["armor", loyal, () => "A Genin could not pay for armor. You gave away your old one, and it almost fits."],
  ["dark", loyal, () => "A Genin was afraid of the dark and had not told the squad. You shared the night watch until it was better."],
  ["late", loyal, () => "A Genin who was always late told you why: there are three small brothers at home. The training begins an hour later now."],
], ["You spent some of your free time helping younger shinobi."]);

lines("child", [
  ["signs", null, () => "You spent the year copying hand signs from the older children and got four of the twelve right."],
  ["wall", null, () => "You learned to climb the wall behind the house this year. You were caught twice."],
  ["parent", parent, (f) => (f.p === "your parents" ? "Your parents" : f.p.replace(/^y/, "Y")) + " let you hold a real kunai for the first time, with both hands."],
  ["older", older, (f) => "You followed your " + f.w + " " + f.b + " everywhere this year, and you were allowed to stay most of the time."],
  ["river", null, () => "You tried to walk on water because you had seen a shinobi do it. A neighbor pulled you out."],
  ["cat", null, () => "You fed a stray cat all winter, and now it waits for you at the gate."],
  ["count", null, (f) => "You counted the steps to the top of the " + (f.c.village === "konoha" && f.c.year >= 900 ? "stone faces" : "watchtower") + ". You got a different number each time."],
  ["friends", null, () => "You played ninja in the street until dark for most of the summer, and lost a tooth doing it."],
  ["frog", null, () => "You kept a frog in your pocket for a whole day. It was the day your grandmother came to visit."],
  ["tofu", null, () => "You were sent out to buy tofu, and came home with a wooden shuriken. There was only rice that evening."],
  ["fort", null, () => "You built a hidden village out of boxes in the yard. It had a gate, a guard and a password, and it stood until the first rain."],
  ["dark", null, () => "You decided that you were not afraid of the dark anymore, and slept without the lamp for nine nights."],
], ["You grew a good deal this year.", "You lost two teeth this year, and grew out of your sandals."]);

lines("sib", [
  ["yard", null, (f) => "You trained with your " + f.x.w + " " + f.x.b + " in the yard. Your " + f.x.k + " improved."],
  ["race", null, (f) => f.x.b + " raced you to the village gate and back. You lost, but your " + f.x.k + " improved."],
  ["old", age(20), (f) => "You and " + f.x.b + " found time to train together again. You used the same patch of ground as when you were children, and your " + f.x.k + " improved."],
  ["trick", null, (f) => f.x.b + " showed you a trick that your parents do not know about. Your " + f.x.k + " improved."],
  ["talk", null, (f) => "You and " + f.x.b + " trained in the morning and talked for the rest of the day. Your " + f.x.k + " improved a little."],
  ["job", job, (f) => "You showed " + f.x.b + " what you had learned near " + f.pl + ", and practiced it together. Your " + f.x.k + " improved."],
], [(f) => "You trained with " + f.x.b + ". Your " + f.x.k + " improved."]);

/* ---------- children ---------- */
const son = (k) => (k.gender === "f" ? "daughter" : "son");
lines("born", [
  ["long", wife(), (f) => "Your " + son(f.x.k) + " " + f.x.n + " was born this year. " + f.s + " had a long labor, but both of them are healthy."],
  ["early", wife(), (f) => "Your " + son(f.x.k) + " " + f.x.n + " was born three weeks early. " + f.s + " and the baby stayed in the hospital until both were strong enough to come home."],
  ["parent", both(wife(), parent), (f) => "Your " + son(f.x.k) + " " + f.x.n + " was born this year. " + f.p.replace(/^y/, "Y") + " came to stay for a month so that you and " + f.s + " could sleep."],
  ["second", kid(1, 14), (f) => f.n + " has a little " + (f.x.k.gender === "f" ? "sister" : "brother") + " now. Your " + son(f.x.k) + " " + f.x.n + " was born this year."],
  ["loss", loss(4), (f) => "Your " + son(f.x.k) + " " + f.x.n + " was born this year. You were sorry that " + f.d + " did not live to see it."],
  ["job", job, (f) => "You were on your way back from " + f.pl + " when your " + son(f.x.k) + " " + f.x.n + " was born. You got home two days later."],
  ["mate", both(wife(), mate(40)), (f) => "Your " + son(f.x.k) + " " + f.x.n + " was born this year. " + f.m + " was the first person outside the family to hold the baby."],
], [(f) => "Your " + son(f.x.k) + " " + f.x.n + " was born this year, and is healthy."]);

lines("teach", [
  ["best", null, (f) => "You trained " + f.x.n + " for most of the year. " + (f.x.up ? "Their" : "Their") + " overall grade is " + f.x.g + "."],
  ["left", (f) => f.x.k.age >= 5 && f.x.k.age < 14, (f) => "You taught " + f.x.n + " to throw with the left hand as well as the right. The overall grade is " + f.x.g + "."],
  ["walk", (f) => f.x.k.age >= 6 && f.x.k.age < 11, (f) => f.x.n + " walked up a tree without using any hands this year. The overall grade is " + f.x.g + "."],
  ["water", (f) => f.x.k.age >= 9 && f.x.k.age < 16, (f) => "You taught " + f.x.n + " to stand on water. It took most of the summer. The overall grade is " + f.x.g + "."],
  ["fall", (f) => f.x.k.age < 9, (f) => "You taught " + f.x.n + " how to fall without getting hurt, which is the first thing you were taught yourself. The overall grade is " + f.x.g + "."],
  ["think", (f) => f.x.k.age >= 8, (f) => "You gave " + f.x.n + " one problem to solve each week and did not help. The overall grade is " + f.x.g + "."],
  ["wife", wife(), (f) => "You and " + f.s + " trained " + f.x.n + " together this year and did not always agree on how. The overall grade is " + f.x.g + "."],
  ["job", (f) => f.x.k.age >= 10 && job(f), (f) => "You went through your mission near " + f.pl + " with " + f.x.n + " step by step and asked what should have been done. The overall grade is " + f.x.g + "."],
  ["dog", both(dog), (f) => f.d + " helped you to train " + f.x.n + " this year by being very hard to catch. The overall grade is " + f.x.g + "."],
  ["stop", (f) => f.x.k.age >= 7, (f) => f.x.n + " wanted to give up in the spring. You took a week off together, and went on afterward. The overall grade is " + f.x.g + "."],
  ["win", (f) => f.x.k.age >= 13, (f) => f.x.n + " got a hit on you in training this year, and it was not luck. The overall grade is " + f.x.g + "."],
  ["quiet", null, (f) => "You trained " + f.x.n + " in the mornings before work. The overall grade is " + f.x.g + "."],
], [(f) => "You trained " + f.x.n + " this year. The overall grade is " + f.x.g + "."]);

lines("again", [
  ["walk", null, (f) => "You had already trained " + f.x.n + " as much as a year allows, so you went fishing together."],
  ["rest", null, (f) => f.x.n + " cannot learn more this year. You spent the time together anyway, and it was good for both of you."],
], [(f) => "You spent some more time with " + f.x.n + "."]);

lines("school", [
  ["first", null, (f) => f.x.n + " started at the Academy this year."],
  ["walk", null, (f) => "You walked " + f.x.n + " to the Academy on the first day. " + he(f.x.k).replace(/^./, (q) => q.toUpperCase()) + " asked you to stop at the corner."],
  ["wife", wife(), (f) => f.x.n + " started at the Academy. " + f.s + " had sewn the family's name into " + his(f.x.k) + " coat."],
  ["seat", null, (f) => f.x.n + " started at the Academy and sits in the third row, next to the window."],
  ["brother", kid(8, 15), (f) => (f.n === f.x.n ? f.x.n + " started at the Academy this year." : f.x.n + " started at the Academy, where " + f.n + " already knows everybody.")],
], [(f) => f.x.n + " started at the Academy."]);

lines("kids", [
  ["fight", kids, (f) => f.a + " and " + f.b + " did not speak to each other for a week in spring, and nobody would tell you why."],
], [""]);

lines("date", [
  ["walk", null, (f) => "You and " + f.x.n + " walked along the river and talked until it was dark."],
  ["food", null, (f) => "You took " + f.x.n + " to the noodle stall at the gate. You were the last two customers to leave."],
  ["work", null, (f) => f.x.n + " asked you what your work is really like, and you gave an honest answer."],
  ["rain", null, (f) => "You had planned a picnic with " + f.x.n + ", and it rained. You ate it at home on the floor."],
  ["family", null, (f) => f.x.n + " introduced you to the family. They asked a great many questions, and you were invited back."],
  ["train", null, (f) => f.x.n + " wanted to learn how to throw a kunai. By evening one in five hit the post."],
  ["job", job, (f) => "You brought " + f.x.n + " a small gift from " + f.pl + "."],
], [(f) => "You spent a good day with " + f.x.n + "."]);

lines("watcher", [
  ["coat", null, () => "A pale man in a white coat watched you train from the edge of the forest. He left when you walked toward him."],
  ["ask", mate(20), (f) => "A pale man asked " + f.m + " questions about you in a tea house. " + f.m + " did not answer them, and told you about it."],
  ["note", null, () => "Somebody left a note in your weapons pouch with an address and no name. You did not go."],
  ["shoes", null, () => "Somebody was in your room while you were asleep. Your shoes stood in the wrong order, and nothing was missing."],
  ["wall", null, () => "Somebody has drawn your face on the wall of an alley, and has written next to it when you leave the house."],
], ["Somebody has been asking questions about you."]);
void noclan; void him; void v; void F;

/* what does not happen to whoever leads the village */
unlessKage("hurt", "poison cold bees heat kid"); unlessKage("fest", "guard neighbor"); unlessKage("find", "uzu job mate client map neighbor teach herbs book kunai wedding boar song");
unlessKage("praise", "job mate client kage young calm teacher neighbor clan bridge night storm drill clean"); unlessKage("genin", "fall dark late");
