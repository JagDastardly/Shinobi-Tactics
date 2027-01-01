/* 19: the techniques the releases were missing, what every clan teaches its own, and who can use what.
   One line each: name | nature or - | tier | kind | power (- to take it from the curve) | chakra | effect or - |
   what it does (data/skillRoles.js) | shape on the field | what it is.
   Shapes: one4 a single target up to 4 away, dash4 the same and you arrive with it, line5, cone3, burst5 a tile and
   those around it, ring1 around you, self. This file runs after every other list, so that what it sets is final. */
import "../clans/founding.js"; /* load order: keep this line first */
import "../powers/arts.js";
import "../story/madara.js";
import "./missions.js";
import "./lore.js";
import { ADVANCED, JUTSU, MOVES, NC } from "./jutsu.js";
import { EXTRA_KG } from "./missions.js";
import { SKILL_TEXT } from "./skillText.js";
import { CLAN_ARTS, WHO } from "./who.js";
import { BEASTS } from "./beasts.js";
import { fit } from "../core/know.js";
import { EYE_LIST } from "./mangekyo.js";
import { LOOKS_OF } from "../ui/jutsuLooks.js";
import { ULT_RULES } from "../battle/forms.js";
import { GATE } from "../core/helpers.js";

const LIST = `
# Fire
Fire Style: Ash Cloud|Fire|3|nin|50|22|-|blind,burn|cone3|Hot ash breathed out low and wide. It hides you, and then it glows.
Fire Style: Wall of Embers|Fire|3|buff|0|16|def|-|self|A wall of burning coals between you and them.
# Wind
Wind Style: Air Cushion|Wind|2|buff|0|9|evade|-|self|A pocket of air that takes the hit and moves you out of the way.
Wind Style: Pulling Vortex|Wind|4|nin|70|30|-|pull,rattle,wind|burst5|A small storm that drags people into the middle of it.
Wind Style: Howling Cut|Wind|5|nin|87|38|-|flurry,bleed,wind|line5|Three blades of wind, one behind the other. You hear it afterward.
# Lightning
Lightning Style: Grounding Step|Lightning|2|buff|0|9|evade|-|self|A step taken at the speed of the current in your legs.
Lightning Style: Chain Current|Lightning|3|nin|55|24|-|flurry,numb|burst5|It jumps from one of them to the next.
Lightning Style: Thunder Net|Lightning|4|nin|68|30|-|pin,numb|burst5|A net of lightning. Whoever is in it cannot let go.
Lightning Style: Storm Spear|Lightning|5|nin|87|38|-|crack,snap,numb|line6|One spear, thrown once, through everything in a line.
# Earth
Earth Style: Stone Skin|Earth|3|buff|0|16|def|-|self|Your skin turns to stone for as long as you can hold your breath.
Earth Style: Rolling Landslide|Earth|4|nin|74|31|-|push,rattle,sunder|cone4|The hillside, sent downhill.
# Water
Water Style: Soothing Rain|Water|3|heal|38|18|-|-|one2|Rain that closes wounds where it lands.
# Boil Release
Boil Style: Steam Burst Step|Boil Release|3|buff|0|13|evade|-|self|Steam out of your own skin, hard enough to throw you clear.
Boil Style: Scalding Breath|Boil Release|4|nin|-|31|-|push,sunder,soak|cone3|A breath of steam that softens armor and what is under it.
Boil Style: Dissolving Cloud|Boil Release|5|nin|-|38|-|poison,sunder|burst5|Acid mist. It does not care whose side anybody is on.
# Swift Release
Swift Style: First Step|Swift Release|3|buff|0|12|evade|-|self|You were there, and then you were here.
Swift Style: Passing Cut|Swift Release|3|nin|-|23|-|first,bleed,quick|dash5|You go past them. They notice the cut later.
Swift Style: Afterimage|Swift Release|4|nin|-|30|-|echo,quick|dash4|The one they block is not you, and it hits them anyway.
# Magnet Release
Magnet Style: Sand Shell|Magnet Release|3|buff|0|15|def|-|self|Metal sand covers you, and stops the next blows.
Magnet Style: Magnetised Blades|Magnet Release|4|nin|-|31|-|flurry,mark|one5|One blade touches them, and every other blade wants to.
Magnet Style: Crushing Pull|Magnet Release|5|nin|-|38|-|pull,crack,mark|one5|Everything metal near them arrives at once, and so do they.
# Steel Release
Steel Style: Iron Skin|Steel Release|3|buff|0|15|def|-|self|Your skin turns to iron where they hit you.
Steel Style: Blade Arms|Steel Release|3|nin|-|24|-|bleed,thorn|dash2|Both arms, sharpened to the elbow.
Steel Style: Falling Anvil|Steel Release|5|nin|-|38|-|crack,rattle,sunder|burst5|You jump, and you weigh a great deal more on the way down.
# Dust Release
Dust Style: Narrow Beam|Dust Release|4|nin|-|34|-|snap,sunder|line5|A thread of light. What it crosses is in two pieces.
Dust Style: Unmaking Ward|Dust Release|4|buff|0|24|def|-|self|A thin cube around you. What comes in stops being there.
# Crystal Release
Crystal Style: Crystal Mirror|Crystal Release|4|buff|0|18|def|-|self|A wall of clear crystal grown out of the air in front of you.
Crystal Style: Growing Field|Crystal Release|4|nin|-|31|-|pin,thorn|burst5|Crystal comes up through the ground and around their ankles.
# Scorch Release
Scorch Style: Heat Shimmer|Scorch Release|3|buff|0|13|evade|-|self|The air bends, and you are a step to the left of where you look.
Scorch Style: Drying Orbs|Scorch Release|3|nin|-|24|-|echo,burn|one5|Small suns that follow somebody until they fall over.
# Storm Release
Storm Style: Static Veil|Storm Release|4|buff|0|17|def|-|self|A curtain of light that hums. Nobody touches it twice.
# Explosion Release
Explosion Style: Shock Step|Explosion Release|3|buff|0|13|evade|-|self|You blow up the ground you were standing on, and use it.
# Ice Release
Ice Style: Ice Wall|Ice Release|3|buff|0|15|def|-|self|A wall of ice, up before the breath that made it has cleared.
# Lava Release
Lava Style: Falling Slag|Lava Release|5|nin|-|38|-|rattle,sunder,burn|burst5|Molten rock from above. It sets where it lands.
# Wood Release
Wood Style: Quiet Grove|Wood Release|4|heal|44|22|-|-|one2|A ring of young trees. Everything inside it grows calm and mends.
# Mud Release
Mud Style: Clinging Mire|Mud Release|3|nin|-|24|-|pin,soak|burst5|Mud to the knee, and it holds on.
Mud Style: Mud Double|Mud Release|3|buff|0|13|evade|-|self|They hit you, and you run down their arm. You are behind them.
Mud Style: Mudslide|Mud Release|4|nin|-|31|-|push,sunder,soak|cone4|A river of mud with rocks in it.
Mud Style: Sinking Grave|Mud Release|5|nin|-|38|-|pin,finish|burst5|The ground opens, takes them to the neck and closes.
# Blaze Release
Blaze Style: Clinging Black Fire|Blaze Release|3|nin|-|24|-|rattle,burn|one5|Black fire. Water does nothing, and neither does rolling.
Blaze Style: Black Fire Ring|Blaze Release|4|buff|0|18|def|-|self|A circle of black fire that nobody steps over.
Blaze Style: Black Fire Lance|Blaze Release|4|nin|-|31|-|snap,burn|line5|Black fire pulled out straight and thrown.
Blaze Style: Unquenched Sun|Blaze Release|5|nin|-|38|-|crack,burn|burst5|A black sun the size of a cart. It burns until it is finished.
# Dark Release
Dark Style: Open Hand|Dark Release|3|nin|-|20|-|leech|one3|The mark on your palm opens and drinks.
Dark Style: Closed Hand|Dark Release|4|buff|0|16|def|-|self|What they throw goes into your palm and does not come out.
Dark Style: Give It Back|Dark Release|4|nin|-|28|-|rattle,leech|line5|What went in at one hand comes out at the other.
Dark Style: Empty the Well|Dark Release|5|nin|-|36|-|seal,leech|burst5|Everybody near it feels the chakra go out of them.
# Uzumaki
Spiral Current|Water|2|nin|46|17|-|push,rattle|one4|A twist of water off the end of your hand.
Chain Snare|-|3|nin|64|24|-|pin,drain|one5|A chakra chain around the wrist, and then around the rest.
Uzumaki Vitality|-|3|heal|44|18|-|-|self|Your family simply gets up again.
Sealing Cage|-|4|nin|82|30|-|seal,crack|burst5|Four chains, a square, and a seal closing over the top.
Whirlpool Barrier|-|4|buff|0|18|def|-|self|A turning wall of written seals.
Hundred Chain Prison|-|5|nin|99|38|-|pin,leech,sunder|burst5|Chains out of your back, enough to hold something with tails.
# Nara
Shadow Snare|-|2|gen|42|14|-|pin|line4|Your shadow catches the edge of theirs and will not let go.
Reading the Board|-|3|buff|0|10|acc|-|self|You have worked out what they will do for the next three moves.
Shadow Needles|-|4|nin|74|30|-|flurry,pin|burst5|The shadow comes up off the ground in points.
Shadow Hand|-|4|gen|72|27|-|fear,wind|one5|Your shadow climbs them slowly, as far as the throat.
Night Falls Early|-|5|gen|88|34|-|pin,fear|burst5|Every shadow in the clearing is yours for a moment.
# Akimichi
Partial Expansion|-|2|tai|44|15|-|crack,wind|one2|One arm, the size of a tree, and only for as long as it takes.
Human Boulder|-|3|tai|60|21|-|push,crack|line5|You roll, and what is in the way is not in the way.
Full Expansion|-|4|buff|0|18|atk|-|self|You are as big as a house, and you hit like one.
Giant's Palm|-|4|tai|76|27|-|crack,rattle,sunder|burst3|A hand the size of a cart, coming down flat.
Butterfly Wings|-|5|tai|92|34|-|crack,finish,quick|dash4|Everything you ever ate, burned at once, out through your back.
# Yamanaka
Mind Nudge|-|2|gen|37|14|-|blind|one5|A thought that is not theirs, at the wrong moment.
Mind Link|-|3|buff|0|10|acc|-|self|You hear what they are about to do as they think of it.
Mind Break|-|4|gen|64|28|-|rattle,seal|one5|You go in, turn everything over, and leave.
Many Minds|-|5|gen|76|34|-|fear,blind|burst5|You are all of them for a moment, and none of them know which.
# Inuzuka
Twin Fang Rush|-|2|tai|44|15|-|flurry,wind|dash2|You from the left and your dog from the right.
Beast Clone|-|3|buff|0|11|evade|-|self|There are two of you, and one of them is the dog.
Great Wolf Charge|-|4|tai|77|27|-|crack,bleed|dash4|The two of you together, and it has two heads.
Pack Gale|-|5|tai|92|34|-|flurry,bleed,push|line5|A spinning wind with teeth in it.
# Aburame
Insect Cloud|-|2|nin|42|16|-|blind,mark|cone3|Your insects, all at once, in the face.
Chakra-Eating Swarm|-|3|nin|58|23|-|leech,mark|one5|They land, they feed, and they come home full.
Insect Wall|-|3|buff|0|14|def|-|self|A curtain of insects, thick enough to stop a blade.
Insect Double|-|4|nin|74|29|-|echo,leech|one5|They break you open and you are full of beetles.
Hidden Nest|-|5|nin|90|36|-|poison,leech|burst5|They laid eggs an hour ago. You have been waiting.
# Sarutobi
Ash Burst|Fire|3|nin|58|24|-|blind,burn|cone3|Ash first, and then the spark.
Monkey Staff|-|3|wep|60|18|-|crack,sunder|one2|A staff that is also an old friend, and grows when you ask.
Old Monkey's Guard|-|4|buff|0|18|def|-|self|A cage of black staff that has stopped worse than this.
Five Nature Volley|-|5|nin|90|37|-|flurry,sunder|burst5|One of each, together. There is no nature to be ready with.
# Hatake
White Cut|-|2|wep|44|13|-|first,bleed|dash2|One cut, and the blade is away again.
Hound Call|-|3|nin|56|20|-|call,mark|one5|Small dogs with a very good nose and no patience.
Lightning Draw|Lightning|4|wep|76|25|-|first,numb|dash4|The sword was in the scabbard a moment ago.
White Storm|-|5|wep|92|32|-|flurry,bleed,quick|dash4|A white line, and then several more.
# Kazekari
Poison Senbon|-|2|wep|43|13|-|poison|one5|Needles too thin to see until you count them.
Hidden Compartment|-|3|nin|58|22|-|echo,bleed|one4|The puppet's chest opens. It is not empty.
Nightshade Smoke|-|4|nin|74|28|-|poison,blind|burst5|Purple, sweet, and very hard to stop breathing.
Puppet Shell|-|4|buff|0|17|def|-|self|You close the lid from the inside.
Theater of Knives|-|5|wep|92|32|-|flurry,poison|burst5|Ten puppets take a bow, and every joint is a blade.
# Yotsuki
Thunder Fist|Lightning|2|tai|47|15|-|snap,numb|one2|A short punch and a long noise.
Lightning Skin|Lightning|3|buff|0|15|def|-|self|A coat of lightning over the muscle.
Thunder Shoulder|Lightning|3|tai|66|20|-|push,numb|dash3|A shoulder, at the speed of the flash.
Falling Thunder Drop|Lightning|5|tai|102|34|-|crack,finish,numb|one1|You pick them up. That is the last good part.
# Kamizuru
Bee Sting Volley|-|2|nin|42|15|-|flurry,poison|one5|A handful of bees who know exactly who you mean.
Honey Trap|-|3|nin|57|22|-|pin,mark|burst4|Honey, a great deal of it, and it sets.
Swarm Cloak|-|3|buff|0|12|evade|-|self|You are somewhere in the swarm.
Wax Shell|-|4|buff|0|16|def|-|self|Wax, a hand thick, and the bees are still building.
Queen's Call|-|5|nin|89|36|-|call,poison|burst5|She is the size of a dog, and she is annoyed.
# Tsuchigumo
Web Line|-|2|nin|41|14|-|pin|one5|One thread, stronger than rope.
Venom Thread|-|3|nin|62|23|-|poison,pin|one5|A thread that stings before it holds.
Spider's Reading|-|3|buff|0|10|acc|-|self|You feel every step through the web.
Earth Spider|Earth|4|nin|74|29|-|call,pin|one5|It comes out of the ground, and it is hungry for chakra.
Thousand Threads|-|5|nin|96|37|-|drain,pin,sunder|burst5|The whole web, pulled tight at once.
House Barrier|-|4|buff|0|18|def|-|self|The old barrier of the house, the one around the scroll.
# Hozuki
Drowning Grip|Water|4|nin|76|30|-|pin,soak|one3|Your arm turns to water around their head.
Rising Flood Body|Water|5|nin|91|37|-|push,crack,soak|burst4|You are the wave.
# Hoshigaki
Rough Skin|-|2|buff|0|10|def|-|self|Your skin turns rough enough to take the edge off a blade.
Blood in the Water|-|3|buff|0|10|acc|-|self|You can smell one drop of blood across the whole harbor. Nobody hides from you now.
Five Sharks|Water|3|nin|62|22|-|flurry,bleed|one4|Five sharks of water swim around somebody, and then all of them turn inward.
The Sea on Land|Water|4|nin|80|32|-|push,soak|burst5|You bring a small sea with you. Nobody else here can breathe in it.
Feeding Hour|Water|5|nin|92|38|-|drain,bleed,soak|burst5|Every shark that you can call, all at once. The chakra they bite off is yours.
# Uchiha
Crow Illusion|-|3|gen|58|19|-|fear,blind|one5|You come apart into crows, and the crows look at them.
Blazing Shuriken|Fire|3|wep|60|18|-|flurry,burn|one5|Wire, shuriken and one breath of fire along the wire.
# Senju
Senju Palm|-|3|nin|64|23|-|crack,mend|one3|An open hand with a great deal of life behind it.
Yang Touch|-|3|heal|46|18|-|-|one2|Your family's chakra makes things grow, and that includes people.
Thousand Skills Guard|-|3|buff|0|14|def|-|self|You have been taught an answer to most things.
# Hyuga
Lion's Gate|-|3|tai|58|20|-|push,seal|dash2|Both palms at once, with a roar of chakra round each of them.
All-Round Watch|-|3|buff|0|11|acc|-|self|There is nothing behind you, because you are looking there as well.
Hundred Points Rain|-|4|tai|74|27|-|flurry,seal|dash3|Two fingers, a hundred times. The first ten are to make sure.
Main House Seal|-|4|gen|70|28|-|rattle,pin|one5|An old seal, one hand, and a headache they will not forget.
Heaven's Turning|-|5|tai|90|34|-|push,ward,drain|ring2|You spin until the air is hard, and then you let go of it.
# Otsutsuki
Moon's Regard|-|2|gen|42|14|-|fear|one6|You look at them the way that the moon looks at a pond.
Borrowed Gravity|-|3|nin|60|22|-|pull,rattle|one6|Down is wherever you say it is.
Between Two Places|-|3|buff|0|12|evade|-|self|A door opens, and you use it, and there was never a door.
Harvest|-|4|nin|78|30|-|leech,drain|one4|You take what is yours. All of it is yours.
Root of the World|-|5|nin|96|38|-|pin,leech,crack|burst5|It comes up from very far down, and it is thirsty.
# Uchiha
Fan of Cinders|Fire|2|nin|44|16|-|push,burn|cone3|One sweep of the war fan, and everything that was glowing is moving.
Red Moon Glance|-|4|gen|72|28|-|snap,pin|one6|They looked up at the wrong moment, which was the one you chose.
Phoenix Descending|Fire|4|nin|77|31|-|flurry,burn|burst5|It comes down out of the smoke with its wings open.
# Senju
Hundred-Year Seed|Wood Release|3|nin|-|24|-|pin,leech|one5|You threw it at them an hour ago. It has been growing.
Quiet Hand of the Forest|-|5|heal|78|36|-|-|one3|Everybody who has ever been buried under those trees gives a little.
# Sarutobi
Pipe Smoke Dragon|Fire|4|nin|74|30|-|blind,rattle,burn|line5|It curls out of the bowl of a pipe, looks around, and goes.
Teacher's Eye|-|3|buff|0|10|acc|-|self|You have marked this exact mistake a thousand times.
# Hatake
Scarecrow Step|-|3|buff|0|11|evade|-|self|They were watching a coat on a stick.
Silver Tooth|Lightning|3|wep|60|20|-|first,snap|dash3|It is a short sword, and by then it is very close.
# Sabaku
Gourd Fist|Magnet Release|3|nin|-|23|-|push,mark|one4|A hand made of iron sand comes out of the gourd, and it is in a mood.
Quicksand Lullaby|Magnet Release|4|nin|-|31|-|pin,drain,mark|burst5|It is quite comfortable, until about the waist.
Eye of Sand|Magnet Release|2|buff|0|9|acc|-|self|It floats over the wall and takes a look around for you.
Cradle of Sand|Magnet Release|4|buff|0|18|def|-|self|The sand gets up before you do. It always has.
Desert Funeral March|Magnet Release|5|nin|-|38|-|pin,finish,mark|burst5|The dune comes up behind them, and then it kneels.
# Yuki
Frostbite Handshake|Ice Release|3|nin|-|23|-|chill,sunder|one2|They took your hand. They would like it back.
Hush of the First Snow|Ice Release|4|nin|-|30|-|chill,seal|burst5|It goes quiet. Nobody can remember the next hand seal.
Snow Maiden's Breath|Ice Release|2|nin|44|16|-|chill,blind|cone3|One long breath out, and it is January.
House of Mirrors|Ice Release|4|buff|0|17|evade|-|self|There are nine of you in the ice, and one of them is you.
White Wolf Avalanche|Ice Release|5|nin|-|38|-|push,flurry,chill|line5|It starts as one wolf.
# Hozuki
Water Mirror Step|Water|3|buff|0|11|evade|-|self|They cut a puddle in half.
Heavy Water Arm|Water|3|tai|62|21|-|crack,push,soak|dash3|One arm, drunk full from the river, and swung.
Thirst|Water|4|nin|76|29|-|leech,soak|one4|You ask for the water back, and that includes theirs.
# Kaguya
Finger Bullets|-|2|nin|44|15|-|snap,bleed|one5|The last joint of each finger, one at a time.
Antler Crown|-|3|tai|59|20|-|crack,thorn|dash3|You lower your head and go through them.
Ribs Like a Gate|-|3|buff|0|14|def|-|self|They grow out, cross over and shut.
Dance of the Clematis|-|4|tai|76|26|-|bleed,finish|dash4|You take out your own spine and use it. It grows back.
Bone Orchard|-|5|nin|98|38|-|bleed,pin|burst5|It comes up through the grass in rows.
# Terumi
Cinder Rain Parasol|Lava Release|4|nin|-|31|-|flurry,burn|burst5|It drips off the edge, all the way round, and only on other people.
Glass Footprints|Lava Release|4|buff|0|16|evade|-|self|Where you stood is melted. You are not standing there.
Molten Lace|Lava Release|3|nin|-|24|-|burn,mark|cone3|Thin threads of it, thrown like a shawl.
Kiln Skin|Lava Release|3|buff|0|15|def|-|self|You wear it. It has only just stopped glowing.
Mother of the Mountain|Lava Release|5|nin|-|38|-|crack,burn,push|burst5|She opens one eye.
# Kurogane
Lightning Rod|Storm Release|4|tai|76|27|-|crack,numb|dash4|You hold up one arm, wait for the flash and hand it to them.
Eye of the Weather|Storm Release|3|buff|0|10|acc|-|self|It is calm in the middle, and you can see everything.
Black Cloud Coat|Storm Release|3|buff|0|14|evade|-|self|You are inside the weather.
Tame Lightning|Storm Release|3|nin|-|24|-|mark,numb|one6|It goes where it is told, and comes back to be told again.
Nine Beam Loom|Storm Release|5|nin|-|38|-|pin,flurry,numb|burst5|Nine threads of light, crossing. They are in the middle of it.
# Gansaku
Signed in Clay|Explosion Release|4|nin|-|30|-|tag,mark|one5|A thumbprint on their back. It will go off when you are ready.
Kiln Fist|Explosion Release|4|tai|78|28|-|crack,rattle|dash2|Your glove is made of clay. It is a new glove every time.
Clay Sparrows|Explosion Release|3|nin|-|23|-|tag,flurry|burst5|They land on people. They seem very pleased about it.
Smother the Fuse|Explosion Release|3|buff|0|14|def|-|self|A wall of clay goes off outwards, toward them.
Last Masterpiece|Explosion Release|5|nin|-|38|-|crack,rattle,tag|burst5|You would have liked them to look at it for longer.
# Akabane
Mirage Road|Scorch Release|4|gen|70|28|-|blind,fear|cone4|They can see water. They are walking toward it.
Bleached Bones|Scorch Release|4|nin|-|31|-|leech,sunder,burn|one5|It takes the water first, and then the strength.
Noon|Scorch Release|2|nin|44|16|-|blind,burn|cone3|It is midday, suddenly, and only for them.
Salt Skin|Scorch Release|3|buff|0|14|def|-|self|Nothing wet reaches you. It gives up on the way.
Red Feather Sun|Scorch Release|5|nin|-|38|-|flurry,finish,burn|burst5|It has wings. You did not know that suns had wings.
# Kanagi
Swallowed Sword|Steel Release|3|nin|-|24|-|first,bleed|dash3|It was in your arm the whole time.
Rust|Steel Release|4|nin|-|30|-|sunder,drain|one4|You touch their armor, and it is a hundred years older.
Anvil Stance|Steel Release|3|buff|0|14|def|-|self|You put both feet down. That is all, and it is enough.
Ring of the Hammer|Steel Release|4|tai|78|27|-|rattle,sunder|dash2|It is the sound that does it. The fist is only on the way.
Thousand Nail Hail|Steel Release|5|nin|-|38|-|flurry,bleed,sunder|cone4|You clap once, and everything you are made of goes that way.
# Kazama
Borrowed Second|Swift Release|3|buff|0|10|acc|-|self|You have already seen this part.
Seven Doors|Swift Release|4|nin|-|30|-|flurry,quick|burst5|In at every one of them, and out by the last.
Before the Bell|Swift Release|3|nin|-|22|-|first,snap|dash5|It was over when they heard you start.
Wind That Left|Swift Release|4|buff|0|16|evade|-|self|The dust is still standing where you were.
Hundred Hawks|Swift Release|5|nin|-|38|-|flurry,first,quick|burst5|They see a hundred of you, and all hundred of them land.
# Suisho
Prism|Crystal Release|4|nin|-|30|-|snap,blind|line6|One beam goes in, and seven come out.
Garden Under Glass|Crystal Release|4|heal|46|23|-|-|one2|It closes over the wound like ice over a pond. Leave it until spring.
Rose Glass|Crystal Release|3|nin|-|24|-|bleed,pin|one5|It opens where the light touches them.
Clear Coat|Crystal Release|3|buff|0|14|def|-|self|You can see right through it. They cannot get through it.
Cathedral|Crystal Release|5|nin|-|38|-|pin,ward,thorn|burst5|It grows up around everybody, and only you know the way out.
# Typhoon Release
Typhoon Style: Standing Gale|Typhoon Release|3|buff|0|14|evade|-|self|Wind that blows around you in a circle. Whatever is thrown at you lands somewhere else.
Typhoon Style: Loose Tiles|Typhoon Release|3|nin|-|24|-|flurry,bleed|cone3|Everything that is not nailed down flies in one direction.
Typhoon Style: Clear the Field|Typhoon Release|4|nin|-|31|-|push,crack,wind|cone4|A gust that lifts everybody in front of you off their feet and drops them again.
Typhoon Style: Landfall|Typhoon Release|5|nin|-|38|-|pull,crack,bleed|burst5|The middle of a storm, set down on top of them.
# Tempest Release
Tempest Style: First Rain|Tempest Release|3|nin|-|24|-|soak,blind|burst5|Heavy rain on one small place. Nobody in it sees far, and everybody in it is wet.
Tempest Style: Under the Cloud|Tempest Release|3|buff|0|14|evade|-|self|A dark cloud hangs around you, and nobody can say where in it you are.
Tempest Style: Forked Sky|Tempest Release|4|nin|-|31|-|numb,snap|line6|Lightning that comes down in a line, from cloud to cloud.
Tempest Style: Hour of Weather|Tempest Release|5|nin|-|38|-|flurry,numb,soak|burst5|Rain, wind and lightning, one after the other, in the same place.
# Glass Release
Glass Style: Clear Wall|Glass Release|3|buff|0|15|def|-|self|A wall of glass between you and them. They can see you through it.
Glass Style: Splinter Rain|Glass Release|4|nin|-|31|-|flurry,bleed|cone4|A hundred splinters, all of them in one direction.
Glass Style: Shattering Hall|Glass Release|5|nin|-|38|-|bleed,sunder|burst5|A room of glass closes around them, and then it breaks inward.
# Meteor Release
Meteor Style: Glowing Stones|Meteor Release|3|nin|-|25|-|crack,burn|burst5|A handful of burning stones that fall one after another.
Meteor Style: Crater Wall|Meteor Release|3|buff|0|15|def|-|self|You bring one down in front of you and stand behind the edge of the hole.
Meteor Style: Fallen Iron|Meteor Release|4|nin|-|32|-|crack,sunder|one5|One heavy stone from very high up.
Meteor Style: New Lake|Meteor Release|5|nin|-|40|-|crack,rattle,burn|burst6|What is left afterward fills with rain.
# Yin-Yang Release
Yin-Yang Style: Borrowed Shape|Yin-Yang Release|3|buff|0|15|def|-|self|You draw a shield in the air, and for a moment it is one.
Yin-Yang Style: Paper Swallows|Yin-Yang Release|3|nin|-|24|-|flurry,bleed|one5|A handful of paper birds that are real for as long as they need to be.
Yin-Yang Style: Drawn Beast|Yin-Yang Release|4|nin|-|31|-|bleed,fear|dash5|It was an illusion until it jumped.
Yin-Yang Style: Made Real|Yin-Yang Release|5|nin|-|38|-|pin,rattle|burst5|They are standing in a place that you thought of, and it has walls.
# Smoke Body
Let It Pass|-|3|buff|0|14|evade|-|self|You are smoke for a moment, and the blow goes through you.
Full Lungs|-|4|nin|76|30|-|blind,poison|cone3|You breathe out, and they breathe you in.
Nobody in the Room|-|5|nin|94|37|-|first,blind|dash6|The smoke is behind them before they have looked up, and it has a knife.
# Ketsuryugan
Heavy Blood|-|3|gen|58|23|-|pin,rattle|one5|Their arms and legs become too heavy to lift, because you have told their blood to stay where it is.
Red Dream|-|4|gen|76|30|-|fear,numb|burst5|Everybody who looks into your eyes sees the springs, and cannot find the way out of the valley.
Dragon of the Red Springs|-|5|nin|95|38|-|leech,rattle|line6|A dragon made of blood. Some of it is yours, and you get that back.
# Nature's Body
Grown Arm|-|3|tai|58|20|-|crack,push|dash3|One arm grows to three times its size and hits them.
Hide of the Mountain|-|4|buff|0|22|def|-|self|Your skin turns gray and as thick as bark.
Rage, on a Leash|-|5|tai|96|35|-|crack,rattle,sunder|dash5|Jets of chakra push you forward. You know exactly who you are going to hit.
# Real Illusions
The Cut That Was Not There|-|3|gen|58|22|-|bleed|one5|They see a blade, and then they find the cut.
House on Fire|-|4|gen|76|30|-|fear,rattle|burst5|They stand in a burning house. The burns are still there when the house is gone.
What You Are Afraid Of|-|5|gen|95|38|-|fear,crack|one6|It is different for everybody, and it always hurts.
# Shared Body
Two Hearts|-|3|buff|0|14|def|-|self|Your twin takes half of the next blow.
Mend Each Other|-|4|heal|60|24|-|-|self|One of you heals while the other keeps fighting.
Four Hands|-|5|tai|94|34|-|flurry,crack|dash4|They block two of the hands, and there are two more.
# Doroki
Potter's Hands|Mud Release|4|heal|46|23|-|-|one2|Warm mud, packed on thick. It smells terrible and it works.
Bog Lantern|Mud Release|4|gen|70|28|-|blind,pin|burst5|They follow a small light, and then they are up to the knees.
Mud Hog Charge|Mud Release|3|nin|-|24|-|push,crack,soak|line5|It is mostly shoulders.
Settle|Mud Release|3|buff|0|14|def|-|self|You sink to the waist, and nobody can move you.
The Hill Lies Down|Mud Release|5|nin|-|38|-|crack,pin,soak|burst5|It was tired, and they were in the way.
# Toad Blood
Tongue Catch|-|2|tai|41|14|-|pull,pin|one4|Your tongue is four meters long. It wraps around an arm and pulls.
Deep Croak|-|3|gen|52|21|-|rattle,fear|cone3|A croak so low that they feel it in the stomach and lose their balance.
Mouthful of Oil|-|4|nin|70|28|-|oil,blind|cone3|You spit toad oil at all of them. It gets into their eyes, and any flame will set it on fire.
# Snake Blood
Venom Bite|-|2|tai|40|14|-|poison|one1|Your teeth are hollow. The poison begins to work within a few breaths.
Shed Skin|-|3|heal|46|19|-|-|self|You slip out of your own skin, and the wounds stay behind on it.
Stare of the Snake|-|4|gen|64|28|-|pin,fear|one5|You look at somebody without blinking, and their legs stop obeying them.
# Cat Blood
Claws Out|-|2|tai|43|14|-|flurry,bleed|one1|Your nails grow into claws, and you strike before they have seen them.
Land on Your Feet|-|3|buff|0|11|evade|-|self|Whichever way they throw you, you turn in the air and come down where they cannot reach you.
Blue Cat Fire|-|4|nin|74|29|-|burn,fear|burst5|Blue flames gather around your tail, and one turn of your body throws them.
# Owl Blood
Without a Sound|-|2|buff|0|9|evade|-|self|Your steps make no noise, and they turn to the wrong side.
Night Cry|-|3|gen|54|21|-|snap,fear|cone3|You scream like an owl beside their ear. Whoever was forming seals has to begin again.
Storm of Feathers|-|4|nin|74|28|-|flurry,bleed|burst5|You make feathers hard with chakra and throw a whole handful of them.
# Deer Blood
Ears Up|-|2|buff|0|9|evade|-|self|You hear the blow before it comes, and you are already moving.
Antler Charge|-|3|tai|62|20|-|push,crack|dash4|You lower your head and run at them.
Rest of the Forest|-|4|heal|60|25|-|-|one2|You stand still, take natural energy from the ground, and close a wound with it.
# Salamander Blood
Slippery Skin|-|2|buff|0|9|evade|-|self|Their hands slide off you, and you are out of reach before they try again.
Grow It Back|-|3|heal|50|20|-|-|self|Your body replaces what it has lost while the fight goes on.
Salamander's Breath|-|4|nin|72|29|-|poison,blind|burst5|You breathe out violet gas. Whoever takes it in gets weaker with every step.
`;

