/* What a decision looks like (Update 23). One line for a scene, or for all scenes that begin with the same word:
     key|stage and place|time|things behind|who stands where|things in front|whose country|the weather, if the text names it
     key?flag             only when that is true of the scene or of the person's story (p.arc.f). It comes before the line without a flag
   stage and place   "land" and one of the places of ui/lands.js, or a room: home, office, class, ward (hospital), shop, theater, hall, cell. "@pl": what the place in the text is.
                     "~": wherever you would meet this person, at work or where shinobi train
   time              day, evening, night. "~" changes from one time to the next
   who               me, p (the person it is about), n (somebody the text names), o (the second one), k (a child it names), a, b, sensei, mom, dad, sib, love, kid, pu0 to pu2 (students),
                     gt and gf (whom a goal is about, and for whom), or somebody who lives there: man, woman, old, oldw, child, teen, guard, chief, medic, merchant, monk, envoy, mask.
                     hunter and hunter2 (hunter-nin, masked), rogue to rogue3 (missing-nin, in what they wear now), nin to nin3 (shinobi of another village), ours (somebody of your own village whom you do not know),
                     samurai and samurai2, kage (whoever is in office there), lad and girl (both sixteen). Nobody may stand in a line twice: there is guard2, man2, man3, woman2, old2, monk2, mask2 and so on
                     A number after the place is how tall, "<" turns them to the left, "down" lets them lie, "bound" ties them up. glad, warm, sad, angry, cold and sly are seen in the face
                     Feelings (data/moods.js): worried, sad, grief, afraid, tired, glad, relieved, resolved, thinking, ashamed, tender, pain and more. What the body does (ui/figures.js): cross, back, low, brow, lips,
                     fists, wring, heart, chin, hips, board. "bed" is somebody who lies in it, "by" somebody who sits beside it and holds a hand. Without a word it follows from what is told
   ends              "key>g", "key>b", "key>n" and "key>d" are how it looks afterward: when it went well, badly, neither, or when p has died
   what comes next   "key+3|me grief kneel,p sad brow": after three seconds somebody does something else. Also "key>d+3". kneel, sit and up change how they stand, and a number is where they go.
                     Nothing has to be written for the usual things: whoever hides a feeling loses it after a while if it is about somebody close, and nobody stands still for long (systems/feelings.js)
   whose country     nothing is home, "v" the other village of the scene, "o" the country in which the place lies
   Only y from 150 to 430 can be seen. Whole animals are hound, redfox, ape, stag and tailed (one of the nine).
   What follows from the life is not written here (ui/decisionPic.jsx): who has died or was never met, today's clothes, wounds, a war, whoever comes along, an animal of the family, and how close somebody stands who likes you.
   No picture (no line, or "-" where the first word has one): a letter, a number, a thought, or being alone at a table. A picture that only repeats the wallpaper is one too many */
/* What people feel in a scene, where it does not follow from the words: "me thinking,p sad" (data/moods.js). What each of them shows of it depends on who they are.
   A line in LINES that says it itself comes first, then this list, then the words that are told (systems/feelings.js) */
