/* Which technique happens in which way (ui/acts.js, ui/actsOwn.js), and what it is made of (ui/actMatter.js).
   One line each: name | act | matter, and a second one after a slash | what is special about it, as key=value.
   A technique that is not here gets the act that fits what it is made of, its form and its shape: actOf at the end. So do those that players invent */
import { lookOf } from "../data/deeds.js";
import { ACTS, Q, S, cl } from "./acts.js";
import "./actsOwn.js";
import "./actsGates.js";
import { MATTER, matterOf } from "./actMatter.js";
import { scissors } from "./paper.js";

const LIST = `
# taijutsu, blades and tools
Leaf Whirlwind|strike|force/leaves|kick
Whirlwind Heel Drop|strike|wind/rock|kick,crack
Falling Heaven Kick|strike|force/rock|kick,crack
Dancing Leaf Shadow|thrust|leaves
Shadow of the Dancing Leaf|strike|force/leaves|kick
Front Lotus|frontlotus|leaves
Reverse Lotus|backlotus|leaves
Morning Peacock|peacock|fire
Daytime Tiger|airtiger|blue
Evening Elephant|elephant|red
Night Guy|nightguy|red
Chakra Enhanced Strength|strike|force/rock|crack
Iron Fist Combination|strike|force|few=4,many=10
Pressure Point Strike|strike|chakra|few=2,many=5,soft
Somebody From Your Table|strike|force
A Tool of the Trade|strike|force/steel|crack
Body Weapon Strike|strike|force|wave
Baryon Mode: Adamantine Fist|strike|fire|crack,wave
Butterfly Bullet Bombing|strike|aura/rock|crack,wave
Butterfly Wings|thrust|blue
Giant's Palm|hand|skin|r=1.7
Grown Arm|hand|hide|r=1.3
Rage, on a Leash|thrust|hidefire
Four Hands|strike|force|few=4,many=9
Human Boulder|beast|skin|form=orb,r=1.5,few=1,many=1
Partial Expansion|hand|skin|r=1.3
Lariat|thrust|lightning
Thunder Shoulder|thrust|lightning
Thunder Fist|strike|force/lightning|wave
Falling Thunder Drop|strike|lightning|crack
Antler Charge|thrust|force
Antler Crown|strike|force/bone|crack
Claws Out|slash|blade|few=2,many=5,r=0.8
Claw Marks|slash|beast|few=3,many=4,r=0.9
Venom Bite|beast|acid|form=serpent
Tongue Catch|spear|tongue|w=0.7,few=1,many=1
Silent Killing|slash|blade/mist|few=1,many=2,r=1.25
Iaido Draw|slash|blade|few=1,many=1,r=1.6,a=-0.4
White Cut|slash|blade|few=1,many=2,r=1.3
Lightning Draw|slash|lightning|few=1,many=1,r=1.7
Silver Tooth|slash|lightning|few=1,many=3
White Storm|slash|light|few=4,many=9
Samurai Saber Storm|slash|light|few=4,many=10
Crescent Moon Dance|clones|light|hit,few=2,many=3
Crescent Moon Slash|slash|light|few=1,many=3,r=1.2
Moonlight Slash|slash|light|few=1,many=2,r=1.4
Chakra Flow Blade|slash|chakra|few=1,many=3
Chakra Flow: Blade Extension|slash|chakra|few=1,many=2,r=1.8
Blade Dance: Three Cuts|slash|blade|few=3,many=3
Butcher's Cleaver|slash|blade|few=1,many=2,r=1.8
Kubikiribocho Cleave|slash|blade|few=1,many=2,r=1.9
Curse Ritual Scythe|slash|blade|few=1,many=3,r=1.5
Hiramekarei Unleashing|slash|water|few=1,many=2,r=1.8
Lightning Style: Sword Flash|slash|lightning|few=1,many=3
Shadow Shuriken Jutsu|volley|blade|bits,spin,trail=0,stick,few=2,many=5
Shuriken Shadow Barrage|volley|blade|bits,spin,trail=0,stick,few=4,many=14
Shuriken Shadow Clone|volley|blade|bits,spin,trail=0,stick,few=5,many=20
Kunai Storm|rain|blade
Steel Rain|rain|blade
Hidden Blade Barrage|rain|blade
Storage Seal|volley|blade|bits,trail=0,stick,few=4,many=12
From the Book: Craft|volley|blade|bits,trail=0,stick,few=3,many=8
Twin Rising Blades|volley|blade|bits,trail=0,stick,few=2,many=8
Rising Twin Dragons|dragon|smoke/blade|two=2
Poison Senbon|volley|needle|bits,trail=0,stick,few=3,many=10
Bandit's Ambush|volley|blade|bits,trail=0,stick,few=2,many=6
Bounty Hunter's Snare|cage|chain|from,many=0
Wire Trap Formation|cage|thread
Severing Wire|cage|thread|from,many=0
Chakra Threads|cage|thread|from,many=0
Web Line|cage|thread|from,many=0,few=1
Venom Thread|cage|thread|from,many=0
Thousand Threads|cage|thread|from,many=0
Spring the Trap|cage|thread
Monkey Staff|strike|force/wood|crack
# summons, animals and puppets
Blood Contract|summon|fur|form=tiger,body=serpent
Summoning: Combat Beast|summon|fur|form=tiger,r=1.1,body=serpent
Summoning: Great Beast|summon|hide|form=boar,r=1.6,body=boar
Summoning: Tracking Hounds|summon|fur|form=wolf,few=3,many=8,r=0.7,body=hound
Summoning: Guardian of the Seat|summon|gold|form=lion,r=1.5,body=lion
Summoning: Rinnegan Beasts|summon|hide|form=tiger,few=2,many=4,body=spider
Summoning: Nine-Tails|summon|beast|form=wolf,r=1.9
Summoning: Gedo Statue|giant|rock|what=fist
Summoning: Rashomon Gates|wall|rock
Hound Call|summon|fur|form=wolf,few=2,many=5,r=0.7,body=hound
Ninken: Attack|summon|fur|form=wolf,few=1,many=4,r=0.7,body=hound
Partner: Attack|summon|fur|form=wolf,r=0.8,body=hound
Fang Passing Fang|beast|wind|form=wolf,few=2,many=2,fly
Twin Fang Rush|beast|wind|form=wolf,few=2,many=2
Great Wolf Charge|summon|fur|form=wolf,r=1.5,few=1,many=2,body=hound
Pack Gale|beast|wind|form=wolf,few=2,many=5
Striking Shadow Snakes|beast|scale|form=serpent,few=2,many=6,r=0.8
Nue: Rift Summon|summon|storm|form=tiger,r=1.3
Earth Spider|hand|earth|up
Puppet Performance|puppets|thread/blade|few=1,many=2
Puppet Technique|puppets|thread/blade|few=1,many=3
Hidden Compartment|puppets|thread/needle|few=1,many=2
Ten Puppet Collection|puppets|thread/blade|few=4,many=10
Theater of Knives|puppets|thread/blade|few=4,many=10
Red Secret Technique|puppets|thread/blade|few=6,many=14
Puppet Ambush: Hundred Arms|puppets|thread/blade|few=3,many=7
Flesh Puppet|puppets|thread|few=1,many=3
Insect Cloud|swarm|insect
Chakra-Eating Swarm|swarm|insect|home=ck
Insect Double|swarm|insect|home=ck
Hidden Nest|swarm|insect
Bee Sting Volley|swarm|bee
Queen's Call|swarm|bee|big=1.4
Honey Trap|swamp|honey
Rat Swarm|swarm|ink|big=1.3
Yatagarasu|swarm|crow|big=1.7
# chakra, rasengan, gravity, tailed beasts
Chakra Enhanced Barrage|volley|chakra|few=3,many=9
A Friend's Technique|ball|chakra
Copied Technique|ball|chakra
Rasengan|rasengan|chakra
Vanishing Rasengan|rasengan|chakra
Elemental Rasengan|rasengan|chakra/fire|r=1.25
Tailed Beast Rasengan|rasengan|beast|r=1.5
Rasenshuriken|rasenshuriken|wind
Six Paths: Tailed Beast Rasenshuriken|rasenshuriken|beast
Tailed Beast Bomb|bomb|beast
Mini Tailed Beast Bomb|bomb|beast|r=0.7
Tailed Beast Bomb Barrage|bomb|beast|many=5
Chakra Arms|hand|beast|two
Nine-Tails Chakra Cloak|hand|beast|two
Curse Mark: Second State|hand|dark|two
Chakra Wings|gust|aura
Almighty Push|push|force/rock
Universal Pull|push|force/rock|in
Preta Path Absorption|push|chakra|in
Gravity Seal: Pull|push|dark/rock|in
Borrowed Gravity|push|dark/rock|in
Chibaku Tensei|chibaku|dark/rock
Heavenly Meteorite|fall|rock/fire|r=1.7
Truth-Seeking Orbs|volley|dark|few=3,many=9
Expansive Truth-Seeking Ball|ball|dark|r=1.6
Absorption Beam|spear|chakra|w=1.3
Asura Mechanised Limb|volley|fire/steel|few=4,many=12
Limbo: Border Jail|clones|dark|hit,few=2,many=4
Human Path: Mind Reading|hand|mind
Naraka Path: King of Hell|judge|shadow
Kamui|vortex|dark|in
Kamui: Vortex|vortex|dark|in
Kamui: Ambush|thrust|dark
Ohirume|vortex|dark|in
Ohirume: Black Suns|fall|dark|many=4
Sarutahiko|thrust|wind
Sarutahiko: Crossroads|clones|wind|hit,few=4,many=8
Kanayago|rain|blade
Kanayago: Hundred Blades|rain|blade
Kuraokami|dragon|ice
Kuraokami: White Valley|dragon|ice|two=2
Kukurihime: Borrowed Life|swarm|blooddrops|home=hp
Takemikazuchi|fall|lightning|what=sword
Takemikazuchi: Falling Sword|fall|lightning|what=sword,r=1.7
Kagutsuchi|spear|blaze|floor
Kagutsuchi: Black Flame Sword|slash|blaze|few=1,many=3,r=1.7
Ishikoridome|dome|light
Ishikoridome: Answering Mirror|giant|light|what=shield
Susanoo: Great Spear|giant|chakra|what=spear
Susanoo: Mirror Shield|giant|light|what=shield
Susanoo: Sealing Blade|giant|chakra|what=sword
Susanoo: Flame Sword|giant|blaze|what=sword
Susanoo: War Bow|giant|chakra|what=bow
Susanoo: Warp Shuriken|giant|dark|what=star
Susanoo: Yasaka Beads|volley|chakra|few=3,many=9
Uchiha Return|wall|blade
# Hyuga
Gentle Fist|palms|chakra|n=3
Gentle Fist: Vacuum Palm|strike|chakra/wind|wave
Eight Trigrams Palm Rotation|dome|chakra|spin
Eight Trigrams Sixty-Four Palms|palms|chakra
Eight Trigrams Vacuum Palm|strike|chakra/wind|wave,crack
Gentle Step: Twin Lion Fists|beast|chakra|form=lion,few=2,many=2
Lion's Gate|beast|chakra|form=lion,few=2,many=2,r=0.8
Hundred Points Rain|palms|chakra
Heaven's Turning|dome|chakra|spin
Main House Seal|seal|script|stamp
# Nara, Yamanaka, Akimichi
Shadow Possession|shadow|shadow|as=hold
Shadow Possession Jutsu|shadow|shadow|as=hold
Shadow Snare|shadow|shadow|as=hold
Shadow Needles|shadow|shadow|as=spikes
Shadow Hand|shadow|shadow|as=neck
Night Falls Early|shadow|shadow|as=pool
Formation of the Three Clans|shadow|shadow|as=hold
Mind Body Switch Jutsu|clones|mind|hit,one
Mind Body Switch: Permanent|clones|mind|hit,one
Mind Nudge|dream|mind|see=maze
Mind Break|dream|mind|see=mirror
Many Minds|dream|mind|see=eye
Through Their Eyes|dream|mind|see=eye
# illusions
Hell Viewing Illusion|dream|mind|see=mask,sky=#4a2f3f
Demonic Illusion: Hell Viewing|dream|mind|see=mask
Demonic Illusion: False Surroundings|dream|mind|see=maze
Demonic Illusion: Tree Binding Death|dream|wood|see=tree,sky=#2a3a2c
Demonic Illusion: Mirror Heaven and Earth|dream|mind|see=mirror
Demonic Illusion: Shackling Stakes|dream|mind|see=blades
Mirror Heaven Illusion|dream|mind|see=mirror
Sly Mind Affect|dream|mind|see=maze
Bringer of Darkness|dream|dark|see=dark
Infinite Embrace|dream|petals|see=petals,sky=#5a2f4a
Temple of Nirvana|dream|feather|see=feathers,sky=#5a5f8a
Genjutsu Binding: Paralysis|dream|mind|see=chains
Genjutsu: Sharingan|dream|redmind|see=eye
Tsukuyomi|dream|redmind|see=moon,sky=#2a0f1c
Tsukuyomi: Three Days|dream|redmind|see=moon,sky=#2a0f1c
Infinite Tsukuyomi|dream|light|see=moon,sky=#2a0f1c
Red Moon Glance|dream|redmind|see=moon,sky=#2a0f1c
Rinne Sharingan: Reflection|dream|redmind|see=mirror
Izanami|dream|mind|see=mirror
Kotoamatsukami|dream|heal|see=crows,sky=#1f3a2c
Kotoamatsukami: Obey|dream|heal|see=eye,sky=#1f3a2c
Crow Illusion|dream|crow|see=crows,sky=#7a3a3e,sky2=#5a2a34
Yatagarasu: Black Flock|dream|crow|see=crows,sky=#7a3a3e,sky2=#5a2a34
Uzume|dream|petals|see=petals,sky=#5a2f4a
Uzume: Dawn Dance|bloom|petals
Charm Wave|dream|petals|see=hearts,sky=#6a2f4a
Curse Ritual|dream|blood|see=mask,sky=#3a1018
Cursed Tongue Seal|seal|script|stamp
Name-Taking|dream|mind|see=mask
Nightmare Loop|dream|mind|see=snakes
Layered Illusion|dream|mind|see=maze
Illusion: Chain of Memory|dream|mind|see=chains
Illusion: Empty Field|dream|mind|see=dark
Demon Flute: Phantom Sound Chains|dream|sound|see=chains,sky=#2a4a48
The Cut That Was Not There|dream|mind|see=blades
House on Fire|dream|fire|see=house,sky=#3a1810
What You Are Afraid Of|dream|dark|see=eye
Red Dream|dream|redmind|see=petals,sky=#3a1018
Heavy Blood|dream|redmind|see=chains,sky=#3a1018
Moon's Regard|dream|light|see=eye,sky=#3a4468
Living Corpse Reincarnation|dream|scale|see=snakes,sky=#24341f
Living Corpse Rebirth|dream|scale|see=snakes,sky=#24341f
Stare of the Snake|dream|scale|see=snakes,sky=#24341f
Illusory Mist Prison|dream|mist|see=maze,sky=#7f98a6
Mirage Road|dream|scorch|see=sun,sky=#e0a868,sky2=#f0c890
Bog Lantern|dream|heal|see=maze,sky=#24342c
Rain Tiger at Will|rain|drops|up=0,floor
# seals
Five Elements Seal|seal|script|stamp
Contract Seal|seal|script|stamp
Four Symbols Seal|seal|script|stamp
Chakra Draining Seal|seal|script
Reaper Death Seal|spirit|ghost|reach
Dead Demon Consuming Seal: Release|spirit|ghost|reach
Impure World Reincarnation|seal|script
Adamantine Chains|cage|chain|from,many=0
Adamantine Sealing Chains|cage|chain|from,many=0
Chakra Chain Bind|cage|chain|from,many=0
Chain Snare|cage|chain|from,many=0
Sealing Cage|cage|chain
Hundred Chain Prison|cage|chain|from,many=0
Barrier Detection Field|dome|script
Shrink Rods|cage|iron|how=bars
Chakra Siphon Rod|spear|iron|few=1,many=3,w=0.7
Paper Shuriken Storm|volley|paper|bits,spin,trail=0,stick,few=6,many=18
Paper Ocean of Tags|rain|paper/fire|bang,z=0.34
Explosive Tag Lattice|blast|fire/paper|each,sit
Black Market Detonation|blast|fire/paper|sit
Dead Man's Switch|blast|fire/paper|sit,tall
Multi-Shadow Clone Jutsu|clones|white|hit,few=4,many=14
Shadow Clone: Full Command|clones|white|hit,few=3,many=8
Ink Clone|clones|inkpaper|hit,few=2,many=5
Mist Servant Technique|clones|mist|few=4,many=10
Five Nature Volley|volley|fire/ice|few=5,many=5
# fire
Fire Style: Ember Flare|volley|fire|few=1,many=3
Fire Style: Fireball Jutsu|ball|fire
Fire Style: Phoenix Flower|volley|fire/blade|form=hawk,from=5,few=3,many=9
Fire Style: Dragon Flame Bomb|dragon|fire
Fire Style: Great Fire Annihilation|sea|fire
Fire Style: Majestic Destroyer Flame|sea|fire
Fire Style: Great Fire Destruction|sea|fire
Fire Style: Ash Cloud|cloud|ash/ember
Ash Burst|cloud|ash/ember
Fire Style: Cat Claw Blaze|slash|fire|few=2,many=4
Cat Claw: Blazing Talon|slash|fire|few=2,many=4
Blazing Shuriken|volley|blade/fire|bits,spin,few=2,many=6
Fan of Cinders|sea|fire
Phoenix Descending|beast|fire|form=hawk,fly,r=1.8
Pipe Smoke Dragon|dragon|smoke/ember
Uchiha Flame Formation|sea|fire|ring
Amaterasu|black|blaze
Amaterasu: Spreading Flame|black|blaze|wide
Blaze Style: Clinging Black Fire|black|blaze
Blaze Style: Black Fire Lance|spear|blaze|floor
Blaze Style: Unquenched Sun|ball|blaze|r=1.3
Blue Cat Fire|sea|blue
Blue Flame Cloak|sea|blue
# water
Water Style: Wild Wave|wave|water
Water Style: Hiding in Mist|cloud|mist
Hidden Mist Ambush|cloud|mist|self
Water Style: Water Prison|cage|water
Water Prison Death|cage|water
Water Style: Water Dragon Bullet|dragon|water
Water Style: Exploding Shark Bomb|beast|water|form=shark,r=1.7,few=1,many=1
Water Style: Grand Waterfall Flow|wave|water|wide,h=1.9
Water Style: Rising Tide|spikes|water|only
Water Style: Shell Shockwave|gust|water|
Water Style: Water Mirror|dome|water
Water Bullet|spear|water|few=1,many=3
Water Gun Jutsu|spear|water|few=1,many=2,w=0.6
Spiral Current|vortex|water
Five Sharks|beast|water|form=shark,few=3,many=5,r=0.8
Feeding Hour|beast|water|form=shark,few=4,many=9,r=0.8
The Sea on Land|wave|water|wide,h=1.3
Rising Flood Body|wave|water|wide,h=1.4
Heavy Water Arm|hand|water|r=1.3
Drowning Grip|cage|water
Thirst|swarm|drops|home=ck
Hydrification Jutsu|wave|water|h=0.8
Boiling Spring Eruption|spikes|water|only,h=1.7
Dragon of the Red Springs|dragon|blood
Mouthful of Oil|wave|honey|h=0.7
Steaming Danger Tyranny|ball|boil
# wind
Wind Style: Gale Palm|strike|wind|wave,soft
Wind Style: Great Breakthrough|gust|wind
Wind Style: Vacuum Bullet|spear|wind|w=1.1
Wind Style: Drilling Air Bullet|spear|wind|w=1.6
Wind Style: Vacuum Sphere|volley|wind|few=3,many=12
Wind Style: Blade of Wind|slash|wind
Wind Style: Howling Cut|slash|wind|few=3,many=5
Wind Style: Great Sickle Weasel|vortex|wind/blade
Wind Style: Wing Cutter|beast|wind|form=hawk,fly,few=1,many=4
Wind Style: Blade Extension|slash|wind|few=1,many=2,r=1.6
Wind Blade Coating|slash|wind|few=1,many=3
Wind Style: Pressure Damage|ball|wind|r=1.4
Wind Style: Pulling Vortex|vortex|wind/leaves
Typhoon Style: Loose Tiles|gust|wind/tile|heavy
Typhoon Style: Clear the Field|gust|wind/tile|heavy
Typhoon Style: Landfall|vortex|wind/tile
Storm of Feathers|rain|feather
Night Cry|gust|sound
Deep Croak|gust|sound
Sound Style: Shattering Frequency|gust|sound
Ring of the Hammer|strike|force/steel|crack,wave
# lightning
Lightning Style: Static Shock|spear|lightning|few=1,many=2,w=0.7
Lightning Style: Shadow Clap|beams|lightning|few=2,many=5
Lightning Style: False Darkness|spear|lightning|few=1,many=5
Lightning Style: Lightning Blade|thrust|bluebolt|birds
Hell Stab|thrust|lightning
Lightning Armor: Full Output|thrust|lightning
Lightning Style: Chain Current|beams|lightning|few=2,many=6
Lightning Style: Thunder Net|cage|lightning
Lightning Style: Storm Spear|spear|lightning|w=1.5
Lightning Style: Kirin|kirin|bluebolt
Flying Thunder God|marked|lightning
Heavenly Transfer Technique|spear|light
Storm Style: Laser Circus|beams|storm
Storm Style: Guiding Light|beams|storm|few=1,many=3
Tame Lightning|beams|storm|few=1,many=4
Storm Style: Thunder Cloud|thunder|storm
Storm Style: Zero Distance Beam|spear|storm|w=1.6
Nine Beam Loom|cage|storm
Lightning Rod|fall|storm|what=sword
Tempest Style: First Rain|rain|drops|up=0,floor
Tempest Style: Forked Sky|thunder|lightning
Tempest Style: Hour of Weather|thunder|storm
# earth
Earth Style: Hiding Like a Mole|mole|earth
Earth Style: Mud Wall|wall|earth
Earth Style: Earth Dome|wall|earth
Earth Style: Stone Skin|coat|earth
Earth Style: Rock Fist|strike|force/earth|crack
Earth Style: Golem|giant|earth|what=fist
Earth Style: Rolling Landslide|wave|earth|wide,h=1.2
Earth Style: Swamp of the Underworld|swamp|mud
Earth Style: Mountain Uplift|spikes|earth|h=1.5
Mud Style: Clinging Mire|swamp|mud
Mud Style: Sinking Grave|swamp|mud
Mud Style: Mudslide|wave|mud|wide,h=1.1
Mud Hog Charge|summon|mud|form=boar,few=1,many=2,body=boar
The Hill Lies Down|wave|earth|wide,h=1.6
Meteor Style: Glowing Stones|fall|rock/fire|many=4
Meteor Style: Fallen Iron|fall|steel/fire|r=1.2
Meteor Style: New Lake|fall|rock/fire|r=1.7
# sand and iron
Magnet Style: Iron Sand|spikes|iron|h=1.1
Magnet Style: Gold Dust Wave|wave|goldsand
Magnet Style: Gold Dust Tsunami|wave|goldsand|wide,h=1.6
Magnet Style: Magnetised Blades|volley|blade|bits,spin,trail=0,stick,few=4,many=14
Magnet Style: Sand Binding Coffin|cage|sand
Magnet Style: Sand Burial|cage|sand|crush
Magnet Style: Crushing Pull|push|iron/blade|in
Gourd Fist|hand|sand|r=1.2
Quicksand Lullaby|swamp|sand
Desert Funeral March|wave|sand|wide,h=1.5
Sand Shield|wall|sand
# ice, crystal and glass
Ice Style: Frost Needles|rain|icepins
Ice Style: Thousand Needles|rain|icepins
Ice Style: Demonic Mirrors|mirrors|ice/icepins
Ice Style: Glacial Tomb|cage|ice
Ice Style: Black Dragon|dragon|darkice
Ice Style: White Pass|cage|ice
Frostbite Handshake|strike|ice
Hush of the First Snow|cloud|white/flake
Snow Maiden's Breath|gust|white/flake
White Wolf Avalanche|beast|ice|form=wolf,few=3,many=7
Crystal Style: Crystal Needles|rain|crystalpins
Crystal Style: Jade Crystal Blade|slash|crystal|few=1,many=3
Crystal Style: Growing Field|spikes|crystal
Crystal Style: Jade Crystal Prison|cage|crystal
Cathedral|cage|crystal
Rose Glass|bloom|crystal|shut
Prism|beams|light|few=2,many=7
Coral Palm|spikes|coral|only
Glass Style: Splinter Rain|rain|glasspins
Glass Style: Shattering Hall|cage|glass|crush
# lava, heat and explosions
Lava Style: Melting Apparition|volley|lava|few=2,many=6
Lava Style: Molten Fist|strike|force/lava|crack
Lava Style: Scorching Torrent|wave|lava
Lava Style: Scorching Stream|wave|lava|h=1.2
Lava Style: Falling Slag|fall|lava|many=4
Lava Style: Quicklime Congealing|wave|lime
Molten Lace|sea|lava
Cinder Rain Parasol|rain|ember/fire|bang
Mother of the Mountain|spikes|lava|h=1.8
Kiln Fist|strike|fire/lava|crack
Noon|sea|scorch
Scorch Style: Drying Orbs|volley|scorch|few=2,many=5
Scorch Style: Halo Vapor|ball|scorch
Scorch Style: Steaming Danger Tyranny|ball|scorch|r=1.2
Scorch Style: Incinerating Flare|spear|scorch|w=1.4
Scorch Style: Incinerating Halo|ball|scorch|r=1.4
Red Feather Sun|beast|scorch|form=hawk,fly,r=1.7
Bleached Bones|spirit|scorch
Clay Sparrows|blast|fire/clay|each
Signed in Clay|blast|fire/clay|sit
Clay Detonation|blast|fire/clay
Explosion Style: Detonating Clay|blast|fire/clay
Explosion Style: Landmine Fist|blast|fire/clay|sit
Explosion Style: Blast Barrage|rain|clay/fire|bang
Explosion Style: Ultra Blast|blast|fire/clay|tall
Last Masterpiece|blast|fire/clay|tall
Golden Wheel Reincarnation Explosion|blast|aura|tall
Fury|blast|dark
Boil Style: Corrosive Mist|cloud|boil
Boil Style: Skilled Mist|cloud|boil
Boil Style: Scalding Breath|cloud|boil|stay=0
Boil Style: Dissolving Cloud|cloud|acidmist
Boil Style: Pressure Burst|blast|boil
Boil Style: Steam Ram|beast|boil|form=boar
# poison and smoke
Poison Mist|cloud|poison
Nightshade Smoke|cloud|poison
Acid Mist Barrier|cloud|acidmist
Scale Powder|cloud|gold/spark
Salamander's Breath|cloud|poison
Full Lungs|cloud|smoke
Corrosive Slime Spray|spear|acid|few=2,many=5,floor
Nobody in the Room|thrust|smoke
Rust|hand|rust
# wood and bone
Wood Style: Binding Roots|cage|wood
Wood Style: Great Forest|spikes|wood|h=1.2
Wood Style: Deep Forest Emergence|spikes|wood|h=1.7
Wood Style: Wood Dragon|dragon|wood
Wood Style: Flower Tree World Descent|bloom|petals
Wood Style: True Thousand Hands|giant|wood|what=arms
Hundred-Year Seed|spikes|wood|only
Root of the World|spikes|wood|h=1.5
Grass Style: Devouring Field|spikes|wood
Tentacle Bind|cage|tongue
Senju Palm|strike|force/leaves|wave
Bone Orchard|spikes|bone|h=1.3
Dance of the Camellia|slash|bone|few=2,many=6
Dance of the Willow|slash|bone|few=2,many=5
Dance of the Larch|spikes|bone|only,h=0.9
Dance of the Clematis|thrust|bone
Dance of the Seedling Fern|spikes|bone|h=1.5
Ten-Finger Drilling Bullets|volley|bonepins|bits,trail=0,stick,few=5,many=10
Finger Bullets|volley|bonepins|bits,trail=0,stick,few=2,many=8
All-Killing Ash Bones|spear|bone|w=0.8
# steel, light, dust, dark
Steel Style: Blade Arms|slash|steel|few=2,many=5
Steel Style: Hardening Fist|strike|force/steel|crack
Steel Style: Falling Anvil|fall|steel|what=anvil,r=1.4
Swallowed Sword|slash|steel|few=1,many=2,r=1.3
Thousand Nail Hail|rain|needle
Dust Style: Narrow Beam|spear|dust|w=0.9
Dust Style: Particle Cube|cube|dust
Dust Style: Primitive World|cube|dust
Dust Style: Detachment of the Primitive World|cube|dust
Dark Style: Open Hand|hand|dark
Dark Style: Give It Back|spear|dark|w=1.2
Dark Style: Empty the Well|vortex|dark|in
Swift Style: Passing Cut|slash|swift|few=1,many=3
Swift Style: Afterimage|clones|swift|hit,few=2,many=4
Swift Style: Shadowless Flight|thrust|swift
Before the Bell|thrust|swift
Seven Doors|clones|swift|hit,few=3,many=7
Hundred Hawks|beast|swift|form=hawk,fly,few=4,many=9,r=0.7
Yin-Yang Style: Paper Swallows|volley|paper|form=hawk,few=3,many=9
Yin-Yang Style: Drawn Beast|beast|inkpaper|form=tiger,r=1.2
Yin-Yang Style: Made Real|dream|light|see=mirror,sky=#4a4468
Harvest|swarm|spark|home=ck
Chakra Transfer|hand|chakra
Chakra Leech|swarm|drops|home=ck
Earth Grudge Fear|cage|darkthread
Bloodline Extraction|swarm|blooddrops|home=hp
Shark Skin Drain|beast|water|form=shark,r=0.9
Outer Path: Rinne Rebirth|dragon|heal
# getting out of the way
Substitution Jutsu|step|leaves|how=log
Scarecrow Step|step|leaves|how=log
Corpse Substitution|step|sand|how=log
Clone Jutsu|step|white|how=double
A Cousin Steps In|step|white|how=double
Beast Clone|step|fur|how=double
Wood Clone Jutsu|step|wood|how=double
Mud Style: Mud Double|step|mud|how=double
Water Mirror Step|step|water|how=double
Scorch Style: Heat Shimmer|step|scorch|how=double
House of Mirrors|step|ice|how=double
Transformation Jutsu|step|white
Body Flicker|step|leaves
Face of Youth|step|petals
Body Flicker: Combat Step|step|swift|how=streak
Ears Up|step|force|how=streak
Land on Your Feet|step|force|how=streak
Lightning Style: Grounding Step|step|lightning|how=streak
Swift Style: First Step|step|swift|how=streak
Amenotejikara|step|light|how=streak
Hiding in Scale Powder|cloud|gold/spark|self
Slippery Skin|step|water
Without a Sound|step|feather
Between Two Places|step|dark
Kamui: Phase|step|dark
Swarm Cloak|step|bee
Black Cloud Coat|step|ash
Tempest Style: Under the Cloud|step|ash
Shadow Clone Jutsu|clones|white|few=2,many=2
# walls, shells and skins
Fire Style: Wall of Embers|wall|fire
Ice Style: Ice Wall|wall|ice
Lava Style: Rubber Wall|wall|rubber
Glass Style: Clear Wall|wall|glass
Meteor Style: Crater Wall|wall|rock
Crystal Style: Crystal Mirror|wall|crystal
Barrier: Eight Trigram Wall|wall|script
Smother the Fuse|wall|clay
Lightning Skin|coat|lightning
Steel Style: Iron Skin|coat|steel
Anvil Stance|coat|steel
Rough Skin|coat|scale
Hide of the Mountain|coat|hide
Kiln Skin|coat|lava
Salt Skin|coat|bone
Clear Coat|coat|crystal
Ribs Like a Gate|dome|bone
Settle|dome|mud
Cradle of Sand|dome|sand
Magnet Style: Sand Shell|dome|iron
Insect Wall|dome|insect
Whirlpool Barrier|dome|water|spin
Old Monkey's Guard|dome|wood
Puppet Shell|dome|wood
Wax Shell|dome|honey
Mayfly|dome|wood
Blaze Style: Black Fire Ring|dome|blaze
Dust Style: Unmaking Ward|dome|dust
Dark Style: Closed Hand|dome|dark
Storm Style: Static Veil|dome|storm
Susanoo|giant|chakra|what=guard
Perfect Susanoo|giant|chakra|what=guard
`;
/* matters that are other ones in other colors */
const DYED = { fur: ["solid", "#5a4430", "#a07a52", "#cfae84", "#f3e2c4"], hide: ["solid", "#4c463e", "#7c7464", "#a59c88", "#d8d0bc"], skin: ["solid", "#a8684a", "#d8a27c", "#ecc4a0", "#fbe6d0"], tongue: ["solid", "#9c3a4c", "#d96a7a", "#eb98a2", "#fbd4d6"], scale: ["solid", "#3a5230", "#6c8f4a", "#9cbf6c", "#dcebb0"], rubber: ["solid", "#24201f", "#4a403c", "#6e605a", "#a8968c"], darkthread: ["line", "#17121d", "#2f2838", "#54485f", "#8a7a94"],
  red: ["flame", "#7a0f1c", "#c8102e", "#f0503a", "#ffd0a0"], hidefire: ["flame", "#4c463e", "#8f7a5a", "#d9b070", "#fff0c8"], honey: ["liquid", "#9c6a1c", "#d9a03a", "#f0c86a", "#fff0c0"], lime: ["liquid", "#8a8880", "#c9c6bc", "#e6e3da", "#ffffff"], rust: ["grain", "#5a2c1a", "#a5583a", "#c98a5a", "#ecc8a0"], acidmist: ["gas", "#6d8f34", "#9fc25a", "#c6de86", "#eef8c8"], redmind: ["line", "#5a1018", "#c23a3a", "#ea8078", "#ffe0d6"], ghost: ["gas", "#8a86a8", "#c4c0dc", "#e2def0", "#ffffff"], darkice: ["stone", "#17202e", "#2f4258", "#5a7a94", "#c4dcea"], coral: ["stone", "#9c4038", "#e5786e", "#f2a498", "#fde0d8"], inkpaper: ["solid", "#17121d", "#2a2030", "#5a4a68", "#fbf1dc"],
  ember: ["swarm", "#7a2a18", "#f0682f", "#ffb03a", "#ffe08a", "spark"], drops: ["swarm", "#2b6f9e", "#5fb4e6", "#a9daf0", "#eaf7fa", "drop"], blooddrops: ["swarm", "#5a1218", "#b8322f", "#d8605a", "#f3b0a8", "drop"], flake: ["swarm", "#9fd8ea", "#d8f5fb", "#ffffff", "#ffffff", "flake"], tile: ["swarm", "#6a2c20", "#a8503e", "#8a5b3c", "#d9a07c", "plank"], clay: ["swarm", "#b5a683", "#e2d6b8", "#f4ecd8", "#ffffff", "bird"], crystalpins: ["swarm", "#b85a8c", "#e38fb8", "#f7c8dd", "#ffffff", "needle"], glasspins: ["swarm", "#86b8b4", "#b9dcd8", "#e6f6f3", "#ffffff", "needle"], bonepins: ["swarm", "#b5a683", "#d8cba9", "#f3ead6", "#ffffff", "needle"] };
