/* What has to be looked at when everything else of a year has happened. It is imported after all other systems that have a year */
import { ask, onYear } from "./registry.js";
onYear("the end of the year", (c, L) => { if (c.watching || c.alive === false) return; ask("oneLove", c, L); });
