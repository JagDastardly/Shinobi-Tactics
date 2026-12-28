/* What a decision looks like (Update 23). One line for a scene, or for all scenes that begin with the same word:
     key|stage and place|time|things behind|who stands where|things in front|whose country|the weather, if the text names it
     key?flag             only when that is true of the scene or of the person's story (p.arc.f). It comes before the line without a flag
   stage and place   "land" and one of the places of ui/lands.js, or a room: home, office, class, ward (hospital), shop, theater, hall, cell. "@pl": what the place in the text is.
                     "~": wherever you would meet this person, at work or where shinobi train
   time              day, evening, night. "~" changes from one time to the next
   who               me, p (the person it is about), n (somebody the text names), o (the second one), k (a child it names), a, b, sensei, mom, dad, sib, love, kid, pu0 to pu2 (students),
                     gt and gf (whom a goal is about, and for whom), or somebody who lives there: man, woman, old, oldw, child, teen, guard, chief, medic, merchant, monk, envoy, mask.
                     A number after the place is how tall, "<" turns them to the left, "down" lets them lie, "bound" ties them up. glad, warm, sad, angry, cold and sly are seen in the face
   whose country     nothing is home, "v" the other village of the scene, "o" the country in which the place lies
   Only y from 150 to 430 can be seen. Whole animals are hound, redfox, ape, stag and tailed (one of the nine).
   What follows from the life is not written here (ui/decisionPic.jsx): who has died or was never met, today's clothes, wounds, a war, whoever comes along, an animal of the family, and how close somebody stands who likes you.
   No picture (no line, or "-" where the first word has one): a letter, a number, a thought, or being alone at a table. A picture that only repeats the wallpaper is one too many */
