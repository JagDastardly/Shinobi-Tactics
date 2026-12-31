/* What it looks like when you do something in your street. The same lines as in data/decisionPics.js; p is the person it is about, and cook, guard, elder and so on are whoever has that place now.
     ASK_PIC    what came of something that they asked of you: "role:request" (data/street.js). ">b" is how it looks when it went wrong
     MEET_PIC   what you come across on the way: "place:title" (data/street.js). ">n" is how it looks when you have decided
     VISIT_PIC  how it looks when you stop by, more than one for each of them */
const L = (t) => Object.fromEntries(t.trim().split("\n").map((l) => { const i = l.indexOf("|"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
export const ASK_PIC = L(`
cook:rush|land village|night|wagasa 500 128 330,stall 700 402 128,bench 420 404 74|me 420 sit glad low,p 700 glad < half,man 190 content,woman 90|table 556 404 50,bowl 556 370 40
cook:rush>b|land village|night|wagasa 500 128 330,stall 790 402 118|me 430 kneel ashamed,p 580 kneel < glad,man 180 surprised,child 270 205 surprised,woman 930 < surprised|bowl 480 408 26 1,bowl 516 416 24,stone 546 412 12
cook:racket|land village|night|stall 720 402 128|me 470 cross resolved,p 720 relieved < heart,man 210 < ashamed low,man3 90 < afraid|
cook:racket>b|land village|night|stall 740 402 128|me 470 kneel pain wound,p 650 < worried comfort,man 220 guarded cross,man3 100 content hips|
cook:bowl|land village|day|stall 640 402 128,bench 420 404 70|me 420 sit brave low,p 640 < glad heart,woman 800 < content,old 880 < content,child 950 205 < glad,man 160|table 530 404 40,bowl 530 376 38
teacher:lecture|class|day||me 350 half thinking,p 130 content cross,child 560 205 < wave,child2 660 210 < sit,child3 760 200 < sit,girl 860 210 < wave|
teacher:lecture>b|class|day||me 350 ashamed brow,p 130 glad lips,child 560 205 < glad,child2 660 210 < sit glad,child3 760 200 < sit,girl 860 210 < wave|
teacher:demo|land train|day||me 330 seal resolved,p 140 content cross,child 600 205 < surprised,child2 700 210 < surprised,child3 800 195 < glad wave|shuri 440 220 50
teacher:demo>b|land train|day||me 330 brow ashamed,p 140 glad lips,child 600 205 < glad,child2 700 210 < glad,child3 800 195 < glad|smoke 440 370 120,smoke 390 390 80
teacher:speech|land village|day|dais 480 402 104|me 480 262 open resolved,p 280 glad clasp,girl 660 215 < glad,boy 740 208 < glad,teen 830 225 < content,old 930 < content,oldw 120 content|flag 180 316 80,flag 880 316 80
smith:test|land forge|day|anvil 820 380 120|me 390 ready resolved,p 640 < glad board|stumps 210 404 80
smith:test>b|land forge|day|anvil 820 380 120|me 390 surprised open,p 640 < ashamed brow|sword 500 396 110 80,stumps 210 404 80
smith:ore|land mine|day||me 360 rest wound,p 600 < surprised chin|sack 480 408 66,rock 700 406 60,gem 712 372 26
smith:ore>b|land mine|day||me 330 kneel pain wound,p 520 < worried comfort|rock 720 406 60
veteran:story|land village|evening|memorial 830 372 120,bench 490 404 126|me 420 sit thinking knees,p 560 < sit sad low|
veteran:grave|land shrine|day|stone 690 396 120|me 390 sad clasp,p 560 kneel sad low|flower 640 404 40
veteran:grave>b|land shrine|evening|stone 840 396 100,bench 575 404 66|me 420 tired low,p 570 sit < tender half|
veteran:drill|land train|day||me 330 open resolved,p 170 content cross,guard 580 < ready,guard2 700 < ready,teen 820 < ready|
veteran:drill>b|land train|day||me 330 brow worried,p 170 tired chin,guard 590 kneel pain,guard2 690 < surprised,teen 800 < ashamed|
medic:ward|ward|night|busy|old bed content,me 624 by tired,p 860 < content board|
medic:ward>b|ward|day||me bed tired,p 800 < worried board|
medic:herb|land village|evening||me 400 glad low,p 580 < surprised chin,woman 760 < content|basket 490 404 80,sprout 480 362 36,sprout 504 362 36
medic:herb>b|land village|evening||me 400 ashamed low,p 580 < tender half|leaf 490 346 30
merchant:haggle|shop|day||me 170 sit guarded cross,p 420 content open,man 700 < worried chin,man3 810 < worried|table 565 404 110,sack 930 408 60
merchant:haggle>b|shop|day||me 170 ashamed brow,p 420 worried,man 700 < content open,man3 810 < glad|table 565 404 110,coin 565 340 40
merchant:escort|land market|evening|wagon 820 404 140|me 380 content rest,p 560 < glad open|coin 470 340 40,sack 690 408 50
merchant:escort>b|land @pl|day|wagon 800 408 130|me 360 kneel pain wound,p 540 < worried brow|sack 660 408 44
merchant:hall|land market|day|arch 500 404 170|me 420 glad,p 590 < glad clasp,woman 220 glad,child 300 205 glad,old 760 < content,man 860 <,child2 940 200 < glad|
guard:shift|land post|day|bench 400 404 64|me 400 sit tired low,p 600 < glad half|bowl 500 380 44,fire 260 410 30
guard:spar|land train|evening||me 380 glad open,p 600 < sit tired|stumps 860 404 80
guard:spar>b|land train|evening||me 380 sit tired low,p 570 < glad open|stumps 860 404 80
guard:wall|land post|night||me 420 resolved fists,p 250 relieved,man2 640 < bound angry|
guard:wall>b|land post|night||me 400 pain wound,p 250 resolved comfort,man2 850 run|
elder:cat|land village|day||me 400 tired rest,p 620 < glad heart|pet 510 408 66 0 cat gray
elder:cat>b|land village|evening|hut 800 404 200|me 380 tired brow,p 590 < ashamed half|pet 690 408 60 1 cat gray
elder:shrine|land shrine|day|memorial 780 394 110|me 620 kneel surprised,p 440 thinking chin|leaf 700 408 24,leaf 740 412 20,basket 320 404 60
apprentice:teach|land train|evening||me 330 glad cross,p 560 seal glad|spark 650 300 46,stumps 830 404 80
apprentice:throw|land train|day|target 840 372 84|me 300 content cross,p 470 glad wave|kunai 822 356 60 60,kunai 856 384 60 60
apprentice:throw>b|land river|evening||me 380 kneel tired,p 560 < kneel ashamed|
apprentice:exam|land train|day|flag 180 316 70,flag 860 316 70|me 200 glad clasp,p 480 < resolved,teen 740 < ready|
`);
export const MEET_PIC = L(`
market:The Wrong Change|land market|day|stall 640 402 124|me 380 surprised open,merchant 640 content,woman 860 < half|coin 500 330 40
market:A Boy with Quick Fingers|land market|day|stall 830 402 110|me 420 surprised,child 520 200 < afraid half,woman 160|bag 486 356 28
market:Two Buckets of Fish|land market|day|stall 820 402 110|me 220 thinking chin,cook 470 angry hips,man 730 < angry open|pot 570 408 46,pot 634 408 46
market:The Blade in the Window|land forge|day|anvil 860 384 110|me 370 thinking chin,smith 660 < content|desk 520 402 80,sword 520 316 150 62
market:Everything Costs More|land market|day|stall 660 402 124|me 480 worried,merchant 660 worried open,man 130 angry fists,woman 240 angry,man3 350 angry open|sack 820 408 50
gate:A Bundle at the Gate|land post|day||me 360 thinking,guard 680 < guarded|bundle 520 404 58
gate:The Last One of a Squad|land post|evening||me 180 sad low,guard 300 sad low,guard2 620 < tired low,teen 730 < sad pack,man2 840 < grief pack|
gate:The Child Who Does Not Go In|land village|day|hut 830 404 200,bench 560 404 54|me 380 rest,girl 560 210 < sit sad knees|
gate:An Old Soldier and a Young One|land village|day|bench 500 404 120|me 240 content,veteran 430 sit angry,teen 580 < sit guarded|map 506 352 70
gate:Strangers with an Empty Cart|land post|day|cart 905 380 56,cart 968 380 56,bench 936 366 34|me 340 worried,guard 200 guarded cross,man 600 < tired low,oldw 710 < tired,child 780 200 < worried|
lane:The Light That Is Still On|office|night|candle 720 330 30|me 330 worried half,medic 640 sit < asleep|desk 640 395 110,book 590 330 40
lane:Mochi on the Roof|land village|evening|hut 720 404 210 1|me 330 surprised,elder 500 worried wave|pet 710 214 48 1 cat gray
lane:A Fight behind the House|land village|evening|hut 150 404 200|me 330 guarded,boy 556 208 content hips,apprentice 624 212 angry fists,girl 694 210 < content,child3 800 200 < glad wave|bag 846 322 26
lane:A House for Sale|land village|evening|hut 760 404 240 1|me 360 thinking,elder 520 < worried low|leaf 640 410 20,leaf 700 414 16
lane:The Same Song Every Evening|land village|night|hut 740 404 220 1,light 740 250 9|me 360 thinking chin|note 640 230 34,note 600 200 26
lane:Snow on the Shrine|land shrine|day|torii 760 404 180|me 360 content,elder 560 tired|cloud:f2f6f9 690 398 90,cloud:e6edf2 880 402 110,cloud:f2f6f9 150 402 100||snow
`);
/* {r}: the one you visit. ~ is an hour that changes from year to year */
export const VISIT_PIC = {
  cook: ["land village|~|stall 690 402 128,bench 430 404 74|me 430 sit content low,p 690 < content half|table 560 404 46,bowl 560 372 38", "land village|evening|stall 660 402 128|me 400,p 660 < glad hips|bowl 556 330 30"],
  teacher: ["class|day||me 350,p 640 < content|desk 500 395 100,book 480 330 44", "class|evening||me 360 sit thinking,p 640 < sit content half|table 500 404 90"],
  smith: ["land forge|~|anvil 790 382 120|me 370,p 620 < content hips|fire 900 404 44", "land forge|evening|bench 520 404 130,anvil 850 384 110|me 440 sit content,p 610 < sit tired knees|"],
  veteran: ["land village|day|bench 500 404 130|me 430 sit content,p 575 < sit rest knees|", "land village|evening|memorial 820 372 110|me 380 thinking,p 580 < rest low|"],
  medic: ["land village|evening|bench 500 404 120|me 440 sit content,p 570 < sit tired low|", "ward|day||p 640 < content board,me 380|"],
  merchant: ["land market|day|stall 680 402 124|me 400,p 680 < content open|sack 860 408 50,coin 540 340 26", "land market|evening|wagon 820 404 120|me 380 content,p 580 < tired board|sack 480 408 50"],
  guard: ["land post|~||me 380,p 620 < content|", "land post|night|bench 390 404 64|me 390 sit content,p 610 < rest|fire 500 410 40"],
  elder: ["home|day||me 360 kneel content low,p 640 < kneel content|table 500 412 90,pet 800 408 60 1 cat gray", "land shrine|evening||me 380,p 580 < content|pet 690 408 56 1 cat gray"],
  apprentice: ["land train|day|target 860 372 80|me 380 content,p 600 < glad open|stumps 220 404 80", "land village|evening|bench 505 404 120|me 430 sit content,p 580 < sit glad wave|"],
};
