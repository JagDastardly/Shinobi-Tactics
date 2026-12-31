/* What the parts of data/trials.js look like. One line for each of them, and for how the day ends:
     part|stage and place|time|things behind|who stands where|things in front|the weather, if the text names it
   who: me, me2 (your clone), T, R, V, F, M, H, E, L, O, K as in data/trials.js, T2 (you, looking like your teacher), kid1 and kid2 (from your class), own1 to own4 (your side), foe1 to foe4 (the other side), farmer, old, dead (under the white cloth)
        A number after the place is how tall somebody is, a third one where their feet are, "<" turns them to the left, "down" lets them lie, "bound" ties their hands
        own and foe as a color are the colors of the two sides
   ui/sceneMaker.js draws it as the country builds in those years: before the villages a hall is a hall of trunks, and a class is no class at all */
import { withFeel } from "./sceneFeel.js";
const LINES = `
yard:clone|hall|day|board 500 262 250|kid1 120 205,me 300,me2 440,T 800 265 <|desk 800 396 96
yard:change|hall|day|board 500 262 250|kid1 110 205,kid2 200 205,T2 420 265,T 580 265 <|
yard:log|hall|day|board 500 262 250|T 180 265,kid1 870 205 <,kid2 790 205 <,me 660 <|ball 420 250 17,log 545 404 72
yard:rope|hall|evening|board 500 262 250|T 220 265,me 560 bound|desk 740 396 84,candle 740 306 40
yard:targets|land forest|day|target 560 196 27,target 700 150 23,target 850 214 25|T 140 265,me 330|kunai 470 372 44 .5
yard:map|land forest|day|rock 820 392 80|me 400|map 560 390 90
yard:dunes|land dunes|day||me 400|bottle 560 384 34
yard:pier|land harbor|evening||me 280,T 780 265 <|bell 540 300 42
yard:gorge|land gorge|day||T 130 265,me 280|flag 590 232 30
yard:stone|land pass|day|rock 690 404 250|T 150 265,me 400|
yard:letter|land village|day||me 330,T 820 265 <|scroll 440 330 40|rain
yard:fall|land river|day|cascade 640 352 200|me 330|rock 860 404 90
yard:grass|land fields|day||me 300,R 700 175|grain 610 404 120,grain 700 408 130,grain 790 404 120
yard:fire|land snow|evening||T 150 265,me 370,R 760 <|log 540 404 42,fire 610 406 26
yard:box|land village|day||me 370,T 720 265 <|chest 540 404 62
yard:spring|land springs|day||me 330,granny 640 238 <|key 560 372 30
yard:leaves|land village|evening||me 250,T 640 250 <|leaf 380 392 34,leaf 460 402 30 .8,leaf 540 390 32 2,leaf 730 398 34 1.4,leaf 810 388 28 .4
yard:flag|land village|evening|pole:c0503c 690 214 58|me 240,T 860 265 <|
yard:arm|land wild|day|rock 860 388 80|me 340,T 160 265,R 600 down|wrap 730 396 50
yard:fight|land village|day|pole 110 404 100,pole 890 404 100|kid1 160 205,me 330 275,T 500 215,R 670 275 <,kid2 850 205 <|
yard:up|hall|day|board 500 262 250|kid1 160 205,R 300,me 470 270,T 700 265 <|band 585 396 54
yard:down|land village|evening||me 380,T 590 265 <|
first:armor|hall|day||M 620 265 <,me 380|armor 500 372 110
first:rice|hall|day||M 610 265 <,me 400|table 508 408 62,bag 508 356 60
first:name|land village|day|arch 760 404 130|own1 120,F 240,me 370,V 520 270 <|
first:friend|land village|day|hut 720 404 220|me 400,F 560 <|
first:river|land river|day||O 800 108 226 <,me 250|bottle 752 224 19,bottle 380 380 40,bottle 420 384 36
first:fog|land fields|day||F 160,me 300,V 440 270||fog
first:wounded|land forest|day||me 330,O 640 down|
first:pit|land wild|day||V 110 265,F 230,me 370|dug 660 386 120,spade 830 356 56 .5
first:line|land fields|day|pole:own 70 404 110,pole:foe 905 404 110,smokes 520 300|own1 90 265,V 190 270,F 290,me 400,O 610 <,foe1 730 265 <,foe2 830 265 <|
first:up|land village|evening|arch 800 404 130|M 250 265,me 400 270,V 560 270 <|fire 680 404 40
first:down|hall|night||M 690 265 <,V 300 270|cot 500 404 150
head:watch|land wild|night||me 330,V 700 270 <|fire 500 404 46
head:letter|hall|night||own1 200 265,own2 300 255,old 400 250,me 690 <|desk 690 396 92,candle 610 312 38
head:offer|land village|night|well 560 404 80|me 360,foe1 760 265 <|coin 640 392 40
head:map|hall|evening|board 500 262 220|V 260 270,me 390,E 640 250 <|light 780 270 16
head:feast|land village|night|hut 170 404 200|own1 330 265,me 440,H 620 270 <,own2 780 265 <|fire 530 404 60,jar 710 396 50
head:field|land fields|day||V 170 270,me 320,farmer 700 260 <,K2 800 175 <|
head:child|land forest|day||V 200 270,me 370,K 600 215 <|
head:birds|land pass|day||own1 150 265,V 270 270,me 400|rock 700 398 100,rock 850 404 80
head:truce|land fields|evening|pole:f1ece0 880 404 100|me 200,foe1 540 265,foe2 800 265|bier 670 404 90
head:bridge|land gorge|day||own1 110 265,own2 210 265,me 330|
head:shout|land fields|day|pole:own 60 404 110,pole:foe 930 404 110|own1 90 265,H 200 270,me 330,foe1 680 265 <,foe2 780 265 <,foe3 880 265 <|
head:banner|land fields|day|smokes 700 300|own1 90 265,own2 190 265,me 320,own3 620 down|fallen:own 800 388 92
head:order|land pass|day|pole:own 850 296 62|own1 120 265,own2 230 265,me 360|grain 640 392 60,grain 720 396 60,grain 800 392 60
head:old|land fields|evening||me 330,white 660 262 <|
head:hill|land fields|day|smokes 930 270,mound 700 372 150|own1 120 265,V 230 270,me 350|
head:duel|land fields|day|pole:own 60 404 110,pole:foe 930 404 110|V 100 270,H 210 270,me 350 270,O 640 270 <,foe1 780 265 <,foe2 880 265 <|
head:up|land village|day|arch 150 404 130,pole:own 930 404 110|V 290 270,me 430 270,H 580 275 <,E 710 250 <,L 830 262 <|
head:down|land village|evening||me 380,V 560 270 <|fire 700 404 36
`;
export const TRIAL_SCENES = withFeel(Object.fromEntries(LINES.trim().split("\n").map((l) => { const [id, st, time, back, who, front, weather] = l.split("|"), [stage, place] = st.split(" "); return [id, { stage, place, time, back, front, ...(weather ? { weather } : {}), who: who.split(",").map((q) => { const f = q.trim().split(" "), n = f.slice(1).map(Number).filter((x) => x > 0); return { id: f[0], x: n[0], tall: n[1] || 250, y: n[2], left: f.includes("<"), pose: f.includes("down") ? { down: true } : f.includes("bound") ? { bound: true } : undefined }; }) }]; })));
