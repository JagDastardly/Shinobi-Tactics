/* Every system that plugs into the year. Order matters only for which scene gets in first. */
import { INITIAL_SAVE } from "../core/save.js"; /* load order: keep this line first */
import { settle } from "../core/migrate.js";
import "../data/techniques.js"; /* after every other list of techniques */
import "./gradlaw.js";
import "./childhood.js";
import "./family.js";
import "./arcs.js";
import "./rival.js";
import "./heirlooms.js";
import "./craft.js";
import "./spoils.js";
import "./proving.js";
import "./nature.js";
import "./clan.js";
import "../clans/realm.js";
import "./clanfall.js";
import "./matches.js";
import "./raising.js";
import "./favours.js";
import "./omens.js";
import "./passives.js";
import "./masteries.js";
import "./nindo.js";
import "./temper.js";
import "./beaten.js";
import "./cell.js";
import "./party.js";
import "./cellScenes.js";
import "./feud.js";
import "./seals.js";
import "./invent.js";
import "./mangekyo.js";
import "./graft.js";
import "./byakugan.js";
import "./paths.js";
import "./destiny.js";
import "./fate.js";
import "./homecoming.js";
import "./falkor.js";
import "./teachers.js";
import "./sealing.js";
import "./losing.js";
import "./strength.js";
import "./youth.js";
import "./lookback.js";
import "./perks.js"; /* last: it adds to what the others leave an heir */

settle(INITIAL_SAVE); /* everything is loaded now */
