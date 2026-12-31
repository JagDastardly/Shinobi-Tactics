/* A large moment tells whoever wants to know how far it is. Nobody has to listen: without the music (score/) this does nothing.
     listenIn(f)     f(o, keep) for every picture of a large moment that is drawn. o: what is drawn, with o.t in seconds. keep: the same object as long as it is the same film */
let ear = null;
export const listenIn = (f) => { ear = f; };
export function cue(o, keep) { if (!ear || o.still || o.quiet || !keep) return; try { ear(o, keep); } catch (e) { ear = null; console.error("music", e); } }
