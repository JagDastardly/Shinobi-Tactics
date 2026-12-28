/* What people are to each other, in the everyday word: a grandmother, and not the mother of your mother. One or two words, like a label under a portrait.
     YOURS   who somebody is to you: "Your grandmother". Whatever has to know who somebody is compares with these, so a word can be changed here
     PLATE   who somebody is to the person you look at. It always describes the one whose face it stands under: [if the tie begins at the person you look at, if it ends there]
     ROLE    who somebody is to one of your people. {P} is "Sora's" or "your father's", {F} "Sora" or "your father", {him} {his} belong to the one who is described
     FAM     which kind of family a tie is. The reason of the tie says it: a sister of your father is your aunt, and not his relative
   On which side of the family, since when and why are on the page of the person, and never in the word */
const by = (m, f) => (g) => (g === "f" ? f : m);
export const YOURS = {
  grand: by("Your grandfather", "Your grandmother"), aunt: by("Your uncle", "Your aunt"), cousin: "Your cousin", niece: by("Your nephew", "Your niece"), parentLaw: by("Your father-in-law", "Your mother-in-law"), sibLaw: by("Your brother-in-law", "Your sister-in-law"),
  spouse: by("Your husband", "Your wife"), former: by("Your former husband", "Your former wife"), late: by("Your late husband", "Your late wife"), ancestor: "Your ancestor", ward: "Your foster child",
  crush: "Your crush", year: "Your classmate", childhood: "Your childhood friend", mate: "Your teammate", oldMate: "Your former teammate", pupil: "Your student", oldPupil: "Your former student", served: "Served under you",
  rival: "Your rival", nemesis: "Your nemesis", fought: "Your old opponent", made: "Your former enemy", street: "Your neighbor", village: "From your village", daimyo: "Your daimyo", otherSensei: "Jonin of another squad",
};
export const isGrand = (t) => t === YOURS.grand("m") || t === YOURS.grand("f"), isLaw = (t) => /-in-law$/.test(t || "");
/* "Your grandmother" as a label on its own: "Grandmother" */
export const plate = (t) => String(t || "").replace(/^Your ./, (m) => m.slice(5).toUpperCase());
export const PLATE = {
  friend: ["Friend", "Friend"], love: ["Sweetheart", "Sweetheart"], wed: [by("Husband", "Wife"), by("Husband", "Wife")], ex: ["Ex", "Ex"], crush: ["Crush", "Admirer"],
  grudge: ["Not forgiven", "Holds a grudge"], rival: ["Rival", "Rival"], debt: ["Is owed a favor", "Owes a favor"], saved: ["Was saved", "Savior"],
  squad: ["Former teammate", "Former teammate"], teacher: ["Student", "Teacher"], family: ["Relative", "Relative"], lost: ["Lost", "Lost"],
};
export const ROLE = {
  friend: ["{P} friend", "{P} friend"], love: ["Together with {F}", "Together with {F}"], wed: [by("{P} husband", "{P} wife"), by("{P} husband", "{P} wife")], ex: ["{P} ex", "{P} ex"], crush: ["In love with {F}", "{P} crush"],
  grudge: ["At odds with {F}", "At odds with {F}"], rival: ["{P} rival", "{P} rival"], debt: ["Owes {F} a favor", "{F} owes {him} a favor"], saved: ["Saved {P} life", "Saved by {F}"],
  squad: ["{P} former teammate", "{P} former teammate"], teacher: ["{P} former teacher", "{P} former student"], family: ["{P} relative", "{P} relative"], lost: ["{P} former teammate", "{P} former teammate"],
};
const own = (t) => (t === "you" ? "your" : /s$/.test(t) ? t + "'" : t + "'s"), said = (w, g) => (typeof w === "function" ? w(g) : w);
/* at: 0 if the one who is described stands first in the tie, 1 if second */
const FAM = [
  [/brother|sister/, (at, f) => (f ? "sister" : "brother")], [/same (father|mother)/, (at, f) => (f ? "half sister" : "half brother")],
  [/^Father and child$/, (at, f) => (at ? "father" : f ? "daughter" : "son")], [/^(Parent and child|Nobody has told anybody)$/, (at, f) => (at ? (f ? "daughter" : "son") : f ? "mother" : "father")],
  [/ pays for /, (at) => (at ? "sponsored student" : "sponsor")],
];
export const kinOf = (why, at, g) => { const x = FAM.find(([re]) => re.test(why || "")); return x ? x[1](at, g === "f") : "relative"; };
/* k: the kind of the tie, side: which end the person is on, g: man or woman, to: "you", "your father" or a name. why, at: for a tie inside a family */
export function roleWord(k, side, g, to, why, at) {
  if (k === "family" && why) { const w = kinOf(why, at, g); const mine = /^your (father|mother)$/.test(to), kid = /^(son|daughter)$/.test(w); if (kid && mine) return g === "f" ? "Your half sister" : "Your half brother"; if (kid && /^your (uncle|aunt)$/.test(to)) return YOURS.cousin;
    return /^(brother|sister)$/.test(w) && (mine || /^your (uncle|aunt)$/.test(to)) ? YOURS.aunt(g) : (own(to) + " " + w).replace(/^./, (m) => m.toUpperCase()); }
  const you = to === "you", t = said((ROLE[k] || ROLE.family)[side], g).replace(/\{P\}/g, own(to)).replace(/\{F\} owes/, you ? "you owe" : to + " owes").replace(/\{F\}/g, to).replace(/\{him\}/g, g === "f" ? "her" : "him").replace(/\{his\}/g, g === "f" ? "her" : "his"); return t.charAt(0).toUpperCase() + t.slice(1);
}
/* in the middle of a sentence: "your classmate", but "Sora's friend" */
export const within = (t) => (/^(?!Your )[A-Z][\w-]*('s|') /.test(t) ? t : String(t || "").charAt(0).toLowerCase() + String(t || "").slice(1));
/* the same as a sentence. he: "He" or a name. "He is your classmate", "He owes you a favor" */
export const saidOf = (he, t) => { const s = String(t || "").replace(/[.]$/, ""), low = within(s); return / owes? (him|her) /.test(s) ? s : he + (/^saved by /.test(low) ? " was " : /^(grew|served|owes|saved) /.test(low) ? " " : " is ") + low; };
/* a friend since 980, but saved in 980 */
export const whenWord = (k, y) => (y ? (["saved", "lost"].includes(k) ? ", in " : ", since ") + y : "");
export const plateWord = (k, side, g) => (PLATE[k] ? said(PLATE[k][side], g) : "");
