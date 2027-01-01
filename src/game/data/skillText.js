/* One plain sentence for every technique: what it looks like when it is used.
   What it does in numbers is worked out from the rules in battle/skills.js, so this file
   never has to be right about power, cost or odds. A technique with no line here still gets
   a generated one. Add yours as  "Name": "What it looks like.", */
const TXT = `
Transformation Jutsu|You take the shape of somebody on the other side, and their friends take you for one of their own.
Clone Jutsu|Hollow copies of you scatter, and they swing at the wrong one.
Substitution Jutsu|A log takes the hit and you are somewhere else.
Body Flicker|A burst of speed that leaves only dust where you were standing.
Shadow Shuriken Jutsu|A second blade hidden in the shadow of the first.
Chakra Threads|Threads of chakra, fine as hair, that catch and cut.
Shadow Clone Jutsu|Solid copies that hit when you hit.
Silent Killing|You move without a sound and strike by hearing alone.
Flying Thunder God|You arrive at a marked seal in no time at all, already striking.
Reaper Death Seal|You call the Reaper. It takes their soul, and then it takes yours.
Fire Style: Ember Flare|A short breath of embers.
Fire Style: Fireball Jutsu|The great fireball every Uchiha child learns by the water.
Fire Style: Phoenix Flower|A spray of small fireballs, each one steered.
Fire Style: Dragon Flame Bomb|A dragon's head of fire that runs along the ground.
Fire Style: Great Fire Annihilation|A wall of flame as wide as the field.
Fire Style: Majestic Destroyer Flame|A sea of fire. It takes a company of water users to stop it.
Fire Style: Great Fire Destruction|A roaring front of fire that leaves nothing standing in its path.
Fire Style: Cat Claw Blaze|Blue fire shaped into claws.
Wind Style: Gale Palm|A shove of compressed air from an open hand.
Wind Style: Great Breakthrough|A gale strong enough to strip bark.
Wind Style: Vacuum Bullet|Hard balls of air spat faster than they can be seen.
Wind Style: Blade of Wind|An edge you cannot see, longer than any sword.
Wind Style: Pressure Damage|A sphere of storm that flattens everything under it.
Wind Style: Drilling Air Bullet|A shell of air and chakra the size of a house.
Wind Style: Wing Cutter|Feather-shaped blades of wind, thrown in a fan.
Wind Style: Great Sickle Weasel|One sweep of a war fan, and the forest comes down in slices.
Wind Style: Blade Extension|Wind sharpened along steel until the edge outruns the blade.
Wind Style: Vacuum Sphere|A string of air bullets fired in one breath.
Rasengan|A spinning ball of pure chakra, ground into them by hand.
Elemental Rasengan|A Rasengan with your nature folded into it.
Vanishing Rasengan|A thrown Rasengan too small to follow, until it lands.
Rasenshuriken|A wind Rasengan with blades. It cuts at the level of cells, theirs and your arm's.
Tailed Beast Rasengan|A Rasengan swollen with a tailed beast's chakra.
Six Paths: Tailed Beast Rasenshuriken|A Rasenshuriken carrying the power of the beasts.
Lightning Style: Static Shock|A jolt through whatever you are touching.
Lightning Style: Shadow Clap|A thunderclap between two palms.
Lightning Style: False Darkness|Spears of lightning thrown from the mouth.
Lightning Style: Lightning Blade|Lightning held in one hand, and a straight line to the heart.
Lightning Style: Kirin|Real lightning, called down from a real storm.
Lightning Style: Sword Flash|A sword stroke that carries a current.
Hell Stab|Every finger you leave out makes the thrust sharper.
Earth Style: Hiding Like a Mole|You go under and come up beneath them.
Earth Style: Mud Wall|A wall of earth, raised in a breath.
Earth Style: Earth Dome|Stone closes over you on every side.
Earth Style: Rock Fist|Your arm, sheathed in stone.
Earth Style: Swamp of the Underworld|The ground turns to mud with no bottom.
Earth Style: Mountain Uplift|You lift a hillside and drop it on them.
Earth Style: Golem|A giant of rock that fights for you.
Water Style: Wild Wave|A hard jet of water.
Water Style: Hiding in Mist|Fog thick enough to lose your own hands in, and strikes out of it.
Water Style: Water Prison|A sphere of water that closes around them.
Water Style: Water Dragon Bullet|Forty-four seals, and a dragon made of a river.
Water Style: Exploding Shark Bomb|A shark of water that eats chakra as it comes.
Water Style: Grand Waterfall Flow|A flood, brought down like a hammer.
Water Style: Rising Tide|Water climbs out of dry ground and takes them off their feet.
Water Style: Water Mirror|A sheet of water that answers with their own reflection.
Water Style: Shell Shockwave|A pressure wave through water.
Water Bullet|A single heavy shot of water.
Water Gun Jutsu|A drop of water fired from a fingertip like a bullet.
Water Prison Death|A water prison that nobody opens again.
Hydrification Jutsu|You become water, pass through the blow, and hit back.
Hero's Water Surge|A tide you ride rather than throw.
Ice Style: Frost Needles|A hail of thin ice.
Ice Style: Thousand Needles|Water flicked into the air and frozen into a thousand points.
Ice Style: Demonic Mirrors|A dome of mirrors, and you in all of them.
Ice Style: Glacial Tomb|Ice closes over them and keeps closing.
Ice Style: Black Dragon|A dragon of black ice.
Lava Style: Melting Apparition|A curtain of liquid rock.
Lava Style: Rubber Wall|A wall of rubber that gives, and does not break.
Lava Style: Scorching Stream|A stream of lava with no edges to stand on.
Lava Style: Scorching Torrent|Lava enough to change the map.
Lava Style: Molten Fist|A punch wrapped in molten rock.
Lava Style: Quicklime Congealing|Quicklime that sets hard the moment water touches it.
Magnet Style: Iron Sand|Black iron sand that moves like a hand.
Magnet Style: Gold Dust Wave|A wave of gold heavy enough to bury a gate.
Magnet Style: Gold Dust Tsunami|Every grain of gold you command, all at once.
Magnet Style: Sand Burial|Sand closes, and then it closes harder.
Magnet Style: Sand Binding Coffin|Sand wraps them to the neck and holds.
Sand Shield|Sand that moves before you think to, then lashes out.
Explosion Style: Landmine Fist|A punch that detonates on contact.
Explosion Style: Detonating Clay|Clay birds, and what is inside them.
Explosion Style: Ultra Blast|One very large explosion.
Explosion Style: Blast Barrage|Blast after blast, walked toward them.
Clay Detonation|A clay bird lands on their shoulder and goes off.
Storm Style: Laser Circus|Beams of light that bend around cover.
Storm Style: Thunder Cloud|A black cloud with something in it.
Storm Style: Zero Distance Beam|A beam let go with your palm already on their chest.
Storm Style: Guiding Light|Threads of light that follow where you point.
Wood Style: Binding Roots|Roots come up and take hold.
Wood Style: Great Forest|An arm becomes a forest of stakes.
Wood Style: Deep Forest Emergence|A whole forest arrives where they were standing.
Wood Style: Wood Dragon|A dragon of living wood that drinks chakra.
Wood Style: True Thousand Hands|A figure the size of a mountain with a thousand fists.
Wood Style: Flower Tree World Descent|A forest in bloom, and pollen that puts armies to sleep.
Wood Clone Jutsu|A wooden double that takes the blow for you.
Boil Style: Corrosive Mist|A mist that eats armor.
Boil Style: Skilled Mist|A finer, meaner mist that finds the gaps.
Boil Style: Steam Ram|Steam built up behind one charge.
Boil Style: Pressure Burst|Steam let go all at once.
Boiling Spring Eruption|The ground opens and boils.
Steaming Danger Tyranny|A steam explosion that shrinks you, then hurls you.
Scorch Style: Halo Vapor|Orbs of heat that take the water out of whatever they touch.
Scorch Style: Steaming Danger Tyranny|Heat enough to mummify.
Scorch Style: Incinerating Flare|A flare that leaves only an outline.
Scorch Style: Incinerating Halo|A ring of heat that closes inward.
Dust Style: Primitive World|A white cube, and whatever was inside it is dust.
Dust Style: Particle Cube|A cube that takes things apart down to the smallest piece.
Dust Style: Detachment of the Primitive World|The full-size cube. A hillside inside it stops existing.
Steel Style: Iron Skin|Your skin goes black and hard, and you walk into them.
Steel Style: Hardening Fist|A fist of solid metal.
Crystal Style: Jade Crystal Blade|A blade grown out of your arm.
Crystal Style: Jade Crystal Prison|Crystal grows over them from the feet up.
Crystal Style: Crystal Needles|A volley of pink crystal.
Swift Style: Shadowless Flight|You move too fast to cast a shadow and hit on the way past.
Grass Style: Devouring Field|The grass itself takes hold.
Chakra Chain Bind|Chains of light that lock the limbs.
Corrosive Slime Spray|Acid, spat.
Acid Mist Barrier|A ring of acid mist, pushed outward.
Poison Mist|Purple gas. One breath is enough.
Chakra Transfer|You push raw chakra into the blow.
Chakra Wings|Wings of chakra, folded into a strike.
Scale Powder|Fine wing powder that burns the eyes and throat.
Hiding in Scale Powder|You vanish into a glittering cloud.
Ink Clone|A copy of you in ink that strikes and splashes apart.
Dance of the Camellia|A knife of your own bone, and quick stabbing steps.
Dance of the Willow|Bones from palms and elbows, used in a spin.
Dance of the Larch|A ring of bone spikes, and you spinning inside it.
Dance of the Seedling Fern|A forest of bone bursts out of the ground.
Ten-Finger Drilling Bullets|Your fingertips, fired.
All-Killing Ash Bones|One gray bone. Whatever it touches turns to ash.
Chakra Enhanced Barrage|A flurry with chakra behind each hit.
Chakra Enhanced Strength|One punch, with all your chakra released at the instant it lands.
Leaf Whirlwind|A high kick, then a low one.
Dancing Leaf Shadow|You appear underneath them in mid-air.
Shadow of the Dancing Leaf|You follow them up into the air like their own shadow.
Front Lotus|You wrap them, spin them, and bring them down head first.
Reverse Lotus|The Lotus with the gates open. They do not touch the ground until you let them.
Morning Peacock|Punches so fast that the air catches fire.
Evening Elephant|A punch that throws the air like a cannon.
Night Guy|The last kick. Space bends around it and it burns you to throw it.
Iron Fist Combination|A chain of short, heavy hand strikes.
Falling Heaven Kick|A heel brought down from height. It breaks the ground.
Whirlwind Heel Drop|A spin that ends in a dropped heel.
Pressure Point Strike|Two fingers in the right place, and the arm stops working.
Interception Stance|You stop attacking and start reading.
Body Weapon Strike|Your whole weight behind one point.
Coral Palm|Coral grows wherever your palm landed.
Lariat|An arm wrapped in lightning, at neck height, at full speed.
Fang Passing Fang|You and your hound as two drills.
Butterfly Bullet Bombing|All your strength in one hand, with wings behind it.
Cat Claw: Blazing Talon|Claws of blue fire.
Gentle Fist|A light touch that closes the chakra points underneath.
Gentle Fist: Vacuum Palm|A Gentle Fist strike that crosses the gap without you.
Gentle Step: Twin Lion Fists|Two lions of chakra around your hands that eat what they hit.
Eight Trigrams Palm Rotation|You spin, and chakra throws everything back.
Eight Trigrams Sixty-Four Palms|Sixty-four strikes, sixty-four points closed.
Eight Trigrams Vacuum Palm|A palm of air at their vital points.
Baryon Mode: Adamantine Fist|A strike that spends their life as well as yours.
Iaido Draw|The sword is out and back before the sound arrives.
Crescent Moon Dance|Three of you, one real, and a blade from the angle they did not watch.
Crescent Moon Slash|A single curved cut.
Moonlight Slash|A cut like moonlight on water: seen after it has gone.
Chakra Flow Blade|Chakra run down the steel.
Chakra Flow: Blade Extension|The edge grows past the end of the blade.
Samurai Saber Storm|Waves of cutting chakra thrown off a sword.
Twin Rising Blades|Two blades, both coming up.
Blade Dance: Three Cuts|High, low, and the one they walk into.
Wind Blade Coating|Wind wrapped around the blade so it cuts what it nearly missed.
Kubikiribocho Cleave|A sword as tall as you, swung flat.
Butcher's Cleaver|Heavy, ugly, and it does not need to be sharp.
Curse Ritual Scythe|Three blades. All it needs is a drop of blood.
Curse Ritual|Your circle, their blood, and whatever you do to yourself.
Hiramekarei Unleashing|A twin sword that lets go of all its stored chakra as a hammer.
Shark Skin Drain|A living sword that shaves skin and drinks chakra.
Puppet Performance|One puppet, and everything hidden in it.
Puppet Technique|A puppet on strings, coming from two sides.
Hidden Blade Barrage|Every compartment opens at once.
Ten Puppet Collection|Ten masterworks, one for each finger.
Red Secret Technique|A hundred puppets in red cloaks.
Puppet Ambush: Hundred Arms|An arm that opens into a hundred.
Shuriken Shadow Barrage|One shuriken thrown, a sky full arriving.
Shuriken Shadow Clone|One shuriken becomes a thousand in the air.
Paper Shuriken Storm|A storm of folded paper with edges.
Paper Ocean of Tags|The sea opens. Every page of it is an explosive tag.
Kunai Storm|Everything in both pouches.
Rising Twin Dragons|Two scrolls, and every weapon sealed inside them.
Steel Rain|Blades from above, all at once.
Wire Trap Formation|Wire strung before they ever noticed you were busy.
Severing Wire|Wire so fine they see it only when it goes red.
Bounty Hunter's Snare|A trap made for people worth more alive.
Explosive Tag Lattice|Tags laid in a grid, lit from the edges in.
Black Market Detonation|Illegal tags, badly made, far too strong.
Bandit's Ambush|From behind, from cover, with no warning.
Hell Viewing Illusion|They see the thing they fear most.
Demonic Illusion: Hell Viewing|A ring of leaves, and then their worst fear, in detail.
Sly Mind Affect|They walk in circles and do not know it.
Bringer of Darkness|Every light goes out, for them alone.
Infinite Embrace|A tree grows out of nothing and holds them.
Demonic Illusion: Tree Binding Death|They are bound to a tree that is not there, watching the kunai come.
Demonic Illusion: False Surroundings|The room is not the room they think it is.
Demonic Illusion: Mirror Heaven and Earth|Their own illusion, handed back to them.
Demonic Illusion: Shackling Stakes|Stakes through hands and feet that exist only to them.
Mirror Heaven Illusion|You turn their own technique around on them.
Mist Servant Technique|Figures of mist that bleed oil and get up again.
Illusory Mist Prison|Mist with no way out, because there is no mist.
Temple of Nirvana|White feathers fall and everybody watching goes to sleep.
Illusion: Chain of Memory|They relive something, and you read it over their shoulder.
Illusion: Empty Field|They are fighting hard, and you are not there.
Genjutsu Binding: Paralysis|A look, and the body stops listening.
Genjutsu: Sharingan|Eye contact, and that is all.
Nightmare Loop|The same bad minute, over and over.
Layered Illusion|They break the first one. That was the point.
Breaking a Genjutsu|You stop your own chakra dead and start it again.
Demon Flute: Phantom Sound Chains|One melody, and chains they can feel.
Sound Style: Shattering Frequency|A note pitched for bone.
Shadow Possession|Your shadow reaches theirs and they move when you move.
Shadow Possession Jutsu|Your shadow reaches theirs and they move when you move.
Mind Body Switch Jutsu|You leave your body and sit down in theirs.
Mind Body Switch: Permanent|You take the body and do not give it back.
Charm Wave|A blown kiss, and they forget whose side they are on.
Flesh Puppet|Their own hands stop belonging to them.
Rain Tiger at Will|Your rain falls on them, and tells you where they are.
Cursed Tongue Seal|A seal on the tongue. They cannot say what they came to say.
Name-Taking|You take the name, and the certainty goes with it.
Bloodline Extraction|You reach for what makes their blood different.
Mystical Palm Jutsu|A green hand held over the wound until it closes.
Chakra Scalpel|The surgeon's blade of chakra, used to mend.
Poison Extraction|You draw the poison out in water.
Delicate Illness Extraction|Poison drawn out a drop at a time.
Strength of a Hundred Seal|Years of stored chakra, spent on staying alive.
Face of Youth|People take you for somebody younger, and misjudge what you can do. You can keep it up all year under Appearance.
Creation Rebirth|Every cell remade at once. It costs years.
Cell Activation|You wake the body's own healing.
Chakra Transfusion|Your chakra, poured in where it is needed.
Field Surgery|Needle, thread, and no time.
Heart Theft|You take a heart, and it keeps you going.
Chakra Fruit Harvest|You drink chakra out of the world and mend with it.
Living Corpse Reincarnation|You reach to take their body as your own.
Living Corpse Rebirth|A white serpent, a dark room, and only one of you walks out.
Chakra Sensing|You feel where everybody is before you see them.
Mind's Eye of the Kagura|You read chakra for miles, down to the lie in it.
Sensory Field|A net of chakra that shivers when anything moves.
Barrier Detection Field|A dome that knows who is in it, and burns them.
Copy Wheel Eye|The tomoe spin. You see the movement before it is made.
Barrier: Eight Trigram Wall|A wall of eight trigrams.
Barrier: Four Violet Flames|Four corners of violet flame. Nothing comes through.
Uchiha Flame Formation|A red barrier that burns what touches it.
Chakra Suppression Seal|A seal that takes the edge off everything they throw.
Summoning: Combat Beast|Blood on the ground, and something with teeth.
Summoning: Great Beast|The boss of the clan, and it is in a mood.
Summoning: Rashomon Gates|Demon gates slam up between you, and into them.
Summoning: Tracking Hounds|Hounds up through the ground. They hold on.
Summoning: Guardian of the Seat|The beast that guards your office.
Summoning: Rinnegan Beasts|Creatures with your eyes, and no fear.
Summoning: Nine-Tails|You put the Nine-Tails on the field with one look.
Summoning: Gedo Statue|The husk of the Ten-Tails sits up.
Blood Contract|The old bargain: blood for help.
Storage Seal|A scroll, unrolled at speed, and everything in it.
Four Symbols Seal|Four seals that shut chakra away.
Chakra Draining Seal|A seal that leaks their chakra into the ground.
Adamantine Chains|Golden chains from your back that hold even a tailed beast.
Adamantine Sealing Chains|Golden chains from your back that hold even a tailed beast.
Chakra Siphon Rod|A black rod. Chakra goes the wrong way through it.
Shrink Rods|Black rods too small to see until they are not.
Absorption Beam|What they threw at you, handed back.
Absorb and Amplify|You take the technique in and return it larger.
Preta Path Absorption|You swallow the jutsu whole.
Chakra Leech|A hand on the skin, and their strength comes out through it.
Tentacle Bind|Eight arms, all of them holding.
Rat Swarm|A tide of ink rats.
Amaterasu|Black fire wherever you look. It does not go out.
Tsukuyomi|Three days of it, in one second.
Susanoo|A warrior of chakra closes around you.
Perfect Susanoo|The full armored giant, with you in its brow.
Susanoo: Yasaka Beads|A string of chakra beads thrown by the giant.
Kamui|Space folds. Part of them is somewhere else now.
Kotoamatsukami|They do what you want, and believe it was their own idea.
Izanagi|For a moment you decide what is real. The eye pays for it.
Izanami|A loop with one way out: accepting who they are.
Uchiha Return|Their own strike, sent straight back.
Infinite Tsukuyomi|The moon turns red, and the world dreams.
Rinne Sharingan: Reflection|An eye that sees the end of the exchange first.
Limbo: Border Jail|Shadows of you in a world they cannot see.
Heavenly Meteorite|You pull a mountain out of the sky.
Almighty Push|Everything around you is thrown away from you.
Universal Pull|They come to your hand whether they like it or not.
Gravity Seal: Pull|Gravity, for one moment, points at you.
Chibaku Tensei|A black sphere rises. The ground follows it up and closes.
Asura Mechanised Limb|An arm unfolds into missiles.
Human Path: Mind Reading|A hand on the head, and the soul comes halfway out.
Naraka Path: King of Hell|A great face rises and asks one question.
Truth-Seeking Orbs|Black orbs that erase whatever they touch.
Expansive Truth-Seeking Ball|A black sphere holding everything at once.
Golden Wheel Reincarnation Explosion|A blade of light that could cut the moon in half.
Amenotejikara|You and something else trade places.
Jogan: Dimensional Sight|A pale eye that sees the seams.
Karma: Rewrite|The mark spreads, and you are briefly somebody older.
Tailed Beast Bomb|Black and white chakra, pressed small, and let go.
Tailed Beast Bomb Barrage|One after another, until the horizon changes.
Mini Tailed Beast Bomb|A small one. A small one is still a crater.
Nine-Tails Chakra Cloak|Red chakra lashes out like tails.
Chakra Arms|Arms of beast chakra that reach further than you do.
Chakra Sharing|You burn what you share, all at once.
Version One Cloak|The first tail. Red chakra, and a temper that is not yours.
Version Two Transformation|Skin goes, and the beast's shape is what is left.
Tailed Beast Mode|You and the beast, as one body.
Chakra Mode|The beast's chakra, freely given.
Kurama Chakra Mode|Golden, burning, and entirely yours.
Lightning Release Chakra Mode|Lightning worn as armor.
Lightning Armor: Full Output|The armor at its limit. Every step cracks the ground.
Tenseigan Chakra Mode|A blue-green cloak from an older power.
Sage Mode|Nature energy, balanced. Everything is sharper.
Toad Sage Mode|The toads' way: heavy hands, and a sense for danger.
Snake Sage Mode|The snakes' way: closed eyes that see everything.
Slug Sage Mode|The slugs' way: nothing you take stays taken.
Six Paths Sage Mode|The old sage's own power, on loan.
Sage Transformation|Your body reshapes itself into weapons.
Baryon Mode|You and the beast burned together as fuel.
Curse Mark: Second State|The mark covers you, and you change shape.
Fury|Everything you have been holding back, let go at a village.
Blue Flame Cloak|A cloak of blue fire.
Edo Tensei|The dead stand up and fight beside you.
Mayfly|You sink into the ground like water, and come up elsewhere.
Corpse Substitution|You leave a body behind. It is not yours.
Blood Clone|A double made of blood, convincing to the last.
Hidden Mist Ambush|Mist, silence, and patience.
Body Flicker: Combat Step|Short flickers in the middle of the exchange.
Shadow Clone: Full Command|A dozen of you, all giving orders and all obeying them.
Multi-Shadow Clone Jutsu|Hundreds of you, charging.
Earth Grudge Fear|Black threads, and hearts that are not yours.
Heavenly Transfer Technique|You are moved like a letter, faster than most bodies survive.
Striking Shadow Snakes|Snakes from your sleeves.
Claw Marks|Marks you left earlier, opening now.
Nue: Rift Summon|A made beast that opens a hole in the world.
Dead Man's Switch|If you go, they go. You press it anyway.
Dead Demon Consuming Seal: Release|You cut the Reaper open to take back what it holds.
Cursed Seal Application|A bite, and a mark that never stops wanting.
`;
export const SKILL_TEXT = {};
TXT.trim().split("\n").forEach((l) => { const i = l.lastIndexOf("|"); SKILL_TEXT[l.slice(0, i)] = l.slice(i + 1); });
["The first Gate. Your muscles can use all of their strength.", "The second Gate. You do not feel tired anymore.", "The third Gate. Your skin turns red.", "The fourth Gate. You are so fast that your muscles tear.",
  "The fifth Gate. You are faster and stronger than any body should be.", "The sixth Gate. Your fists are so fast that the air burns.", "The seventh Gate. Your sweat turns into blue steam.", "The eighth Gate. You are stronger than anybody alive, and hardly anybody has ever survived it."]
  .forEach((t, i) => { SKILL_TEXT["Gate of " + ["Opening", "Healing", "Life", "Pain", "Limit", "View", "Wonder", "Death"][i]] = t; });
SKILL_TEXT.Strike = "Fist, foot or blade. It costs nothing and it is always there.";
