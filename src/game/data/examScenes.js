/* What every part of a Chunin Exam looks like. One line for each part of data/examParts.js:
     part|stage and place|time|things behind|who stands where|things in front
   who: me, a, b (your team), chief (the examiner), rival, rival2, hurt, client, child, old, hunter (a hunter-nin of the host), guard.
   A number after the place in the row is how tall somebody is, "<" turns them to the left. ui/sceneMaker.js draws it in the colors of the country */
import { withFeel } from "./sceneFeel.js";
const LINES = `
Community:Three Rooms, One Result|hall|day|wallp 355 300 1,wallp 645 300 1|a 215,me 500,b 785|desk 215 390 95,desk 500 390 95,desk 785 390 95
Community:The Rope|land gorge|day||a 120,me 215,b 310,rival 760 190 <,rival2 850 190 <|line 240 270 60 740 300
Community:Team Against Team|arena|day|pole:4f7fa3 60 400 110,pole:c0503c 860 400 110|a 170,me 400,b 510 270,rival 720 <,rival2 820 <|
Compassion:The List|hall|day|cot 120 392 90,cot 320 392 90|me 540,chief 860 270 <|desk 540 390 95,medic 700 350 60
Compassion:People to Find|land wild|evening|smoke 640 250 90|me 380,b 270,hurt 680 210 <|wrap 790 385 60,light 450 260 10
Compassion:An Opponent Who Cannot Yield|arena|evening||me 370 270,hurt 640 230 <,guard 900 250 <|kunai 510 398 50 .8
Freedom:An Empty Page|hall|day||chief 170 260,me 560|desk 560 390 100
Freedom:Open Country|land fields|day||a 180,me 300,b 410,old 800 240 <|map 640 370 90
Freedom:A Fight with Your Own Rules|arena|day|sign2 500 330 80|me 300 270,rival 700 270 <|
Strength:The Stone|hall|evening|aura:3f78b8 500 176 230,rock 500 150 170,bell 860 110 80|a 330,me 500,b 670,chief 900 230 <|
Strength:The Pass|land pass|day|wall 640 340 130,wall 740 340 130|a 200,me 330,b 440|rock 560 385 90,rock 840 380 110
Strength:Single Fights|arena|day||me 320 280,rival 690 280 <|
Secrecy:A Paper That Nobody Can Solve|hall|day||guard 80 240,a 270,me 500,b 730,chief 920 250 <|desk 270 390 95,desk 500 390 95,desk 730 390 95
Secrecy:Hunters in the Fog|land wild|night||hunter 850 240 <,me 290,a 400,b 185|bush 640 395 110,bush 730 400 80
Secrecy:A Question About Your Team|hall|evening|lamp 500 100 18|a 180,me 300,b 420,chief 800 270 <|bench 800 405 90
Order:An Order with a Mistake|hall|day|map 500 130 120|me 380,chief 760 260 <|desk 380 390 105,scroll 620 380 60
Order:Four Posts|land post|day||a 170,me 290,b 400,child 690 170 <|flag 850 340 110
Order:The Trial|arena|day||me 500 270,guard 220 250,child 310 160,chief 850 260 <|bench 500 415 90,scales 560 310 64
Duty:A Thousand Names|hall|night|lamp 250 100 18,lamp 750 100 18|a 270,me 500,b 730|desk 270 390 95,desk 500 390 95,desk 730 390 95,scroll 610 390 55,scroll 385 390 55
Duty:The Message|land wild|evening||me 330,old 700 250 <|letter 430 330 44
Duty:Five Strangers|arena|day||me 200 270,rival 470,rival2 580,child 680 220,b 790,guard 890 <|
Endurance:Night Watch|hall|night|lamp 500 100 20|a 260 200,me 500,b 740 200,chief 930 230 <|desk 500 390 95,cup 380 390 40
Endurance:Water for Two|land wild|day||a 190,me 310,b 420,hurt 720 210 <|jar 560 380 70
Endurance:The Last One Standing|land harbor|day|sea 0 300 60,stilt 240 350 60,stilt 420 340 60,stilt 600 350 60,stilt 780 340 60|a 240 205 290,me 420 205 280,rival 600 205 290 <,b 780 205 280 <|
Craft:The Broken Lock|hall|day|key 500 130 80|a 215,me 500,b 785|desk 215 390 95,desk 500 390 95,desk 785 390 95,lock 500 316 50,lock 215 316 50,lock 785 316 50
Craft:The Crossing|land river|day|sea 0 330 50|a 380 200 372,me 480 200 372,b 580 200 372|raft 480 385 110,edge 820 380 60
Craft:Exchanged Weapons|arena|day||me 330 270,rival 670 270 <|staff 500 330 110 .6,sword 500 330 110 -.6
Knowledge:The Code|hall|day|book 500 130 80|a 300,me 500,b 700,old 900 230 <|bench 500 410 210,rolled 380 318 50,rolled 500 318 50,rolled 620 318 50
Knowledge:The Ruins|land empty|day||me 330,a 440,old 800 240 <|pot 620 385 70,spade 540 380 70 .5
Knowledge:The Plan|arena|day||me 250 260,chief 800 260 <,client 890 250 <|bench 520 420 150,tower 450 306 80,wall 550 312 70
Trade:The Client|hall|day||me 360,client 700 260 <|bench 530 410 130,coin 480 318 40,letter 590 318 44
Trade:The Cart|land fields|day|wagon 560 402 130|a 200,me 340,b 780,child 880 170 <|bag 450 390 50
Trade:The Bodyguard|arena|day||client 280 240,me 420 270,hunter 700 260 <,guard 840 250 <|
Faith:The Shrine|land shrine|evening||me 400,old 720 240 <|candle 560 385 50,bell 620 380 46
Faith:The Pilgrims|land wild|night||old 200 230,child 290 160,client 390 230,me 640,a 740,b 840|light 235 300 9,light 320 330 7,light 425 290 9
Faith:The Oath|arena|evening|candle 440 300 60,candle 560 300 60|me 340 270,rival 660 270 <,chief 500 220|
`;
export const EXAM_SCENES = withFeel(Object.fromEntries(LINES.trim().split("\n").map((l) => { const [id, st, time, back, who, front] = l.split("|"), [stage, place] = st.split(" "); return [id, { stage, place, time, back, front, who: who.split(",").map((q) => { const f = q.trim().split(" "), left = f.includes("<"), n = f.filter((x) => x !== "<"); return { id: n[0], x: +n[1], tall: +n[2] || 250, y: +n[3] || 0, left }; }) }]; })));
