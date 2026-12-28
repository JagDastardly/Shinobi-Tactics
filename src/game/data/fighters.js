/* How opponents fight. A style is a temperament the AI weighs its moves by; a trait is the one
   thing a named shinobi is known for, and the rules act on it. Both are told to the player. */

export const STYLES = {
  brawler:     { n: "Brawler", d: "Comes at you with fists. Guard, and make them pay for it.", w: { tai: 2.2, nin: 0.8, gen: 0.4, guard: 0.5, buff: 0.8, close: 1.6, back: 0.2 } },
  caster:      { n: "Caster", d: "Wants room to weave. Get close, or interrupt.", w: { tai: 0.6, nin: 2.0, gen: 0.8, guard: 0.7, buff: 0.7, close: 0.2, back: 1.6, weave: 1.6 } },
  trickster:   { n: "Trickster", d: "Never where you aimed. Pin them down.", w: { tai: 1.2, nin: 1.2, gen: 0.8, guard: 0.4, buff: 0.6, evade: 2.4, close: 1, back: 1 } },
  guardian:    { n: "Guardian", d: "Waits behind a guard. Break it, or use the time.", w: { tai: 1.0, nin: 1.0, gen: 0.6, guard: 2.4, buff: 0.8, close: 0.6, back: 0.6 } },
  duelist:     { n: "Duelist", d: "Patient, precise, and faster than you when it matters.", w: { tai: 2.0, nin: 0.6, gen: 0.4, guard: 1.6, buff: 0.8, close: 1.4, back: 0.4 } },
  berserker:   { n: "Berserker", d: "Gets worse the more you hurt them.", w: { tai: 2.0, nin: 1.2, gen: 0.2, guard: 0.1, buff: 1.4, close: 1.4, back: 0.1 } },
  illusionist: { n: "Illusionist", d: "Wins inside your head. Break free early.", w: { tai: 0.6, nin: 0.8, gen: 2.6, guard: 0.7, buff: 0.6, close: 0.3, back: 1.2 } },
  tactician:   { n: "Tactician", d: "Uses the ground, and whatever you just did.", w: { tai: 1.0, nin: 1.4, gen: 1.0, guard: 1.0, buff: 1.0, close: 0.8, back: 0.8, weave: 1.2 } },
};
export const STYLE_BY_KEY = { classmate: "brawler", bandit: "brawler", thug: "duelist", genin: "guardian", chunin: "tactician", hunter: "trickster", puppet: "caster", swordsman: "duelist", missing: "berserker", akatsuki: "tactician", jin: "berserker", jonin: "caster", guard: "guardian", beast: "berserker", samurai: "duelist", kage: "tactician", warden: "guardian", beastRaw: "berserker",
  hashirama: "guardian", tobirama: "tactician", madara: "berserker", hiruzen: "tactician", minato: "trickster", itachi: "illusionist", kakashi: "tactician", shikamaru: "tactician", shikadai: "tactician", kurenai: "illusionist", eida: "illusionist", ino: "illusionist", tayuya: "illusionist", toka: "illusionist", sakumo: "duelist", yugao: "duelist", mirai: "duelist", karui: "duelist", hidan: "berserker", killerb: "brawler", ay: "brawler", guy: "brawler", lee: "brawler", gaara: "guardian", obito: "trickster", pain: "caster", kaguya: "caster", danzo: "tactician", orochimaru: "trickster", naruto: "brawler", sasuke: "duelist", zabuza: "duelist", kisame: "berserker", chiyo: "caster", sasori: "caster", mu: "trickster", gengetsu: "illusionist" };