const RELEASE = / Release$/;
/* one power for one tier, whoever wrote the technique down. The bloodline lists used to disagree by half. A little up
   or down for each release, found by fighting them all against each other: tools/releases.mjs */
export const CURVE = { 3: 62, 4: 80, 5: 97 };
export const LEAN = { "Scorch Release": 0.8, "Lava Release": 0.82, "Ice Release": 0.84, "Swift Release": 0.94, "Boil Release": 1.15, "Crystal Release": 1.12, "Steel Release": 1.22, "Mud Release": 1.24, "Wood Release": 1.2, "Storm Release": 1.03, "Blaze Release": 1.02, "Dark Release": 1.22, "Magnet Release": 0.98, "Dust Release": 1.15, "Explosion Release": 1.05, "Typhoon Release": 1.22, "Yin-Yang Release": 1.12, "Tempest Release": 1.1, "Glass Release": 1.12 };
const PAY = { 3: 25, 4: 31, 5: 38 };

const aim = (t) => { const m = /^([a-z]+)(\d?)$/.exec(t); if (!m) return null; const [, a, n] = m, r = +n || 0; const o = (rr, s, x) => ({ r: rr, a: s[0], s: s[1] || 0, sight: true, on: "foe", ...(x || {}) }); return a === "one" ? o(r, ["one"]) : a === "dash" ? o(r, ["one"], { dash: true }) : a === "line" ? o(r, ["line", r]) : a === "cone" ? o(r, ["cone", r]) : a === "burst" ? o(r, ["burst", 1]) : a === "ring" ? o(0, ["ring", r || 1], { on: "self" }) : null; };

