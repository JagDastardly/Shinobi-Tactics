/* The eighth Gate has been opened, or the Reaper has been called, and the fight is over (c.last, systems/toll.js). What became of somebody is decided, and this is how they learn it.
   It lies over everything else, and it comes again until somebody has seen it: a life cannot go on around it */
import React, { useMemo } from "react";
import { likeOf } from "../core/where.js";
import { lastDone } from "../systems/toll.js";
import { FilmPage } from "../ui/filmPage.jsx";
import { lastWait } from "../ui/lastShots.js";
import { lastCast, lastSay } from "../ui/lastWho.js";

function Last({ game }) {
  const { c, commit } = game, X = c.last, o = useMemo(() => { try { return lastCast(c, X); } catch (e) { console.error("the last scene", e); return null; } }, []), say = useMemo(() => lastSay(c, X), []); // eslint-disable-line
  return <FilmPage o={o} like={likeOf(c, X.vid || c.village)} sig={"last" + X.y} wait={lastWait(o)} say={say} data={{ last: X.k, lives: X.lives ? 1 : 0 }} onGo={() => commit((c2, L) => lastDone(c2, L, game.die))} />;
}
export function lastOverlay(game) { const { c, bt, screen } = game; return c && c.last && !bt && screen === "play" && c.alive !== false ? <Last key={"last" + c.last.y + c.last.k} game={game} /> : null; }