/* chip: what the label on their card says */
export const TRAITS = {
  copy:    { n: "Copies You", d: "Your last ninjutsu can come back at you, a little weaker." },
  clones:  { n: "Shadow Clones", d: "Every fourth turn, your next hit may land on a clone." },
  unbroken:{ n: "Will Not Stay Down", d: "The first time they should fall, they get up." },
  mist:    { n: "Brings the Mist", d: "Fights in mist and puts it back when it clears. Wind blows it away." },
  samehada:{ n: "Living Sword", d: "Every hit takes chakra from you and heals them." },
  curse:   { n: "Blood Ritual", d: "Once they have drawn your blood, a quarter of what you do to them happens to you." },
  hearts:  { n: "Five Hearts", d: "Killing them once is not enough. They have spares." },
  clay:    { n: "Hidden Clay", d: "Leaves a bomb beside you. Change the distance before it goes off." },
  pack:    { n: "A Dog at Their Side", d: "Every third turn the dog attacks you as well." },
  giant:   { n: "Expansion", d: "Below half of their health they grow, once. Then they hit harder and are harder to hurt." },
  venom:   { n: "Everything Is Poisoned", d: "Every physical hit poisons you. Bring an antidote." },
  sand:    { n: "Moves by Itself", d: "A shield comes back every third turn. Break guards to get through it." },
  gates:   { n: "Opens the Gates", d: "At half health they get far stronger, and start burning themselves up. Last it out." },
  shed:    { n: "Sheds Their Skin", d: "Once, badly hurt, they come back out of their own mouth." },
  regen:   { n: "Heals", d: "Recovers a little health every turn. Bleeding and poison stop it." },
  through: { n: "Passes Through", d: "Every third attack goes straight through them. Spend something cheap on that one." },
  flash:   { n: "Already Moved", d: "Starts with a dodge ready, and gets another every fourth turn." },
  crows:   { n: "It Started Before You Noticed", d: "You begin the fight one layer deep in an illusion." },
  shadow:  { n: "Watch Your Shadow", d: "Pins you every third turn unless you are at close range." },
  plated:  { n: "Lightning Armor", d: "Their composure is very hard to shake." },
  absorb:  { n: "Eats Ninjutsu", d: "Every third ninjutsu heals them. Use fists, or an illusion." },
  denial:  { n: "Decides It Did Not Happen", d: "The first death does not count." },
  beast:   { n: "Something Sealed Inside", d: "At half health it comes out. Stronger, and healing." },
  medic:   { n: "Field Medic", d: "Will stop to close their wounds. Interrupt it." },
  points:  { n: "Closes Chakra Points", d: "Their hits weaken your ninjutsu and genjutsu." },
  parry:   { n: "Reads the Blade", d: "Attack them with your fists while they guard, and you will be the one who is cut." },
  natures: { n: "All Five Natures", d: "Changes the ground every other turn, and uses it." },
  dust:    { n: "Takes Things Apart", d: "What they weave ignores your guard entirely." },
};
export const TRAITS_OF = {
  kakashi: ["copy"], kakashiYoung: ["copy"], sasuke: ["copy"], sasukeAdult: ["copy", "absorb"], sarada: ["copy"], izuna: ["copy"], madara: ["copy", "unbroken"], madaraRe: ["absorb", "denial"], obito: ["through"], itachi: ["crows", "denial"], danzo: ["denial"], gengetsu: ["crows", "mist"],
  naruto: ["clones", "unbroken"], narutoAdult: ["clones", "beast"], boruto: ["clones"], jiraiya: ["regen"], zabuza: ["mist"], haku: ["flash"], yagura: ["mist", "beast"], kisame: ["samehada"], hidan: ["curse"], kakuzu: ["hearts"], deidara: ["clay"], konan: ["clay"], sasori: ["venom"], chiyo: ["venom"], shizune: ["venom", "medic"], hanzo: ["venom"],
  gaara: ["sand"], rasa: ["sand"], thirdKazekage: ["sand"], shamon: ["venom"], guy: ["gates"], guyYoung: ["gates"], lee: ["gates"], orochimaru: ["shed"], kabuto: ["shed", "medic"], mitsuki: ["shed"], hashirama: ["regen", "unbroken"], tsunade: ["regen"], karin: ["regen"], sakura: ["medic"], rin: ["medic"], ino: ["crows"], kurenai: ["crows"], toka: ["crows"], tayuya: ["crows"], eida: ["crows"],
  minato: ["flash"], tobirama: ["flash", "natures"], shikamaru: ["shadow"], shikadai: ["shadow"], ay: ["plated"], thirdRaikage: ["plated"], secondRaikage: ["plated"], firstRaikage: ["plated"], darui: ["plated"], pain: ["absorb"], jigen: ["absorb", "plated"], isshiki: ["absorb", "plated"], kaguya: ["absorb", "through"], momoshiki: ["absorb"], urashiki: ["copy", "flash"], kawaki: ["absorb"], code: ["flash"], delta: ["absorb"], koji: ["regen"],
  killerb: ["beast"], yugito: ["beast"], fu: ["beast"], jin: ["beast"], beastRaw: ["beast", "plated"], kushina: ["points"], mito: ["points"], neji: ["points"], hinata: ["points"], hanabi: ["points"], himawari: ["points"], sakumo: ["parry"], yugao: ["parry"], mirai: ["parry"], karui: ["parry"], samurai: ["parry"], swordsman: ["mist"], hiruzen: ["natures"], kage: ["natures"], mu: ["through", "dust"], onoki: ["dust"], kurotsuchi: ["dust"], kimimaro: ["regen", "parry"], warden: ["points", "plated"], puppet: ["venom"], akatsuki: ["clay"], tenten: ["parry"], anko: ["venom"], pakura: ["natures"], mei: ["natures"], temari: ["flash"],
};
export const PHASE_LINE = {
  brawler: "wipes the blood away, laughs, and fights harder now.", caster: "stops holding back, and every technique gets stronger.", trickster: "stops playing with you, and fights harder now.", guardian: "takes a firm stand, and fights harder now.",
  duelist: "changes grip, and fights harder and in a new way.", berserker: "is bleeding badly, and fights harder because of it.", illusionist: "closes both eyes, and every illusion gets stronger.", tactician: "has understood how you fight, and is harder to beat now.",
};
