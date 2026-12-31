/* Whoever leads the village. The Kage's office is their own: nobody gives them orders there, sends them to a front, or asks them to wait for an answer.
     leads(c)     this person is Kage now, or leads the clan in the age before the villages
     free(c)      nobody gives this person orders: whoever leads the village, whoever has stepped down from it and sits with the elders, and whoever rules the country
     noDesk(c)    why this person gets no work from a village, or nothing
     own(c, t)    a line of this life in the right words: "the Kage's office" is "your office". Every line of the log and every scene passes through here (ShinobiLife.jsx, systems/scenes.js)
   What does not happen to them at all is marked where it is written: kage: false on a scene or a moment, unlessKage(...) for the small lines of the year (data/lines/years.js). */
export const leads = (c) => !!c && (c.rank || 0) >= 6 && !c.rogue && !c.retired;
export const free = (c) => !!c && (!!c.daimyoSeat || (!c.rogue && ((c.rank || 0) >= 6 || !!c.retired)));
/* this person rules the country of that village: whatever its daimyo does there, they have to do it themselves */
export const lordOf = (c, vid) => !!c && !!c.daimyoSeat && c.daimyoSeat.vid === vid;
export const noDesk = (c) => (c && c.daimyoSeat ? "You rule the country. The villages send people for you, and nobody sends you" : "");
const OWN = [[/\b([Tt])he Kage's office\b(?! of\b| in\b)/g, (m, t) => (t === "T" ? "Your office" : "your office")]];
export const own = (c, t) => (typeof t === "string" && leads(c) ? OWN.reduce((s, [a, b]) => s.replace(a, b), t) : t);
