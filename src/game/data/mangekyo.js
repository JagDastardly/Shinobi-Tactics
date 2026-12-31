/* What a Sharingan can be. Every pair of eyes is its owner's own: a bent for one side of the Sharingan, one power in each
   Mangekyo eye, a pattern, and a Susanoo with a color and a weapon. The rules are in systems/mangekyo.js.
   Powers are named after gods, because that is how the clan names them. way: which door they tend to come through
   (data/paths.js, the trial). near: powers often found in the other eye. arm: what the giant holds */
export const BENTS = {
  copy: { n: "Copying", d: "You copy techniques from enemies more often.", s: "+20% chance to copy a technique after a win" },
  dream: { n: "Illusion", d: "Your genjutsu is stronger.", s: "+6 Genjutsu in battle" },
  sight: { n: "Prediction", d: "You dodge more and read enemies better.", s: "+3 dodge and +8 insight in battle" },
};
const P = (id, n, way, d, j, j2, near, arm, o) => ({ id, n, way, d, j, j2, near, arm, ...(o || {}) });
export const EYE_POWERS = [
  P("black", "Amaterasu", "betray", "Sets whatever you look at on fire. The black flames do not go out.", "Amaterasu", "Amaterasu: Spreading Flame", ["shape", "dream"], "sword", { cost: "blind", eff: "burn" }),
  P("shape", "Kagutsuchi", "betray", "Shapes black flames into weapons and armor.", "Kagutsuchi", "Kagutsuchi: Black Flame Sword", ["black"], "sword"),
  P("dream", "Tsukuyomi", "loss", "Traps a mind in an illusion where you control time.", "Tsukuyomi", "Tsukuyomi: Three Days", ["black", "crow"], "seal", { cost: "blind", eff: "stun" }),
  P("warp", "Kamui (far)", "vow", "Pulls distant things into another dimension.", "Kamui", "Kamui: Vortex", ["phase"], "shuriken", { cost: "strain", eff: "evade" }),
  P("phase", "Kamui (near)", "vow", "Sends your own body into another dimension, so attacks pass through you.", "Kamui: Phase", "Kamui: Ambush", ["warp"], "shuriken"),
  P("bind", "Kotoamatsukami", "vow", "Controls a mind without the target ever noticing.", "Kotoamatsukami", "Kotoamatsukami: Obey", ["dream", "bind"], "seal", { cost: "long", eff: "stun" }),
  P("sun", "Ohirume", "vow", "Creates small black suns that drag things in and crush them.", "Ohirume", "Ohirume: Black Suns", ["sun", "storm"], "bow"),
  P("steel", "Kanayago", "betray", "Moves every blade on the field without touching it.", "Kanayago", "Kanayago: Hundred Blades", ["cross", "steel"], "spear"),
  P("cross", "Sarutahiko", "vow", "Swaps your position with anything you can see.", "Sarutahiko", "Sarutahiko: Crossroads", ["steel", "phase"], "spear"),
  P("storm", "Takemikazuchi", "betray", "Drops lightning wherever you look.", "Takemikazuchi", "Takemikazuchi: Falling Sword", ["sun", "shape"], "bow"),
  P("frost", "Kuraokami", "loss", "Freezes whatever you look at.", "Kuraokami", "Kuraokami: White Valley", ["mirror", "frost"], "spear"),
  P("mirror", "Ishikoridome", "loss", "Creates a mirror that returns part of every attack.", "Ishikoridome", "Ishikoridome: Answering Mirror", ["mend", "frost"], "shield"),
  P("dance", "Uzume", "betray", "Forces enemies to come to you. They cannot look away.", "Uzume", "Uzume: Dawn Dance", ["dream", "crow"], "shield"),
  P("mend", "Kukurihime", "loss", "Moves life from one body to another.", "Kukurihime", "Kukurihime: Borrowed Life", ["mirror", "mend"], "shield"),
  P("crow", "Yatagarasu", "loss", "Fills the air with illusory crows that hide you and mark enemies.", "Yatagarasu", "Yatagarasu: Black Flock", ["dream", "dance"], "bow"),
];
/* powers that eyes opened before 19 may still have. Nobody gets a new one: Susanoo belongs to a pair of eyes, and the
   other two can be done with any mature Sharingan */
