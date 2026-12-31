/* What the words of a result say about how people feel: “Emi laughs”, “you are ashamed of it”. The picture of how something has ended goes by them first (feelingAfter in systems/feelings.js), so that nobody smiles while the text says that they cry.
     toneOf(text, people)   { me, x, they, all, [k]: feeling }   people: [{ k, re }], who is in the picture and how the text calls them. x: people, when nobody in particular is meant. they: both or all of the others. all: everybody
   he and she are whoever was named last. What somebody says themselves is left out, and so is what they do not feel or would only feel. What is said last counts.
   To teach it a word: put it into a line of SAYS */
const BODY = "(?:arms?|legs?|ribs?|nose|hands?|fingers?|wrist|shoulder|ankle|knees?|back|head|tooth|teeth|eye)";
const SAYS = [
  ["ashamed", /\b(?:ashamed|embarrass\w*|blush\w*|apologi[sz]\w*|(?:is|are|was|were) (?:very |so )?sorry|(?:went|turn(?:s|ed)) red|foolish|(?:was|were) slapped|cheated|regret\w*)\b/g],
  ["angry", /\b(?:angry|angrily|furious|shout(?:s|ed)?|yell(?:s|ed)?|slam(?:s|med)|hates?|hated|curs(?:es|ed) (?:you|at)|spits?|spat|blam(?:es|ed)|argu(?:es|ed)|(?:has|have|had) not forgiven|(?:does|will) not forgive|will never forgive)\b/g],
  ["afraid", /\b(?:afraid|scared|terrified|trembl\w+|frightened|panic\w*|screams?|screamed)\b/g],
  ["sad", /\b(?:cry|cries|cried|crying|wept|weeps?|weeping|tears|sad|sadly|disappoint\w*|miss(?:es|ed)? (?:him|her|them|you)|lonely|sobs?|sobbed|hurt by (?:it|that|this|what)|(?:is|are) hurt(?=[,.]| that| and))\b/g],
  ["pain", new RegExp("\\b(?:wounded|stabbed|bleeds?|bled|bleeding|(?:was|were|been|got|badly) hurt(?! by (?:it|that|this|what))|fever|bruises?|limp(?:s|ed)?|unconscious|poisoned|broken? (?:your|his|her|a|one|two|three) (?:\\w+ )?" + BODY + "|(?:knife|blade|kunai|arrow|needle|sword) in (?:your|his|her) (?:shoulder|arm|leg|side|back|chest|stomach|thigh|neck|ribs))\\b", "g")],
  ["tired", /\b(?:tired|exhausted|(?:barely|hardly) (?:stand|walk|keep)|could not stand|(?:did|have|has|had) not (?:sleep|slept)|slept (?:for|until|through)|fell asleep)\b/g],
  ["worried", /\b(?:worr(?:y|ies|ied)|(?:cannot|could not) sleep|nervous)\b/g],
  ["relieved", /\b(?:relie(?:f|ved)|breath(?:es|ed) (?:out|again)|lighter|calmer|easier)\b/g],
  ["tender", /\b(?:kiss(?:es|ed)?|(?:holds?|held) (?:your|his|her) hand|puts? an arm around|lean(?:s|ed) against|hug(?:s|ged)?)\b/g],
  ["glad", /\b(?:laugh(?:s|ed)?|smil(?:es?|ed)|grin(?:s|ned)?|(?:is|are|was|were|am) (?:very |so |really |almost )?(?:glad|happy|proud|delighted|grateful|pleased)|proud of|beam(?:s|ed)|cheer(?:s|ed)|celebrat\w+|danc(?:es|ed)|stop smiling)\b/g],
  /* whoever thanks you is glad, or relieved, or says it with tears: it depends on what it was about */ ["thanks", /\bthank(?:s|ed) (?:you|him|her|them)\b/g],
  ["content", /\b(?:t(?:akes?|ook) it well|thinks? better of you)\b/g], ["guarded", /\bdoes not like it\b/g],
  ["surprised", /\b(?:surprised|stares?|stared|speechless|(?:had|has|have) not expected)\b/g],
];
const NOT = /\b(?:not|never|nobody|no|nothing|without|stopped|less|instead of|would|might|should|if)\b|n['’]t\b/, KEEPS = /not (?:forgiven|forgive|sleep|slept|stand|expected)|could not (?:stand|sleep)|cannot sleep|never forgive/;
/* who is meant when nobody in particular is: only people, and only many of them */
const MANY = /^(?:they|people|everybody|(?:the|two|your|his|her) (?:\w+ )?(?:children|kids|people|crowd|square|street|villagers?|men|women|others|family|class|room|bar|table|audience|village|elders|neighbors|guests|students|farmers|fishers|square))$/i;
/* whoever does something stands at the head of a part of the sentence: “he laughs at you” is about him, and “and you laugh” is about you */
const HEAD = /(?:^|[,;:(“] ?|\b(?:that|when|until|and|because|if|what|how|where|while|but|before|after|or|so|which|then|as|says?|said|asks?|asked|answer(?:s|ed)|call(?:s|ed)|whisper(?:s|ed)) |[.!?…”] )$/;
/* what comes after a “you” to whom something is done. “On Strength Day in Iwagakure you dropped a stone”: here it is not, although it stands in the middle */
const AFTER = /^(?:$|[.,;:!?)…”]| (?:a|an|the|to|and|or|but|for|with|without|that|how|what|who|why|where|whether|if|of|in|into|on|at|by|from|as|than|again|afterward|when|while|until|since|because|anymore|back|out|up|down|away|off|over|through|there|here|home|too|either|now|then|today|every|all|this|these|those|his|her|their|your|my|its|one|two|three|some|something|anything|nothing|less|more|all)\b)/;
const WHO = /\b((?:[Bb]oth|[Aa]ll|[Ee]ach) of (?:them|the \w+)|[Tt]he two of them|You|you|He|he|She|she|They|they|Everybody|everybody|Nobody|nobody|Somebody|somebody|People|people|(?:[Tt]he|[Aa]n?|[Yy]our|[Hh]is|[Hh]er|[Oo]ne of the|[Tt]wo) (?:(?:old|young|other|whole|little|smallest|oldest|youngest|two|three|four) )?[A-Za-z]+|him|her|them)\b/g;
const OWN = new RegExp("^[Yy]our (?:\\w+ )?(?:" + BODY + "|voice|face|eyes|heart|knees|stomach|throat)$");

export function toneOf(text, people) {
  const out = {}; let last = null;
  String(text || "").replace(/“[^”]*”/g, "“…”").split(/(?<=[.!?…]”?) +(?=[A-Z“])/).forEach((t0) => {
    /* whoever laughs until there are tears is not sad */
    const t = t0.replace(/(\blaugh\w*[^.]*?) until (?:there (?:are|were) tears|\w+ (?:cries|cried|cry|weeps?|wept))/g, "$1");
    /* everybody who can do something in this sentence: [where, how long, who, named, at the head of a part of the sentence]. Somebody in the middle only counts for the very next word: “you make Emi laugh” */
    const who = []; let m; WHO.lastIndex = 0; while ((m = WHO.exec(t))) { const w = m[1], head = HEAD.test(t.slice(0, m.index)), at = [m.index, w.length]; if (/ of them$|^(both|all|each) of/i.test(w)) who.push([...at, "they", 0, head]); else if (/^you$/i.test(w)) { if (head || !AFTER.test(t.slice(m.index + w.length))) who.push([...at, "me", 0, 1]); } else if (/^your /i.test(w) && OWN.test(w)) who.push([...at, "me", 0, head]); else if (/^(he|she)$/i.test(w)) who.push([...at, "last", 0, 1]); else if (/^(him|her|them)$/i.test(w)) who.push([...at, "last", 0, 0]); else if (/^everybody$/i.test(w)) who.push([...at, "all", 0, 1]); else if (/^nobody$/i.test(w)) who.push([...at, "none", 0, 1]); else who.push([...at, MANY.test(w) && !/^['’]s/.test(t.slice(m.index + w.length)) ? "x" : "z", 0, head || /^(they|somebody|people)$/i.test(w)]); }
    (people || []).forEach((p) => { if (!p.re) return; const re = new RegExp(p.re.source, "g" + p.re.flags.replace("g", "")); let q; while ((q = re.exec(t))) { const own = /^['’]s\b/.test(t.slice(q.index + q[0].length)); who.push([q.index, q[0].length, own ? "z" : p.k, 1, HEAD.test(t.slice(0, q.index))]); } });
    /* the one with a name wins where two of them begin in the same place: “your mother” is your mother, and not anybody */
    who.sort((a, b) => a[0] - b[0] || a[3] - b[3]);
    const found = []; SAYS.forEach(([mood, re]) => { re.lastIndex = 0; let q; while ((q = re.exec(t))) { const at = q.index, by = who.filter((w) => w[0] + w[1] <= at && (w[4] || at - w[0] - w[1] <= 1)).slice(-1)[0]; if (!by) continue; const between = t.slice(by[0] + by[1], at + q[0].length).split(/[,;]| and | but /).pop(), k0 = by[2]; if (k0 === "none" || (NOT.test(between) && !KEEPS.test(between)) || / (?:anymore|no longer)/.test(t.slice(at, at + q[0].length + 24)) || /* that is how it was before */ (/\bhad (?:been |all been |always |once )?$/.test(t.slice(0, at)) && !/^had not|^cheated/.test(q[0]))) continue; const named = who.filter((w) => w[0] <= by[0] && w[3] && w[2] !== "z").slice(-1)[0]; found.push([at, /* “somebody broke your arm”: it hurts you */ mood === "pain" && /\byour\b/.test(q[0]) ? "me" : k0 === "last" ? (named ? named[2] : last || "z") : k0, mood]); } }); if (/\bcaught you\b/.test(t)) found.push([999, "me", "ashamed"]);
    found.sort((a, b) => a[0] - b[0]).forEach(([, k, mood]) => { out[k] = mood; }); const n = who.filter((w) => w[3] && !["me", "z"].includes(w[2])).slice(-1)[0]; if (n) last = n[2];
  });
  return out;
}
