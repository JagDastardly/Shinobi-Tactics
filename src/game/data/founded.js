/* The year each hidden village was founded, and when history destroys one. A file of its own without any imports, so that a picture can ask for it. */
export const VILLAGE_FOUNDED = { konoha: 890, kumo: 891, iwa: 891, kiri: 892, suna: 892, uzu: 892, ame: 895, yuki: 896, taki: 898, kusa: 900, yu: 905, oto: 985 };
export const VILLAGE_FELL = { uzu: 946, yuki: 959 };
/* what stands in c.realm.saved when somebody has prevented it */
export const VILLAGE_SAVED = { uzu: "Uzumaki", yuki: "Yukigakure" };
/* Yukigakure. Lives from before Update 22 never had it (c.noSnow). While you live there or come from there, it does not end by itself: systems/snowfall.js */
export const snowStands = (c) => { if (!c || c.noSnow) return false; if (c.snowEnd) return c.snowEnd === "saved"; if ((c.year || 0) <= VILLAGE_FELL.yuki) return true; return ((c.realm || {}).saved || []).includes(VILLAGE_SAVED.yuki) || c.village === "yuki" || c.homeland === "yuki"; };