let at = "";
LIST.trim().split("\n").forEach((l) => {
  if (l[0] === "#") { at = l.slice(2); return; }
  const [name, nat, tier, kind, pow, cost, eff, roles, shape, text] = l.split("|"); const t = +tier; const old = MOVES[name] || {};
  MOVES[name] = { ...old, name, tier: t, kind, nature: nat === "-" ? null : nat, pow: pow === "-" ? CURVE[t] : +pow, cost: +cost, eff: eff === "-" ? null : eff, ...(roles === "-" ? {} : { roles: roles.split(",") }) }; if (roles === "-") delete MOVES[name].roles;
  if (!["buff", "heal"].includes(kind) || shape !== "self") { const a = aim(shape); if (a) MOVES[name].aim = { ...a, ...(kind === "heal" ? { on: "friend" } : {}) }; }
  SKILL_TEXT[name] = text; const pool = (JUTSU[at] = JUTSU[at] || []); const had = pool.find((x) => x[0] === name); if (had) had[1] = t; else pool.push([name, t]);
  if (nat !== at) { (CLAN_ARTS[at] = CLAN_ARTS[at] || []).push(name); MOVES[name].house = at; }
});
/* a few that were already in the game and belong to a house */
[["Nara", "Shadow Possession Jutsu", 3], ["Nara", "Shadow Possession", 3], ["Yamanaka", "Mind Body Switch Jutsu", 3], ["Akimichi", "Butterfly Bullet Bombing", 3], ["Inuzuka", "Fang Passing Fang", 3], ["Yotsuki", "Lariat", 4], ["Uchiha", "Uchiha Flame Formation", 5]].forEach(([h, n, t]) => { if (!MOVES[n]) return; MOVES[n].house = h; if (n !== "Shadow Possession") { JUTSU[h].push([n, t]); CLAN_ARTS[h].push(n); } });
/* two that nearly won an even fight on their own */
["Fire Style: Great Fire Destruction", "Uchiha Flame Formation", "Phoenix Descending"].forEach((n) => { const m = MOVES[n]; if (m) m.pow = Math.round(m.pow * 0.83); });
["Pipe Smoke Dragon", "Glass Style: Splinter Rain", "Fire Style: Cat Claw Blaze", "Dust Style: Primitive World"].forEach((n) => { const m = MOVES[n]; if (m) m.pow = Math.round(m.pow * 0.94); });
MOVES["Fire Style: Great Fire Destruction"].pow = Math.round(MOVES["Fire Style: Great Fire Destruction"].pow * 0.91);