Object.entries(DYED).forEach(([k, [kind, a, b, c, d, bit]]) => { MATTER[k] = { k: kind, c: [a, b, c, d], b: bit }; });

const parse = (t) => { const o = {}; (t || "").split(",").filter(Boolean).forEach((q) => { const [k, v] = q.split("="); o[k] = v === undefined ? 1 : v[0] === "#" || isNaN(+v) ? v : +v; }); return o; };
export const ACT_OF = {};
LIST.trim().split("\n").forEach((l) => { if (l[0] === "#") return; const [n, act, mt, x] = l.split("|"), [a, b] = mt.split("/"); ACT_OF[n] = { k: act, m: a, n: b || null, o: parse(x) }; });

/* what a material of the older list (ui/jutsuFx.js) is called here */
const SAME = { magnet: "iron", explosion: "fire", seal: "script", fist: "force", call: "white", blade: "blade", mind: "mind", bone: "bone", poison: "poison", heal: "heal", guard: "force", step: "white", aura: "aura", sight: "light" };
const SOLID = ["earth", "ice", "crystal", "steel", "bone", "glass", "wood", "sand"], GAS = ["smoke", "poison", "boil", "mist", "ash"], PINS = { ice: "icepins", crystal: "crystalpins", bone: "bonepins", glass: "glasspins", earth: "blade", steel: "needle", wood: "needle", fist: "needle", chakra: "needle" };
/* s is what specOf (ui/jutsuFx.js) knows: el and mat (what it is made of), form, sh (its shape), roles. A technique with a line of its own gets that */
const LOOK = {}, lookAct = (t) => { if (!LOOK[t]) { const [act, mt, x] = t.split("|"), [a, b] = mt.split("/"); LOOK[t] = { k: act, m: a, n: b || null, o: parse(x) }; } return LOOK[t]; };
export function actOf(m, s) {
  const own = !m.made && !m.blood && ACT_OF[m.base || m.name], look = lookOf(m); if (look) return lookAct(look); if (own) return own; if (s.sign) return null;
  const el = s.mat || s.el, a = MATTER[SAME[el] || el] ? SAME[el] || el : "chakra", R = s.roles || [], one = s.sh === "one" || s.sh === null || s.sh === undefined, A = (k, o, n, mm) => ({ k, m: mm || a, n: n || null, o: o || {} }), f = s.form;
  if (m.kind === "heal") return A("mend", a === "water" ? { rain: 1 } : a === "thread" ? { stitch: 1 } : {}, { water: "drops", wood: "leaves", crystal: "crystalpins", light: "spark", petals: "petals", mud: "drops", smoke: null }[a] || null, "heal");
  if (m.kind === "buff" || m.kind === "guard" || m.kind === "evade") {
    if (m.eff === "evade" || m.kind === "evade") return A("step", ["lightning", "swift", "light", "storm"].includes(a) ? { how: "streak" } : {}); if (m.eff === "acc") return A("sense");
    if (m.eff === "def" || m.eff === "guard" || m.kind === "guard") return s.wall ? A("wall") : SOLID.includes(a) || a === "force" ? A(a === "force" ? "dome" : "coat") : A("dome"); return A("aura");
  }
  if (m.kind === "gen") return A(a === "shadow" ? "shadow" : "dream", { as: "hold", see: { serpent: "snakes", tree: "tree", crow: "crows", hawk: "crows", wings: "feathers", mask: "mask", cage: "chains", orb: "moon", lotus: "petals", blade: "blades", needles: "blades", wheel: "maze", hand: "chains", wave: "sun" }[f] || (R.includes("fear") ? "mask" : R.includes("pin") ? "chains" : R.includes("blind") ? "dark" : "eye") }, null, ["fire", "petals", "light", "sound", "shadow", "scorch", "wood"].includes(a) ? a : "mind");
  if (f === "dragon") return A("dragon"); if (["wolf", "tiger", "lion", "boar", "shark", "serpent"].includes(f)) return A("beast", { form: f, r: s.big ? 1.4 : 1 }); if (f === "hawk") return A("beast", { form: "hawk", fly: 1, r: s.big ? 1.5 : 1 }); if (f === "crow") return ["insect", "petals"].includes(a) ? A("swarm") : A("volley", { form: "hawk", few: 3, many: 8 }); if (f === "wings") return A("swarm", {}, null, GAS.includes(a) || a === "wind" ? "feather" : a === "insect" ? "insect" : "petals");
  if (f === "needles") return one || s.sh === "line" ? A("volley", { bits: 1, trail: 0, stick: 1, few: 3, many: 12 }, null, PINS[a] || a) : A("rain", ["fire", "lava", "scorch", "lightning"].includes(a) ? { bang: 1 } : {}, null, PINS[a] || (a === "fire" || a === "lava" ? "ember" : a));
  if (f === "cage") return A("cage"); if (f === "tree") return A("spikes", { h: s.big ? 1.4 : 1 }); if (f === "hand") return A("hand", R.includes("pin") ? { up: 1 } : {}); if (f === "wave") return A(a === "fire" || a === "scorch" || a === "blaze" ? "sea" : GAS.includes(a) ? "cloud" : a === "wind" || a === "sound" ? "gust" : "wave", { wide: s.big ? 1 : 0 }); if (f === "orb") return m.kind === "tai" ? A("strike", { crack: 1 }, a === "force" ? null : a, "force") : A("ball"); if (f === "wheel") return m.kind === "tai" ? A("strike", { kick: 1 }, a === "force" ? null : a, "force") : R.includes("pull") ? A("vortex", { in: 1 }) : one ? A("volley", { spin: 1, few: 1, many: 5 }) : A("vortex");
  if (f === "blade") return A("slash", { r: s.big ? 1.6 : 1.2 }); if (f === "spear") return s.sh === "dash" ? A("thrust") : A("spear", { w: s.big ? 1.4 : 1 }); if (f === "mask") return A("spirit"); if (f === "lotus") return A("bloom", {}, null, a === "fire" || a === "crystal" || a === "ice" ? a : "petals"); if (f === "crown") return a === "fire" || GAS.includes(a) ? A("blast") : s.sh === "dash" ? A("thrust") : A("ball");
  if (["tai", "ken", "wep"].includes(m.kind)) { if (s.sh === "dash") return A("thrust"); if (a === "blade") return s.sh === "burst" || s.sh === "cone" ? A("rain") : m.kind === "wep" && !R.includes("bleed") ? A("volley", { bits: 1, trail: 0, stick: 1, spin: 1 }) : A("slash"); return s.sh === "ring" ? A("strike", { kick: 1 }, a === "force" ? null : a, "force") : A("strike", { crack: R.includes("crack") ? 1 : 0, few: R.includes("flurry") ? 4 : 1, many: R.includes("flurry") ? 9 : 1 }, a === "force" ? null : a, "force"); }
  if (GAS.includes(a)) return one ? A("volley") : A("cloud"); if (["insect", "bee", "petals", "paper", "ink", "leaves"].includes(a)) return A("swarm", R.includes("leech") || R.includes("drain") ? { home: "ck" } : {}); if (["thread", "chain", "script"].includes(a)) return a === "script" ? A("seal") : A("cage"); if (a === "shadow") return A("shadow", { as: "spikes" }); if (a === "dust") return s.sh === "line" ? A("spear") : A("cube"); if (a === "dark") return R.includes("pull") || R.includes("leech") ? A("vortex", { in: 1 }) : one ? A("ball") : A("spear"); if (a === "blade") return s.sh === "burst" || s.sh === "cone" ? A("rain") : A("volley", { bits: 1, trail: 0, stick: 1 });
  if (s.sh === "dash") return A("thrust"); if (s.sh === "line") return ["water", "lava", "mud", "sand"].includes(a) ? A("wave") : A("spear"); if (s.sh === "ring") return ["fire", "scorch", "blaze"].includes(a) ? A("sea", { ring: 1 }) : ["wind", "chakra", "water"].includes(a) ? A("dome", { spin: 1 }) : A("spikes"); if (s.sh === "cone") return ["fire", "scorch", "blaze"].includes(a) ? A("sea") : ["wind", "sound", "swift", "force"].includes(a) ? A("gust") : ["water", "lava", "mud", "sand", "earth", "iron", "goldsand"].includes(a) ? A("wave") : A("spikes");
  if (s.sh === "burst") return a === "fire" ? (el === "explosion" ? A("blast") : A("ball")) : ["scorch", "blaze", "chakra", "light", "force", "beast"].includes(a) ? A("ball") : ["water", "lava"].includes(a) ? A("wave", { wide: 1 }) : a === "mud" ? A("swamp") : ["wind", "sound", "swift"].includes(a) ? A("vortex") : a === "lightning" || a === "storm" ? A("thunder") : A("spikes");
  if (["lightning", "storm", "light"].includes(a)) return A(a === "storm" ? "beams" : "spear"); if (["earth", "ice", "crystal", "bone", "wood", "steel", "iron", "sand"].includes(a)) return A("spikes", { only: 1 }); if (a === "wind" || a === "sound") return A("gust"); return A("ball");
}
export const runOf = (a) => (a && ACTS[a.k] ? ACTS[a.k].run : 1100);

