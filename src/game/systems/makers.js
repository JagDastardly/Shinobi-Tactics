/* Everything in the game that is kept by village, handed to core/made.js, so that a village somebody has made can be put into it. A new list by
   village belongs here too: tests/makers.cjs looks for lists that were forgotten */
import { customTables, mapOf, neighbors, seatsOf, tables } from "../core/made.js";
import { PLACES, TOWNS } from "../core/facts.js";
import { LAND } from "../combat/foes.js";
import { BY_LAND } from "../tactics/maps.js";
import { AIR, LANDS } from "../ui/lands.js";
import { SIGN } from "../ui/paperMap.jsx";
import { HOME } from "../ui/places.jsx";
import { VILLAGE_ART } from "../ui/art.jsx";
import { VSHORT } from "../war/warroom.js";
import { LAND_POP } from "../world/lands.js";
import { MAP_POS } from "../world/news.js";
import { INST_SEED } from "../world/institutions.js";
import { KAGE_LINE } from "../world/kagelines.js";
import { VILLAGE_JUTSU } from "../powers/arts.js";
import { FEAST, YOUNG } from "./customs.js";
import { NEXT_TO } from "./road.js";
import { STORY } from "./discover.js";
import { onHeir } from "./registry.js";

tables(PLACES, TOWNS, LAND, BY_LAND, AIR, LANDS, SIGN, HOME, VILLAGE_ART, VSHORT, LAND_POP, INST_SEED, VILLAGE_JUTSU, FEAST, YOUNG, STORY);
customTables(INST_SEED, FEAST, YOUNG); neighbors(NEXT_TO); mapOf(MAP_POS); seatsOf(KAGE_LINE);
onHeir("the world that somebody made", (old, nc) => { if (old.madeWorld) nc.madeWorld = old.madeWorld; if (old.risen) nc.risen = JSON.parse(JSON.stringify(old.risen)); if (old.simMode && !nc.simMode) nc.simMode = old.simMode; });