/* ---- the new releases ---- */
["Swift Release", "Steel Release", "Crystal Release", "Mud Release", "Blaze Release", "Dark Release", "Typhoon Release", "Tempest Release", "Glass Release", "Meteor Release", "Yin-Yang Release"].forEach((n) => { if (!ADVANCED.includes(n)) ADVANCED.push(n); });
Object.assign(NC, { "Mud Release": "#8d6a45", "Blaze Release": "#6b4a86", "Dark Release": "#5a5568", "Swift Release": "#a9d8d0", "Steel Release": "#9aa6b2", "Crystal Release": "#e38fb8", "Yin Release": "#6a5f8f", "Yang Release": "#e6c877", "Typhoon Release": "#5fb39a", "Tempest Release": "#6f8fc9", "Glass Release": "#b9dcd8", "Meteor Release": "#c9633a", "Yin-Yang Release": "#b8a6cf", "Smoke Body": "#9b95a3", Ketsuryugan: "#b5302c", "Nature's Body": "#8f7a5a", "Real Illusions": "#8a5f9f", "Shared Body": "#c98f6a" });
const KG = (n, v, d, j) => { if (!EXTRA_KG.some((k) => k.n === n)) EXTRA_KG.push({ n, v, d, nat: n, j }); };
KG("Mud Release", "iwa", "Made of water and earth. People laugh about it until they are up to their neck in mud.", [["Mud Style: Clinging Mire", 3], ["Mud Style: Mudslide", 4], ["Mud Style: Sinking Grave", 5]]);
KG("Dark Release", "any", "A mark on your palm swallows the chakra of other people, and you can use it yourself.", [["Dark Style: Open Hand", 3], ["Dark Style: Give It Back", 4], ["Dark Style: Empty the Well", 5]]);
EXTRA_KG.forEach((k) => { if (["Steel Release", "Swift Release"].includes(k.n)) k.nat = k.n; if (k.n === "Ranton Chains") { k.n = "Sealing Chains"; JUTSU[k.n] = JUTSU["Ranton Chains"]; NC[k.n] = NC["Ranton Chains"]; Object.values(MOVES).forEach((m) => { if (m.nature === "Ranton Chains") m.nature = null; }); } });