const LINES = `
arc|land ~|evening||me 370,p 640 <|
arc:truth:0|land ~|evening||me 370,p 640 <|
arc:truth:1|office|night||me 330,mask 690 <|
arc:truth:1?signed|home|night||me 360,p 650 < sad|table 505 404 74
arc:truth:2|land village|night|arch 690 348 180|me 320,p 620 < angry|||rain
arc:truth:2?open|land wild|evening|memorial 520 402 124 1|me 630 <,p 750 < sad|
arc:truth:2?burned|land wild|evening|memorial 520 402 124 1|me 630 <,p 750 < sad|
arc:vest:0|land wild|day||me 370,p 640 <|
arc:vest:1|office|day||me 300,old 590 <,chief 710 <,oldw 830 <|desk 710 395 110
arc:vest:2|land village|evening||me 330,p 660 220 < sad|
arc:vest:2?pass|land village|day||me 370,p 600 < glad|
arc:letters:0|land wild|evening||me 360,p 640 <|
arc:letters:1|land village|day||me 370,p 640 <|
arc:letters:2|land ~|evening||me 360,p 640 < sad|
arc:letters:2?clear|land shrine|day|lamp 230 186 18,lamp 770 186 18|me 380,p 560 < glad|
arc:out:0|land village|night||me 400,p 550|
arc:out:1|home|evening||me 330,p 690 <|desk 512 395 92
arc:out:2|ward|night||me 290,medic 850 <|cot 570 400 170
arc:out:2?free|shop|day||me 340,p 660 < glad|table 500 404 84
arc:best|land post|day||me 320,p 680 <|
arc:best:2|land post|evening||me 320,p 690 <|
arc:debt:1|land village|night||me 360,p 620 < sad|
arc:debt:2|land village|evening||me 370,p 600 < warm|
arc:debt:2?sold|office|day||me 330,mask 690 <|
old:squad|land river|evening||me 340,p 660 <|
owed:ask?away|land wild|night||me 340,p 660 <|
owed:ask|home|evening||me 330,p 680 <|table 505 404 74
old:foe|land river|day||me 290,p 730 <|
foe:down|land @pl|~||me 330,p 640 250 < down|
rv|land post|day||me 340,p 660 <|
rv:first|land village|day||me 360,p 640 < sly|
rv:turn|land village|evening||me 320,p 700 < angry|||rain
nm:come|land @pl|night||me 310,p 690 <|
nm:theft|office|night||me 400|desk 640 395 100,letter 610 316 40
nm:word|land inn|evening||me 320,man 600 <,man2 720 <|table 660 404 84
nm:near|land village|night||me 260,p 700 angry|
nm:truce|land @pl|night||me 330,p 680 <|fire 505 400 64
goal:meet|land wild|evening|hut 820 404 168|me 320,gt 630 <|
goal:found|land harbor|day||me 340,gt 650 <|
goal:told|land ~|evening||me 370,gf 640 <|
goal:grave|land shrine|evening|stone 640 372 96|me 420 sad|flower 640 404 34
goal:mend|land village|day||me 300,gt 600 <,gf 730 <|
goal:favor|land ~|day||me 370,gt 640 <|
sp|home|evening||me 380,p 640 <|table 510 404 74
sp:dark|home|night||me 310,p 700 < sad|table 560 404 74,candle 560 336 30
sp:letter|home|evening||me 330,p 700 <|desk 515 395 90,letter 515 318 40
sp:ten|land village|evening||me 440,p 570 <|||rain
sp:end|home|evening||me 340,p 640 <|bag 780 384 76
kid|home|evening||me 370,p 620 <|table 497 404 66
vow|land ~|evening||me 380,p 620 <|
vow:due|land village|day||me 380,p 640 <|
venge:end|land village|evening|hut 780 404 189|me 300,vt 600 <|
child|home|day||mom 380,me 560|
child:reach|home|day||mom 340,me 590|table 700 404 70,kunai 700 346 40
child:word|home|day||mom 350,dad 470,me 640 <|
child:walk|home|day||me 380,mom 660 <|
child:storm|home|night||mom 400,me 540|
child:spoon|home|evening||me 380,mom 640 <|table 510 404 84
child:lost|land village|day||me 420,child2 600 <|
child:dark|home|night||me 460|candle 700 372 40
child:bird|land village|day||me 440|bush 640 392 100,bird 640 356 48
child:festival|land village|night|lamp 180 190 20,lamp 350 176 20,lamp 590 182 20,lamp 920 190 20|me 480,man 700,woman 810|
child:friend|land village|day||me 400,child 620 <|
child:foe|land village|day||me 390,child 540 <,child2 740 <|
child:wall|land village|day|wall 700 316 210|me 420,child 550|
child:lie|home|day||me 340,child2 460,dad 700 <|jar 585 398 50
child:grave|land wild|evening|memorial 560 402 124 1|me 690 < sad,dad 800 < sad|
child:chakra|class|day||me 380,child 500,child2 620,chief 800 <|
child:teacher|class|day||me 340,chief 690 <|desk 690 395 100
child:knife|land village|day||me 390,dad 610 <|kunai 505 320 50
child:stranger|land village|day|well 710 392 108|me 380,man 560 <|
child:snow|land village|day||me 400,child 520,child2 640 <|||snow
child:sick|home|night||mom 660 <|cot 440 400 150,candle 830 372 40
child:promise|land village|evening||me 430,p 560 <|
rival|land village|evening||me 360,p 650 <|
rival:field|land wild|evening||me 340,p 640 < down|
heart|land village|evening||me 350,p 650 <|
heart:evil|home|evening||me 330,p 690 <|
heart:you|land shrine|evening|stone 640 372 96|me 420 sad|
cell:visit|cell|night||me 330,p 660 <|
cell:out|land village|day|arch 650 348 180|me 330,p 600 <|
web:between|land ~|evening||p 290,me 500,o 720 <|
web:likes|land ~|evening||me 340,p 660 <|
web:same|land inn|evening||me 370,p 640 <|
web:meet|land market|day||me 300,p 620 <,o 740 <|
wrong|home|night||me 350 sad,guard 680 <|
peer|land post|day||me 350,p 650 <|
peer:shaken|land village|evening||me 370,p 620 < sad|
peer:leaving|land village|night|arch 690 348 180|me 330,p 630 <|
peer:wed|land shrine|evening|lamp 230 186 20,lamp 770 186 20|me 330,p 600 < glad|
fr:demand|office|day||me 330,envoy 700 <|desk 512 395 92,scroll 512 330 46
kage:summit|hall|day||me 300,envoy 560 <,chief 690 <,oldw 820 <|table 560 395 120
kage:clans|office|day||me 300,old 640 <,oldw 790 < angry|desk 480 395 92
kage:list|office|evening||me 330,p 690 <|desk 512 395 92,scroll 512 330 46
fr:blame|office|day||me 340,old 690 <|desk 690 395 100,scroll 640 318 40
clan:ripe|land post|day||me 360,chief 660 <|
kidway|home|evening||me 370,kid 620 <|table 495 404 70
kidway:roof|land village|day||me 380,kid 600 <|
kidway:water|land river|day||me 380,kid 590 <|
kidway:left|land village|day||me 300,kid 430,child 700 <,child2 790 <|
kidway:food|land market|day||me 320,kid 440,merchant 680 <|
kidway:market|land market|day||me 390,kid 560 <|
kidway:scout|land forest|day||me 300,kid 420,man 690 220 < down|
kidway:exam|land post|day||me 370,kid 620 <|
kidway:death|land village|evening||me 390,kid 560 <|
kidway:scroll|home|evening||me 360,kid 640 <|table 500 404 76,scroll 500 350 46
kidway:animal|land forest|day||me 370,kid 530 <|hound 700 406 90 1 gray
kidway:wild|land forest|day||me 380,kid 600 <|
kidway:master|land post|day||me 300,kid 430,chief 720 <|
kidway:better|-
om:cards|land market|evening||me 330,child 450,oldw 690 <|table 690 404 74
om:animal|land wild|evening||a 210,me 330,b 450|redfox 700 406 120 1
om:monk|land shrine|day||me 370,monk 640 <|
om:dream|land river|night||me 300|
tm|land wild|~||me 340,p 640 <|
tm:purse|land wild|day||me 380,a 500|bag 660 390 60
tm:door|office|night|door 690 296 230|me 380|
og:envoy|home|day|door 720 296 230|me 330,envoy 640 <|scroll 640 330 40|
og:quarrel|home|evening||p 230 sad,me 500,o 800 < angry|table 330 404 66,table 700 404 66
og:door|home|evening|door 700 296 230|me 340,p 640 <|
yr:left|land village|day|arch 690 348 180|me 330,p 590 210 < sad|bag 650 388 40
tm:fight|land village|evening||me 300,man 620,old 710 <,man2 800 <|
tm:prisoner|cell|night||me 360,man 640 <|jar 500 398 46
tm:beaten|land post|day||me 350,teen 640 <|
tm:wall|land post|night||me 440|light 700 280 13
tm:cards|shop|evening||me 330,man 620 <,oldw 740 <|table 480 404 84
tm:kin|land village|day||me 370,p 640 <|
custom|land village|day||me 390,child 620 <|
custom:suna|land dunes|day||me 380,child 620 <|jar 512 394 50
custom:kiri|land harbor|day||me 380,child 620 <|
custom:kumo|land pass|day||me 300,child 520,child2 740 <|
custom:iwa|land village|day||me 340,child 500,chief 720 <|
custom:ame|land village|evening||me 380,man 640 200 < down|||rain
custom:taki|land river|day||me 380,child 620 <|
custom:yuki|land snow|day|pole:c0503c 540 400 100,pole:c0503c 820 392 76|me 380,child 640 <|||snow
custom:kusa|land market|day||me 320,merchant 600 <,man2 730 <|
custom:yu|hall|evening||me 380|cot 640 400 150,letter 540 330 40
custom:oto|land village|evening||me 360,man 660 <|
custom:uzu|home|day||me 400,chief 660 <|table 520 404 84,scroll 520 350 48
feast|land village|night|lamp 180 190 20,lamp 440 176 20,lamp 610 184 18,lamp 820 190 20|me 320,man 540 <,woman 680 <|
feast:kiri|land harbor|night|lamp 180 190 20,lamp 300 176 20,lamp 560 182 20,lamp 820 190 20|me 400|boat 640 396 70
feast:kumo|arena|day||me 330,man2 680 <|
feast:iwa|arena|day||me 380|rock 640 376 130
feast:taki|land river|evening||me 400,old 620 <|
feast:yuki|land village|night|lamp 300 180 20,lamp 700 180 20|me 380,child 620 <|||snow
feast:yu|land springs|night|lamp 200 186 20,lamp 480 182 20,lamp 880 186 20|me 330,man 620 <,old 740 <|
feast:uzu|land village|night|lamp 120 190 20,lamp 300 178 20,lamp 460 184 20,lamp 620 178 20,lamp 900 190 20|man 220,me 380,woman2 540,child 680,oldw 800|
sq|land village|day||me 350,p 650 <|
sq:quit|land ~|evening||me 350,p 640 < sad|
sq:leave|land ~|evening||me 340,p 660 <|
sq:passed:0|land post|evening||me 350,p 620 < sad|
sq:hurt:0|land ~|day||me 350,p 650 <|
sq:feud:0|land village|day||p 290,me 500,o 720 <|
sq:feud:1|land gorge|day||me 300,p 620,o 740 <|
sq:credit|office|day||me 340,p 680 <|desk 510 395 92,scroll 510 318 44
sq:hurt:1|land pass|day||me 360,p 620 <|
sq:money|hall|day||me 340,p 700 <|chest 510 404 74
sq:sweet:0|land wild|night||me 250,p 620,o 730 <|fire 460 404 62
sq:sweet:1|land village|day||me 320,p 610 <,o 730 <|
sq:froze|land village|evening||me 340,p 660 < sad|
sq:house:0|land post|day||me 280,p 410,old 690 <,oldw 800 <|
sq:house:1|land village|day|arch 720 348 170|me 340,p 600 < sad|sack 480 404 66
sq:belief|land wild|night||me 280,p 600,o 740 <|fire 450 404 62
sq:end|land village|evening||me 320,p 600 <,o 730 <|
sq:sign|land wild|day||me 280,p 700|
sq:duel|land post|day||me 320,p 690 < sly|
sq:report|office|day||me 340,chief 690 <|desk 690 395 100,scroll 640 318 40
sq:rogue|land village|night||me 340,p 660 <|
sq:sell|land ~|evening||me 340,p 660 <|
sq:fall|land wild|evening||me 330,p 640 < down|
sq:letter|-
sq:rash|-
killer:kid|land village|night||me 320,p 450,mask 760 <|
killer:you|land village|night||me 330,mask 730 <|
killer:who|cell|night||me 350,man 650 <|
night:one|land village|night||me 360,old 640 <|
night:two|land market|day||me 360,merchant 650 <|
contract|land market|day||n 430,woman 700 <|
eye:spoils|land @pl|evening||me 420|
ft:seat|land village|day||me 350,chief 660 <|
ft:letter|office|day||me 340,man 690 <|desk 690 395 100,letter 640 316 40
ft:bridge|land river|day||me 330|
ft:mother|office|day||me 340,oldw 690 <|desk 690 395 96
ft:draw|land shrine|day||me 390,monk 650 <|
ft:roof|land village|day||me 400,man 620 <|||rain
ft:name|office|day||me 340,guard 690 <|desk 690 395 100
ft:list|office|day||me 340,man 690 <|desk 690 395 100,scroll 640 318 44
ft:fever|ward|day||medic 660 <|cot 440 400 150
ft:cart|land pass|day||me 300|wagon 660 402 116
home|land market|day||me 350,woman 650 <|
teach:offer|land post|day||me 350,m 650 <|
teach:ask|land village|evening||me 370,n 630 <|
beast|land wild|evening|tailed 690 408 250 0 {id}|me 230|
seal:after|hall|day||me 380|chest 640 404 90
seal:told|home|evening||me 370,n 630 <|table 500 404 70
seal:host|land post|day||me 360,n 640 <|
risk:beast|land market|night||me 300,man 660 <,man2 780 <|
risk:gates|ward|day||me 350,medic 650 <|
risk:sage|land forest|day||me 470|
fam:people|land village|day|arch 730 348 170|me 340,child2 590 <,child 690 <|
fam:wealth|home|day||me 350,merchant 670 <|table 510 404 80
fam:name|home|evening||me 220,old 560 <,chief 680 <,oldw 800 <|table 480 404 90
fam:blood|land shrine|evening|stone 650 372 96|me 430|
talk|home|evening||me 370,p 640 <|table 505 404 74
keep:pup|land village|day||me 340,dad 820 <|hound 500 406 78 0 gray,hound 595 406 70 0 cream,hound 690 406 74 0 brown
keep:seal|home|day||me 380,old 660 <|
keep:fireball|land harbor|evening||me 360,dad 690 <,old 800 <|
keep:eyes|office|day||me 340,chief 690 <|desk 690 395 100
keep:walls|land post|day||me 370,chief 640 <|
keep:seal1|home|day||me 370,oldw 650 <|table 510 404 76,scroll 510 352 44
keep:vessel|home|evening||me 300,old 640 <,oldw 760 <|table 480 404 80
keep:shogi|home|evening||me 350,old 670 <|table 510 404 84
keep:list|office|day||me 340,chief 690 <|desk 690 395 100,scroll 640 318 40
keep:kitchen|home|day||me 370,oldw 660 <|pot 515 372 110
keep:flower|land market|day||me 340,mom 460,man 700 <|flower 580 384 70
keep:oath|land village|day||me 380,a 510,b 650 <|
own|home|day||me 370,old 660 <|table 512 404 80
own:Aburame|land forest|day||me 460|
own:Sarutobi|home|evening||me 330|table 480 404 84,ape 690 404 200 1
own:Hatake|shop|evening||me 300,man 620 <,man2 740 <|table 680 404 84
own:Hoshigaki|land harbor|day||me 340,man 630 <,old 750 <|
own:Kazekari|hall|night||me 390|puppet 650 350 170,candle 500 372 36
own:Suisho|hall|day|door 680 296 230|me 420|
own:Tsuchigumo|land inn|evening||me 330,man 640 <,man2 760 <|
own:Kurogane|land pass|evening||me 380,woman 620 <|||rain
own:Gansaku|land village|day||me 340,man2 600 <|rock 770 384 120
own:Sabaku|home|day||me 300,old 580 <,oldw 700 <,chief 820 <|
own:Yotsuki|land post|day||me 330,chief 700 270 <|
own:Kanagi|land mine|day||me 350,man 650 <|
own:Kazama|land wild|day||me 440|letter 575 320 44
own:Doroki|home|evening|lamp 190 190 18,lamp 890 190 18|me 300,man 650 <,woman 780 <|table 480 404 90
own:Hozuki|land harbor|day||me 360,woman 640 <|
own:Yuki|land village|day|arch 500 348 160|me 340,woman 660 <|
own:Kaguya|land village|day||me 300,man2 570 <,man 680 <,woman2 790 <|
own:Kamizuru|-
own:Terumi|-
own:Akabane|-
watch:match|home|day||me 340,oldw 660 <|table 500 404 80
watch:student|land village|day||me 360,child 620 <|
watch:favor|home|day||me 350,man 660 <|
watch:hostage|home|day||me 340,guard 680 <|
watch:rivals|land market|evening||me 350,woman 640 <|
watch:protect|land fields|evening||me 340,old 610 <,woman 730 <|||embers
watch:thieves|land market|day||me 350,woman 640 <|
watch:offer|office|day||me 340,man 690 <|desk 512 395 92,letter 512 318 42
watch:attack|land village|evening||me 260,guard 620 <,guard2 730 <,man 840 <|
watch:debt|land village|day||me 300,old 610 <,man 730 <,woman 840 <|
peace:hostage|hall|evening||me 320,n 640 <,guard 810 <|
watch:debt?camp|land wild|evening|hut 150 404 150|me 330,old 610 <,man 730 <,woman 840 <|
ruin:offer|land village|day|arch 500 348 170|me 330,old 660 <|
ruin:rest|land village|day||me 250,old 540 <,woman 650 <,child 760 <,child2 850 <|
ruin:last|land village|night|arch 300 348 170|me 360,guard 680 <,guard2 800 <|
elder:ask|home|evening||me 350,kid 640 <|table 497 404 74
elder:last|home|evening||me 320|cot 640 400 164
far:smoke|land village|evening|arch 500 348 160|me 340,woman 650 <|
far:ketsu|land springs|evening||me 440|
far:wild|land pass|evening||me 340,man 690 <|
street:room|home|day||me 360,oldw 640 <|
street:teacher|land post|day||me 260,chief 590 <,man 710 <,woman 830 <|
street:trade|land market|day||me 380,merchant 640 <|
street:fire|land village|night||me 340,oldw 590 <|fire 790 404 130||embers
street:shop|land market|evening||me 380,woman 620 <|pot 770 380 90
street:child|land village|evening||me 380,child 600 <|
snow|land snow|day||me 370,old 620 <|wagon 820 402 100||snow
mo|land village|day||me 360,p 640 <|
mo:question|class|day||me 340,child 460,child2 570,chief 780 <|
mo:clone|land village|evening||me 340,p 640 <|
mo:spar|land post|day||me 310,p 620 <,chief 850 <|
mo:bully|land village|day||me 280,p 560,sv 680 <,child 810 <|
mo:first|home|night||me 470|candle 650 372 40
mo:chest|land @pl|evening||me 380|chest 640 404 96
mo:body|land @pl|evening||me 370,n 650 240 < down|
mo:inn|land inn|evening||me 350,n 650 <|||rain
mo:again|land river|night||me 280,n 740 <|
mo:stone|land wild|evening|memorial 540 402 124 1|me 680 < sad|
mo:list|land ~|evening||me 260,p 730|
mo:hunt|land @pl|night||me 310,p 700 <|fire 540 404 60
mo:slow|ward|evening||p 690 <|cot 460 400 158
mo:asks|home|evening||me 360,p 610 <|table 490 404 70
mo:gifted|land village|day||me 370,p 600 <|
mo:courier|land @pl|day||me 330,teen 720 <|bush 330 402 100
mo:offer|home|evening||me 340,envoy 670 <|table 505 404 80
mo:hat|office|night||me 280,guard 580 <,guard2 700 <,chief 820 <|candle 440 372 40
mo:route|land fields|day|hut 740 404 168|me 300,a 420||v
mo:carry|land wild|evening||me 260,p 500 230 down,q 760 230 < down|
mo:best|land post|day||me 260,pu0 520 <,pu1 640 <,pu2 760 <|
mo:sensei|office|day||me 340,chief 690 <|desk 690 395 100
mo:younger|office|day||me 310,p 700 <|desk 505 395 100,map 505 316 64
mo:crowd|land village|day|arch 780 348 170|me 320,child 530 <,child2 630 <,child3 730 <|
mo:mark|land fields|evening||me 300|
mo:taken|shop|evening||n 370,merchant 670 <|table 520 404 84
mo:you|shop|evening||me 340,woman 690 <|desk 690 395 100,key 640 312 40
mo:family|-
mo:peace|-
mo:record|-
mo:face|-
pu|land post|day||me 270,pu0 520 <,pu1 640 <,pu2 760 <|
pu:quarrel|land post|day||me 260,pu0 540,pu1 720 <|
pu:quit|land village|evening||me 370,p 630 < sad|
pu:parent|home|evening||me 340,woman 670 <|table 505 404 80
pu:parent?of|home|evening||me 340,o 670 <|table 505 404 80
pu:copy|land @pl|evening||me 350,p 650 <|
pu:copy?hard|land @pl|evening||me 350,p 640 < angry|
pu:night|land post|night||me 300,p 660 <|scroll 560 390 60
pu:ask|land shrine|evening|stone 740 372 90|me 370,p 590 <|
pu:war|land village|day|arch 830 348 170|me 260,pu0 500 <,pu1 610 <,pu2 720 <|
pu:loss|land post|evening||me 270,pu0 560 <,pu1 690 <|
pu:over|land post|day||me 370,p 610 <|
pu:exam|-
op:caught|land village|evening||me 370,guard 640 <|
aka:ask|land wild|night||me 300,n 640 < sly|fire 480 414 74
op:hunt|land @pl|evening||me 340,n 660 240 < bound||o
op:traitor|home|night||me 320,n 690 <|desk 690 395 92,candle 640 300 30
op:merchant|land inn|night||me 300,guard 600 <,guard2 710 <|wagon 870 402 100|v
op:inside|land village|day||me 380,n 610 <|pot 760 388 70|v
op:cell|cell|night||me 340,n 640 <||v
op:guard|office|evening||me 210,chief 500,envoy 660 <,man2 860 <|desk 580 395 120|v
op:lab|cell|night||me 260,k 510 <,child 630 <,child2 730 <,child3 820 <|
op:hostage|land forest|evening||me 330,n 660 <||v
op:well|land village|night|well 640 392 116|me 400|boat 770 396 40|v
op:fire|land market|night||me 380,man 720 <||v
op:medicine|land post|day||me 280,n 560 <|wagon 800 402 120|v
op:blood|home|evening||me 340,n 660 230 < bound|
op:children|land fields|day|hut 860 404 158|me 320,k 540 <,oldw 690 <||v
op:pass|land pass|day||me 240,merchant 600 <,woman 720 <,child 820 <,monk 910 <|
op:blame|land post|night||me 330,man 610 240 < down,man2 840 230 < down||v
work:teacher|class|day||me 320,p 560 < sad,chief 800 <|
work:medic|ward|night||me 200|cot 450 400 118,cot 700 402 118
work:smith|land forge|evening||me 350,p 640 < angry|
work:research|office|day||me 340,chief 690 <|desk 690 395 100,scroll 640 318 40
work:interrogator|cell|night||me 340,p 660 <|
work:diplomat|hall|day||me 330,envoy 700 <|desk 512 395 96,letter 512 316 40|v
work:admin|office|day||me 220,p 500 <,o 630 <,o2 760 <|
more:teacher|class|day||me 290,p 560 < angry,o 790 < sad|
more:medic|ward|night||me 300,guard 860 <|cot 560 400 150
more:smith|land forge|day||me 340,merchant 640 <|chest 800 404 84,sack 884 404 56
more:research|office|evening||me 330,p 700 <|desk 512 395 96,scroll 512 318 40
more:interrogator|cell|day||me 340,n 660 <|
more:intel|office|evening||me 300,p 620 <,o 760 <|desk 450 395 96,letter 450 316 40
more:diplomat|hall|day||me 290,envoy 640 <,p 820 <|desk 470 395 90|v
more:archivist|office|evening||me 330,p 680 < sad|desk 512 395 96,scroll 512 318 40
more:journalist|office|night||me 290,p 440,chief 760 <|desk 610 395 90,letter 610 316 40
anbu|office|night||me 330,mask 700 <|
rel|ward|day||me 350,medic 660 <|
`;
const TABLE = Object.fromEntries(LINES.trim().split("\n").map((l) => { const i = l.indexOf("|"); return [l.slice(0, i), l.slice(i + 1)]; }));
export const DECISION_PICS = TABLE;
/* the line of a scene: its own, or the one for all that begin like it. "sq:letter:0" is a "sq:letter", and after that a "sq" */
export function lineOf(k) { const p = String(k || "").split(":"); for (let n = p.length; n > 0; n--) { const l = TABLE[p.slice(0, n).join(":")]; if (l) return l; } return null; }
