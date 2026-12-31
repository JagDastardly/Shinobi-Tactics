/* How a village is built, inside and out. Whatever is drawn or told about houses, streets and rooms asks here, so that all of it agrees:
   the village (ui/town.js), a room (ui/rooms.js), the page A New Village and the villages from the main menu.
     HOUSES, MIDDLES, EDGES   what can be chosen: [name, what it is]. The rooms belong to the houses, and can be chosen on their own (ROOMS)
     BUILT[village]           how the known villages are built. It says the same as `homes` in data/customs.js. The sources: round clay houses in a
                              valley of rock (Sunagakure), round towers in the mist (Kirigakure), towers shaped from rock with bridges (Iwagakure),
                              houses on mountain tops (Kumogakure), metal towers with pipes and wires (Amegakure), a lake with a great tree behind a
                              waterfall (Takigakure), forests of bamboo and giant mushrooms (Kusagakure)
     GROUND_OF[spot]          the country around a village that is new (core/made.js: SPOTS)
     mendBuilt(b, base)       puts a choice right that comes from a save or a file. Only words that are in these lists get through
   No imports from the game, so that a picture can ask for it */
export const HOUSES = {
  wood: ["Wooden Houses", "Dark beams, light walls and tiled roofs"],
  clay: ["Clay Houses", "Round, with thick walls that keep the heat out"],
  drum: ["Round Stone Towers", "Small windows, and trees on the roofs"],
  rock: ["Towers in the Rock", "Cut out of it, with balconies and bridges"],
  cliff: ["Houses on the Peaks", "Round houses high up, joined by bridges"],
  pipe: ["Metal Towers", "Tall and narrow, with pipes on the outside"],
  root: ["Houses on Posts", "Light houses above the water or the roots"],
  grass: ["Grass Roofs", "Low houses that are hard to see from far away"],
  inn: ["Guest Houses", "Two floors, open galleries and many lanterns"],
  farm: ["Raised Farmhouses", "Straw roofs, and a cellar under every house"],
  snow: ["Steep Stone Houses", "Snow slides off the roof, and a stove heats all of it"],
  shell: ["White Stone Houses", "Light walls, round roofs and spirals above the doors"],
};
/* what people live in before their village is founded (ui/oldTown.js, ui/oldRooms.js). The words are those of HOUSES */
export const FIRST_HOUSES = {
  wood: ["Straw Roofs", "They reach almost to the ground, and the rice lies in a store on posts, away from the rats"],
  clay: ["Mud Houses and Black Tents", "Thick walls against the heat, and tents of goat hair for the families that move"],
  drum: ["Houses on Piles", "They stand above the tide, and the roof is made of reeds"],
  rock: ["Doors in the Rock", "Caves with ladders between them. At night the ladders are pulled up"],
  cliff: ["Round Stone Huts", "Straw on top, and ropes with colored cloth between them for the wind"],
  pipe: ["Reeds and Hides", "Everything stands on planks, and there is a barrel for the rain at every door"],
  root: ["Platforms on Roots", "Bark for a roof, and vines instead of nails"],
  grass: ["Cones of Reeds", "Six poles of bamboo with reeds around them. A family builds one in a day"],
  inn: ["Log Houses", "Stones hold down the shingles, and there is a shed above every warm pool"],
  farm: ["Houses in the Ground", "The floor lies a step below the field, which keeps it warm"],
  snow: ["Turf and Hides", "Grass grows on the roof in summer, and in winter only the door looks out of the snow"],
  shell: ["Turned Boats", "Old boats on walls of loose stone, with the keel for a ridge"],
};
/* the cloth of a clan, before there were headbands: what a banner is dyed with, and the cords of its armor */
const DYES = ["#a8382f", "#35477a", "#b98a34", "#4f7048", "#6f3f66", "#a5582f", "#2f6a6e", "#4a4a58"], DYED = { Uchiha: 1, Senju: 3, Hyuga: 4, Uzumaki: 0, Kaguya: 7, Hozuki: 6, Nara: 7, Akimichi: 2, Yamanaka: 4, Sarutobi: 5 };
export const dyeOf = (clan) => DYES[DYED[clan] !== undefined ? DYED[clan] : [...String(clan || "")].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7) % DYES.length];
/* the furniture that goes with a house. In the same words as HOUSES, because it can be read next to it */
export const ROOMS = {
  wood: ["Mats and Paper Doors", "A low table, cushions, and a closet for the beds"],
  clay: ["Carpets and Niches", "Cushions on the floor, and shelves cut into the wall"],
  drum: ["Driftwood and Glass", "A round window, a bunk, and lamps made of glass floats"],
  rock: ["Stone Benches", "A heavy table, and a fire in the wall"],
  cliff: ["Hammocks and Drums", "Patterned cloth, a drum, and a wide view"],
  pipe: ["Metal and Warm Pipes", "Folding beds, a workbench, and clothes that dry on the pipes"],
  root: ["Woven Reeds", "Hanging plants, and water that runs past the door"],
  grass: ["Straw and Clay Pots", "A round room with a fireplace in the middle"],
  inn: ["Screens and Hot Water", "Painted screens, folded towels, and tea on a tray"],
  farm: ["Tools on the Wall", "A long bench, sacks of rice, and a hatch in the floor"],
  snow: ["Around the Stove", "Fur blankets on a bench, and a kettle that is always hot"],
  shell: ["Tiles and Scrolls", "A blue floor, a wall full of scrolls, and seals on the door"],
};
export const MIDDLES = {
  tower: ["A Round Tower", "The office of the Kage, higher than everything else"],
  dome: ["A Great Dome", "One round hall for everybody who decides something"],
  castle: ["A Castle", "Walls, corner towers and a steep roof"],
  pagoda: ["A Pagoda", "Five roofs, one above the other"],
  tree: ["A Great Tree", "Older than the village, with stairs around it"],
  fall: ["A Waterfall", "It comes down in the middle of the village"],
  light: ["A Lighthouse", "Ships and travelers find the village by it"],
  bell: ["A Bell Tower", "It tells everybody the time, and warns them"],
  spring: ["A Hot Spring", "Steam over a pool where everybody meets"],
  mill: ["Windmills", "They grind the grain and pump the water"],
  works: ["A Workshop with Chimneys", "Machines are built and repaired here"],
  gate: ["A Great Gate", "Two red posts that stand for the whole village"],
};
export const EDGES = {
  open: ["Nothing", "The country itself keeps strangers away"],
  fence: ["A Fence of Tree Trunks", "Quick to build, and easy to repair"],
  stone: ["A Stone Wall", "With a walk on top for the guards"],
  water: ["Water", "Canals, with a boat for every family"],
  green: ["Thick Hedges", "They look like a part of the country"],
};
export const ROOFS = ["#a8503e", "#b9834e", "#d99a3c", "#5f8a55", "#3f7a72", "#4f6f9a", "#5a5f96", "#7a4f78", "#6a5a50", "#4a5058"];
/* ground: the country behind and in front of it. air: whose sky and colors it has (ui/lands.js) */
export const BUILT = {
  konoha: { house: "wood", middle: "faces", edge: "open", ground: "forest", air: "konoha", flag: "#c0392b", roof: "#a8503e", wall: "#ead2a4" },
  suna: { house: "clay", middle: "dome", edge: "open", ground: "canyon", air: "suna", flag: "#3f7a56", roof: "#c08850", wall: "#e6c690" },
  kiri: { house: "drum", middle: "tower", edge: "water", ground: "sea", air: "kiri", flag: "#2f6fa8", roof: "#4c6a78", wall: "#a9b8ba" },
  kumo: { house: "cliff", middle: "tower", edge: "open", ground: "peaks", air: "kumo", flag: "#d9a92c", roof: "#4f5f9a", wall: "#e2dcea" },
  iwa: { house: "rock", middle: "tower", edge: "open", ground: "mesa", air: "iwa", flag: "#6f4a2a", roof: "#7d4f3e", wall: "#b87a58" },
  ame: { house: "pipe", middle: "works", edge: "water", ground: "lake", air: "ame", flag: "#4a6a90", roof: "#4a5a62", wall: "#6d7d82" },
  taki: { house: "root", middle: "tree", edge: "water", ground: "gorge", air: "taki", flag: "#2f8a7a", roof: "#5f7a55", wall: "#d8c69a" },
  kusa: { house: "grass", middle: "mill", edge: "green", ground: "meadow", air: "kusa", flag: "#4f7a34", roof: "#8a9a4c", wall: "#d4bd86" },
  yu: { house: "inn", middle: "spring", edge: "open", ground: "autumn", air: "yu", flag: "#c0607a", roof: "#7f4650", wall: "#f0dcc0" },
  oto: { house: "farm", middle: "gate", edge: "green", ground: "paddies", air: "oto", flag: "#6a4a90", roof: "#9a7a4e", wall: "#8a7280" },
  yuki: { house: "snow", middle: "castle", edge: "stone", ground: "snow", air: "yuki", flag: "#3f74a8", roof: "#56606e", wall: "#a89a90" },
  uzu: { house: "shell", middle: "pagoda", edge: "stone", ground: "islands", air: "uzu", flag: "#c8622c", roof: "#b8463a", wall: "#f2ead6" },
};
/* the four countries with room for another village: [ground, whose sky] */
export const GROUND_OF = { rivers: ["valley", "konoha"], tea: ["terraces", "kusa"], snow: ["snow", "yuki"], bears: ["wilds", "taki"] };
const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
/* what somebody has chosen: { house, room, middle, edge, roof }. Anything that is missing comes from the way of life */
export function mendBuilt(b) { if (!b || typeof b !== "object") return null; const o = {}; if (has(HOUSES, b.house)) o.house = b.house; if (has(ROOMS, b.room)) o.room = b.room; if (has(MIDDLES, b.middle)) o.middle = b.middle; if (has(EDGES, b.edge)) o.edge = b.edge; if (ROOFS.includes(b.roof)) o.roof = b.roof; return Object.keys(o).length ? o : null; }
/* everything a picture needs. like: the known village whose way of life it has. spot: where it lies. own: what was chosen */
export function builtFor(like, spot, own) { const B = BUILT[like] || BUILT.konoha, G = GROUND_OF[spot], m = mendBuilt(own) || {}, H = m.house && m.house !== B.house && Object.values(BUILT).find((x) => x.house === m.house), o = { ...B, ...(H ? { wall: H.wall, roof: H.roof } : {}), ...(G ? { ground: G[0], air: G[1] } : {}), ...m }; if (!o.room) o.room = o.house; if (o.middle === "faces" && (spot || own)) o.middle = (own || {}).middle || "tower"; return o; }
/* How far a village has come, from its age and the time it is in. It is what makes a picture of 895 different from one of 1010 */
export const STAGES = { camp: "Straw, mud and logs behind a fence, with a watchtower", young: "A few houses, and scaffolds between them", old: "Streets with lanterns, and watchtowers", late: "Wires, water tanks and more floors", now: "High houses behind the old ones, and lights at night" };
export const stageFor = (year, since) => { const n = year - (since || 0); return n < 0 ? "camp" : n < 12 ? "young" : year < 969 ? "old" : year <= 1001 ? "late" : "now"; };
