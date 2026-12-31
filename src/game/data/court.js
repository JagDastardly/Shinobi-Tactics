/* The court of a daimyo (systems/daimyoCourt.js, modals/court.jsx).
     COURTIERS   the people who are always there: id: { n: name of the office, d: what they do, temper, dress }
     ASK         what you can ask the daimyo for, once a year. cost: how much favor it uses. glad and cross: who at court likes it and who does not.
                 ask: how it suits the daimyo (core/lean.js). own: it is for yourself, and not for your village
     DAYS_AT     one day of a season at court, told in full, for each post, and for guests without one. The same format as in data/geninDays.js:
                   who|title|what happens
                   -answer|what it asks for|who likes it > who does not|what came of it
                   =picture. ct:t, ct:c, ct:h, ct:m, ct:p and ct:d are the people of the court
     {d} is the daimyo, {t} the treasurer, {c} the commander of the samurai, {h} the heir, {m} the speaker of the merchants, {p} the high priest.
   In the source material the daimyo pay for the hidden villages, order missions, and confirm every new Kage */
import { daysWithFeel } from "./sceneFeel.js";
export const COURTIERS = {
  t: { n: "Treasurer", d: "Pays for everything in the country, your village included.", tempers: ["suspicious", "greedy", "patient"], top: "robe", coat: "haori" },
  c: { n: "Commander of the Samurai", d: "Leads the guards of the residence and the soldiers of the country.", tempers: ["blunt", "stubborn", "loyal"], top: "armor", coat: "none", side: "hip" },
  h: { n: "Heir", d: "Will rule the country one day.", tempers: ["curious", "charming", "reckless", "gentle"], top: "robe", coat: "cape", young: 1 },
  m: { n: "Speaker of the Merchants", d: "Tells the daimyo what the trading houses want.", tempers: ["greedy", "charming", "curious"], top: "shirt", coat: "haori" },
  p: { n: "High Priest", d: "Looks after the temples, and after the people who come to them for help.", tempers: ["gentle", "merciful", "patient"], top: "monk", coat: "none" },
};
export const ASK = {
  budget: { n: "More Money", d: "The daimyo pays your village more this year. It is more stable, and people know who asked.", cost: 18, glad: "h", cross: "t", ask: { thrift: -2, trust: 1 } },
  grain: { n: "Grain for Poor Families", d: "The storehouses of the country are opened. Life in your village becomes calmer, and grain becomes cheaper.", cost: 12, glad: "p", cross: "m", ask: { kind: 2 } },
  samurai: { n: "Samurai for the Border", d: "Soldiers of the daimyo guard the roads to your village.", cost: 14, glad: "c", cross: "t", ask: { wait: 1, bold: 1 } },
  letter: { n: "A Letter to Another Daimyo", d: "The daimyo writes on behalf of your village to the country that likes it least. That village thinks better of yours.", cost: 15, glad: "m", cross: "c", ask: { trust: 1, wait: 1 } },
  pardon: { n: "A Pardon", d: "The daimyo forgives you in public. People fear you less.", cost: 24, glad: "p", cross: "c", ask: { kind: 1, trust: 1 }, own: 1 },
  gift: { n: "A Commission of Your Own", d: "A task for the daimyo that is paid from the treasury, and goes to you alone.", cost: 14, glad: "h", cross: "t", ask: { bold: 1, thrift: -1 }, own: 1 },
};
const DECK = `
guest|An Audience|{d} receives visitors all morning, and the two before you have asked for money. {d} asks what you have come for.
-Say that you came to listen|wait 2|p > |{d} gave you a seat at the side. You heard every case until the evening, and {p} told you afterward who had been lying.
-Offer the help of your village|trust 1,kind 1|m > c|{d} wanted an escort for a wedding, and {m} wanted one for the salt. {c} said that samurai would have done both for less.
-Ask for money as well|bold 2|h > t|{t} laughed first and then {d}, and nobody was angry. You got nothing, but {h} asked who you were.
=hall|day|lamp 90 100 14,lamp 910 100 14|me 250 235,ct:d 560 235 <,ct:t 690 225 <,ct:c 830 250 <|
guest|The Cat of the House|The cat of the residence has run away again. The servants have looked for it since the morning, and {h} is close to tears.
-Look for it yourself|kind 1,wait 1|h > |You found the cat on the roof of the stables after two hours. It scratched you, and {h} laughed for the first time that day.
-Send for a Genin team|trust 1,thrift 1|h > t|Your village sent three Genin, and they had the cat by the evening. {t} paid the bill, and complained about the price.
-Ask why it always runs away|wonder 2|p > |The door to the garden had been locked since the spring. You had it opened, and the cat has come home by itself ever since.
=land village|day||me 260 240,ct:h 520 220,ct:t 800 235 <|bush 640 400 90,bush 720 405 70
guest|Two Houses and One Mill|Two families say that the same mill belongs to them. {d} is tired of both, and asks for the opinion of a shinobi.
-Let them share it by days|wait 1,trust 1|p > |They agreed, because neither of them had expected to get anything. {p} wrote it down before they could change their minds.
-Read the old deeds first|wonder 1,wait 1|t > m|The mill had been sold forty years ago, and the buyer was {m}. {t} was very pleased, and {m} was not.
-Say that the country should own it|bold 1,thrift 1|t > m|{t} liked the idea so much that it became law the same week. Both families work there now and are paid for it.
=hall|day||ct:d 180 240,me 340 235,x1 620 235 <,x2 760 235 <|desk 480 392 90,scroll 480 316 50
guest|A Dinner for a Guest|A daimyo from another country is here for dinner. The guest says in a loud voice that shinobi are a waste of money, and looks at you.
-Say nothing, and pour the tea|wait 2|m > c|The guest talked himself tired. {m} got the contract for the timber that evening, and told you that you had helped with it.
-Show one harmless technique|bold 1,wonder 1|h > p|You lit every lamp in the hall at once. The guest asked what a team like yours costs, and {p} asked you not to do it again near the curtains.
-Tell what your village did in the last winter|kind 1,trust 1|c > |You told how two of your people had held a pass until the samurai came. {c} stood up and confirmed it.
=hall|night|lamp 250 100 18,lamp 750 100 18|ct:d 200 235,ct:m 330 230,x1 520 240 <,me 720 235 <,ct:c 860 250 <|bench 440 410 180,cup 400 372 34
guard|A Knife in the Kitchen|One of your guards has found a knife under the rice in the kitchen. Dinner is in an hour, and nine people work there.
-Have the kitchen closed, and talk to all nine|wait 1,trust -1|c > h|A new cook confessed after the third question. He had been paid by a man whose land {d} had taken. {h} had to eat cold rice.
-Say nothing, and watch who comes for it|bold 1,wait 1|c > p|The new cook came for it during dinner, and you caught his hand. {p} said that you had used {d} as bait, which was true.
-Take {d} out for dinner|wonder 1,kind 1|h > c|You ate noodles in the town, and {d} had not done that for ten years. The new cook ran away because his plan had failed, and {c} is still looking for him.
=hall|evening|lamp 500 100 18|me 250 240,guard 380 250,x1 640 230 <,x2 760 230 <,ct:c 890 250 <|desk 510 392 100,kunai 510 330 50 1.2
guard|The Way to the Temple|{d} goes to the temple on foot every spring. This year there have been threats, and you decide about the way.
-The usual way, with twice as many guards|wait 1,trust 1|p > t|Nothing happened, and the people in the street saw their daimyo. {t} paid for forty extra guards.
-A closed carriage by another road|trust -1,wait 1|c > p|You were there before anybody knew it. {p} was sorry, because many people had waited in the street to see the daimyo.
-A double in the front, {d} among the servants|bold 1,wonder 1|h > c|{d} carried a basket all the way and enjoyed it. {c} heard about it only afterward, and did not speak to you for a week.
=land shrine|day||guard 130 245,ct:d 270 235,me 400 240,ct:p 760 235 <|flag 560 340 100
guard|The Young Guard|A guard of nineteen fell asleep at the door of {d} last night. {c} wants him sent away in front of everybody.
-Send him away|wait -1,kind -1|c > p|He packed his things and went. Nobody has slept on duty since, and {p} found him work at the temple.
-Ask him why|kind 2|p > c|His mother is ill, and he had not slept for three nights. You moved him to the day watch, and {c} calls it a mistake.
-Stand the next night watch with him|bold 1,trust 1|h > |You talked until the morning, and he stayed awake. {h} brought both of you tea and stayed as well.
=hall|night|lamp 500 100 16|me 240 240,x1 430 235,ct:c 740 250 <,ct:p 870 230 <|
guard|{h} Wants to Train|{h} wants to learn how to fight and has asked you. {c} has already said no.
-Teach the first steps|bold 1,wonder 1|h > c|{h} came every morning for a month. {c} watched on the last day and said nothing, but did not forbid it either.
-Ask {c} to teach it with you|trust 2|c > |{c} agreed, and turned out to be a patient teacher. All three of you met twice a week until summer.
-Say that a guard is there so that {h} need not fight|wait 1,bold -1|p > h|{h} accepted it and was disappointed. {p} said that you had told the truth.
=land village|day||me 330 245,ct:h 520 225 <,ct:c 840 250 <|staff 430 340 110 .5
envoy|The Gift That Was Missing|You are to bring a neighbor twelve bolts of silk. When you count them on the road, there are eleven.
-Say so when you arrive|trust 1,kind 1|p > m|The neighbor laughed and said that nobody had ever told him before. {m} had packed the silk, and had to answer questions at home.
-Buy a twelfth with your own money|thrift -1,wait 1|m > |The new bolt was not quite the same blue, and nobody there noticed. {m} heard about it later, and gave you twice the money back.
-Go back, and look for it|wait 1,wonder 1|t > |You were four days late, and had found out that one of the drivers was a thief. {t} has given you all the lists to check since then.
=land fields|day|wagon 720 402 130|me 330 240,x1 520 235 <|chest 200 395 80,bag 420 400 46
envoy|A Border on Two Maps|Your country has drawn the border on this side of the river, and the other country on that side. Both envoys have brought soldiers.
-Suggest that the river belongs to both|trust 2|m > c|The fishermen of both countries use it now, and pay the same toll. {c} thinks that such a border cannot be defended.
-Measure it together, for as long as it takes|wait 2,wonder 1|t > |It took nine days. Both maps had been wrong, and both countries signed the new one.
-Stay until the other side leaves|bold 2,wait 1|c > p|They left after three days of rain. The river is yours, and {p} says that the village on the other side has no water now.
=land river|day||guard 120 245,me 260 240,x1 700 240 <,x2 840 245 <|map 480 370 100
envoy|What Was Said at Night|After dinner, the envoy of another country tells you that his daimyo is ill and will not live long. He has drunk too much, and regrets it at once.
-Promise to keep it to yourself|trust 2,kind 1|p > c|You kept your word. He sent you a letter every winter afterward, and warned you once about a tax.
-Report it to {d}|trust -1,wait 1|c > p|{d} made use of it, and got a better price for the harvest. The envoy was never sent again.
-Tell {d} that you know something and cannot say it|bold 1,trust 1|h > t|{d} was silent for a while and then nodded. {t} was annoyed that you had not told the secret.
=hall|night|lamp 500 100 18|me 370 240,x1 620 240 <|bench 500 410 130,cup 470 372 34,cup 540 372 34
envoy|The Wrong Bow|You bowed to the brother of a daimyo before you bowed to the daimyo. The hall has gone quiet.
-Apologize at once|kind 1,wait 1|p > |The daimyo accepted it, because nobody apologizes there. The talks began an hour late and went well.
-Say that the brother looked more important|bold 2,wonder 1|h > t|The daimyo laughed, and his brother did not. {h} tells the story to every guest, and {t} asks what it has cost.
-Go on as if it had been intended|bold 1,wait 1|c > m|Nobody dared to ask. The brother believed that your country supports him, and {m} had to write three letters to explain that it does not.
=hall|day||me 260 240,x1 560 245 <,x2 720 240 <,guard 880 255 <|flag 100 330 100
advisor|How Many Shinobi Is Enough|{t} asks why the country needs so many shinobi in a year without a war, and has brought a table with numbers.
-Explain what every group does|wait 1,wonder 1|t > |It took the whole afternoon. {t} crossed out two groups, understood the others, and has not asked again.
-Offer to do with fewer|thrift 2|t > c|{t} thanked you in front of everybody. {c} asked who will stand at the pass in the winter, and you did not have a good answer.
-Ask how much the last war cost|bold 2|c > t|{t} knew the number by heart, and put the table away. {c} invited you to dinner.
=hall|day|map 500 130 120|ct:d 160 235,ct:c 300 250,me 440 240,ct:t 700 230 <|desk 570 392 95,scroll 570 316 50
advisor|A War on Paper|{h} has written a plan for a war, with maps and little flags, and wants to know whether it would work.
-Go through it, step by step|wait 1,kind 1|h > |It would have failed in the second week, because nobody had thought of food. {h} wrote a new one, about food.
-Play it, with you as the enemy|bold 1,wonder 1|h > p|You won in four moves, and {h} wanted to play again at once. {p} asked both of you not to do it in the temple.
-Ask what the war is for|kind 1,wonder 1|p > c|{h} did not have an answer, and thought about it for a week. {c} would have liked to see the plan.
=hall|day|map 500 130 120|ct:h 380 220,me 640 240 <,ct:p 860 230 <|desk 510 392 120,flag 510 350 50
advisor|A Letter from Your Kage|Your Kage has written to the daimyo, and the letter is rude. {d} asks you what is meant by it.
-Read it out as it is written|trust 1,bold 1|c > t|{d} liked it that somebody said it openly, and answered in the same tone. {d} and your Kage have been polite to each other since then.
-Explain what lies behind it|kind 1,wait 1|p > |You told {d} that the money from the court had come late twice. {d} read the letter again, and had it paid on time from then on.
-Say that you belong to the court now|trust -1,bold 1|t > h|{d} was pleased with the answer, and {t} even more. {h} asked whether you would say the same thing in your village.
=hall|evening|lamp 500 100 18|ct:d 260 235,me 520 240 <,ct:t 760 230 <|letter 390 300 46
advisor|Hired by Both Sides|Two merchant houses are in a dispute, and each of them has hired shinobi of your village against the other. {m} finds it funny.
-Have both contracts canceled|bold 1,trust 1|c > m|Both houses had to talk to each other, and agreed after a month. {m} lost the fee.
-Let the teams agree with each other in secret|wonder 2,trust -1|m > p|They only pretended to fight, twice a week, and nobody was hurt. {m} knew it and said nothing, and both houses paid until autumn.
-Propose a rule for it|wait 2|t > |No village may take money from two sides of the same dispute. {t} wrote it, and {d} signed it before the winter.
=hall|day||me 240 240,ct:m 400 235,x1 640 235 <,x2 780 235 <|desk 520 392 90,coin 520 318 40
`;
const ask = (s) => Object.fromEntries(s.split(",").map((q) => q.trim().split(" ")).filter((q) => q.length === 2).map(([k, n]) => [k, +n]));
export const DAYS_AT = DECK.trim().split("\n").reduce((l, line) => {
  if (line[0] === "-") { const [t, a, w, r] = line.slice(1).split("|"), [g, x] = w.split(">").map((q) => q.trim()); l[l.length - 1].a.push({ t, ask: ask(a), glad: g || null, cross: x || null, r }); }
  else if (line[0] === "=") { const [st, time, back, who, front] = line.slice(1).split("|"), [stage, place] = st.split(" "); l[l.length - 1].pic = { stage, place, time, back, front, who: who.split(",").map((q) => { const f = q.trim().split(" "), left = f.includes("<"), n = f.filter((z) => z !== "<"); return { id: n[0], x: +n[1], tall: +n[2] || 240, y: 0, left }; }) }; }
  else { const [w, t, d] = line.split("|"); l.push({ id: w + (l.filter((q) => q.post === w).length + 1), post: w, t, d, a: [] }); } return l;
}, []);
/* what the people in them feel (data/sceneFeel.js) */
daysWithFeel(DAYS_AT);
