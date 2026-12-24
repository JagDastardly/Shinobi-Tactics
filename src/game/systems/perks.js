/* What was bought for whoever is next. It runs after everything else about an heir is settled, so that money and
   standing are added to what they were left. The perks themselves are in data/gifts.js */
import { givePerks, hideProdigy } from "./nature.js";
import { onHeir } from "./registry.js";

onHeir("perks", (old, nc) => { nc.kin = nc.kin || {}; delete nc.kin.perks; if (Object.keys(old.bequest || {}).length) givePerks(nc, old.bequest); hideProdigy(nc); });
