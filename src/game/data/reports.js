/* Reports from players (ui/report.jsx, docs/FEEDBACK.md).
   KINDS   what can be reported. a, b: the two questions, each with an example. The first one has to be answered
   KNOWN   what we know already, so that nobody writes it twice: s "known" it is on the list, "later" it is planned, "meant" it is meant to be so
           w: words that somebody would use for it, in groups with | between them. A text has to hit every group. To add something, add a line, and take it out when it is mended
   GITHUB  where reports are collected
   RELAY   the address that turns a report into an issue for players without an account. Empty: the button is not shown (docs/FEEDBACK.md says how to set it up) */
export const GITHUB = "https://github.com/JagDastardly/Shinobi-Tactics";
export const RELAY = "";
export const KINDS = {
  broken: { n: "Something is broken", d: "An error, a button that does nothing, a picture that is missing.", form: "broken.yml", a: ["What happened?", "I pressed “Train It,” and the window closed."], b: ["What should have happened?", "I expected to see how far I am."] },
  unclear: { n: "Something is unclear", d: "You do not know what a word means, what to do, or where to find something.", form: "unclear.yml", a: ["What did you want to do or know?", "I wanted to find out why nobody comes along on my missions."], b: ["What did you try, or what did you think it means?", "I looked under Relationships and under Career."] },
  odd: { n: "Something does not fit", d: "A wrong name or year, two sentences that contradict each other, a page that looks different from the others.", form: "odd.yml", a: ["What does not fit together?", "My mother is dead, but she came to my wedding."], b: ["What would be right?", "Somebody else should come."] },
  idea: { n: "An idea", d: "Something that would make the game better for you.", form: "idea.yml", a: ["What did you want to do in the game?", "I wanted to visit my old teacher after he had retired."], b: ["What got in your way, and what would help?", "He was not on any list anymore."] },
};
export const KNOWN = [
  { id: "phone", s: "known", t: "The game on a phone", d: "The game is made for a large screen. On a phone you can reach everything, but it is one long and narrow page.", w: "phone mobile android iphone tablet touchscreen" },
  { id: "greatwars", s: "known", t: "The four great wars", d: "They still begin in the years of the series. Smaller wars have reasons of their own, and you can cause or prevent them.", w: "great shinobi world third fourth second first | war wars | always year same again begins starts prevent stop" },
  { id: "launcher", s: "known", t: "The launcher", d: "There is no launcher at the moment, because a virus scanner reported it by mistake. It comes back with a signature.", w: "launcher exe virus antivirus" },
  { id: "storage", s: "known", t: "The browser cannot save", d: "The storage of the browser is full. Save your lives as files under Lives and Saves, and delete those that you do not need anymore.", w: "save saves saving storage saved | full lost gone not cannot failed error" },
  { id: "council", s: "later", t: "Council, votes and becoming Kage", d: "Politics will get an update of their own.", w: "council vote votes voting politics election elected | kage hokage raikage kazekage mizukage tsuchikage village law laws become" },
  { id: "matches", s: "later", t: "Finding a match for your children", d: "You can only look for a match for yourself. Families that ask for your children are planned.", w: "marry marriage match wedding arrange husband wife | child children kids daughter son sons daughters" },
  { id: "events", s: "later", t: "Switching single events of the story off", d: "You can choose whether people from the series exist at all. Choosing the events one by one is planned.", w: "event events massacre invasion canon | off disable skip toggle prevent choose switch turn" },
  { id: "defend", s: "later", t: "Fields with buildings to defend, and fighting at different heights", d: "This belongs to the update about fights.", w: "building buildings height heights 3d vertical defend | fight fights battle battles map field fields defend" },
  { id: "realtime", s: "meant", t: "Fights in turns", d: "Fights are played in turns, and you can leave every one of them to your character. This will stay.", w: "realtime action real | combat fight fights battle battles time" },
  { id: "undo", s: "meant", t: "Going back a year", d: "What you decide stays decided. You can keep a copy of your life as a file under Lives and Saves before you try something.", w: "undo rewind reload back revert | year turn choice decision mistake" },
  { id: "death", s: "meant", t: "Lives that end", d: "Everybody can die. You can go on as one of your children or as somebody else of the family, and what you have built stays.", w: "died dead death permadeath killed dies | character life lost over unfair again back continue revive" },
  { id: "time", s: "meant", t: "Too little time in a year", d: "There is always more to do than fits into a year, so that it matters what you choose.", w: "time action actions | more enough few little short not" },
  { id: "otsutsuki", s: "meant", t: "Being born as an Otsutsuki", d: "They come from outside this world. Nobody is born as one in an ordinary life anymore. It may come back as a special life.", w: "otsutsuki kaguya | born clan choose play pick create" },
  { id: "era", s: "meant", t: "People from the series who are missing", d: "They are there from their birth to their death, and in the Bingo Book once other villages know about them. Under Options you can choose whether they exist at all.", w: "naruto sasuke kakashi sakura itachi minato madara hashirama boruto | missing where gone not absent nowhere exist find" },
];
const plain = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ");
/* what we know that sounds like this text. Two at the most */
export function soundsLike(text) { const have = new Set(plain(text).split(/\s+/)); return KNOWN.map((k) => { const g = k.w.split(" | ").map((x) => x.split(" ").filter((w) => have.has(w)).length); return [g.every(Boolean) ? g.reduce((a, b) => a + b, 0) : 0, k]; }).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, k]) => k); }
