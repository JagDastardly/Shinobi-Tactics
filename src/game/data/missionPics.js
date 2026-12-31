/* What missions and other decisions look like (Update 23). The format is the one of data/decisionPics.js, the drawing is ui/decisionPic.jsx.
     job:<id of the mission>:<step>   a mission with decisions (data/cases.js, sides.js, crimes.js). A step without a line keeps the picture of the step before
     one:<title>                      a mission that is one fight (data/lore.js, STORIES and CRIME_STORIES)
     dl:<id>                          a decision of its own (life/dilemmas.js)
     aff:<kind>, grad:<kind>          an affair, the exam at the Academy
   Animals: horse, mule (with its load) and goat, best behind the people. bier is a cart on which somebody is brought home. A picture shows what the text names, or something that does not contradict it
   Who can stand there besides the ones of data/decisionPics.js:
     n                                whoever has asked for the mission, with the same face in every step
     fo, fo2, fw                      the other side: a team from the other village, or a gang. fw is a woman
     ft, ft2                          genin of the other side
     girl, boy, mask2, man3           a girl of sixteen, a boy of ten, a second mask, a third man */
export const MISSION_LINES = `
job:olddog|land village|day||me 300,n 700 < sad|hound 500 406 84 0 brown
job:roof|land village|evening||me 330,n 600 <|jar 740 396 60,jar 800 398 50,jar 852 396 60
job:letters|land village|day||me 340,woman 650 <|sack 490 404 76
job:goats|land fields|day|goat 470 394 98,goat 772 390 90 1|me 330,n 640 <|goat 545 418 106 1,goat 860 414 100
job:bath|land springs|evening||me 330,woman 640 <|basket 490 392 70
job:speech|home|evening||me 350,n 670 <|desk 510 395 96,scroll 510 318 46
job:well|land fields|day|well 500 392 112|me 290,old 670 <,oldw 790 <|
job:well:1|land fields|evening||me 330,man 600 <|wagon 790 402 112
job:bride|land wild|evening||me 280,girl 540 <,n 860 <|wagon 690 402 124
job:bride:1|land wild|day||me 330,man 640 <,man2 750 <|wagon 150 402 116
job:ferry|land river|day||me 350,n 640 <|rope 500 388 84
job:ferry:1|land inn|evening||me 340,man 650 <|
job:census|land forest|day|hut 850 404 168|me 280,man 550 <,woman 660 <,child 755 <|
job:census:1|office|day||me 340,man2 690 <|desk 690 395 100,scroll 640 318 40
job:bones|land fields|evening||me 340,n 640 <|flag 500 380 60
job:bones:1|land fields|evening||me 360,n 650 <|band 500 392 74
job:medicine|land pass|day||me 330,n 640 <|sack 490 404 72
job:medicine:1|ward|day||child bed pain,me 624 by worried,n 850 < worried|
job:actor|theater|evening|lamp 490 182 18,lamp 830 188 18|me 330,man 640 <|
job:actor:1|theater|night|lamp 490 182 18,lamp 830 188 18|me 340,man2 650 <|
job:horses|land fields|night|horse 470 398 200,horse 790 394 192 1,horse 930 404 186 1|me 300,n 620 <|
job:horses:1|land wild|day|horse 390 398 198|me 250,man 580 <,man2 685 <,man3 800 <|
job:twins|home|day||me 330,boy 560 < sad,n 690 < sad|
job:twins:1|land forest|day|hut 730 404 231|me 380|
job:procession|home|day||me 340,oldw 660 <|table 500 404 80
job:procession:1|home|night||me 330,mask 690 <|candle 500 372 36
job:procession:2|home|night||me 340,mask 660 230 < bound|candle 500 372 36
job:defector|land inn|evening||me 340,man 640 <||o
job:defector:1|land wild|night|hut 760 404 231|me 320,guard 600 <||o
job:bridge2|land river|day||me 300,n 430,guard 760 <|
job:bridge2:1|land river|evening||me 340,n 480|
job:auction|hall|night|lamp 450 182 18,lamp 860 188 18|me 300,mask 600 <,mask2 720 <|
job:auction:1|hall|night|lamp 590 182 18,lamp 930 188 18|me 330,mask2 820 <|desk 600 395 110,scroll 600 316 52
job:hostageswap|land gorge|evening||me 230,guard 340,guard2 640 <,man 850 230 < down|
job:hostageswap:1|land gorge|evening||me 330,guard 460|
job:body|cell|night||me 320|shroud 620 400 158,candle 800 372 36
job:body:1|cell|night||me 310,medic 770 <|shroud 540 400 158
job:body:2|land pass|evening||me 420||o
job:town|land market|day||me 280,man 560 <,woman 670 <,old 790 <||o
job:town:1|land market|evening||me 340,oldw 640 <||o
job:town:2|land shrine|evening||me 400||o
job:peace|hall|night||me 370|jar 600 396 62,jar 670 396 52,jar 735 396 62
job:peace:1|hall|evening||me 230,chief 520 <,old 790 <|desk 655 395 110,map 655 316 60
job:peace:2|land inn|day||me 320,mask 640 <,mask2 755 <|
job:student|home|evening||me 340,n 660 <|chest 500 404 80
job:student:1|land fields|day||me 270,man2 560 <,child 670 <,child2 760 <||o
job:student:2|land fields|evening||me 340,man2 620 <||o
job:summitseal|hall|day||me 260,woman 420,chief 660 <,old 790 <||yuki
job:summitseal:1|hall|day||me 360,woman 560 <||yuki
job:summitseal:2|hall|day||me 340,chief 680 <||yuki
job:island|land harbor|evening||me 400|
job:island:1|cell|night||me 350|pool 660 396 130
job:island:2|land harbor|day||me 400,child3 570 <|
job:boy|land @pl|day||me 330|pet 500 406 86 0 {sp} {coat}
job:boy:1|land forest|evening||me 280,boy 640 <|pet 430 406 80 0 {sp} {coat}
job:warehouse|land harbor|night||me 320,guard 690 <|pet 480 406 84 0 {sp} {coat}
job:warehouse:1|hall|night||me 260,man 580 <,man2 690 <|pet 400 406 80 0 {sp} {coat},chest 840 404 74
job:eyesafe|land market|day||me 400||yuki
job:eyesafe:1|cell|night||me 330,man 660 <||yuki
job:marriagehy|hall|evening||me 290,child2 410,envoy 690 <||kumo
job:marriagehy:1|land village|night||me 290,mask 630 <,mask2 745 <|
job:marriagehy:2|land village|night||me 290,mask 580 230 < bound,mask2 730 230 < bound|
job:badge|office|day||me 340,guard 690 <|desk 690 395 100
job:badge:1|land village|evening||me 350,guard 640 <|
job:witness|home|day||me 340,child 620 <|table 740 404 90
job:witness:1|office|evening||me 340,old 690 <|desk 690 395 100
job:apprentices|land forge|day||me 220,n 340,teen 600 <,girl 700 <,man2 810 <|
job:apprentices:1|land forge|evening||me 350,n 640 <|
job:orphanage|office|day||me 340,n 690 <|desk 690 395 100,scroll 640 318 40
job:orphanage:1|land fields|day|hut 890 404 178|me 260,child 530 <,child2 620 <,child3 705 <,teen 795 <||o
job:whirl|land harbor|day||me 360,old 640 <||uzu
job:whirl:1|hall|night||me 400|candle 640 372 40|uzu
job:sealwar|home|evening||old bed pain,me 624 by resolved|
job:sealwar:1|home|night||old bed pain,me 624 by resolved|
job:sealwar:2|office|day||me 320,child3 440,chief 690 <,old 810 <|
job:forestfire|land forest|day||me 360|stag 640 404 150 1
job:forestfire:1|home|evening||me 340,man 670 <|table 505 404 80
job:chessmatch|land post|night||me 350|desk 620 395 116,map 620 314 66,candle 735 296 28
job:chessmatch:1|land post|night||me 350|desk 620 395 116,letter 620 316 42,candle 735 296 28
job:chessmatch:2|land post|evening||me 400|
job:famine|land forest|day||me 330,n 630 <|basket 480 392 64
job:famine:1|cell|day||me 310,man 760 <|sack 490 404 84,sack 560 404 76,sack 625 404 84
job:wedding|home|day||me 380|table 610 404 90,pot 790 378 92
job:wedding:1|home|evening||me 210,old 400,man2 510,woman2 740 <,oldw 850 <|table 625 404 90
job:prisoner|cell|night||me 330,man 660 <|
job:dream|ward|day||man bed guarded,me 700 thinking,woman 850 < worried|
job:dream:1|ward|evening||man bed thinking,me 720 thinking|
job:dream:2|ward|day||man bed guarded,me 700 thinking,medic 850 < worried board|
job:takenroad|land @pl|night||me 400|
job:takenroad:1|land forest|night|hut 720 404 231|me 320|light 720 326 10
job:takenhouse|land village|day|arch 680 348 190|me 300,guard 620 <,guard2 740 <||o
job:takenhouse:1|class|day||me 270,child 540 <,child2 635 <,child3 725 <,teen 820 <||o
job:takenhouse:2|land pass|night||me 420,child 540||o
job:x:caravan|land @pl|evening||me 290,n 520 <|wagon 700 402 124,wagon 880 398 100
job:x:caravan:1|land @pl|evening||me 320,fo 640 <,fo2 750 <|wagon 130 402 116
job:x:well|land fields|day|well 520 392 112|me 290,ft 700 <,ft2 800 <|
job:x:well:1|land fields|evening|well 500 392 112|me 320,old 690 <|
job:x:boats|land harbor|night||me 330,n 640 <|
job:x:boats:1|land harbor|night||me 340,ft 640 <|
job:x:boy|land fields|evening||me 330 sad|bier 620 402 134
job:x:boy:1|land post|day||me 260 sad,fw 720 < sad|bier 480 402 122|v
job:x:ledger|land @pl|night|hut 640 404 242|me 290,fo 800 <|
job:x:ledger:1|office|night||me 360|desk 610 395 110,book 600 316 48,candle 710 298 28
job:x:ore|land mine|day||me 310,man 560 <,man2 670 <|
job:x:ore:1|land mine|night||me 400|
job:x:coins|land market|day||me 340,n 640 <|bag 490 384 76
job:x:coins:1|hall|night||me 320,fo 700 <|
job:x:release|cell|day||me 340,merchant 660 <||v
job:x:release:1|land post|day||me 320,merchant 450,fo 760 <||v
job:x:fever|land @pl|day||me 330,fo 640 <,fo2 750 <|
job:x:fever:1|ward|day||child bed pain,me 700 worried,fo 850 <|
job:x:steel|land river|night||me 300|wagon 600 402 116,wagon 800 398 100|v
job:x:steel:1|land river|evening||me 290,fo 690 <||v
job:x:family|home|night||me 280,man 510 <,woman 615 <,boy 710 <,oldw 810 <||v
job:x:family:1|land harbor|night||me 200,man 330,woman 430,boy 525,oldw 615||v
job:x:proof|office|day||me 300,fo 760 <|desk 530 395 140,band 490 318 44,band 570 318 44
job:x:proof:1|land marsh|night||me 300|fire 700 398 64
job:x:tower|land forest|night||me 330|light 640 280 9,light 720 270 10,light 810 284 9|v
job:x:tower:1|land forest|night||me 320,boy 660 200 < bound||v
job:x:table|land inn|day||me 340,fo 650 <|
job:x:table:1|land snow|night||me 340,fo 640 <|
job:cr:debt|land inn|evening||me 340,n 640 <|
job:cr:debt:1|home|night||me 370|chest 610 404 90,candle 760 372 36
job:cr:salt|land pass|day|mule 520 400 196,mule 655 396 188|me 240,n 360,guard 820 <|
job:cr:salt:1|land pass|evening|mule 505 400 200|me 330,n 690 <|
job:cr:coffin|land pass|day||me 230,n 350,man 640 <,man2 745 <,old 850 <|chest 490 404 90
job:cr:coffin:1|land snow|day||me 330,n 640 <|spade 490 384 70|yuki
job:cr:play|theater|evening|lamp 200 188 18,lamp 490 182 18,lamp 880 188 18|me 330,man 640 <,woman 750 <|scroll 490 392 50
job:cr:play:1|theater|night|lamp 200 188 18,lamp 500 182 18,lamp 890 188 18|me 320,hunter 680 <,child2 790 <|
job:cr:register|land village|night|hut 640 404 231|me 320,guard 800 <||o
job:cr:register:1|office|night||me 360|desk 610 395 110,book 600 316 48,candle 710 298 28
job:cr:register:2|office|day||me 310,n 660 <,man 790 <|desk 490 395 96,book 490 318 46
job:cr:rice|land harbor|night|hut 640 404 242|me 280,guard 790 <,guard2 890 <||o
job:cr:rice:1|land harbor|night||me 330|sack 530 404 86,sack 600 404 78,wagon 780 402 124|o
job:cr:rice:2|land harbor|day|hut 560 404 242|me 250,man 780 <||o
job:cr:depot|land post|night||me 350,guard 760 <||o
job:cr:depot:1|land wild|night||me 340,guard 660 230 < down||o
job:cr:barrel|hall|night||me 310,guard 800 <|jar 510 396 76,jar 585 396 76,jar 660 396 76|o
job:cr:barrel:1|land post|night||me 300,guard 690 <,guard2 800 <|jar 420 396 70|o
job:cr:will|hall|night|door 650 296 240|me 380|
job:cr:will:1|hall|night||me 330,man 690 <|candle 820 372 36
job:cr:will:2|land fields|day||me 240,n 360,man 620 <,woman 725 <,old 830 <||o
job:cr:hunter|land inn|evening||me 340,n 680 <|table 510 404 80
job:cr:hunter:1|land fields|day||hunter 480,old 640 <,oldw 750 <||o
job:cr:boat|land harbor|night||me 250,man 450 <,woman 640 <,child 730 <,old 820 <||o
job:cr:boat:1|land harbor|night||me 360|light 760 236 14|o
job:cr:boat:2|land harbor|night||me 300,woman 560 <,child 655 <||o
job:cr:map|hall|night||me 280,guard 600 <,guard2 790 <||o
job:cr:map:1|hall|night||me 330|map 640 372 170|o
job:cr:map:2|land harbor|day||me 340,n 640 <||o
one:The Bridge Builder|land wild|day||me 330,old 450|pool 720 398 100
one:Mountain Pass Thieves|land pass|evening||me 320,man 640 <,man2 860 <|fire 750 402 64
one:The Relief Convoy|land river|day||me 290|wagon 540 402 124,wagon 760 398 104
one:The Shrine That Screams|land shrine|night||me 330,teen 660 <|tag 790 384 44
one:Supply Depot Sabotage|land post|night||me 320,guard 690 <,guard2 800 <||o
one:The Informant|land wild|night|hut 850 404 178|me 320,hunter 660 <||o
one:The Envoy's Road|land pass|day||me 340,chief 470|
one:The Puppet Workshop|hall|night||me 280|marionette 540 372 190,marionette 690 380 200,marionette 840 372 190
one:Blade of the Mist|land harbor|day||me 310,man 700 <||kiri|fog
one:The Ceasefire Courier|land fields|evening||me 380|scroll 500 390 50||embers
one:Bloodline Recovery|land gorge|evening||me 330,mask 700 <|
one:The Akatsuki|land wild|evening||me 320,cloak 690 <|
one:The Vessel|land post|night||me 300,woman2 700 <|||embers
one:Beast Without a Host|land market|night||me 280|fire 640 404 120,fire 830 404 100||embers
one:Convoy Robbery|land wild|day||me 270,merchant 580 <,guard 690 <|wagon 860 402 124
one:Records House|office|night||me 350|desk 610 395 110,scroll 600 316 48,candle 710 298 28|o
one:The Advisor|land village|night|stall 730 404 220|me 300,guard 540 <||o
one:Forbidden Scroll|office|night||me 330,hunter 760 <|scroll 550 390 60|o
one:Silence the Squad|land wild|night||me 280,mask 590 <,mask2 700 <,mask3 810 <|
one:Take the Vessel|land wild|evening||me 320,woman2 690 <|||embers
dl:crisis|office|day||me 220,chief 480,old 660 <,oldw 780 <|desk 570 395 110
dl:lastcall|home|night||me 350,guard 660 <|candle 820 372 36
dl:treatychallenge|office|day||me 330,envoy 700 <|desk 512 395 96,scroll 512 330 48
dl:grudgemeet|land inn|evening||me 340,man 660 <|
dl:vendettameet|land village|evening||me 340,man2 650 <|
dl:feudmatch|home|day||me 340,oldw 660 <|table 500 404 80
dl:secretfound|office|night||me 360|desk 610 395 110,scroll 600 316 48,candle 710 298 28
dl:disaster|land wild|day||me 330,guard 650 <|
dl:ironcrisis|hall|day||me 280,chief 560 <,envoy 690 <,old 810 <||yuki
dl:retiredrefugees|land village|day|arch 480 348 180|me 260,old 560 <,woman 670 <,child 765 <,child2 850 <|
dl:hardq|office|day||me 220,old 520 <,chief 640 <,oldw 760 <|
dl:civilwar|land village|night||me 280,guard 620 <,guard2 735 <|||embers
dl:scarmatch|home|day||me 340,envoy 660 <|table 500 404 80
dl:beaten|land wild|evening||me 330,man 650 240 < down|
dl:feudwon|land fields|day||me 330,man 640 230 < down,old 830 <|
dl:takealive|land wild|evening||me 330,guard 650 230 < bound|
dl:infiltration|land wild|night||me 280,man 560 <,cloak 760 <|
dl:injurycareer|ward|day||me bed sad,medic 800 < sad board|
grad:academy|class|day||me 340,chief 700 <|desk 700 395 104
atk:temple|land shrine|evening|lamp 230 186 18,lamp 770 186 18|monk 330 down,cloak 660 <||v|embers
atk2:temple|land shrine|evening|lamp 230 186 18,lamp 770 186 18|monk 330 down,cloak 610 <,cloak2 730 <||v|embers
atk:outpost|land post|night||guard 320 down,cloak 650 <||v|embers
atk2:outpost|land post|night||guard 320 down,cloak 600 <,cloak2 720 <||v|embers
atk:jin|land wild|night||guard 330 down,cloak 660||v
atk2:jin|land wild|night||guard 330 down,cloak 610,cloak2 730||v
atk:caravan|land pass|day|wagon 230 402 120|guard 430 down,cloak 700||v
atk2:caravan|land pass|day|wagon 230 402 120|guard 430 down,cloak 680,cloak2 800||v
atk:lab|office|night||man 320 down,cloak 660||v
atk2:lab|office|night||man 320 down,cloak 610,cloak2 730||v
atk:town|land village|day||woman 270 <,child 350 <,cloak 660 <||v|embers
atk2:town|land village|day||woman 270 <,child 350 <,cloak 620 <,cloak2 740 <||v|embers
aff:vendetta|land wild|evening||me 300,n 620 <,mask 750 <|
aff:hunger|land fields|day||me 250,old 560 <,woman 670 <,child 765 <,child2 850 <|pot 410 380 84|v
aff:schism|land @pl|evening||man 180 angry,fw 290 cold,me 490,man2 700 < angry,man3 815 < cold|
aff:seat|office|day||me 300,old 580 <,chief 710 <|desk 645 395 110
`;
