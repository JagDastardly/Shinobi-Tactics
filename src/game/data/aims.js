/* Why there is a fight, for missions and jobs that end in one. A story that is not in here is a plain fight: bring down their leader.
     "title of an older story", or "id:step" of a mission from data/cases.js: [what you have to do, ...]. With more than one the year decides.
     k     hold | escape | protect | rescue, see QUESTS in tactics/field.js, or null for a plain fight
     n, g  a name, and m or f, for whoever it is about. kin: somebody of yours who was taken
     job   who that is
     say   what you are told when it begins      end   what happens when you have done it      done   what the log says afterward
     lost  what the log says if whoever you protect goes down */
export const AIMS = {
  "The Bridge Builder": [{ k: "protect", job: "the engineer you are escorting" }],
  "The Relief Convoy": [{ k: "hold", say: (n) => "The wagons need " + n + " turns to get through the ford. Keep the bandits away from them until then.", end: "The last wagon is through the ford. The bandits can see that there is nothing left to take here, and go.", done: "The bandits did not get past you until the last wagon was through the ford" }],
  "Supply Depot Sabotage": [{ k: "escape", say: () => "You have done what you came for, and the alarm has gone off. Get to the far edge of the field before more of them come.", end: "You are out. Behind you, the depot burns down.", done: "You got away while the depot burned down" }],
  "The Informant": [{ k: "rescue", job: "your informant" }, { k: "protect", job: "your informant" }],
  "The Envoy's Road": [{ k: "protect", job: "the envoy you are escorting" }],
  "The Ceasefire Courier": [{ k: "escape", say: () => "The proposal is in your coat, and you do not have to win this. Get to the far edge of the field.", end: "You are past them, and the proposal is still in your coat.", done: "You got past them with the proposal" }],
  /* crimes */
  "Convoy Robbery": [{ k: "escape", say: () => "The strongbox is on your back, and it is heavy. Get to the far edge of the field before anybody else comes.", end: "You are gone before the merchant has finished counting his guards.", done: "You got away with the strongbox" }, { k: null }],
  "Records House": [{ k: "escape", say: () => "You have the registry. Get to the far edge of the field with it.", end: "Nobody follows you further than the end of the street.", done: "You got away with the registry" }],
  "Forbidden Scroll": [{ k: "escape", say: () => "The scroll is on your back, and the hunter is standing between you and the way out. Get to the far edge of the field.", end: "You are past the hunter, and the scroll is still sealed.", done: "You got away with the scroll" }],
  /* missions that are settled by decisions, when a decision goes wrong */
  "bride:1": [{ k: "protect", g: "f", job: "the girl from the cart", lost: "The two men got hold of the girl and took her with them" }],
  "defector:1": [{ k: "escape", say: () => "The clerk's daughter is on your back. Get to the far edge of the field.", end: "You are over the wall with the girl, and nobody is following you.", done: "You got away with the clerk's daughter" }],
  "auction:1": [{ k: "escape", say: () => "You have the scroll. Get to the far edge of the field with it.", end: "You are out of the door, and thirty people in masks are blaming each other.", done: "You got away with the scroll" }],
  "body:2": [{ k: "escape", say: () => "He is on your back, and the border is behind the far edge of the field. Carry him there.", end: "You are over the border with him.", done: "You carried him over the border" }],
  "peace:2": [{ k: "hold", say: (n) => "The delegations need " + n + " turns to get away. Nobody may follow them until then.", end: "Both delegations are gone. The attackers have come for people who are not here anymore, and leave.", done: "You held them up until both delegations had gotten away" }],
  "student:2": [{ k: "protect", g: "m", job: "the student you were asked to find", lost: "The hunter-nin got to the student before you could stop it" }],
  "boy:1": [{ k: "escape", say: () => "The boy is on your back, and the border is behind the far edge of the field. Carry him there.", end: "You are over the border with the boy, and the patrol has to stay where it is.", done: "You carried the boy over the border" }],
  "marriagehy:1": [{ k: "protect", g: "f", job: "the heiress of the Hyuga", lost: "They got to the heiress and carried her over the wall. The guards caught them at the gate" }],
  "orphanage:1": [{ k: "hold", say: (n) => "The children need " + n + " turns to get out through the kitchen. Keep everybody else busy until then.", end: "The last child is out of the house. You follow them.", done: "You held them up until the children were out of the house" }],
  "takenroad:1": [{ k: "rescue", kin: 1, job: "who was taken from your house" }],
  "takenhouse:2": [{ k: "escape", kin: 1, say: (n, who) => who + " is on your back, and the border is behind the far edge of the field.", end: "You are over the border, and you do not put anybody down until you can see your own road.", done: "You got over the border together" }],
};
/* which of them it is this time. at: the story's title or "id:step", y: the year */
export const aimAt = (at, y) => { const l = AIMS[at]; if (!l) return null; const a = l[(y || 0) % l.length]; return a.k ? a : null; };
