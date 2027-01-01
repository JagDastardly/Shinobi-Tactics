/* The films about a tailed beast that are waiting to be seen (c.films9, filled by watch() in systems/jinchuriki.js): it breaks free, it is put into somebody, it has been found, it has been beaten.
     beastFilm(game)     the first of them, over everything else. Also after a death: what became of the beast is part of how a life ends
   Who is in them is ui/beastCast.js */
import React, { useMemo } from "react";
import { beastTime } from "../ui/beastShots.js";
import { beastCast } from "../ui/beastCast.js";
import { cloakTime } from "../ui/cloakShots.js";
import { FilmPage } from "../ui/filmPage.jsx";

function One({ game, X }) {
  const { c, commit } = game, o = useMemo(() => { try { return beastCast(c, X); } catch (e) { console.error("a film about a beast", e); return null; } }, []); // eslint-disable-line
  return <FilmPage o={o} sig={["beast", X.step || X.form, X.id, X.y, X.t].join()} wait={o ? (o.cut === "cloak" ? cloakTime(o) : beastTime(o)) : 0} say={{ top: X.top, t: X.t, l: X.l || [], go: X.go || "Go On" }} side={["sealed", "wakes"].includes(X.step)} data={{ beastfilm: X.step || X.form, beast: X.id }} onGo={() => commit((c2) => { c2.films9 = (c2.films9 || []).slice(1); if (!c2.films9.length) delete c2.films9; })} />;
}
export function beastFilm(game) {
  const { c, bt, screen, yearFlash } = game, X = c && (c.films9 || [])[0]; if (!X || bt || !["play", "dead"].includes(screen) || (screen === "play" && (yearFlash != null || c.last || game.film || game.cut || (c.alive === false)))) return null;
  return <One key={[X.step, X.id, X.y, X.t, c.films9.length].join()} game={game} X={X} />;
}