/* how late each tile is: what spreads from a middle is judged from there, everything else from whoever did it */
const late = (to, mid, sh) => { if (sh !== "burst" && sh !== "wall") { const lo = Math.min(...to.map((q) => q[2] || 0)), hi = Math.max(...to.map((q) => q[2] || 0)); return to.map((q) => [q[0], q[1], hi > lo ? ((q[2] || 0) - lo) / (hi - lo) : 0]); } const d = to.map((q) => Math.hypot(q[0] - mid[0], (q[1] - mid[1]) * 1.9)), top = Math.max(1, ...d); return to.map((q, i) => [q[0], q[1], d[i] / top]); };
/* one moment of it. to: [[x, y, how late]], the nearest first. foot: from a point of to down to the ground */
export function play(g, rim, sp, from, to, p, s, O) {
  const a = sp.act, act = ACTS[a.k], lv = Math.max(1, Math.min(6, sp.lv || (sp.tier >= 5 ? 4 : sp.tier >= 4 ? 3 : sp.tier <= 1 ? 1 : 2))), z = s * (sp.k2 || 1); const X = scissors(g, s * 2, { rough: 1, rim }); const self = !from, foot = O.foot === undefined ? s * 0.5 : O.foot; const A = from || [to[0][0], to[0][1] + foot - s * 0.9], n = to.length, end = to[n - 1], mid = to.reduce((q, t) => [q[0] + t[0] / n, q[1] + t[1] / n], [0, 0]); let W = 0, H = 0; to.forEach(([x, y]) => { W = Math.max(W, Math.abs(x - mid[0])); H = Math.max(H, Math.abs(y - mid[1])); });
  const ring = sp.sh === "ring" || sp.sh === "self", hit = ring && n > 1 ? [mid[0] + (to[0][0] - mid[0]) * 0.8, to[0][1]] : n > 3 ? mid : n > 1 && sp.sh === "line" ? to[Math.floor(n / 2)] : end, dx = (n > 1 && ring ? to[0][0] : mid[0]) - A[0], dy = (n > 1 && ring ? to[0][1] : mid[1]) - A[1], dir = self || (Math.abs(dx) < 1 && Math.abs(dy) < 1) ? 0 : Math.atan2(dy, dx);
  const K = { C: X, g, sp, s: z, p: O.still ? act.still || 0.56 : p, t: O.still ? 0.8 : (O.clock === undefined ? p * act.run / 1000 : O.clock), lv, from: A, to: late(to, mid, sp.sh), mid, end, hit: [hit[0], hit[1]], W: W + s * 1.1, H: H + s * 0.55, dir, right: Q(dir) < -0.02 ? -1 : 1, nx: -S(dir), ny: Q(dir) * 0.8, foot, shape: sp.sh, n: (u, v) => Math.max(0, Math.round(u + (v - u) * ((lv - 1) / 4))), M: matterOf(a.m, sp.tint, sp.tint2), N: a.n ? matterOf(a.n) : null, man: O.man || null };
  void cl; act.draw(K, a.o);
}
