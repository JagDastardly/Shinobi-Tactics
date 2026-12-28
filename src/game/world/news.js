/* News, map and the Times */
import "./kagelines.js"; /* load order: keep this line first */


/* ============================ THE WORLD ============================ */
export const NEWS_CATS = ["WAR", "OBITUARIES", "THE BEASTS", "THE VILLAGES", "BINGO BOOK", "THE COURTS", "THE MARKETS", "THE ROAD", "NOTICES", "HISTORY"];

export const CAT_COL = { WAR: "#c0392b", OBITUARIES: "#8d95a4", "THE BEASTS": "#b47fe0", "THE VILLAGES": "#63b972", "BINGO BOOK": "#dCA84a", "THE COURTS": "#4a8fd6", "THE MARKETS": "#4fa892", "THE ROAD": "#b8794a", NOTICES: "#c07d92", HISTORY: "#c9a45c" };

/* the Times, in sections: every desk files under one of these */
export const MAP_POS = { iwa: [250, 150], kusa: [395, 165], oto: [485, 235], taki: [625, 215], kumo: [800, 150], suna: [195, 395], ame: [360, 305], konoha: [530, 380], yu: [705, 315], yuki: [655, 70], kiri: [860, 455], uzu: [690, 485], iron: [330, 58], wave: [610, 540] };

export const MAP_MODES = [["political", "Political", "Villages, and the ones that are gone."], ["population", "Population", "How many people live in each land."], ["prosperity", "Prosperity", "Green is doing well; red is not."], ["war", "War", "Every war being fought, and every battlefield."], ["refugees", "Refugees", "Who is fleeing where."], ["orgs", "Organizations", "Where each organization is based, sized by strength."], ["history", "Historical", "Towns that were camps, battlefields that became memorials, ruins and graves."], ["kage", "Kage", "Who sits in each seat."], ["fugitives", "Fugitives", "Where the Bingo Book last saw each name."], ["influence", "Influence", "Soft power: how far each village reaches without an army."]];

export const ORG_HOME = { samurai: "iron", guild: "wave", stations: "kusa", medics: "taki", monks: "konoha", mercs: "ame", syndicate: "yu", seals: "uzu", network: "oto", root: "konoha" };

export const V11_HUBS = [["life", "Your Life", "profile"], ["world", "The World", "path"], ["people", "Where You Stand", "people"], ["records", "Records", "records"], ["power", "Power", "powers"], ["politics", "Politics", "war"], ["society", "Society", "founding"], ["law", "Law", "rule"]];

export const TIMES_SECTIONS = [["front", "FRONT PAGE"], ["politics", "POLITICS"], ["crime", "CRIME"], ["economy", "ECONOMY"], ["people", "PEOPLE"], ["history", "HISTORY"], ["rumors", "RUMORS"]];

export const SECTION_OF = { WAR: "politics", "THE VILLAGES": "politics", "THE BEASTS": "politics", "THE COURTS": "crime", "BINGO BOOK": "crime", "THE MARKETS": "economy", "THE ROAD": "economy", OBITUARIES: "people", NOTICES: "people", HISTORY: "history" };

/* who takes the hat once the era's signature war is over */
export const POSTWAR_KAGE = { naruto: { konoha: "kakashi" } };


/* the enemy you are actually fighting, per era */
export const WAR_DEFS = {
  warring: { fixed: false, side: "your clan", armyOf: (n) => "the " + n + " war bands" },
  founding: { fixed: false, side: "your village", armyOf: (n) => n + "'s levies" },
  sannin: { fixed: false, side: "your village", armyOf: (n) => n + "'s forces" },
  third: { fixed: false, side: "your village", armyOf: (n) => n + "'s forces" },
  naruto: {
    fixed: true, since: 1000, side: "the Allied Shinobi Forces", enemyName: "the Akatsuki",
    /* The whole point of this one is that it is the first time all five stood
       together. It was being built with no allies at all, so the war that is
       famous for its alliance was the one war where you fought entirely alone. */
    withMe: ["konoha", "suna", "kiri", "kumo", "iwa"],
    leader: "obito", army: "the White Zetsu Army", pool: ["missing", "akatsuki", "jin"],
    champs: ["kisame", "deidara", "sasori", "hidan", "kakuzu", "konan", "itachi"],
    blurb: "One hundred thousand shinobi under one banner for the first time in history, against an army that does not tire and cannot be reasoned with.",
  },
  boruto: {
    fixed: true, since: 1018, side: "the allied villages", enemyName: "Kara", leader: "jigen", army: "Kara's Inners and their Outers",
    withMe: ["konoha", "suna", "kiri", "kumo", "iwa"],
    pool: ["akatsuki", "jin", "kage"], champs: ["delta", "koji"],
    blurb: "An organization with no country, no borders and technology nobody in the elemental nations can explain.",
  },
};
