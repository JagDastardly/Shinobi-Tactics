/* What this device has shown lately, so that the next life begins with something else. It is only a courtesy: without it everything works, and nothing in a life depends on it.
     lately(what)       the ids that came last, the oldest first      shown(what, id)   it has been on the screen now */
const KEY = "shinobiLife.lately.v1", KEEP = 26;
const all = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
export const lately = (what) => { const l = all()[what]; return Array.isArray(l) ? l : []; };
export function shown(what, id) { try { const o = all(); o[what] = lately(what).filter((x) => x !== id).concat(id).slice(-KEEP); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* a private window: then it can repeat itself */ } }
