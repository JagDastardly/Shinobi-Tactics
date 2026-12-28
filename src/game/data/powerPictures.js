/* The pictures for the steps of families that players have made (data/powers.js), in the form of data/stepPictures.js */
import { PICTURES } from "./stepPictures.js";
const T = `
Small Movements: eye 0 -18 .6 | guard 0 18 .6
Early Answer: strike -14 4 .7 | strike:e 20 6 -.6
Watch Everybody: eye 0 -20 .6 | shade -26 20 .42 | shade:e 0 22 .42 | shade 26 20 .42
The Open Side: guard:e 12 4 .8 | kunai -20 -8 .7 .4
No Walls: wall 0 10 .8 | paleeye 0 -14 .65
Find the Crack: armor 0 0 .9 | crack 4 0 .6 | aim 4 2 .4
Point Them Out: point -12 6 .75 | aim 22 -14 .55
Through the Wall: wall 0 0 .85 | beam 0 0 .9
Held Gaze: redeye 0 -20 .6 | stand:e 0 18 .55 | rope 0 20 .5
Heavy Eyes: eye:v 0 -16 .7 | kneel 0 20 .6
Do Not Move: eye 0 -22 .55 | stand -22 18 .45 | no 0 16 .5 | stand 22 18 .45
All Eyes on You: eye -24 -16 .42 | eye 24 -16 .42 | eye 0 -26 .42 | stand 0 18 .65
Catch Fire: eye 0 -22 .6 | shade 0 18 .55 | flame 0 14 .55
Burning Ground: tiles 0 20 .8 | flame -16 -2 .55 | flame 16 -2 .55
Behind the Smoke: smoke 0 -4 1 | shade 0 14 .5
Fire That Stays: drop:b -22 -18 .4 | drop:b 22 -18 .4 | flame:v 0 6 .9
Do the Same: sign -20 0 .55 | mirror 0 0 .4 | sign 20 0 -.55
Watch a Lesson: eye 0 -22 .5 | strike -14 18 .5 | kid 20 18 .5
Mirror Image: mirror 10 0 .85 | bolt -22 0 .6
Yours and Theirs: hand:n -20 4 .65 | hand:r 20 4 -.65 | orb 0 -24 .4
Another Place: shade -24 0 .5 | swap 0 0 .55 | stand 24 0 .55
Not Quite There: stand:s 0 0 .8 | dots 0 0 .8
Take Them Along: arm 0 -10 .6 | shade -20 12 .55 | shade:e 18 12 .55
A Piece of Space: cube 0 0 .8 | crack 0 0 .7
Push Away: orb -20 0 .55 | arrow 4 0 .6 | fall 26 6 .5
Come Here: orb 22 0 .55 | arrow -4 0 -.6 | run -24 4 .5
Heavy Ground: arrow 0 -20 .6 1.57 | kneel 0 18 .65
Everything Away: orb 0 0 .5 | fall -28 14 -.4 | fall 28 14 .4 | jump 0 -28 .35
Cut the Flow: aura 0 0 .8 | edge 6 0 .7
Lost Seal: sign 0 6 .7 | crack 4 0 .8
Running Dry: jar 14 6 .7 | drop:b -16 -8 .5 | drop:b -22 16 .35
Close Every Channel: stand 0 4 .8 | lock 0 -2 .45 | chain 0 22 .5
A Moment Early: glass -14 2 .7 | run 20 6 .6
Already Gone: kunai 0 -8 .7 | dots 0 14 .6 | run 26 10 .45
Look Out: lips 0 -20 .5 | shield 0 16 .55
Two Turns Ahead: glass 0 -6 .6 | fast 0 24 .7
Stand Still: lips 0 -20 .55 | stand:e 0 18 .6
Put It Down: lips 0 -22 .5 | sword 0 18 .7 1.2
Against Your Own: strike:e -16 8 .6 | strike:e 18 8 -.6 | lips 0 -26 .4
All of You: lips 0 -18 .6 | kneel -24 20 .42 | kneel 0 22 .42 | kneel 24 20 .42
Falling Weight: rock 0 -10 .8 | arrow 0 22 .5 1.57
Break the Guard: shield 0 0 .8 | crack 0 0 .8
From Above: rock -18 -18 .45 | rock 16 -22 .5 | tiles 0 22 .75
All of the Weight: mount 0 -6 .85 | crack 0 22 .7
It Eats: drop:o 0 -10 .65 | crack 0 20 .6
Holes in the Armor: armor 0 0 .85 | drop:o -10 -6 .4 | drop:o 12 8 .35
Bad Air: gas 0 -2 .95
Down to the Bone: bone 0 6 .8 .6 | drop:o -16 -18 .45 | drop:o 16 -16 .4
Caught Feet: foot 0 -6 .7 | chain 0 20 .7
Close Around Them: halo 0 0 1 | shade 0 6 .55 | dome 0 0 .85
Squeeze: fist 0 0 .8 | shade 0 -22 .3
No Way Out: cube 0 0 .9 | shade 0 4 .5
In Front of You: wall 12 0 .7 | stand -22 6 .55
Sent Back: shield 14 0 .7 | turn -14 0 .6
Around Somebody Else: dome 0 0 1 | kid 0 10 .62 | wall 0 24 .5
Nobody Falls Today: wall 0 -8 .7 | kid -12 20 .45 | kid 12 20 .45
A Figure like You: stand -16 2 .65 | stand:l 18 2 -.65
An Animal of It: wolf:b 0 0 .95
Long Hands: hand:b -16 2 .8 .5 | shade 24 8 .45
The Large One: lift:b 0 -4 1.1 | house 24 26 .3
Lift the Ground: tile 0 10 .8 | arrow 0 -20 .6 -1.57
Soft Ground: mud 0 10 .85 | foot 0 -14 .55
Know Every Step: map 0 -8 .7 | foot 0 20 .45
No Firm Ground: tiles 0 14 .85 | crack 0 10 .9 | fall 0 -18 .5
Grow a Blade: arm -8 6 .7 | bone 20 -16 .55 .7
Throw Splinters: hand -20 8 .6 | needles 16 -8 .75
Points Outward: guard 0 4 .7 | spikes 0 20 .7
Every Edge: strike 0 0 .6 | halo 0 0 .9 | edge -26 -16 .4 | edge 26 14 .4 3.1
Too Hard to Cut: arm 0 4 .8 | sword 10 -14 .6 .8 | crack 14 -12 .4
Heavy Fist: fist:g 0 -4 .85 | crack 0 24 .6
Stand Firm: stand 0 -4 .8 | root 0 24 .7
Harder Still: armor 0 0 .8 | rock -24 22 .35 | rock 24 22 .35
Run Past Them: run 14 0 .8 | fast -22 0 .7
Quick Hands: fist -18 -14 .5 | fist 4 0 .55 | fist 24 16 .5
Never Stand Still: foot -18 16 .45 | foot 2 0 .45 | foot 22 -16 .45
Already Past You: fast 0 0 1 | dots 18 0 .6
Wounds That Close: arm 0 6 .75 | wrap 0 4 .5 | plus 22 -20 .5
Share Your Blood: heart 0 -12 .6 | hand -18 18 .5 | hand 18 18 -.5
Out of the Blood: heart 0 0 .7 | drop:c 24 -10 .5 | arrow 26 16 .4
Get Up Again: kneel -14 12 .6 | arrow 0 -8 .5 -1.57 | stand 20 -2 .6
A Longer Arm: arm 0 -4 1.1 | shade 26 24 .35
Full Height: lift 0 -2 1.1 | tree 28 24 .3
Stamp: foot 0 -10 .9 | crack 0 24 .8
Straight Ahead: run 8 -4 1 | fast -26 10 .6
Nothing to Hit: stand:l 0 0 .8 | sword 0 -4 .8 .8 | ripple 0 6 .5
Go Through: shade:e 0 4 .7 | run:l 14 0 .65 | ripple -16 10 .4
Nothing to Hold: rope 0 0 .8 | wave:l 0 6 .6
Around All of Them: whirl:l 0 0 1 | shade 0 4 .4
Use Your Claws: paw 0 6 .8 | edge -14 -20 .4 | edge 4 -22 .4 | edge 22 -20 .4
Follow the Scent: wolf -8 4 .75 | gust 24 -16 .5
Blood in the Air: drop:r 0 -14 .6 | paw 0 20 .55
Let It Out: wolf:m 0 -4 .9 | crack 0 22 .6
Where They Are: aim 0 0 .8 | shade -22 -16 .3 | shade:e 22 14 .3
A Mark on Them: shade 0 6 .7 | tag 0 0 .4
Known by Their Steps: foot -14 14 .5 | foot 12 -8 .5 | book 24 22 .4
Nowhere to Run: aim 0 0 .9 | run:e 0 0 .55
Behind Their Eyes: mind:e 0 2 .8 | eye 0 -8 .4
An Old Fear: mind 0 8 .7 | gas 0 -20 .5
Nobody Is Here: dots 0 0 .8 | no 0 0 .7
Through All of Them: mind -24 8 .4 | mind 0 -6 .45 | mind 24 8 .4 | thread 0 24 .7
Take a Little: hand 0 10 .75 | orb 0 -20 .4
Take Their Strength: arm -10 6 .7 | heart 22 -14 .45
From a Distance: hand -22 6 .6 | dots 4 0 .6 | orb 26 -6 .4
Take from Everybody: whirl 0 0 .9 | hand 0 4 .5
A Danger That Is Not There: tile 0 16 .7 | gas 0 -10 .65
Blurred: shade -16 4 .6 | stand 0 4 .65 | shade 16 4 .6
The One on the Left: stand:l -18 4 .65 | stand 18 4 -.65 | no -18 4 .4
Nobody Is Sure: mask -16 0 .55 | mask:r 18 0 .55 | whirl:v 0 -24 .35
Bad Intentions: heart:m 0 6 .7 | kunai 0 -14 .6 1.57
Calm Somebody: hand 0 14 .7 | bubble 0 -16 .6
Say What They Feel: bubble 0 -12 .75 | heart 0 -14 .35 | kneel 0 22 .45
Give It Back: heart:v 0 0 .6 | ripple 0 0 1
A Strange Note: note:v 0 -4 .85 | sound 24 6 .5
Ringing Ears: bell 0 -4 .85 | sound -28 0 -.5 | sound 28 0 .5
Sing for Them: lips -18 0 .5 | note 10 -14 .55 | kid 22 18 .45
The Song of the Family: scroll 0 8 .85 | note:r -10 -10 .5 | note:b 14 -6 .5
Send a Few: hand -18 12 .6 | bugs 14 -10 .6
One on Their Back: shade 0 6 .75 | beetle 0 -4 .35
A Wall of Wings: shield 0 0 .85 | bugs 0 0 .8
Empty the Nest: hive -14 -6 .7 | bugs 16 10 .7
At Your Side: stand -18 0 .65 | wolf 18 12 .55
Both at Once: strike -20 4 .55 | wolf 22 8 -.55 | spark 0 -8 .4
A Better Nose: wolf 0 2 .8 | paw 26 -20 .35
One Animal: shade -10 0 .8 | wolf:d 14 6 .7
Eyes in the Back: shade 0 4 .8 | eye 0 0 .45
Two Pairs of Hands: hand -26 10 .5 | hand -8 -4 .5 | hand:e 8 -4 -.5 | hand:e 26 10 -.5
One of You Is Awake: shut -16 -8 .55 | eye 18 -8 .55 | bed 0 20 .55
Let Them Out: stand -12 2 .7 | shade:v 18 0 .8
Throw a Seed: hand -16 6 .6 | sprout 18 6 .65
Long Vines: vine 0 0 1 | arrow 4 22 -.5
Healing Leaves: leaf 0 -10 .65 | medic 0 18 .5
A Garden in a Moment: tree -18 -2 .6 | flower 18 4 .55 | bush 0 24 .6
Prepared Scroll: rolled 0 0 .9 | tag 16 -14 .4
A Seal in the Grass: grain 0 6 .7 | tag 0 10 .5
Written Down: scroll 0 4 .9 | flame 0 -4 .5
The Closed Page: scroll 0 0 .95 | lock 0 0 .5
A Thread on Them: thread 0 -4 .9 | shade 22 8 .5
Across the Path: thread 0 18 .9 | foot 0 -6 .6
Pull Them Out: threads 0 -16 .6 | shade:e 0 14 .6
Net over All of Them: net 0 -4 .9 | shade -14 20 .35 | shade 14 20 .35
Unfold a Puppet: puppet 0 0 .9
Climb Inside: puppet 0 0 .95 | stand 0 6 .5
Saw Blades: puppet -14 0 .7 | wheel 20 4 .55
The Whole Cast: puppet -24 6 .5 | puppet 0 -4 .55 | puppet 24 6 .5
Painted Animal: pic 0 0 .9 | wolf:d 0 0 .55
Black Water: brush -16 -8 .6 | pool:d 14 14 .6
Portrait of You: pic 0 0 .95 | stand 0 2 .5
The Long Painting: scroll 0 10 1 | bird:d -14 0 .4 | bird:d 14 -8 .4
Coated Needle: needle 0 -4 .9 .6 | drop:c 20 18 .4
Sleeping Powder: bag 0 14 .6 | cloud:v 0 -14 .7 | shut 0 -14 .35
The Right Bottle: bottle:e 0 0 .8 | plus 22 -18 .45
Drink It Yourself: cup 0 10 .7 | gas 0 -14 .45
Out of the Scroll: rolled 0 18 .7 | kunai -16 -10 .5 -.4 | shuri 14 -14 .5
Draw First: sword 0 0 .9 .8 | spark -20 20 .4
The Longer Blade: cleaver 0 0 .95 .8 | arrow 22 20 .35
Every Weapon We Own: sword -18 -4 .55 .3 | kunai 2 -12 .55 | cleaver 20 0 .55 -.3 | rolled 0 26 .5
Step in Between: guard 12 0 .75 | kid -20 14 .5
I Will Take It: guard 0 4 .75 | heart 0 0 .35 | kunai 24 -16 .5
Night Watch: house 0 10 .7 | moon 22 -22 .45
Teach Them to Fall: fall 0 6 .8 | kid 24 -14 .4
Between the Trees: bush 0 8 .85 | eye 0 4 .4
On to the Next: fall -20 18 .4 | run 12 -4 .75
Follow a Trail: foot -20 16 .4 | foot -2 2 .4 | aim 22 -12 .55
Live in the Forest: pine -18 0 .7 | flame 16 14 .5
Hands on a Wound: hand -14 0 .65 | hand 14 0 -.65 | plus 0 -24 .5
Keep Them Going: heart 0 -4 .75 | arrow 0 24 .5
Open Door: door 0 0 .85 | plus 0 -6 .45
The Herb Garden: sprout -16 4 .6 | flower 16 0 .55 | basket 0 24 .5
Only You and Me: guard -20 4 .6 | guard:e 20 4 -.6 | halo 0 0 1
First Blood: sword 0 -4 .85 .6 | drop:r 22 18 .45
An Open Challenge: gate 0 0 .85 | strike 0 14 .45
Train at Dawn: sun 0 -16 .6 | strike 0 16 .6
You First: point -14 0 .7 | run:e 20 6 .6
Quiet Approach: moon 20 -20 .5 | shade -20 12 .45 | shade 0 14 .45 | shade 20 12 .45
A Seat at the Table: scales 0 -6 .7 | sit 0 20 .5
Family Exercise: flag -14 -6 .7 | kid 6 18 .45 | kid 26 18 .45
Something Large: gas 0 -6 .85 | no 0 -6 .4
Know Who They Are: book 0 4 .8 | eye 0 -20 .45
Listen at the Inn: cup -14 10 .6 | bubble 16 -10 .6
Sell What You Know: letter -12 0 .65 | coin 20 8 .5
Hidden Charge: bomb 0 4 .7 | leaf -16 14 .4 | leaf 18 12 .4
Made for Your Hand: hammer -16 -4 .6 .4 | sword 16 4 .65 .5
Orders from Outside: letter -14 -8 .55 | anvil 12 12 .65
Take an Apprentice: kid -16 8 .6 | hammer 16 -4 .6
Look at All of Them: eye 0 0 .7 | halo 0 0 1
A Day without Sight: wrap 0 -6 .7 | shut 0 -6 .5 | sun 22 22 .4
Without a Sign: sign 0 0 .75 | no 0 0 .8
Write It Down: scroll 0 4 .85 | brush 16 -12 .5
Everything You Have: aura 0 0 1 | strike 0 0 .7
A Soft Week: bed 0 6 .85 | cloud 0 -18 .5
Hear All of Them: face 0 4 .7 | sound -26 -10 -.5 | sound 26 -10 .5
Send a Thought: mind -18 6 .5 | dots 2 -12 .5 | mind 22 6 -.5
Call the Old Ones: shade:s -24 4 .5 | shade:s 0 -4 .55 | shade:s 24 4 .5
Sit with Them: sit -10 2 .7 | paw 20 14 .4
From the Missing Page: book 0 6 .75 | spark 0 -14 .7
Copy the Book: book -18 6 .5 | book 18 6 .5 | brush 0 -18 .45
`;
T.trim().split("\n").forEach((l) => { const i = l.indexOf(": "); PICTURES[l.slice(0, i)] = l.slice(i + 2); });
