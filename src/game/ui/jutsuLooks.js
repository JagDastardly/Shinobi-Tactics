/* Looks given by hand, for techniques whose names do not say it or which would otherwise look like each other.
   name: [material, form or -, color or -, second color]. Anything left out is worked out in jutsuFx.js */
const L = `
Tongue Catch|thread|-|#d96a7a
Deep Croak|sound|orb|#8fa35a
Mouthful of Oil|mud|-|#c9973a|#e6c26a
Venom Bite|poison|serpent|#7fae5a
Shed Skin|light|serpent|#e6ead0
Stare of the Snake|mind|serpent|#b3a83a
Claws Out|blade|hand|#f2e6d0
Land on Your Feet|wind|-|#e6d6b8
Blue Cat Fire|fire|-|#4f8fd9|#a9dcf5
Without a Sound|wind|wings|#8b9096
Night Cry|sound|wings|#5a6490
Storm of Feathers|wind|needles|#e9e2d2
Ears Up|wind|-|#c9a877
Antler Charge|fist|boar|#bd8a52
Rest of the Forest|wood|tree|#7fae6a
Slippery Skin|water|-|#f0c8c2
Grow It Back|light|hand|#f0a6b4
Salamander's Breath|poison|wave|#9a6fc0
Let It Pass|smoke|-|#b4aebc
Nobody in the Room|smoke|-|#6b6474
Heavy Blood|poison|-|#8f1f24
Red Dream|mind|-|#b5302c
Dragon of the Red Springs|water|-|#a5262c|#e06a55
Hide of the Mountain|earth|-|#8d8a80
Grown Arm|fist|-|#8f7a5a
Rage, on a Leash|fire|-|#8f7a5a
Two Hearts|chakra|-|#c98f6a
Four Hands|fist|-|#c98f6a
House on Fire|mind|-|#e0762f
What You Are Afraid Of|shadow|-|#5a3a70
Yin-Yang Style: Made Real|light|-|#e8e2f2|#2b2438
Sage Mode|wind|-|#e08a3a
Ninken: Guard|beast|-|#c9a06a
Partner: Guard|beast|-|#9a7b4f
Stand in Front|chakra|-|#d9d2c0
Call the Guard|chakra|-|#7f93b8
Toad Sage Mode|earth|-|#e0752a|#ffd98a
Snake Sage Mode|poison|-|#b9d9a0|#f4ffe6
Slug Sage Mode|water|-|#b7c6ea|#f2f6ff
Six Paths Sage Mode|light|-|#ffd75a
Sage Transformation|bone|-|#a0664a
Chakra Mode|fire|-|#ffc23a
Kurama Chakra Mode|fire|-|#ffb02a
Version One Cloak|beast|-|#c9402c
Version Two Transformation|dark|-|#7d1c22
Tailed Beast Mode|beast|-|#ffb03a
Tenseigan Chakra Mode|light|-|#7fe0ff
Baryon Mode|explosion|-|#d23c2c
Lightning Release Chakra Mode|lightning|-|#bfe6ff
Full Expansion|fist|-|#d98a5a
Gate of Opening|wind|-|#a8f0b0
Gate of Healing|light|-|#8fe0a0
Gate of Life|fire|-|#c94a3a
Gate of Pain|explosion|-|#c23a4a
Gate of Limit|lightning|-|#5ab0ff
Gate of View|storm|-|#3a8fe0
Gate of Wonder|water|-|#2f6fd0
Gate of Death|blaze|-|#c8102e|#ffd0a0
Edo Tensei|seal|cage
Izanagi|petals|-|#d8d0f0
Cursed Seal Application|ink|-|#5a4a7a
Tsukuyomi|blood|orb|#c23a3a|#1d1220
Infinite Tsukuyomi|light|tree|#e8e0f0|#c23a3a
Rinne Sharingan: Reflection|light|orb|#c23a5a|#ffe0c0
Izanami|mind|crow|#6a5a9a
Kamui|dark|wheel|#6a5a8a|#d0c0f0
Kotoamatsukami|smoke|crow|#3f8f5a
Mind Body Switch: Permanent|mind|hand|#8a5ac0
Mind Body Switch Jutsu|mind|hand|#b08ae0
Living Corpse Rebirth|bone|serpent|#e6dfd0
Living Corpse Reincarnation|bone|serpent|#c9b8a0
Flesh Puppet|thread|hand|#d98a7a
Name-Taking|ink|mask
Infinite Embrace|petals|tree|#e08aa8
Layered Illusion|mind|wings|#7a8ae0
Bloodline Extraction|poison|needles|#a83a4a
Genjutsu: Sharingan|mind|wheel|#c23a3a
Illusion: Chain of Memory|chain|cage|#b08ae0
Sly Mind Affect|smoke|mask|#8a7ab0
Bringer of Darkness|shadow|orb
Hell Viewing Illusion|petals|mask|#8a4a5a
Temple of Nirvana|petals|crow|#f4ead8
Nightmare Loop|mind|serpent|#5a3a7a
Demonic Illusion: Tree Binding Death|wood|tree
Demonic Illusion: False Surroundings|smoke|cage
Chakra Transfer|light|hand|#7fb8ea
Hydrification Jutsu|water|wave
Water Gun Jutsu|water|spear
Universal Pull|chakra|hand|#8a7ac0
Almighty Push|chakra|crown|#8a7ac0
Chibaku Tensei|earth|orb|#6a5a6a
Preta Path Absorption|chakra|mask|#6a8ac0
Outer Path: Rinne Rebirth|light|dragon|#8fe0b0
Chakra Wings|light|wings|#ffb060
Nine-Tails Chakra Cloak|beast|hand|#ff8a2a
Heavenly Transfer Technique|light|spear|#e0d0ff
Claw Marks|blade|tiger|#c9402c
Chakra Leech|chakra|serpent|#59a2d6
Red Secret Technique|thread|cage|#c23a3a
Chakra Siphon Rod|dark|spear|#5a5568
Impure World Reincarnation|seal|cage|#8a7a9a
Human Path: Mind Reading|mind|hand|#a0a0c0
Naraka Path: King of Hell|fire|mask|#5a3a5a
Dead Man's Switch|explosion|orb|#c23a3a
Iaido Draw|blade|blade|#dfe8ee|#ffffff
Crescent Moon Dance|light|crow|#cfd8ea
Crescent Moon Slash|light|blade|#cfd8ea
Chakra Flow Blade|chakra|blade|#7fb8ea
Chakra Flow: Blade Extension|light|spear|#7fe0ff
Curse Ritual Scythe|blade|blade|#a83a3a
Butcher's Cleaver|blade|blade|#8b8078
Twin Rising Blades|blade|needles|#dfe8ee
Kubikiribocho Cleave|blade|blade|#6b7a86
Severing Wire|thread|cage|#dfe6f2
Samurai Saber Storm|light|needles|#bfe6ff
Silent Killing|smoke|blade|#5a6470
Water Style: Hiding in Mist|smoke|-|#cfe4ee
Water Style: Water Mirror|water|orb
Steaming Danger Tyranny|boil|orb
Nue: Rift Summon|storm|tiger
Hiramekarei Unleashing|water|blade
Mist Servant Technique|smoke|crow|#a9c6d6
Summoning: Rashomon Gates|call|mask|#a83a34
Multi-Shadow Clone Jutsu|smoke|crow|#e6dfd0
Summoning: Rinnegan Beasts|call|tiger|#8a7ac0
Summoning: Nine-Tails|beast|wolf|#d2622a
Summoning: Gedo Statue|earth|mask|#8a7a6a
Shadow Clone: Full Command|smoke|hand|#f3cf82
Summoning: Guardian of the Seat|call|lion|#e6b45a
Summoning: Combat Beast|call|tiger
Summoning: Great Beast|call|boar|#a89a86
Summoning: Tracking Hounds|call|wolf
Hound Call|call|wolf|#b98f60
Forbidden: Life Transfer|light|-|#8fe0ff
Chakra Fruit Harvest|wood|-|#c23a5a
Human Sacrifice Ritual|poison|-|#8a3a4a
Body Revival Technique|light|-|#c9f2d6
Field Surgery|thread|-|#dfe6f2
Heart Theft|dark|-|#a83a4a
Quiet Hand of the Forest|wood|-|#6ea84f
Mystical Palm Jutsu|chakra|-|#8fe0ae
Chakra Scalpel|blade|-|#8fd8ff
Cell Activation|light|-|#f0c86a
Delicate Illness Extraction|water|-|#8fb0e0
Chakra Transfusion|chakra|-|#7fb8ea
Yang Touch|light|-|#e6c877
Face of Youth|smoke|-|#f3c6b8
Creation Rebirth|ink|-|#b08ae0
Strength of a Hundred Seal|seal|-|#b08ae0
Poison Extraction|poison|-|#8e5fb0
Uzumaki Vitality|chain|-|#e0705a
Transformation Jutsu|smoke|-|#f3ead6
Clone Jutsu|smoke|-|#dfe6ee
Substitution Jutsu|wood|-|#b98f60
Body Flicker|petals|-|#7ba456
Body Flicker: Combat Step|swift|-|#a9d8d0
Corpse Substitution|sand|-|#a08a74
Hidden Mist Ambush|smoke|-|#cfe4ee
Hiding in Scale Powder|light|-|#f0c95a
Amenotejikara|light|-|#8a7ac0
Shadow Clone Jutsu|smoke|-|#e6dfd0
Flying Thunder God|lightning|spear|#ffe66a
Dancing Leaf Shadow|petals|-|#7ba456
Leaf Whirlwind|petals|wheel|#7ba456
Whirlwind Heel Drop|wind|wheel
Falling Heaven Kick|earth|spear
Lariat|lightning|hand
Body Weapon Strike|bone|spear
Chakra Enhanced Strength|earth|hand
Bandit's Ambush|smoke|needles
Pressure Point Strike|chakra|needles|#8fd8ff
Front Lotus|thread|lotus|#f4ead8
Reverse Lotus|thread|lotus|#6ea84f
Morning Peacock|fire|hawk
Daytime Tiger|wind|tiger|#8fc4ff
Evening Elephant|explosion|-|#e0483a
Night Guy|beast|dragon|#c8102e
Evening Elephant|explosion|boar|#8fb0c0
Gentle Fist|chakra|hand|#cfe4ff
Gentle Fist: Vacuum Palm|wind|hand|#cfe4ff
Eight Trigrams Palm Rotation|chakra|orb|#a9d0ff
Eight Trigrams Sixty-Four Palms|chakra|needles|#a9d0ff
Eight Trigrams Vacuum Palm|wind|spear|#cfe4ff
Gentle Step: Twin Lion Fists|chakra|lion|#6fa8ff
Lion's Gate|chakra|lion|#8fb8ff
Hundred Points Rain|light|needles|#cfe4ff
Heaven's Turning|chakra|wheel|#a9d0ff
Coral Palm|crystal|hand|#e5786e
Iron Fist Combination|fist|hand|#c9b8a0
Chakra Sensing|chakra|-|#7fb8ea
Mind's Eye of the Kagura|chain|-|#e0705a
Copy Wheel Eye|blood|-|#c23a3a
Breaking a Genjutsu|light|-|#fff1b8
Sensory Field|sound|-|#9fd8c8
Teacher's Eye|ink|-|#8a6a4a
All-Round Watch|light|-|#cfd8ea
Reading the Board|shadow|-|#8d7fb0
Mind Link|mind|-|#b08ae0
Jogan: Dimensional Sight|light|-|#7fd0ee
Shadow Hand|shadow|hand
Shadow Needles|shadow|needles
Shadow Snare|shadow|serpent
Night Falls Early|shadow|cage
Shadow Possession Jutsu|shadow|-
Insect Cloud|insect|crow
Chakra-Eating Swarm|insect|orb
Insect Double|insect|hand
Queen's Call|insect|wings|#e0ac50
Bee Sting Volley|insect|needles|#e0ac50
Honey Trap|lava|cage|#e0a03a
Harvest|light|hand|#e6d8ff
Root of the World|wood|tree|#d8d0e6
Moon's Regard|light|orb|#e8ecff
Borrowed Gravity|dark|hand|#a89ad0
Red Moon Glance|light|orb|#c23a3a
Phoenix Descending|fire|hawk
Fan of Cinders|fire|wave
Pipe Smoke Dragon|smoke|dragon|#b4aebc
Hundred Hawks|swift|hawk
White Wolf Avalanche|ice|wolf
Mother of the Mountain|lava|mask
Red Feather Sun|scorch|hawk
Clay Sparrows|explosion|crow|#efe6d2
Last Masterpiece|explosion|hawk|#efe6d2
Thousand Nail Hail|steel|needles
Ring of the Hammer|sound|hand|#c6d0d8
Nine Beam Loom|storm|cage
Tame Lightning|storm|serpent
Cathedral|crystal|cage
Rose Glass|crystal|lotus
Mud Hog Charge|mud|boar
The Hill Lies Down|mud|wave
Bone Orchard|bone|tree
Dance of the Clematis|bone|serpent
Desert Funeral March|sand|wave
Gourd Fist|sand|hand
Quicksand Lullaby|sand|cage
Thirst|water|hand
Heavy Water Arm|water|hand
Mirage Road|scorch|wave|#ffd9a0
Bog Lantern|light|orb|#b9d96a
Bleached Bones|bone|mask|#f0d8b0
Prism|light|spear|#f3b8d2
Rust|poison|hand|#b0603a
Swallowed Sword|steel|blade
Seven Doors|swift|crown
Before the Bell|swift|spear
Hush of the First Snow|ice|crown|#f4fbff
Frostbite Handshake|ice|hand
Snow Maiden's Breath|ice|wave
Signed in Clay|explosion|hand|#efe6d2
Kiln Fist|lava|hand|#c97a4a
Lightning Rod|lightning|spear
Finger Bullets|bone|needles
Antler Crown|bone|crown
Molten Lace|lava|serpent
Cinder Rain Parasol|lava|needles
Main House Seal|seal|crown|#6ea86a
Twin Fang Rush|wind|wolf
Great Wolf Charge|fist|wolf|#c9b8a0
Pack Gale|wind|wolf|#a5e6cc
Beast Clone|smoke|-|#b98f60
Human Boulder|earth|orb|#c98a5a
Butterfly Wings|light|wings|#8fc8ff
Giant's Palm|earth|hand|#d98a5a
Mind Break|mind|crown|#8a5ac0
Many Minds|mind|wings|#b08ae0
Mind Nudge|mind|orb|#b08ae0
White Cut|light|blade|#ffffff
White Storm|light|blade|#e6ecff
Silver Tooth|lightning|wolf|#dfe8ee
Monkey Staff|wood|spear|#3a3040
Theater of Knives|thread|needles|#c6d0d8
Hidden Compartment|thread|mask|#b98f60
Thousand Threads|thread|cage
Web Line|thread|-
Earth Spider|insect|mask|#8f6a40
Thunder Fist|lightning|hand
Thunder Shoulder|lightning|boar
Falling Thunder Drop|lightning|crown
Spiral Current|water|wheel
Chain Snare|chain|serpent
Sealing Cage|chain|cage
Hundred Chain Prison|chain|cage|#ffb060
Senju Palm|wood|hand
Hundred-Year Seed|wood|lotus
Rasengan|chakra|orb
Rasenshuriken|wind|wheel|#cfeaff
Fire Style: Phoenix Flower|fire|crow
Chidori|lightning|crow
Lightning Style: Lightning Blade|lightning|hawk
`;
/* a color that is only for one or two of them */
const BLOOD = "mind";
export const LOOKS_OF = {};
L.trim().split("\n").forEach((l) => { const [n, el, form, c, c2] = l.split("|"); LOOKS_OF[n] = { ...(el && el !== "-" ? { el: el === "blood" ? BLOOD : el } : {}), form: form && form !== "-" ? form : "none", ...(c && c !== "-" ? { c } : {}), ...(c2 ? { c2 } : {}) }; });