/* ---- what the lists got wrong ---- */
/* named after a release, and never marked with it */
const PRE = { Boil: "Boil Release", Lava: "Lava Release", Magnet: "Magnet Release", Wood: "Wood Release", Dust: "Dust Release", Ice: "Ice Release", Storm: "Storm Release", Scorch: "Scorch Release", Explosion: "Explosion Release", Crystal: "Crystal Release", Steel: "Steel Release", Swift: "Swift Release", Typhoon: "Typhoon Release", Tempest: "Tempest Release", Glass: "Glass Release", Meteor: "Meteor Release", "Yin-Yang": "Yin-Yang Release", Fire: "Fire", Wind: "Wind", Water: "Water", Earth: "Earth", Lightning: "Lightning" };
Object.values(MOVES).forEach((m) => { const p = /^(\w+) Style: /.exec(m.name); if (p && PRE[p[1]] && !m.nature) m.nature = PRE[p[1]]; });
/* marked with whatever nature the person who used them happened to have */
["Shadow Possession Jutsu", "Shadow Possession", "Mind Body Switch Jutsu", "Fang Passing Fang", "Butterfly Bullet Bombing", "Gentle Step: Twin Lion Fists", "Striking Shadow Snakes", "Demon Flute: Phantom Sound Chains", "Heavenly Transfer Technique", "Vanishing Rasengan", "Chakra Enhanced Strength", "Hell Stab", "Earth Grudge Fear", "Puppet Technique", "Paper Ocean of Tags", "Sage Transformation", "Moonlight Slash", "Demonic Illusion: Tree Binding Death"].forEach((n) => { if (MOVES[n]) MOVES[n].nature = null; });
if (MOVES["Hell Stab"]) MOVES["Hell Stab"].nature = "Lightning";
Object.values(MOVES).forEach((m) => {
  /* only fire burns */
  if (m.eff === "burn" && m.nature && !["Fire", "Scorch Release", "Lava Release", "Explosion Release", "Blaze Release", "Boil Release"].includes(m.nature)) m.eff = null;
  if (m.eff === "burn" && m.name === "Ten-Finger Drilling Bullets") m.eff = null;
  if (RELEASE.test(m.nature || "") && m.kind === "nin" && m.pow && m.tier >= 3 && m.tier <= 5 && !m.blood) { m.pow = Math.round(CURVE[m.tier] * (LEAN[m.nature] || 1)); m.cost = Math.min(m.cost, PAY[m.tier] + 4); m.cost = Math.max(m.cost, PAY[m.tier] - 6); }
});
/* shapes for techniques whose names do not give them away: data, not a guess */
const SHAPE = { "Steel Style: Hardening Fist": "dash3", "Storm Style: Laser Circus": "one6", "Storm Style: Thunder Cloud": "burst6", "Storm Style: Guiding Light": "one6", "Storm Style: Zero Distance Beam": "line5", "Boil Style: Corrosive Mist": "burst4", "Boil Style: Steam Ram": "dash4", "Boil Style: Pressure Burst": "burst4", "Scorch Style: Halo Vapor": "burst5", "Scorch Style: Incinerating Flare": "line5", "Scorch Style: Steaming Danger Tyranny": "burst4", "Scorch Style: Incinerating Halo": "burst5", "Magnet Style: Sand Burial": "burst5", "Magnet Style: Sand Binding Coffin": "burst5", "Lava Style: Quicklime Congealing": "cone3", "Lava Style: Molten Fist": "dash3", "Dust Style: Particle Cube": "burst5", "Dust Style: Primitive World": "burst5" };
Object.entries(SHAPE).forEach(([n, s]) => { if (MOVES[n]) MOVES[n].aim = aim(s); });
if (MOVES["Storm Style: Guiding Light"]) MOVES["Storm Style: Guiding Light"].aim.sight = false;
/* how many hand seals. Counted last, for everything, so that no list can miss it: fists and blades need none, and
   what keeps you alive never needs more than two */
