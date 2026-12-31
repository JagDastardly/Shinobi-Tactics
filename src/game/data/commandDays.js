/* The first commands of a Chunin: you lead two Genin, and nobody is standing behind you (systems/commands.js).
     title|what happens
       -answer|what it asks for (core/lean.js)|the skill that decides it|what came of it|what came of it when it went wrong
     =picture, as in data/geninDays.js
   {a} and {b} are the two Genin. They stay the same from year to year. */
import { daysWithFeel } from "./sceneFeel.js";
export const COMMANDS = []; let day = null;
const DECK = `
The Ferry That Did Not Come|You are bringing a doctor to a village behind the river. The ferry lies on the other side, and nobody answers. {a} wants to swim across.
-Let {a} swim, with a rope|bold 1,trust 1|spd|{a} reached the other side and brought the ferry back. The ferryman had been asleep, and the doctor was there before dark.|The current was stronger than it had looked. {a} broke an arm on a rock, and you pulled {a} back on the rope. The doctor had to treat the arm on the bank, and you arrived late.
-Walk to the bridge, half a day upstream|wait 1,bold -1|con|You arrived late and tired, but nobody was hurt. The doctor said that she had never been brought anywhere so carefully.|The bridge had been washed away in the spring. You came back in the night, and the village had waited two days for the doctor.
-Find out first why nobody answers|wonder 1,wait 1|int|You saw smoke behind the hut, and none from the chimney. Two men had tied up the ferryman, and they had not counted on three shinobi.|You watched the other bank until evening. The ferryman had been asleep, and you had lost half a day.
=land river|day||a 330,b 440,me 560,old 760 235|bag 690 398 50
A Fight That Is Not Yours|Two villages are arguing about a well, and somebody has brought a sword. Your order is to deliver a letter, and nothing else.
-Step between them|bold 2,kind 1|tai|You stood in the middle until the man with the sword was ashamed. They agreed to draw water on different days, and {b} wrote it down for them.|You stood in the middle, and somebody threw a stone. {b} needed four stitches, and the letter was late.
-Deliver the letter, and report the argument|trust 1,wait 1|int|The letter arrived on time. The office sent somebody who knew both villages, and the two villages share the well now.|The letter arrived on time. By the time somebody came, the well had been filled with earth.
-Ask both sides what they want|kind 1,wonder 1|int|It was about a wedding, and not about water. {a} understood that first, and you let {a} talk.|They told you two stories that did not fit together, and both sides said that you were on the side of the other one.
=land wild|day|well 500 380 120|old 250 240,old2 340 245,me 520,a 640,b 730,local1 880 245 <|
The Genin Who Did Not Sleep|On the third night {b} falls asleep on guard. Nothing has happened, and {a} is the only one who has seen it.
-Take the rest of the watch yourself|kind 2,wait 1|con|{b} woke up and saw who was sitting there. Since then {b} asks for the last watch, and has never fallen asleep on guard again.|You were so tired the next day that you walked past the turning. {a} noticed it after an hour.
-Wake {b}, and talk about it in the morning|trust 1,bold 1|int|It was a short talk. The mother of {b} is ill, and {b} had not wanted to tell you. You changed the plan for the watches.|It became a quarrel. {b} did what you asked after that, but did not say another word until you were home.
-Make both of them stand guard together|wait 1,kind -1|con|They were angry with you, and then they talked all night. They have been friends since then.|They argued all night, and everybody in the valley knew where your camp was.
=land forest|night|cloth 300 250 110|a 330 225,me 470,b 690 215|fire 560 404 30
The Wrong Man|You have caught the thief you were sent for. {a} says that you have the brother of the thief: the ears are different from those in the picture.
-Believe {a}, and let him go|trust 2,kind 1|int|You found the right one in the next village, with the bag still on his back. You have asked {a} to check every picture since then.|He was the thief after all, and his ears had been drawn badly. The client paid only half.
-Take him along, and let the office decide|wait 1,trust -1|int|It was the brother. He got an apology and dinner, and told the office where the other one was hiding.|It was the brother. He sat in a cell for nine days, and the other one was over the border.
-Ask him something that only the thief can know|wonder 2|gen|He did not know what had been in the bag. You let him go, and he showed you the way.|He gave the right answer because he had guessed it. You brought home an innocent man, and had to walk back with him.
=land village|day||old 560 245,me 400,a 280,b 760 <|
Rain on the Pass|A storm is coming, the wagon is stuck, and the merchant offers to pay twice if you go on. {b} is limping.
-Turn back to the last hut|kind 1,bold -1|int|The pass was under snow by the evening. The merchant paid the usual price and asked for you by name the next time.|The storm went around the mountain. The merchant lost a day and told everybody about it.
-Go on, and carry {b}|bold 2,kind 1|str|You reached the other side with the last light. The merchant paid twice, and you gave {b} half of it.|The wagon slid into the ditch, and so did you. All of you got out, and most of the cloth did not.
-Unload half of the wagon|thrift 1,wonder 1|int|The wagon came free at once. You fetched the rest in the morning, and nothing was missing.|The wagon came free at once. By the morning somebody had taken the rest.
=land gorge|day|wagon 640 402 130|b 230 225,a 330,me 460,old 830 240 <||rain
An Order You Do Not Like|The letter says that you are to burn the bridge behind you. There is a family with a cart on the other side.
-Wait until they are across|kind 2,bold 1|con|They needed an hour. You burned the bridge behind them, and the enemy arrived when it was gone.|They needed an hour. So did the enemy, and you had to fight on the bridge before you could burn it.
-Burn it, and show them the ford|wait 1,trust 1|int|{a} ran down to the ford and stood in the water until the last child was across.|The ford was deeper than on the map. They turned around, and nobody knows where they went.
-Ask the office whether it has to be this bridge|wonder 1,trust 1|int|The answer came by bird within an hour: any bridge would do. You burned the old one that nobody used.|The answer came by bird the next day. By then the enemy was across.
=land river|evening||me 370,a 250,b 480,old2 790 240 <|wagon 890 402 110
The One Who Is Better|{a} is faster than you, and all three of you have noticed it. Today somebody has to cross a rooftop and fetch papers from a house, and only one can go.
-Send {a}|trust 2|int|{a} was over and back before you had counted to sixty. In the report of the village it says that you know your people.|{a} slipped on the last tile, and hung there until you had climbed up. Nobody was hurt, and everybody had heard it.
-Go yourself|bold 1,trust -1|spd|You did it well, and {a} watched where you put your feet.|You did it too slowly. The window was closed when you got there, and {a} said nothing on the way home.
-Let them find a way without the roof|wonder 2,wait 1|int|{b} asked the cook for the key, and you walked in and took the papers. It was the shortest mission of the year.|They found a cellar, and in the cellar there was a dog. You came home with torn pants and without the papers.
=land village|night||me 340,a 460,b 580|light 760 300 9
`;
const ask = (t) => Object.fromEntries(t.split(",").map((x) => { const [k, n] = x.trim().split(" "); return [k, +n]; }));
DECK.split("\n").map((x) => x.trim()).filter(Boolean).forEach((l) => {
  if (l.startsWith("-")) { const [t, a, stat, good, bad] = l.slice(1).split("|"); day.a.push({ t, ask: ask(a), stat, good, bad }); return; }
  if (l.startsWith("=")) { const [st, time, back, who, front, weather] = l.slice(1).split("|"), [stage, place] = st.split(" "); day.pic = { stage, place, time, back, front: front || "", ...(weather ? { weather } : {}), who: who.split(",").map((q) => { const f = q.trim().split(" "), left = f.includes("<"), n = f.filter((x) => x !== "<"); return { id: n[0], x: +n[1], tall: +n[2] || 250, y: 0, left }; }) }; return; }
  const [t, d] = l.split("|"); day = { id: t, t, d, a: [] }; COMMANDS.push(day);
});
/* what the people in them feel (data/sceneFeel.js) */
daysWithFeel(COMMANDS);
