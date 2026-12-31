/* Which clan of the source a bloodline is closest to. Clans that players found have the gift (data/clanGifts.js) and the pictures (ui/signs.js) of that one, in their own color.
     clanFor(c)   the clan whose blood somebody has: their own, or the one that their bloodline is like, or "Civilian-born" */
export const CLAN_OF_KG = { "Ice Release": "Yuki", "Wood Release": "Senju", "Lava Release": "Terumi", "Boil Release": "Terumi", "Storm Release": "Kurogane", "Scorch Release": "Akabane", "Explosion Release": "Gansaku", "Magnet Release": "Sabaku", "Crystal Release": "Suisho", "Steel Release": "Kanagi", "Swift Release": "Kazama", "Mud Release": "Doroki", Sharingan: "Uchiha", Byakugan: "Hyuga", Shikotsumyaku: "Kaguya", Hydrification: "Hozuki", "Dust Release": "dust", "Dark Release": "dark", "Blaze Release": "blaze" };
/* the same for an entry of CLANS, before anybody has been born into it */
export const clanOfEntry = (x) => (x.made ? CLAN_OF_KG[(x.made.kg || {}).rel || x.kg] || KIND[(x.made.kg || {}).kind || x.made.kind] || "Civilian-born" : x.n);
export function clanFor(c) { const own = c.myClan && c.clan === c.myClan.name ? c.myClan.kg || {} : null; if (own) { const k = [own.rel, own.n, own.name].concat(own.ways || []).find((x) => CLAN_OF_KG[x]); return k ? CLAN_OF_KG[k] : CLAN_OF_KG[c.kg] || KIND[own.kind] || "Civilian-born"; } return c.clan || "Civilian-born"; }
/* and what a founded bloodline is like that has no release: the kinds of data/powers.js */
const KIND = { dojutsu: "Uchiha", body: "Senju", sensory: "Yamanaka", bond: "Inuzuka", art: "Sarutobi" };