export const sealsFor = (m) => { const t = m.tier || 2; if (["tai", "ken", "wep"].includes(m.kind)) return 0; const n = t <= 2 ? 0 : t === 3 ? 3 : t === 4 ? 4 : t === 5 ? 5 : 6; return ["buff", "heal"].includes(m.kind) ? Math.min(n, 2) : n; };
Object.values(MOVES).forEach((m) => { if ((m.seals === 0 && m.tier >= 6) || m.eff === "gate") return; m.seals = sealsFor(m); });

/* ============================ WHO CAN USE IT ============================ */
const EYE = (e) => ({ only: true, eye: e });
Object.assign(WHO, {
  "Gentle Fist": { soft: 0.6, eye: "Byakugan", house: "Hyuga" }, "Eight Trigrams Palm Rotation": EYE("Byakugan"), "Eight Trigrams Sixty-Four Palms": EYE("Byakugan"), "Eight Trigrams Vacuum Palm": EYE("Byakugan"), "Gentle Fist: Vacuum Palm": EYE("Byakugan"), "Gentle Step: Twin Lion Fists": EYE("Byakugan"),
  "Copy Wheel Eye": EYE("Sharingan"), "Mirror Heaven Illusion": EYE("Sharingan"), "Genjutsu: Sharingan": EYE("Sharingan"), Tsukuyomi: EYE("Sharingan"), Amaterasu: EYE("Sharingan"), Susanoo: EYE("Sharingan"), "Perfect Susanoo": EYE("Sharingan"), "Susanoo: Yasaka Beads": EYE("Sharingan"), Kamui: EYE("Sharingan"), Kotoamatsukami: EYE("Sharingan"), Izanagi: EYE("Sharingan"), Izanami: EYE("Sharingan"),
  "Hydrification Jutsu": { only: true, kg: "Hydrification" }, "Water Gun Jutsu": { only: true, kg: "Hydrification" }, "Drowning Grip": { only: true, kg: "Hydrification" }, "Rising Flood Body": { only: true, kg: "Hydrification" },
  "Adamantine Sealing Chains": { only: true, kg: "Sealing Chains", house: "Uzumaki" }, "Chakra Chain Bind": { only: true, kg: "Sealing Chains", house: "Uzumaki" }, "Adamantine Chains": { only: true, kg: "Sealing Chains", house: "Uzumaki" },
  "Monkey Staff": { soft: 0.8, house: "Sarutobi" }, "Five Nature Volley": { soft: 0.75, house: "Sarutobi" }, "Ash Burst": { soft: 0.85, house: "Sarutobi" }, "White Cut": { soft: 0.85, house: "Hatake" }, "Lightning Draw": { soft: 0.8, house: "Hatake" }, "White Storm": { soft: 0.75, house: "Hatake" }, "Hound Call": { soft: 0.8, house: "Hatake" },
  "Poison Senbon": { soft: 0.9, house: "Kazekari" }, "Hidden Compartment": { soft: 0.85, house: "Kazekari" }, "Nightshade Smoke": { soft: 0.8, house: "Kazekari" }, "Theater of Knives": { soft: 0.75, house: "Kazekari" }, Lariat: { soft: 0.85, house: "Yotsuki" }, "Thunder Fist": { soft: 0.9, house: "Yotsuki" }, "Spiral Current": { soft: 0.9, house: "Uzumaki" }, "Senju Palm": { soft: 0.8, house: "Senju" }, "Thunder Shoulder": { soft: 0.85, house: "Yotsuki" }, "Falling Thunder Drop": { soft: 0.75, house: "Yotsuki" }, "Lightning Skin": { soft: 0.8, house: "Yotsuki" }, "Blazing Shuriken": { soft: 0.85, house: "Uchiha" },
});
["Dance of the Camellia", "Dance of the Larch", "Dance of the Seedling Fern", "Dance of the Willow", "Ten-Finger Drilling Bullets"].forEach((n) => { WHO[n] = { only: true, kg: "Shikotsumyaku" }; });
Object.entries(CLAN_ARTS).forEach(([h, l]) => l.forEach((n) => { if (!WHO[n]) WHO[n] = { only: true, house: h }; }));
if (MOVES["Shadow Possession"]) WHO["Shadow Possession"] = { only: true, house: "Nara" };
/* what a Mangekyo gives: data/mangekyo.js. They are in no pool, so nothing can teach them or hand them out */
EYE_LIST.trim().split("\n").forEach((l) => {
  const [name, nat, tier, kind, pow, cost, eff, roles, shape, text, el, form, col, col2, once, blind] = l.split("|"); MOVES[name] = { name, tier: +tier, kind, nature: nat === "-" ? null : nat, pow: +pow, cost: +cost, eff: eff === "-" ? null : eff, seals: 0, ...(roles === "-" ? {} : { roles: roles.split(",") }) };
  const a = shape === "self" ? null : aim(shape); if (a) MOVES[name].aim = { ...a, ...(kind === "heal" ? { on: "friend" } : {}) }; SKILL_TEXT[name] = text; WHO[name] = EYE("Sharingan"); LOOKS_OF[name] = { el, form: form === "-" ? "none" : form, c: col, c2: col2 }; ULT_RULES[name] = { once: +once, cost2: { blind: +blind } };
});
["Smoke Body", "Ketsuryugan", "Nature's Body", "Real Illusions", "Shared Body"].forEach((p) => (JUTSU[p] || []).forEach(([n]) => { WHO[n] = { only: true, far: p }; }));
/* what comes from an animal in the family: data/beasts.js */
Object.entries(BEASTS).forEach(([k, B]) => { if (!B.pool) return; NC[B.pool] = Object.values(B.colors)[0].skin || Object.values(B.colors)[0].hair; (JUTSU[B.pool] || []).forEach(([n]) => { WHO[n] = { only: true, beast: k }; }); });
Object.values(MOVES).forEach((m) => { if (!WHO[m.name] && RELEASE.test(m.nature || "")) WHO[m.name] = { only: true, nature: m.nature }; });
/* from here on nobody can be handed a technique their blood cannot do */
GATE.fit = fit; GATE.eye = (n) => !!(WHO[n] || {}).eye;
