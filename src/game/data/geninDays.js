/* A Genin's years with a sensei and a team: once a year, one day is told in full (systems/geninYears.js).
     value|title|what happens
       -answer|what it asks for (core/lean.js)|what came of it|who remembers it: s sensei, a, b, or ab
       =picture for the scene, as in data/examScenes.js: stage and place|time|behind|who stands where|in front|the weather, if the text names it
   "Any" fits everywhere. The others come from what the village cares about, and one of them now and then from somewhere else, on a mission.
   {s} is your sensei, {a} and {b} are your team. The sensei writes one line about every one of these days (REPORT), and the judges of the Chunin Exams read them */
const DECK = `
Any|The First Morning|{s} has put two rice balls on a tree stump and says that there are four of you. You have until noon to decide what happens with them.
-Break both of them in half|kind 1,trust 1|You gave everybody a half, {s} as well. {s} ate it, stood up and told all three of you to come back tomorrow at six.|sab
-Take one before the others do|bold 1,kind -1|You ate one, and {b} ate the other. {s} sent all of you home, and you had to repeat the morning a week later.|-a
-Ask what the point of it is|wonder 1,bold 1|{s} said that it was a test of whether you would share. Then you divided the rice together.|s
=land forest|day|bowl 640 340 60|a 160,me 280,b 400,sensei 800 280 <|
Any|A Boy at the Road|You are guarding a wagon of salt. A boy at the side of the road says that his father is stuck under a cart in the forest, and {s} asks what you want to do.
-Go with him, all of you|kind 2,trust 1|The father was there, and you lifted the cart together. Two sacks of salt were stolen in the meantime, and {s} paid for them.|ab
-Send {b}, and stay with the wagon|wait 1,trust 1|{b} freed the man alone. Two thieves who had waited for you to leave went away again.|b
-Say that it may be a trap|trust -1,wait 1|{s} went alone to look. The father was real, and so were the two men who hid behind him, and {s} brought them back tied up.|s
=land wild|day|wagon 760 402 130|child 160,me 330,a 440,b 550,sensei 890 270 <|
Any|An Evening in the Rain|It rains on the cloth above your camp. {a} has not said anything since the afternoon, and {b} is burning the rice.
-Sit down next to {a}|kind 1,wait 1|{a} told you after a while what had happened: a moment of fear in the fight, which nobody had noticed. You have known each other better since then.|a
-Save the rice|bold 1,wonder 1|You and {b} scraped the good part out of the pot, and {b} talked about home for the first time.|b
-Ask {s} about the first team|trust 1,bold 1|{s} told you about three Genin who had grown up together, and that two of them had died in the war. All of you slept badly, and trained harder the next day.|s
=land forest|night|cloth 480 250 110|a 330 220,me 440 220,b 640 220,sensei 800 240 <|fire 545 400 34|rain
Any|A Task Nobody Wants|Your team has to clean the river of the village for a week. {b} says that this is no work for shinobi, and throws the net down.
-Pick up the net and begin|wait 1,kind 1|{b} came back after an hour and helped. An old woman brought you melons on the last day.|b
-Ask {s} for another task|bold 1,wait -1|{s} added one: the ditch behind the river. You finished both, and the client was pleased.|s
-Make a contest out of it|bold 1,wonder 1|Whoever had the least in the net had to pay for dinner. You were done in three days, and {a} paid.|ab
=land river|day||a 220,b 350,me 520,sensei 850 270 <|bag 640 395 60,bag 700 398 50
Community|Two Hurt, One Stretcher|{a} and {b} are both hurt after a rockslide. You can carry one of them, and the village is an hour away.
-Build a second stretcher first|wait 1,wonder 1|It took half an hour, and you pulled both of them behind you. The medics said that both of them would walk again within a week.|ab
-Carry {a}, and come back for {b}|bold 1,wait 1|You ran the way three times. {b} waited alone for two hours and said that the waiting had been worse than the leg.|a
-Send a signal, and stay with both|trust 2|Another team saw the smoke and came. {s} wrote down that you had known when to ask for help.|sab
=land pass|day|rock 700 340 150,rock 800 370 110|a 300 200,b 420 200,me 560|
Compassion|A Thief of Medicine|You have caught the thief from the hospital. She is your age, and has the medicine for her brother in her hands.
-Bring her and the medicine back, and speak for her|kind 1,trust 1|The hospital treated the brother, and she worked there for a month to pay for it. {a} visited them twice.|a
-Let her go|kind 2,bold 1|The brother lived. {s} found out, and you had to explain it to the director yourself.|-s
-Hand her over, as it was ordered|wait 1,kind -1|She was sentenced to three months. The mission was finished, and {b} did not speak to you on the way home.|-b
=land village|evening||girl 640 210 <,me 420,a 300,b 200|medic 560 390 50
Freedom|The Order That Did Not Come|{s} wanted to be back by the evening, and it is morning now. The client asks who decides.
-Decide it yourself, and go on|bold 2|You brought the client home a day early. {s} had been held up at a broken bridge and was proud of you.|s
-Vote, with the client as well|trust 1,wonder 1|It was three votes to one for going on, and you did. {b} had voted against it, and still did the most on the way.|ab
-Wait until noon|wait 2|{s} arrived an hour before noon. Nobody had to look for anybody.|s
=land wild|day||client 300 250,me 440,a 560,b 670|bag 200 395 60
Strength|The Third Round|{s} has beaten all three of you twice this morning. There is one more round before the sun goes down.
-Attack alone, as fast as you can|bold 2|You lasted longer than before and lost a sleeve. {s} showed you afterward which step had been wrong.|s
-Go for {s} together|trust 2|{a} held an arm, {b} held a leg, and you threw {s} to the ground. It was the only round that you won all year.|sab
-Ask to stop, because {b} is limping|kind 1,trust 1|{s} had not seen it. {b} was angry with you until the evening, and then said thank you.|b
=land wild|evening||a 200,me 330,b 450,sensei 760 285 <|
Secrecy|A Letter You Should Not Read|You carry a letter to the border. The seal broke when you fell into a stream, and you can see the first line.
-Close it without reading|wait 1,trust 1|You told {s} about the seal, and that you had not read it. The officer at the border believed you.|s
-Read it, and tell nobody|trust -1,wonder 1|It was about a man in your own village. You did not say anything, and three weeks later he was arrested for what the letter said about him.|
-Read it aloud to your team|bold 1,trust 1|Now your whole team knew it. {a} was afraid for a month that somebody would ask.|-a
=land river|day||me 420,a 560,b 680|letter 520 392 60
Order|The Late Team|You are late for the report, because {b} forgot the maps and you went back for them. The officer at the desk asks for the reason.
-Say that all of you were late|trust 1,kind 1|All three of you ran around the wall ten times. {b} has not forgotten anything since.|b
-Say that {b} forgot the maps|wait 1,kind -1|It was true, and {b} ran alone. The officer wrote down that your report had been correct.|-b
-Show him what you have repaired on the way|wonder 1,bold 1|You had closed a gap in the fence, and he looked at it himself. He crossed out what he had written about you.|s
=hall|day||chief 840 270 <,me 400,a 280,b 520|desk 760 392 100
Duty|The Watch at the Gate|It is your watch, it is cold, and the festival of the village can be heard from here. {a} says that nobody would notice if you went for an hour.
-Stay, and send {a}|kind 1,wait 1|{a} came back with hot chestnuts for you. Nothing happened at the gate that night.|a
-Go together|bold 1,wait -1|{s} was standing at the gate when you came back. {s} was angry, and kept your watch until the morning.|-s
-Stay, all three of you|wait 2,trust 1|You counted the rockets from the wall. {s} brought the three of you a blanket at midnight.|sab
=land village|night|gate 520 330 170|me 330,a 230,b 700 <|light 430 300 9
Endurance|The Long March|The new post is three days away, and there is water for two. {b} has drunk too much on the first day.
-Share what is left, and walk at night|wait 1,kind 1|You arrived at dawn on the third day, thirsty and together. {b} has carried a second bottle since then.|b
-Go ahead and bring water back|bold 2|You ran half a day alone and came back with two full water skins. {s} said that you should have told somebody before you left.|a
-Look for water on the way|wonder 2|You found a spring under a dead tree and marked it on the map. The village uses it to this day.|s
=land wild|day||b 220,a 340,me 470,sensei 640 270|bag 760 395 60
Craft|A Broken Bridge|The rope bridge has torn, and the merchants on the other side have been waiting since yesterday.
-Build it better than it was|wait 1,wonder 2|It took two days. The builder of the village looked at your knots and asked who had taught you.|s
-Tie it together for today|bold 1,wait -1|The merchants crossed, and the bridge held for a week. {b} went back with you to repair it properly.|b
-Carry the goods over the river yourselves|bold 1,kind 1|You walked through the water eleven times. The merchants paid you with a bolt of cloth, and {a} made scarves from it.|ab
=land gorge|day||me 330,a 210,b 450|staff 560 390 90 1.4
Knowledge|The Question in the Archive|You are sorting old scrolls for a week, and one of them describes a battle differently than your teacher did.
-Ask {s} about it|trust 1,wonder 1|{s} had been there. The scroll was right, and {s} told you why the other story is told at school.|s
-Compare it with the others|wait 1,wonder 2|Four scrolls agreed with it, and two did not. You wrote a page about it, and it is in the archive now.|a
-Put it back and say nothing|wait 1,trust -1|You finished sorting on time. You read about that battle again years later, and the mistake was still in every book.|
=hall|day|book 500 130 80|me 430,a 300,b 640|rolled 520 392 60,rolled 580 396 50
Trade|The Client Who Cannot Pay|The farmer has told you after the mission that he has no money. He offers you his second ox.
-Take rice instead, over the winter|thrift 1,kind 1,wait 1|He brought a sack to the desk every month until spring. The mission was paid for in full.|s
-Take the ox|thrift 2,kind -1|The village sold it for more than the mission had cost. The farmer had to pull his plow himself that year, and {a} blamed you for it.|-a
-Do it for nothing|kind 2,thrift -1|{s} paid your share out of a private purse and asked you to talk about such things before you decide.|b
=land fields|day||old 740 240 <,me 440,a 320,b 200,sensei 900 260 <|bag 620 395 60
Faith|The Bell on the Mountain|You have carried new ropes to a temple, and the monk asks you to stay for the evening bell. You would be home a day later.
-Stay and listen|wait 2,kind 1|You sat on the steps for an hour, and nobody said a word. All three of you slept better than for weeks.|ab
-Ring it yourself|bold 1,wonder 1|The monk let you pull. The bell was heard down in the valley, and people there still speak of the night when it rang twice.|a
-Go home, because {s} is waiting|trust 1,wait -1|You were back in time. The monk gave {b} a small bell for the way.|b
=land shrine|evening|bell 700 180 110|old 820 240 <,me 430,a 310,b 200|candle 600 385 40
`;
const ask = (t) => Object.fromEntries(t.split(",").map((x) => { const [k, n] = x.trim().split(" "); return [k, +n]; }));
import { daysWithFeel } from "./sceneFeel.js";
export const DAYS = []; let day = null;
/* another file can add days in the same form */
export function addDays(text) {
  text.split("\n").map((x) => x.trim()).filter(Boolean).forEach((l) => {
    if (l.startsWith("-")) { const [t, a, r, who] = l.slice(1).split("|"); day.a.push({ t, ask: ask(a), r, who: (who || "").replace("-", "").split(""), less: (who || "").startsWith("-") }); return; }
    if (l.startsWith("=")) { const [st, time, back, who, front, weather] = l.slice(1).split("|"), [stage, place] = st.split(" "); day.pic = { stage, place, time, back, front, ...(weather ? { weather } : {}), who: who.split(",").map((q) => { const f = q.trim().split(" "), left = f.includes("<"), n = f.filter((x) => x !== "<"); return { id: n[0], x: +n[1], tall: +n[2] || 250, y: +n[3] || 0, left }; }) }; return; }
    const [value, t, d] = l.split("|"); day = { id: value + ":" + t, value, t, d, a: [] }; DAYS.push(day);
  });
}
addDays(DECK);
/* the line that the sensei writes, by what somebody showed most that day: [if it was a lot of it, if it was the opposite] */
export const REPORT = {
  bold: ["Decided, and did not wait for me.", "Thought before moving."], kind: ["Looked after the others first.", "Finished the task, whatever it cost others."], trust: ["Works with the team, and not beside it.", "Keeps things from the team."],
  thrift: ["Knows what a mission costs.", "Gives more than the village can pay."], wonder: ["Asked a question that nobody else had asked.", "Did it the way it has always been done."], wait: ["Was still there when the others were tired.", "Was already gone when the others were ready."],
};
/* what the people in them feel (data/sceneFeel.js) */
daysWithFeel(DAYS);