export const OLD_POWERS = [
  { id: "avatar", n: "Susanoo", d: "A giant warrior of chakra that stands around you.", j: "Susanoo", cost: "strain", eff: "def", near: ["black", "sun"], arm: "sword" },
  { id: "chain", n: "Izanagi", d: "Cancels something that just happened to you. It costs you the eye.", j: "Izanagi", cost: "eye", eff: "izanagi", near: ["loop"], arm: "seal" },
  { id: "loop", n: "Izanami", d: "Traps someone in a repeating moment until they accept who they are. It costs you the eye.", j: "Izanami", cost: "eye", eff: "izanami", near: ["chain"], arm: "seal" },
];
/* the giant's weapon, and its colors */
export const ARMS = { sword: ["Flame Sword", "Susanoo: Flame Sword"], seal: ["Sealing Blade", "Susanoo: Sealing Blade"], shuriken: ["Warp Shuriken", "Susanoo: Warp Shuriken"], bow: ["War Bow", "Susanoo: War Bow"], spear: ["Great Spear", "Susanoo: Great Spear"], shield: ["Mirror Shield", "Susanoo: Mirror Shield"] };
export const GLOWS = { crimson: "#d8483a", orange: "#e88a3a", gold: "#e6c04a", green: "#5fae6a", teal: "#3fae9a", blue: "#4a8ad6", violet: "#8a5fd0", rose: "#d66a9a", white: "#dfe4ee" };
/* name | nature | tier | kind | power | chakra | effect | what it does | shape | text | material, form, color, second color | times a fight | sight */
export const EYE_LIST = `
Amaterasu: Spreading Flame|Fire|6|nin|104|46|burn|burn,rattle|burst6|Black flames that spread to everyone near the target.|blaze|-|#2a2036|#7a4a9a|1|6
Kagutsuchi|Fire|5|nin|92|36|burn|snap,burn|line5|Black flame, stretched into a spike and thrown.|blaze|spear|#2f2440|#8a5ab0|2|3
Kagutsuchi: Black Flame Sword|Fire|6|nin|112|44|burn|sunder,burn|dash5|A sword made of black flame. It burns through armor.|blaze|blade|#2f2440|#a06ac0|1|5
Tsukuyomi: Three Days|-|6|gen|140|48|stun|fear,leech|one6|Three days of pain, in one second.|mind|mask|#8a2f3a|#f0d0c0|1|8
Kamui|-|5|nin|96|34|-|snap,crack|one6|Space folds around the target, and part of them goes with it.|dark|wheel|#6a5a8a|#d0c0f0|3|2
Kamui: Vortex|-|6|nin|108|46|-|pull,crack|burst6|Space twists, and everything near it is pulled in.|dark|wheel|#4a4478|#b0a8e0|1|6
Kamui: Phase|-|5|buff|0|12|evade|-|self|Attacks pass through you for a moment.|dark|orb|#4a4478|#d0c8f0|3|2
Kamui: Ambush|-|6|nin|134|36|-|first,snap|dash6|You step out of the air beside them and strike.|dark|blade|#4a4478|#d0c8f0|2|4
Kotoamatsukami: Obey|-|6|gen|112|50|stun|pin,seal|burst6|Everyone who meets your eyes does what you want.|mind|wings|#4f8a6a|#d9f0c8|1|8
Ohirume|-|5|nin|102|38|-|pull,crack|one6|A black sun that pulls the target in and crushes it.|dark|orb|#241a2a|#e0503a|2|3
Ohirume: Black Suns|-|6|nin|120|48|-|pull,crack|burst6|Several black suns at once. The ground breaks under them.|dark|crown|#241a2a|#e87a4a|1|6
Kanayago|-|5|nin|84|34|-|flurry,bleed|burst6|Every loose blade nearby flies where you look.|steel|needles|#8a96a4|#e4ecf4|2|3
Kanayago: Hundred Blades|-|6|nin|110|46|-|flurry,sunder|cone5|A storm of blades that tears armor apart.|steel|blade|#8a96a4|#e4ecf4|1|5
Sarutahiko|-|5|nin|84|30|-|first,push|dash6|You trade places with something behind the target and strike.|wind|hawk|#c98a4a|#f0dcb0|3|2
Sarutahiko: Crossroads|-|6|nin|104|42|-|first,snap|burst6|You are in four places, one after another.|wind|wheel|#c98a4a|#f0dcb0|1|5
Takemikazuchi|Lightning|5|nin|92|36|-|numb,snap|one6|Lightning strikes the place you look at.|lightning|spear|#e8d25a|#fffbe0|2|3
Takemikazuchi: Falling Sword|Lightning|6|nin|112|46|-|numb,crack|line6|A sword of lightning falls from the sky.|lightning|blade|#e8d25a|#fffbe0|1|6
Kuraokami|-|5|nin|88|36|-|pin,chill|one6|Ice closes around the target.|ice|serpent|#9fd4ea|#ffffff|2|3
Kuraokami: White Valley|-|6|nin|106|46|-|pin,chill|burst6|The whole area freezes.|ice|dragon|#9fd4ea|#ffffff|1|6
Ishikoridome|-|5|nin|74|30|-|ward,thorn|ring1|A ring of mirrors. Attacks that hit you hurt the attacker.|light|cage|#b8c8d8|#ffffff|2|3
Ishikoridome: Answering Mirror|-|6|nin|100|44|-|ward,thorn|one6|The mirror returns their last attack to them.|light|orb|#b8c8d8|#fff0b0|1|5
Uzume|-|5|gen|122|32|stun|pull,fear|one6|The target walks toward you and cannot stop.|petals|lotus|#e07a9a|#ffe0ea|2|3
Uzume: Dawn Dance|-|6|gen|140|46|stun|pull,fear|burst6|Nobody nearby can look away or fight back.|petals|wings|#e07a9a|#ffe8b0|1|6
Kukurihime|-|5|heal|92|30|-|-|one4|You give your own strength to heal someone.|light|lotus|#c0d88a|#ffffff|2|3
Kukurihime: Borrowed Life|-|6|nin|124|44|-|leech,drain|one6|You take health from the target and add it to your own.|thread|hand|#a03a4a|#f0c0b0|1|6
Yatagarasu|-|5|gen|108|34|-|blind,mark|burst6|Crows cover the field. Enemies lose sight of you.|shadow|crow|#2a2630|#7a6a90|2|3
Yatagarasu: Black Flock|-|6|gen|116|46|-|blind,mark|burst6|Hundreds of crows, and every one of them is watching.|shadow|crow|#2a2630|#c0503a|1|6
Susanoo: Flame Sword|Fire|6|nin|110|44|burn|burn,sunder|line5|The giant swings a sword wrapped in black flame.|blaze|blade|#b04a3a|#f0a060|1|4
Susanoo: Sealing Blade|-|6|nin|104|44|-|seal,drain|dash4|A sword without a solid blade. What it cuts is sealed away.|chakra|blade|#e07a3a|#ffe0a0|1|4
Susanoo: Warp Shuriken|-|6|nin|106|44|-|snap,crack|burst6|A giant shuriken that erases what it touches.|dark|wheel|#4a4478|#d0c8f0|1|4
Susanoo: War Bow|-|6|nin|110|44|-|snap,push|line6|The giant fires one arrow, too fast to see.|light|spear|#8a5fd0|#f0e0ff|1|4
Susanoo: Great Spear|-|6|nin|108|44|-|crack,pin|line4|The giant drives a spear into the ground.|chakra|spear|#4a8ad6|#e0f0ff|1|4
Susanoo: Mirror Shield|-|6|nin|84|40|-|ward,thorn|ring1|The giant raises a shield that turns attacks away.|light|cage|#5fae6a|#f0ffe0|1|4
`;