const FEEL = `
talk:death|me sad,p worried
talk:kill|me sad,p worried
talk:broke|me ashamed,p sad
talk:left|me sad,p sad
talk:warn|me worried,p worried
talk:wed|me glad,p glad
talk:born|me tender,p glad
talk:grad|me content,p glad
talk:rank|me content,p glad
talk:back|me glad,p relieved
talk:loss|p worried
arc:truth:0|me thinking,p resolved
arc:truth:1|me worried,mask guarded
arc:truth:1?signed|me sad,p grief
arc:vest:0|me rest,p resolved
arc:vest:1|me thinking,old thinking,chief guarded,oldw rest
arc:letters:0|me surprised,p tender
arc:letters:1|me guarded,p afraid
arc:letters:2|me thinking,p sad
arc:out:0|me worried,p tired
arc:out:1|me thinking,p worried
arc:best:0|me content,p resolved
arc:best:1|me thinking,p content
arc:best:2|me resolved,p resolved
arc:debt:0|me worried,p ashamed
arc:debt:1|me angry,p afraid
arc:debt:2|me content,p relieved
arc:debt:2?sold|me guarded,mask guarded
old:squad|me content,p content
owed:ask|me surprised,p thinking
rv:behind|me thinking,p guarded
rv:first|me resolved,p resolved
rv:turn|me guarded,p angry
nm:near|me guarded,p angry
nm:come|me resolved,p resolved
nm:word|me guarded,man thinking,man2 surprised
nm:truce|me guarded,p guarded
nm:theft|me angry
goal:grave|me grief
sp:first|me tender,p tender
sp:dark|me ashamed,p worried
sp:letter|me thinking,p worried
sp:ten|me tender,p tender
sp:end|me sad,p sad
sp:gray|me worried,p thinking
kid:why|me thinking,p thinking
kid:grad|me content,p glad
kid:blood|me worried,p grief
kid:leave|me sad,p resolved
vow:ask|me thinking,p worried
vow:due|me thinking,p thinking
child:walk|me resolved,mom tender
child:storm|mom tender,me afraid
child:spoon|me angry,mom tired
child:lost|me worried,child2 sad
child:dark|me afraid
child:friend|me thinking,child sad
child:wall|me resolved,child worried
child:lie|me ashamed,child2 afraid,dad angry
child:chakra|me resolved,child thinking,child2 thinking,chief content
child:teacher|me thinking,chief thinking
child:knife|me surprised,mom worried
child:stranger|me guarded,man tired
child:snow|me glad,child glad,child2 glad
child:promise|me thinking,p thinking
rival:first|me angry,p content
rival:field|me worried,p pain
rival:late|me surprised,p content
heart:you|me grief
cell:visit|me sad,p tired
cell:out|me content,p tired
web:between|p angry,me worried,o angry
web:likes|me surprised,p tender
web:same|me worried,p tender
web:meet|p content,o content
wrong|me worried,guard guarded
peer:shaken|me worried,p grief
peer:leaving|me worried,p resolved
peer:wed|me content,p glad,w glad,a content
fr:demand|me guarded,envoy angry
kage:summit|me guarded,envoy guarded,chief guarded,oldw thinking
fr:blame|me guarded,old angry
clan:ripe|me rest,chief content
om:cards|me thinking,child surprised,oldw thinking
om:animal|me surprised
om:dream|me worried
tm:fight|me angry,man angry,old afraid,man2 angry
tm:prisoner|me thinking,man tired
tm:beaten|me surprised,teen content
tm:cards|me thinking,man content,oldw content
tm:kin|me sad,p ashamed
tm:wall|me thinking
tm:door|me worried
og:envoy|me guarded,envoy guarded
custom:kiri|me thinking,child afraid
custom:kumo|me resolved,child resolved,child2 worried
custom:iwa|me worried,child ashamed,chief angry
custom:ame|me worried,man pain
custom:yuki|me resolved,child worried
custom:kusa|me thinking,merchant glad,man2 glad
custom:oto|me guarded,man content
feast:konoha|me thinking,man content,woman content
feast:suna|me glad,man glad,woman glad
feast:kumo|me resolved,man2 resolved
feast:iwa|me resolved
feast:ame|me content,man glad,woman content
feast:taki|me thinking,old thinking
feast:yuki|me glad,child glad
feast:kusa|me rest,man content,woman content
feast:yu|me content,man glad,old content
feast:oto|me surprised,man resolved,woman content
feast:uzu|man glad,me glad,woman2 glad,child glad,oldw content
sq:feud|p angry,me worried,o angry
sq:feud:1|me worried,p angry,o angry
sq:passed:0|me thinking,p sad
sq:credit|me ashamed,p angry
sq:hurt:0|me worried,p pain
sq:hurt:1|me worried,p pain
sq:money:0|me worried,p ashamed
sq:money:1|me guarded,p thinking
sq:sweet:0|me content,p tender,o tender
sq:sweet:1|me glad,p glad,o glad
sq:froze|me worried,p ashamed
sq:house:0|me guarded,p sad,old guarded,oldw guarded
sq:house:1|me sad,p sad
sq:belief|me thinking,p angry,o angry
sq:end|me sad,p sad,o sad
sq:sign|me worried,p guarded
sq:leave|me sad,p guarded
sq:duel|me resolved,p angry
old:foe|me guarded,p guarded
sq:report|me guarded,chief guarded
sq:rogue|me sad,p resolved
sq:sell|me angry,p ashamed
sq:quit|me sad,p sad
sq:fall|me afraid,p pain
killer:kid|me afraid,p afraid,mask guarded
killer:you|me resolved,mask resolved
killer:who|me angry,man guarded
night:one|me resolved,old worried
night:two|me guarded,merchant afraid
contract|n guarded,woman worried
eye:spoils|me grief
ft:seat|me thinking,chief content
ft:letter|me thinking,man sad
ft:mother|me surprised,oldw tender
ft:draw|me glad,monk content
ft:roof|me tired,man worried
ft:name|me angry,guard guarded
ft:list|me sad,man ashamed
home|me surprised,woman worried
teach:ask|me worried,n worried
teach:offer|me surprised,m content
seal:told|me ashamed,n surprised
seal:host|me worried,n afraid
seal:after|me tired
risk:beast|me guarded,man guarded,man2 guarded
fam:people|me worried,child2 sad,child sad
fam:name|me angry,old guarded,chief content,oldw rest
fam:blood|me sad
falkor:gate|me tender
falkor:known|me content
keep:pup|me glad,dad content
keep:seal|me sad,old sad
keep:fireball|me resolved,dad content,old thinking
keep:eyes|me guarded,chief guarded
keep:walls|me guarded,chief guarded
keep:vessel|me afraid,old guarded,oldw sad
keep:shogi|me thinking,old content
keep:list|me worried,chief sad
keep:kitchen|me content,oldw tender
keep:flower|me thinking,mom tender,man worried
keep:oath|me resolved,a resolved,b resolved
own:Hatake|me angry,man resolved,man2 content
own:Hoshigaki|me sad,man guarded,old guarded
own:Hozuki|me surprised,woman thinking
own:Tsuchigumo|me guarded,man guarded,man2 rest
own:Kurogane|me resolved,woman worried
own:Gansaku|me surprised,man2 ashamed
own:Sabaku|me afraid,old guarded,oldw sad,chief guarded
own:Yotsuki|me resolved,chief resolved
own:Kanagi|me worried,man worried
own:Doroki|me thinking,man glad,woman content
own:Yuki|me ashamed,woman guarded
own:Kaguya|me worried,man2 angry,man angry,woman2 angry
watch:match|me thinking,oldw content
watch:hostage|me worried,guard guarded
watch:protect|me resolved,old afraid,woman afraid
watch:thieves|me guarded,woman worried
watch:attack|me resolved,guard resolved,guard2 resolved,man angry
kidway:scout|me worried,kid worried,man pain
kidway:exam|me worried,kid thinking
kidway:death|me tender,kid worried
kidway:left|me sad,kid sad,child content,child2 content
kidway:wild|me worried,kid brave
kidway:animal|me content,kid glad
kidway:roof|me worried,kid content
street:fire|me resolved,oldw afraid
child:festival|me worried,man content,woman content
op:lab|me worried,k guarded,child afraid,child2 afraid,child3 sad
child:foe|me angry,child guarded,child2 surprised
more:diplomat|me surprised,envoy content,p guarded
pu:quit|me sad,p sad
feast:kiri|me sad
op:hostage|me guarded,n guarded
mo:body|me sad
wed:own|me glad,p glad,a content,b content,sensei content
wed:away|me content,p glad,w glad,man content,oldw content
anbu:ask|me surprised,mask guarded
beast:down|me tired
beast:wish|me thinking,monk guarded,old2 worried
beast:next|me worried,monk tired,chief worried
beast:grown|me ashamed,n guarded
beast:host|me resolved,n tired
child:bird|me tender
child:reach|mom worried,me glad
child:word|mom glad,dad glad,me thinking
custom:uzu|me thinking,chief content
custom:yu|me surprised
custom:suna|me thinking,child worried
custom:konoha|me thinking,child content
custom:taki|me thinking,child glad
elder:ask|me thinking,kid content
elder:last|me sad
fam:wealth|me guarded,merchant content
far:ketsu|me thinking
far:smoke|me thinking,woman tired
far:wild|me surprised,man ashamed
foe:down|me thinking,p pain
ft:bridge|me surprised
ft:cart|me worried
kage:clans|me thinking,old angry,oldw angry
kage:list|me thinking,p ashamed
keep:seal1|me resolved,oldw tender
kidway:apart|me tender,kid sad
kidway:fight|me worried,kid sad
kidway:hands|me worried,kid ashamed
kidway:leader|me worried,kid ashamed
kidway:lie|me guarded,kid ashamed
kidway:market|me surprised,kid glad
kidway:master|me thinking,kid glad,chief guarded
kidway:money|me thinking,kid thinking
kidway:scroll|me worried,kid glad
kidway:secret|me worried,kid worried
kidway:water|me thinking,kid afraid
kidway:game|me guarded,kid guarded
kidway:gift|me content,kid worried
mo:again|me surprised,n guarded
mo:asks|me surprised,p thinking
mo:best|me thinking
mo:bully|me guarded,p resolved,sv afraid,child glad
mo:clone|me thinking,p worried
mo:courier|me guarded,teen afraid
mo:crowd|me content,child glad,child2 glad,child3 glad
mo:carry|me worried,p pain
mo:gifted|me surprised,p glad
mo:hat|me guarded,guard resolved,guard2 guarded,chief thinking
mo:hunt|me sad,p tired
mo:inn|me surprised,n guarded
mo:mark|me resolved
mo:question|me thinking,child content,child2 content,chief content
mo:route|me thinking
mo:sensei|me sad,chief thinking
mo:spar|me resolved,p content,chief content
mo:taken|n guarded,merchant glad
mo:you|me surprised,woman content
mo:younger|me surprised,p thinking
more:intel|me thinking,p guarded,o guarded
more:interrogator|me guarded,n tired
more:journalist|me thinking,p sad,chief guarded
more:smith|me guarded,merchant content
more:teacher|me surprised,p angry,o pain
og:door|me thinking,p worried
og:quarrel|me tired,p angry,o angry
om:monk|me thinking,monk thinking
op:blame|me thinking
op:blood|me guarded,n tired
op:caught|me worried,guard worried
op:cell|me worried,n surprised
op:children|me thinking,k glad,oldw worried
op:fire|me thinking,man tired
op:guard|me guarded,chief content,envoy guarded,man2 guarded
op:hunt|me resolved,n pain
op:inside|me content,n glad
op:medicine|me thinking,n resolved
op:merchant|me resolved
op:traitor|me guarded,n afraid
op:well|me worried
own:Aburame|me worried
own:Kazama|me worried
own:Kazekari|me surprised
own:Sarutobi|me surprised
own:Suisho|me surprised
peace:hostage|me thinking,n worried,guard guarded
pu:copy|me worried,p resolved
pu:end|me tender,pu0 content,pu1 sad,pu2 glad
pu:first|me thinking,pu0 glad,pu1 surprised,pu2 resolved
pu:loss|me grief,pu0 content,pu1 thinking,pu2 content
pu:night|me worried,p ashamed
pu:over|me surprised,p worried
pu:parent|me guarded,woman worried
pu:quarrel|me tired,pu0 angry,pu1 angry
pu:war|me worried,pu0 afraid,pu1 resolved,pu2 worried
risk:sage|me worried
ruin:last|me resolved
ruin:offer|me thinking,old tired
ruin:rest|me thinking,old tired,woman afraid,child afraid,child2 sad
snow:coal|me worried,old worried
watch:debt|me guarded,old angry,man angry,woman guarded
watch:favor|me thinking,man worried
watch:offer|me thinking,man content
watch:rivals|me worried,woman worried
watch:student|me thinking,child resolved
work:admin|me worried,p worried,o guarded,o2 thinking
work:diplomat|me thinking,envoy guarded
work:interrogator|me thinking,p tired
work:research|me worried,chief guarded
work:smith|me thinking,p angry
work:teacher|me thinking,p sad,chief guarded
heart:good|me guarded,p ashamed
`;
const FELT = {}; FEEL.trim().split("\n").forEach((l) => { const [k, v] = l.split("|"); FELT[k] = Object.fromEntries(v.split(",").map((q) => q.trim().split(" "))); });
/* the same way back as for the lines: from the whole key to its first word */
export function feltIn(k, id) { const p = String(k || "").split(":"); for (let n = p.length; n > 0; n--) { const f = FELT[p.slice(0, n).join(":")]; if (f) return f[id] || null; } return null; }
const LINES = `
arc|land ~|evening||me 370,p 640 <|
arc:truth:0+3.4|p sad low
arc:truth:1?signed+3|p grief brow
arc:truth:2+3.2|p sad hang
arc:truth:2?open+3|p grief brow
arc:truth:2?burned+3|p grief low
arc:letters:2+3.4|p worried wring
arc:out:0+3|p sad low kneel
arc:debt:1+3.2|p ashamed low
arc:debt:2+3|p glad heart
rv:turn+3|p resolved fists 610
nm:come+2.6|p angry fists 600
nm:near+3|me resolved fists,p angry 620
goal:grave+3|me grief kneel low
sp:dark+3.4|p sad low 560
sp:end+3.2|p grief brow
sp:ten+3|p content 540
sp:gray+3.2|p sad low,me worried 470
kid:blood+3|p grief brow,me sad heart 440
kid:leave+3|me worried
kid:grad+3|p glad heart
child:storm+3.2|mom tender,me content
child:lie+3|me ashamed low
child:lost+3.4|me tender 500,child2 content
child:friend+3.4|me content 480,child glad
child:dark+3.6|me resolved fists
child:stranger+3|me guarded 330
child:grave+3.2|mom grief brow
child:promise+3|p content
child:festival+3.4|me afraid
child:walk+2.8|me glad 540
heart:you+3|me grief kneel low
cell:visit+3|p sad low
cell:out+3.4|p relieved
peer:shaken+3|p grief brow
peer:leaving+3|p sad hang
peer:wed+3.4|p tender
killer:you+2.4|mask resolved 640
killer:kid+2.6|me resolved fists 390
eye:spoils+3|me grief kneel low
tm:prisoner+3|man relieved
sq:passed:0+3|p sad low
sq:hurt:1+3|me worried 450
sq:froze+2.6|p ashamed sit wring
sq:quit+3.2|p grief brow
sq:rogue+3|p sad hang
sq:sweet:1+3|p tender,o tender
sq:house:1+3.2|p grief brow
seal:host+3|n sad kneel knees
fam:people+3.4|me tender 440,child2 content
keep:vessel+3.2|oldw grief brow
keep:shogi+3.4|old content,me surprised
keep:kitchen+3|me glad
own:Kaguya+3|man2 resolved 540
watch:protect+3|woman relieved
kidway:death+3|kid grief brow,me tender 470
kidway:left+3.2|kid sad low,me tender 350
kidway:exam+3.2|me content
arc:truth:0|land ~|evening||me 370,p 640 <|
arc:truth:1|office|night||me 330,mask 690 <|
arc:truth:1?signed|home|night||me 360,p 650 < sad|table 505 404 74
arc:truth:2|land village|night|arch 690 348 180|me 320,p 620 < angry pack|||rain
arc:truth:2?open|land wild|evening|memorial 520 402 124 1|me 630 <,p 750 < sad|
arc:truth:2?burned|land wild|evening|memorial 520 402 124 1|me 630 <,p 750 < sad|
arc:vest:0|land wild|day||me 370,p 640 <|
arc:vest:1|office|day||me 300,old 590 <,chief 710 <,oldw 830 <|desk 710 395 110
arc:vest:2|land village|evening||me 330,p 660 220 < sad|
arc:vest:2?pass|land village|day||me 370,p 600 < glad|
arc:letters:0|land wild|evening||me 360,p 640 <|
arc:letters:1|land village|day||me 370,p 640 <|
arc:letters:2|land ~|evening||me 360,p 640 < sad|
arc:letters:2?clear|land @rite|~||me 330,p 500 < rite glad,man 820 <|
arc:out:0|land village|night|roof 500 400 940|me 400 kneel,p 550 kneel|
arc:out:1|home|evening||me 330,p 690 <|desk 512 395 92
arc:out:2|ward|night||p bed fading,me 624 by worried,medic 858 < worried board|||rain
arc:out:2:cut>g|ward|day||p bed content,me 624 by relieved,surgeon 862 < tired back|
arc:out:2:cut>d|corridor|day|open|surgeon 556 < sad low,me 372 grief|
arc:out:2:talk>d|ward|dawn||p bed asleep,me 612 by grief,medic 760 < sad low|sketch
arc:out:2?free|shop|day||me 340,p 660 < glad|table 500 404 84
arc:best|land train|day||me 320,p 680 <|
arc:best:2|land train|evening||me 320,p 690 <|
arc:debt:1|land village|night||me 360,p 620 < sad|
arc:debt:2|land village|evening||me 370,p 600 < warm|
arc:debt:2?sold|office|day||me 330,mask 690 <|
old:squad|land river|evening||me 340,p 660 <|
owed:ask?away|land wild|night||me 340,p 660 <|
owed:ask|home|evening||me 330,p 680 <|table 505 404 74
old:foe|land river|day||me 290,p 730 < scratched|
foe:down|land @pl|~|trunk 672 402 330|me 330,p 640 < kneel wound|
rv|land train|day||me 340,p 660 <|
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
sp:ten|land village|evening|stall 500 404 210|me 440,p 560 <|||rain
sp:end|home|evening||me 340,p 640 <|bundle 790 402 76
kid|home|evening||me 370,p 620 <|table 497 404 66
kid:blood|home|night||me 350,p 610 <|candle 830 372 36
vow|land ~|evening||me 380,p 620 <|
vow:due|land village|day||me 380,p 640 <|
venge:end|land village|evening|hut 780 404 189|me 300,vt 600 <|
child|home|day||mom 380,me 560|
child:reach|home|day||mom 340,me 590|table 700 404 70,kunai 700 346 40
child:word|home|day||mom 350,dad 470,me 640 <|
child:walk|home|day||me 380,mom 660 <|
child:storm|home|night||mom 400,me 540|
child:spoon|home|evening||me 380,mom 640 <|table 510 404 84
child:lost|land village|day||me 420,child2 600 200 <|
child:dark|home|night||me 460|candle 700 372 40
child:bird|land village|day||me 440|bush 640 392 100,bird 640 356 48
child:festival|land village|night|lamp 180 190 20,lamp 350 176 20,lamp 590 182 20,lamp 920 190 20|me 400,man 760,woman 870|||clear
child:friend|land village|day||me 400,child 620 <|
child:foe|land village|day||me 390,child 545 290 <,child2 740 262 <|
child:wall|land village|day|wall 700 316 210|me 420,child 550|
child:lie|home|day||me 340,child2 460 262,dad 720 <|jar 585 398 50
child:grave|land wild|evening|memorial 560 402 124 1|me 690 < thinking,mom 800 < sad|
child:chakra|class|day||me 380,child 500,child2 620,chief 800 <|
child:teacher|class|day||me 340,chief 690 <|desk 690 395 100
child:knife|home|day||me 390,mom 600 <|kunai 495 330 46
child:stranger|land village|day|well 710 392 108|me 380,man 560 < scratched|
child:snow|land snow|day||me 400,child 520 200,child2 640 <|||snow
child:sick|home|night||me bed tired,mom 624 by worried|
child:promise|land village|evening|roof 500 400 940|me 430,p 560 <|
rival|land village|evening||me 360,p 650 <|
rival:field>g|land wild|dawn||me 420 relieved,p 560 < relieved wound|
rival:field>n|land river|evening||me 420 pain half,p 560 < pain wound|
rival:field>b|land wild|night||me 420 sad kneel,p 600 < pain kneel wound|
rival:field|land wild|evening||me 300 kneel,p 640 < down|bush 170 400 100,bush 830 398 90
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
peer|land train|day||me 350,p 650 <|
peer:shaken|land village|evening||me 370,p 620 < sad|
peer:leaving|land village|night|arch 690 348 180|me 330,p 630 < pack|
peer:wed|land @rite|~||me 250,p 470 rite glad,w 590 < rite glad,a 790 <||p
wed:own|land @rite|~||a 150,me 440 rite glad,p 560 < rite glad,b 790 <,sensei 890 <|
wed:away|land @rite|~||me 230,p 470 rite glad,w 590 < rite glad,man 780 <,oldw 880 <||p
fr:demand|office|day||me 330,envoy 700 <|desk 512 395 92,scroll 512 330 46
kage:summit|hall|day||me 300,envoy 560 <,chief 690 <,oldw 820 <|table 560 395 120
kage:clans|office|day||me 300,old 640 <,oldw 790 < angry|desk 480 395 92
wear:vest|office|day||me 340 surprised,chief 700 < content|desk 570 396 120,cloth 560 326 60
wear:vest:on|land village|day||me 400 content,p 620 < glad|
wear:vest:old|home|evening|lamp 640 180 20|me 420 content|table 590 396 90,cloth 590 330 54
wear:vest:no|home|evening|lamp 640 180 20|me 420 rest|table 590 396 90,cloth 590 330 54
carry:jar|shop|day||me 300 curious,oldw 820 slight|cloth 560 404 200,gear 440 402 330 0 {j0},gear 530 402 330 0 {j1},gear 622 402 330 0 {j2},gear 712 402 330 0 {j3}
carry:jar:home|home|evening|lamp 640 180 20|me 420 content|gear 590 408 420 0 {jar}
wear:road|shop|evening|lamp 700 150 20|me 330 guarded,man 660 < thinking|desk 540 396 110,cloth 540 330 60
wear:road:dark|land village|night||me 470 resolved shot|
wear:road:own|land village|evening||me 440 rest,woman 640 < rest,man 780 < rest|
kage:list|office|evening||me 330,p 690 <|desk 512 395 92,scroll 512 330 46
fr:blame|office|day||me 340,old 690 <|desk 690 395 100,scroll 640 318 40
clan:ripe|land train|day||me 360,chief 660 <|
kidway|home|evening||me 370,kid 620 <|table 495 404 70
kidway:roof|land village|day||me 380,kid 600 <|
kidway:water|land river|day||me 380,kid 590 <|
kidway:left|land village|day||me 300,kid 430,child 700 <,child2 790 <|
kidway:food|land market|day||me 320,kid 440,merchant 680 <|
kidway:market|land market|day||me 390,kid 560 <|
kidway:scout|land forest|day||me 300,kid 420,man 690 220 < down|
kidway:exam|land train|day||me 370,kid 620 <|
kidway:death|land village|evening||me 390,kid 560 <|
kidway:scroll|home|evening||me 360,kid 640 <|table 500 404 76,scroll 500 350 46
kidway:animal|land forest|day||me 370,kid 530 <|hound 700 406 90 1 gray
kidway:wild|land forest|day||me 380,kid 600 <|
kidway:master|land train|day||me 300,kid 430,chief 720 <|
kidway:better|-
om:cards|land market|evening||me 330,child 450,oldw 690 <|table 690 404 74
om:animal|land wild|evening||a 210,me 330,b 450|redfox 700 406 120 1
om:monk|land shrine|day||me 370,monk 640 <|
om:dream|land river|night||me 300|
tm|land wild|~||me 340,p 640 <|
tm:purse|land wild|day||me 380,a 500|bag 660 390 60
tm:door|office|night|door 690 296 230|me 380|
og:envoy|home|day|door 720 296 230|me 330,envoy 640 <|scroll 640 330 40|
og:quarrel|home|evening||p 230 angry,me 500,o 800 < angry|table 330 404 66,table 700 404 66
og:door|home|evening|door 700 296 230|me 340,p 640 <|
yr:left|land village|day|arch 690 348 180|me 330,p 590 210 < sad|bag 650 388 40
tm:fight|land village|evening||me 300,man 620,old 710 <,man2 800 <|
tm:prisoner|cell|night||me 360,man 640 <|jar 500 398 46
tm:beaten|land train|day||me 350,teen 640 <|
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
custom:yu|home|evening||me 330|futon 650 402 170
custom:oto|land village|evening||me 360,man 660 <|
custom:uzu|home|day||me 400,chief 660 <|table 520 404 84,scroll 520 350 48
feast|land village|night|lamp 180 190 20,lamp 440 176 20,lamp 610 184 18,lamp 820 190 20|me 320,man 540 <,woman 680 <|
feast:kiri|land harbor|night|lamp 180 190 20,lamp 300 176 20,lamp 560 182 20,lamp 820 190 20|me 380|toro 600 396 62,toro 730 372 40,toro 860 384 48||clear
feast:ame|land village|evening|lamp 200 190 18,lamp 800 190 18|me 320,man 640 <,woman 760 <|table 500 404 74||clear
feast:kumo|arena|day||me 330,man2 680 <|
feast:iwa|arena|day||me 380|rock 640 376 130
feast:taki|land river|evening||me 400,old 620 <|||clear
feast:yuki|land village|night|lamp 300 180 20,lamp 700 180 20|me 380,child 620 <|||snow
feast:yu|land springs|night|lamp 200 186 20,lamp 480 182 20,lamp 880 186 20|me 330,man 620 <,old 740 <|||clear
feast:uzu|land village|night|lamp 120 190 20,lamp 300 178 20,lamp 460 184 20,lamp 620 178 20,lamp 900 190 20|man 220,me 380,woman2 540,child 680,oldw 800|
sq|land village|day||me 350,p 650 <|
sq:quit|land ~|evening||me 350,p 610 < noband sad|band 490 356 60
sq:leave|land ~|evening||me 340,p 660 <|
sq:passed:0|land train|evening||me 350,p 620 < sad|
sq:hurt:0|land ~|day||me 350,p 650 <|
sq:feud:0|land village|day||p 290,me 500,o 720 <|
sq:feud:1|land gorge|day||me 300,p 620,o 740 <|
sq:credit|office|day||me 340,p 680 <|desk 510 395 92,scroll 510 318 44
sq:hurt:1|land gorge|day||me 360,p 620 <|
sq:money|hall|day||me 340,p 700 <|chest 510 404 74
sq:sweet:0|land wild|night||me 250,p 620,o 730 <|fire 460 404 62
sq:sweet:1|land village|day||me 320,p 610 <,o 730 <|
sq:froze|land village|evening||me 340,p 660 < sad|
sq:house:0|land train|day||me 280,p 410,old 690 <,oldw 800 <|
sq:house:1|land village|day|arch 720 348 170|me 340,p 600 < sad|sack 480 404 66
sq:belief|land wild|night||me 280,p 600,o 740 <|fire 450 404 62
sq:end|land village|evening||me 320,p 600 <,o 730 <|
sq:sign|land wild|day||me 280,p 700|
sq:duel|land train|day||me 320,p 690 < sly|
sq:report|office|day||me 340,chief 690 <|desk 690 395 100,scroll 640 318 40
sq:rogue|land village|night|arch 690 348 180|me 330,p 600 < noband pack|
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
ft:fever|ward|day||me bed pain,medic 800 < worried board|
ft:cart|land pass|day||me 300|wagon 660 402 116
home|land market|day||me 350,woman 650 <|
teach:offer|land train|day||me 350,m 650 <|
teach:ask|land village|evening||me 370,n 630 <|
beast|land wild|evening|tailed 690 408 250 0 {id}|me 230|
beast:wish|hall|evening||me 250,monk 560 <,old2 720 <|candle 650 396 46
beast:next|office|night||me 250,monk 560 < board,chief 720 <|
beast:grown|office|day||me 250,n 650 <|
beast:host|land wild|evening||me 290,n 620 < kneel|
seal:after|hall|day||me 380|chest 640 404 90
seal:told|home|evening||me 370,n 630 <|table 500 404 70
seal:host|home|night||me 350,n 620 < kneel knees|candle 760 372 36
risk:beast|land market|night||me 300,man 660 <,man2 780 <|
risk:gates|ward|day||me bed tired,medic 800 < worried board|
gatelife|ward|day||me bed tired,p 624 by relieved|
gatelife?alone|ward|day||me bed tired,medic 800 < worried board|
risk:sage|land forest|day||me 470|
fam:people|land village|day|arch 730 348 170|me 340,child2 590 <,child 690 <|
fam:wealth|home|day||me 350,merchant 670 <|table 510 404 80
fam:name|home|evening||me 220,old 560 <,chief 680 <,oldw 800 <|table 480 404 90
fam:blood|land shrine|evening|stone 650 372 96|me 430|
talk:loss|ward|evening||me bed pain,p 624 by worried|
talk|home|evening||me 370,p 640 <|table 505 404 74
falkor:gate|land forest|evening||me 360|falkor 600 408 92 1 0 sit
falkor:known|land village|evening||me 380|falkor 610 408 100 1 2 sit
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
own:Kazekari|hall|night||me 390|marionette 650 376 200,candle 500 372 36
own:Suisho|hall|day|door 680 296 230|me 420|
own:Tsuchigumo|land inn|evening||me 330,man 640 <,man2 760 <|
own:Kurogane|land pass|evening||me 380,woman 620 <|||rain
own:Gansaku|land village|day||me 340,man2 600 <|rock 770 384 120
own:Sabaku|home|day||me 300,old 580 <,oldw 700 <,chief 820 <|
own:Yotsuki|land train|day||me 330,chief 700 270 <|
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
elder:last|home|evening||n bed fading,me 624 by|
far:smoke|land village|evening|arch 500 348 160|me 340,woman 650 <|
far:ketsu|land springs|evening||me 440|
far:wild|land pass|evening||me 340,man 690 <|
street:room|home|day||me 360,oldw 640 <|
street:teacher|land train|day||me 260,chief 590 <,man 710 <,woman 830 <|
street:trade|land market|day||me 380,merchant 640 <|
street:fire|land village|night|hut 770 404 200 1|me 340,oldw 540 <|fire 770 388 104||embers
street:shop|land market|evening||me 380,woman 620 <|pot 770 380 90
street:child|land village|evening||me 380,child 600 <|
snow|land snow|day||me 370,old 620 <|wagon 820 402 100||snow
mo|land village|day||me 360,p 640 <|
mo:question|class|day||me 340,child 460,child2 570,chief 780 <|
mo:clone|land village|evening||me 340,p 640 <|
mo:spar|land train|day||me 310,p 620 <,chief 850 <|
mo:bully|land village|day||me 280,p 560,sv 680 <,child 810 <|
mo:first|home|night||me 470|candle 650 372 40
mo:chest|land @pl|evening||me 380|chest 640 404 96
mo:body|land @pl|evening||me 370,n 650 240 < down asleep|
mo:inn|land inn|evening||me 350,n 650 <|||rain
mo:again|land river|night||me 280,n 740 <|
mo:stone|land wild|evening|memorial 540 402 124 1|me 680 < sad|
mo:list|land ~|evening||me 260,p 730|
mo:hunt|land @pl|night||me 310,p 700 <|fire 540 404 60
mo:slow|ward|evening||me bed tired,p 624 by worried|
mo:asks|home|evening||me 360,p 610 <|table 490 404 70
mo:gifted|land village|day||me 370,p 600 <|
mo:courier|land @pl|day||me 330,teen 720 <|bush 330 402 100
mo:offer|home|evening||me 340,envoy 670 <|table 505 404 80
mo:hat|office|night||me 280,guard 580 <,guard2 700 <,chief 820 <|candle 440 372 40
mo:route|land fields|day|hut 740 404 168|me 300,a 420||v
mo:carry|land wild|evening||me 260,p 500 230 down,q 760 230 < down|
mo:best|land train|day||me 260,pu0 520 <,pu1 640 <,pu2 760 <|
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
pu|land train|day||me 270,pu0 520 <,pu1 640 <,pu2 760 <|
pu:quarrel|land train|day||me 260,pu0 540,pu1 720 <|
pu:quit|land village|evening||me 370,p 610 < noband sad|band 500 356 60
pu:parent|home|evening||me 340,woman 670 <|table 505 404 80
pu:parent?of|home|evening||me 340,o 670 <|table 505 404 80
pu:copy|land @pl|evening||me 350,p 650 <|
pu:copy?hard|land @pl|evening||me 350,p 640 < angry|
pu:night|land train|night||me 300,p 660 <|scroll 560 390 60
pu:ask|land shrine|evening|stone 740 372 90|me 370,p 590 <|
pu:war|land village|day|arch 830 348 170|me 260,pu0 500 <,pu1 610 <,pu2 720 <|
pu:loss|land train|evening||me 270,pu0 560 <,pu1 690 <|
pu:over|land train|day||me 370,p 610 <|
pu:exam|-
op:caught|land village|evening||me 370,guard 640 <|
aka:ask|land wild|night||me 280,n 600 < sly,cloak 720 <|fire 440 414 74
op:hunt|land @pl|evening||me 340,n 660 240 < bound||o
op:traitor|home|night||me 320,n 690 <|desk 690 395 92,candle 640 300 30
op:merchant|land inn|night||me 300,guard 600 <,guard2 710 <|wagon 870 402 100|v
op:inside|land village|day||me 380,n 610 <|pot 760 388 70|v
op:cell|cell|night||me 340,n 640 <||v
op:guard|office|evening||me 210,chief 500,envoy 660 <,man2 860 <|desk 580 395 120|v
op:lab|cell|night||me 200,k 470 210 bound,child 620 190 <,child2 720 196 <,child3 820 184 <|
op:hostage|home|night||me 330,n 640 < kneel|candle 780 372 36|v
op:well|land village|night|well 640 392 116|me 400|boat 770 396 40|v
op:fire|land market|night||me 380,man 720 <||v
op:medicine|land post|day||me 280,n 560 <|wagon 800 402 120|v
op:blood|home|evening||me 340,n 660 230 < bound|
op:children|land fields|day|hut 860 404 158|me 320,k 540 <,oldw 690 <||v
op:pass|land pass|day||me 240,merchant 600 <,woman 720 <,child 820 <,monk 910 <|
op:blame|land post|night||me 330,man 610 240 < down,man2 840 230 < down||v
work:teacher|class|day||me 320,p 560 < sad,chief 800 <|
work:medic|ward|night||p bed pain,me 700 worried,o 850 < pain heart|
work:smith|land forge|evening||me 350,p 640 < angry|
work:research|office|day||me 340,chief 690 <|desk 690 395 100,scroll 640 318 40
work:interrogator|cell|night||me 340,p 660 <|
work:diplomat|hall|day||me 330,envoy 700 <|desk 512 395 96,letter 512 316 40|v
work:admin|office|day||me 220,p 500 <,o 630 <,o2 760 <|
more:teacher|class|day||me 290,p 560 < angry,o 790 < pain|
more:medic|ward|night||man bed asleep,me 720 thinking,guard 860 < guarded|
more:smith|land forge|day||me 340,merchant 640 <|chest 800 404 84,sack 884 404 56
more:research|office|evening||me 330,p 700 <|desk 512 395 96,scroll 512 318 40
more:interrogator|cell|day||me 340,n 660 <|
more:intel|office|evening||me 300,p 620 <,o 760 <|desk 450 395 96,letter 450 316 40
more:diplomat|hall|day||me 290,envoy 640 <,p 820 <|desk 470 395 90|v
more:archivist|office|evening||me 330,p 680 < sad|desk 512 395 96,scroll 512 318 40
more:journalist|office|night||me 290,p 440,chief 760 <|desk 610 395 90,letter 610 316 40
anbu|office|night||me 330,mask 700 <|
rel|ward|day||me bed tired,medic 800 < rest board|
`;
const TABLE = Object.fromEntries(LINES.trim().split("\n").map((l) => { const i = l.indexOf("|"); return [l.slice(0, i), l.slice(i + 1)]; }));
export const DECISION_PICS = TABLE;
/* the line of a scene: its own, or the one for all that begin like it. "sq:letter:0" is a "sq:letter", and after that a "sq" */
export function lineOf(k) { const p = String(k || "").split(":"); for (let n = p.length; n > 0; n--) { const l = TABLE[p.slice(0, n).join(":")]; if (l) return l; } return null; }
