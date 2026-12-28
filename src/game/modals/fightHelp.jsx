/* How a fight works, in the words that the battle uses. Opened with the "?" in a battle (screens/tactics.jsx and screens/battle.jsx) and from the Guide.
   Every entry says one thing. Whoever adds a rule that people have to know adds a line here */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { Modal } from "../ui/pieces.jsx";
import { ReleaseWheel } from "../ui/releaseWheel.jsx";
import { basic } from "../core/affinity.js";

const FIELD = [
  ["Your Turn", "You can move once and act once, in any order. The blue tiles are the ones that you can reach. After that you choose which way you face, and end the turn. The faces at the top show whose turn is next. Whoever is faster has more turns."],
  ["Direction and Height", "A hit from behind is harder, and nobody can dodge it. From a higher tile you hit better. Water slows you down, and trees and walls stop what is thrown."],
], DUEL = [
  ["Your Turn", "You choose one action in every turn. What your opponent is about to do is shown above them, as far as you can read them."],
  ["Distance", "Close, medium or long range. Fists and blades need close range. Many techniques work from further away."],
], BOTH = [
  ["Composure", "How calm somebody stays. Every hit wears it down. When it is gone, that person loses a turn and takes a third more damage. A guard brings a good part of it back, and Focus a little."],
  ["Damage", "The number beside your target is what a hit usually does. A real hit is a little harder or softer, and a critical hit does about one and a half times as much."],
  ["Bleeding and Poison", "They hurt in every turn until they stop. A healing technique or an antidote ends them at once."],
  ["Chakra", "Techniques cost chakra. Fists, blades and thrown weapons do not. A little comes back in every turn, and Focus brings back much more."],
  ["Releases", "Fire beats Wind, Wind beats Lightning, Lightning beats Earth, Earth beats Water, and Water beats Fire. The button of a technique says whether it beats the release of your opponent, or is weak against it."],
  ["Guard", "Until your next turn you take less than half of the damage. It does not help against illusions, and on the field it only protects the front and the sides."],
  ["What They Plan", "Press somebody to see who they are, what they can do, and what they are about to do. How much you see depends on your Intellect, your eyes and your senses."],
  ["Illusions", "Whoever is caught in one can break free, and a hard hit wakes people up as well. A guard does not help."],
  ["Words Beside a Name", "Soaked, Marked, Poisoned and the others are effects that last for some turns. Point at the word, or press it, and you see what it does."],
  ["Leaving", "Withdraw ends the fight, and you have lost it. On the field it is easier at the edge. Surrender costs you money and standing, and some opponents do not accept it."],
];
export function fightHelpModal(game) {
  const { modal, setModal, bt, c, accent } = game; if (modal !== "fighthelp") return null; const field = !bt || !!bt.grid, mine = c ? basic(c.natures) : [];
  return <Modal wide title="HOW A FIGHT WORKS" accent={accent} onClose={() => setModal(null)}>
    <div className="fh" data-fighthelp><div className="fh-w"><ReleaseWheel picks={mine} label="Which release beats which" /><p style={{ color: T.dim }}>An arrow points at the release that is beaten.{mine.length ? " Yours are lit." : ""}</p></div>
      <dl>{(field ? FIELD : DUEL).concat(BOTH).map(([t, d]) => <div key={t} style={{ borderColor: T.line }}><dt style={{ color: T.text, fontFamily: SERIF }}>{t}</dt><dd style={{ color: T.soft }}>{d}</dd></div>)}</dl></div>
  </Modal>;
}
