/* What a body does when it is serious: arms, feet and how far it leans. Used by the large moments (ui/signature.js, ui/moves.js).
     ACTS[name] = { arm: (m, i, b) => [elbow, hand], feet: [back, front], bend: how far the knees go forward, tip: how far the body leans, crouch: how much lower the hips are, knee: [back, front] as [x, height] }
   m: -1 for the back arm, 1 for the front one; b: { sw, hw, sh, mid, hip }, the measures of this body. actOf(name) is a pose for drawLook */
const A = (back, front) => (m, i, b) => (i ? front : back)(b);
export const ACTS = {
  /* somebody who strikes */
  gather: { arm: (m, i, b) => [[m * b.sw * 1.85, b.mid + 0.0], [m * b.sw * 1.5, b.hip - 0.045]], feet: [-0.18, 0.16], bend: 0.03, crouch: 0.045, tip: 0.12 },
  thrust: { arm: A((b) => [[-b.sw * 1.9, b.mid - 0.02], [-b.sw * 0.95, b.hip - 0.05]], (b) => [[b.sw * 2.15, b.sh + 0.075], [b.sw * 3.7, b.sh + 0.045]]), feet: [-0.24, 0.2], bend: 0.045, crouch: 0.055, tip: 0.13 },
  slash: { arm: A((b) => [[-b.sw * 2.0, b.sh + 0.06], [-b.sw * 3.0, b.sh + 0.0]], (b) => [[b.sw * 2.25, b.mid - 0.05], [b.sw * 3.35, b.mid + 0.07]]), feet: [-0.25, 0.21], bend: 0.05, crouch: 0.07, tip: 0.18 },
  raise: { arm: A((b) => [[-b.sw * 1.7, b.mid + 0.01], [-b.sw * 1.35, b.hip - 0.02]], (b) => [[b.sw * 1.8, b.sh - 0.055], [b.sw * 2.5, b.sh - 0.215]]), feet: [-0.12, 0.12], bend: 0, tip: -0.04 },
  lift: { arm: (m, i, b) => [[m * b.sw * 1.9, b.sh - 0.04], [m * b.sw * 1.75, b.sh - 0.24]], feet: [-0.14, 0.14], bend: 0.02, tip: 0 },
  spread: { arm: (m, i, b) => [[m * b.sw * 2.1, b.sh + 0.09], [m * b.sw * 3.2, b.sh + 0.0]], feet: [-0.13, 0.13], bend: 0, tip: -0.05 },
  /* in front of somebody: one arm out toward whatever is coming, the other one keeps them back */
  shield: { arm: A((b) => [[-b.sw * 1.75, b.mid - 0.01], [-b.sw * 2.3, b.hip + 0.0]], (b) => [[b.sw * 2.1, b.sh + 0.1], [b.sw * 3.2, b.sh + 0.03]]), feet: [-0.17, 0.17], bend: 0.02, crouch: 0.02, tip: -0.03 },
  slam: { arm: (m, i, b) => [[b.sw * (1.7 + m * 0.4), b.mid + 0.05], [b.sw * (2.3 + m * 0.5), b.hip + 0.13]], feet: [-0.24, 0.1], knee: [[-0.06, 0.05], [0.13, 0.2]], crouch: 0.17, tip: 0.5 },
  mouth: { arm: A((b) => [[-b.sw * 1.8, b.mid + 0.0], [-b.sw * 1.1, b.hip - 0.03]], (b) => [[b.sw * 1.9, b.sh + 0.16], [b.sw * 0.95, b.sh - 0.055]]), feet: [-0.17, 0.14], bend: 0.03, tip: 0.1 },
  draw: { arm: A((b) => [[-b.sw * 1.5, b.mid + 0.05], [-b.hw * 0.9, b.hip - 0.03]], (b) => [[b.sw * 1.2, b.mid + 0.05], [-b.hw * 0.5, b.hip - 0.045]]), feet: [-0.24, 0.19], bend: 0.05, crouch: 0.07, tip: 0.2 },
  /* somebody who is struck, or knows that they will be */
  brace: { arm: (m, i, b) => [[m * b.sw * 1.5 + 0.02, b.sh + 0.1], [m * b.sw * 0.62 + 0.06, b.sh - 0.075 + (i ? 0.03 : 0)]], feet: [-0.18, 0.09], bend: -0.01, tip: -0.13 },
  recoil: { arm: (m, i, b) => [[m * b.sw * 1.8 + 0.02, b.mid + 0.01], [m * b.sw * 1.7 + 0.05, b.sh + 0.06]], feet: [-0.2, 0.07], bend: -0.02, tip: -0.17 },
  flung: { arm: (m, i, b) => [[m * b.sw * 1.5 + 0.1, b.sh + 0.03], [m * b.sw * 1.6 + 0.24, b.sh - 0.06]], feet: [0.02, 0.24], bend: 0.09, tip: -0.42 },
  reach: { arm: A((b) => [[-b.sw * 1.7, b.sh + 0.05], [-b.sw * 1.35, b.sh - 0.17]], (b) => [[b.sw * 1.6, b.sh - 0.08], [b.sw * 1.3, b.sh - 0.27]]), feet: [-0.09, 0.05], bend: 0.02, tip: -0.12 },
  /* held fast by something, and fighting against it */
  strain: { arm: (m, i, b) => [[m * b.sw * 1.5, b.mid + 0.02], [m * b.sw * 1.15 + 0.03, b.hip + 0.05]], feet: [-0.2, 0.1], bend: 0.03, tip: 0.24, crouch: 0.03 },
  /* it has hit them in the stomach, and they fold around it */
  folded: { arm: (m, i, b) => [[m * b.sw * 1.35 + 0.02, b.mid + 0.03], [b.sw * (0.4 + m * 0.5), b.mid + 0.08]], feet: [-0.13, 0.16], bend: 0.06, tip: 0.56, crouch: 0.08 },
  /* turned away, with both arms over the head */
  cover: { arm: (m, i, b) => [[m * b.sw * 1.7, b.sh - 0.03], [m * b.sw * 0.5 + 0.02, b.sh - 0.23]], feet: [-0.2, 0.06], bend: 0.02, tip: 0.3, crouch: 0.06 },
  bow: { arm: (m, i, b) => [[m * b.sw * 1.45, b.mid + 0.05], [m * b.sw * 0.7 + 0.09, b.hip + 0.02]], feet: [-0.23, 0.12], knee: [[-0.04, 0.03], [0.14, 0.19]], crouch: 0.2, tip: 0.26 },
  /* down from above, one fist on the ground */
  land: { arm: A((b) => [[-b.sw * 2.0, b.mid - 0.06], [-b.sw * 2.7, b.mid + 0.0]], (b) => [[b.sw * 1.75, b.mid + 0.04], [b.sw * 1.75, b.hip + 0.16]]), feet: [-0.27, 0.12], knee: [[-0.08, 0.035], [0.15, 0.2]], crouch: 0.2, tip: 0.22 },
  hurt: { arm: A((b) => [[-b.sw * 1.6, b.mid + 0.06], [-b.sw * 1.7, b.hip + 0.13]], (b) => [[b.sw * 1.5, b.mid + 0.05], [b.sw * 0.1, b.mid + 0.07]]), feet: [-0.22, 0.12], knee: [[-0.04, 0.03], [0.15, 0.18]], crouch: 0.2, tip: 0.3 },
  bound: { arm: (m, i, b) => [[m * b.sw * 1.16, b.mid + 0.02], [m * b.sw * 0.94, b.hip + 0.0]], feet: [-0.05, 0.05], tip: -0.08 },
  /* a newborn in the crook of one arm, and the other hand on it (ui/newborn.js) */
  cradle: { arm: A((b) => [[-b.sw * 1.4, b.mid + 0.05], [b.sw * 0.12, b.mid + 0.052]], (b) => [[b.sw * 1.46, b.mid + 0.02], [-b.sw * 0.62, b.mid + 0.118]]) },
  /* everyday things, for the opening films (ui/filmScene.js) */
  give: { arm: A((b) => [[-b.sw * 1.3, b.mid + 0.03], [-b.sw * 0.9, b.hip + 0.0]], (b) => [[b.sw * 1.75, b.mid + 0.03], [b.sw * 2.75, b.mid - 0.02]]) },
  give2: { arm: (m, i, b) => [[b.sw * (1.2 + m * 0.5), b.mid + 0.04], [b.sw * (2.2 + m * 0.35), b.mid - 0.02]] },
  put: { arm: (m, i, b) => [[b.sw * (0.9 + m * 0.55), b.mid + 0.05], [b.sw * (2.0 + m * 0.3), b.hip - 0.02]] },
  flute: { arm: (m, i, b) => (i ? [[b.sw * 1.4, b.mid + 0.02], [0.03, b.sh + 0.185]] : [[-b.sw * 1.36, b.mid - 0.0], [0.004, b.sh + 0.095]]) },
  promise: { arm: A((b) => [[-b.sw * 1.28, b.mid + 0.03], [-b.sw * 1.2, b.hip + 0.03]], (b) => [[b.sw * 1.7, b.sh + 0.12], [b.sw * 1.55, b.sh - 0.09]]) },
  point: { arm: A((b) => [[-b.sw * 1.95, b.mid + 0.02], [-b.sw * 0.9, b.hip - 0.03]], (b) => [[b.sw * 2.0, b.sh + 0.03], [b.sw * 3.2, b.sh - 0.1]]) },
  drumA: { arm: A((b) => [[-b.sw * 0.2, b.sh + 0.0], [b.sw * 1.3, b.sh - 0.2]], (b) => [[b.sw * 1.9, b.mid - 0.01], [b.sw * 2.9, b.mid - 0.03]]) },
  drumB: { arm: A((b) => [[-b.sw * 0.4, b.mid - 0.02], [b.sw * 1.9, b.mid - 0.03]], (b) => [[b.sw * 1.9, b.sh + 0.02], [b.sw * 2.3, b.sh - 0.2]]) },
  chain: { arm: (m, i, b) => [[m * b.sw * 1.9, b.mid - 0.02], [m * b.sw * 2.9, b.mid + 0.03]] },
  pull: { arm: A((b) => [[b.sw * 0.3, b.mid + 0.02], [-b.sw * 1.2, b.mid - 0.02]], (b) => [[b.sw * 1.3, b.mid + 0.04], [-b.sw * 0.6, b.mid - 0.01]]) },
  /* getting ready for a fight (ui/readied.js). b.q: how far the blade is out, 0 to 1. The hand is on the weapon before anybody has moved */
  overback: { arm: A((b) => [[-b.sw * 1.34, b.mid + 0.02], [-b.sw * 1.3, b.hip + 0.03]], (b) => [[b.sw * 2.1, b.sh + 0.05 - 0.03 * b.q], [0.166 + 0.066 * b.q, b.sh - 0.078 - 0.088 * b.q]]), feet: [-0.12, 0.12] },
  /* the sheath in one hand and the grip in the other, in front of the chest */
  parting: { arm: A((b) => [[-b.sw * 1.75, b.mid - 0.02], [-b.sw * (0.75 + 0.35 * b.q), b.sh + 0.15 + 0.02 * b.q]], (b) => [[b.sw * 1.85, b.mid - 0.04], [b.sw * (0.75 + 0.75 * b.q), b.sh + 0.118 - 0.03 * b.q]]), feet: [-0.16, 0.14], crouch: 0.02 },
  /* one hand, and the blade points at the ground */
  lowblade: { arm: A((b) => [[-b.sw * 1.5, b.mid + 0.02], [-b.sw * 1.5, b.hip + 0.01]], (b) => [[b.sw * 1.75, b.mid - 0.01], [b.sw * 2.05, b.hip - 0.035]]), feet: [-0.13, 0.15], bend: 0.01 },
  /* both hands, and the blade is between them and the other one */
  guard2: { arm: A((b) => [[-b.sw * 0.95, b.mid + 0.03], [b.sw * 0.66, b.mid + 0.098]], (b) => [[b.sw * 1.8, b.mid + 0.02], [b.sw * 1.12, b.mid + 0.062]]), feet: [-0.22, 0.17], bend: 0.04, crouch: 0.045, tip: 0.05 },
  kunaiup: { arm: A((b) => [[-b.sw * 1.45, b.mid + 0.01], [-b.sw * 0.1, b.mid + 0.02]], (b) => [[b.sw * 2.0, b.sh + 0.125], [b.sw * 1.3, b.sh + 0.012]]), feet: [-0.2, 0.15], bend: 0.03, crouch: 0.035, tip: 0.05 },
  /* The calm of somebody who does not have to hurry. Nothing in it is needed for the fight, and that is why it is worse than a guard */
  onshoulder: { arm: A((b) => [[-b.sw * 1.6, b.mid + 0.055], [-b.hw * 1.12, b.hip + 0.004]], (b) => [[b.sw * 2.05, b.mid - 0.02], [b.sw * 1.02, b.sh + 0.13]]), feet: [-0.15, 0.13], tip: -0.02 },
  behindback: { arm: A((b) => [[-b.sw * 1.6, b.mid + 0.055], [-b.hw * 1.12, b.hip + 0.004]], (b) => [[b.sw * 1.85, b.mid + 0.01], [b.sw * 1.2, b.hip - 0.015]]), feet: [-0.15, 0.15], tip: 0.01 },
  dangling: { arm: A((b) => [[-b.sw * 1.6, b.mid + 0.055], [-b.hw * 1.12, b.hip + 0.004]], (b) => [[b.sw * 1.46, b.mid + 0.02], [b.sw * 1.72, b.hip + 0.02]]), feet: [-0.12, 0.14], tip: -0.02 },
  twofingers: { arm: A((b) => [[-b.sw * 1.42, b.mid + 0.03], [-b.hw * 0.5, b.hip - 0.03]], (b) => [[b.sw * 1.62, b.mid - 0.005], [b.sw * 0.36, b.sh + 0.085]]), feet: [-0.13, 0.13], tip: -0.01 },
  comeon: { arm: A((b) => [[-b.sw * 1.42, b.mid + 0.03], [-b.hw * 0.5, b.hip - 0.03]], (b) => [[b.sw * 1.85, b.mid - 0.005], [b.sw * 2.95, b.sh + 0.11]]), feet: [-0.2, 0.18], bend: 0.025, crouch: 0.02, tip: -0.03 },
  lowfan: { arm: A((b) => [[-b.sw * 1.42, b.mid + 0.03], [-b.hw * 0.5, b.hip - 0.03]], (b) => [[b.sw * 1.85, b.mid - 0.01], [b.sw * 2.5, b.hip - 0.05]]), feet: [-0.15, 0.15], tip: -0.02 },
  upright: { arm: A((b) => [[-b.sw * 1.6, b.mid + 0.055], [-b.hw * 1.12, b.hip + 0.004]], (b) => [[b.sw * 1.95, b.mid + 0.02], [b.sw * 2.1, b.mid - 0.06]]), feet: [-0.13, 0.12] },
  pocketed: { arm: (m, i, b) => [[m * b.sw * 1.6, b.mid + 0.055], [m * b.hw * 1.12, b.hip + 0.004]], feet: [-0.13, 0.14], tip: -0.03 },
  /* The sword is behind them, and nobody can see how long it is (waki-gamae) */
  waki: { arm: A((b) => [[-b.sw * 1.95, b.mid - 0.005], [-b.sw * 1.8, b.hip - 0.015]], (b) => [[b.sw * 0.95, b.mid + 0.05], [-b.sw * 1.15, b.hip - 0.035]]), feet: [-0.26, 0.21], bend: 0.05, crouch: 0.075, tip: 0.13 },
  /* upright next to the ear, ready to come down (hasso) */
  hasso: { arm: A((b) => [[-b.sw * 0.5, b.sh + 0.155], [b.sw * 0.98, b.sh + 0.14]], (b) => [[b.sw * 2.2, b.sh + 0.15], [b.sw * 1.3, b.sh + 0.075]]), feet: [-0.2, 0.17], bend: 0.03, crouch: 0.035, tip: -0.02 },
  /* the blade lies along the forearm, and points at whoever comes near */
  reverse: { arm: A((b) => [[-b.sw * 1.55, b.mid + 0.01], [-b.sw * 1.95, b.hip - 0.04]], (b) => [[b.sw * 2.35, b.sh + 0.1], [b.sw * 0.72, b.sh + 0.075]]), feet: [-0.25, 0.19], bend: 0.045, crouch: 0.065, tip: 0.1 },
  /* low on a roof or on a branch, one hand on the ground */
  perch: { arm: A((b) => [[-b.sw * 1.7, b.mid + 0.0], [-b.sw * 0.7, b.hip - 0.03]], (b) => [[b.sw * 1.5, b.mid + 0.05], [b.sw * 1.35, b.hip + 0.15]]), feet: [-0.2, 0.14], knee: [[-0.1, 0.12], [0.17, 0.21]], crouch: 0.2, tip: 0.24 },
  /* running at us, with both arms behind them */
  swept: { arm: (m, i, b) => [[m * b.sw * 1.62 - 0.012, b.sh + 0.115], [m * b.sw * 2.35 - 0.05, b.hip - 0.075 + (i ? 0.03 : 0)]], feet: [-0.3, 0.12], knee: [[-0.12, 0.13], [0.13, 0.17]], crouch: 0.15, tip: 0.3 },
  handsign: { arm: (m, i, b) => [[m * b.sw * 1.34, b.mid + 0.0], [0.014 + m * 0.013, b.sh + 0.135 - (i ? 0.012 : 0)]], feet: [-0.16, 0.14], bend: 0.02, crouch: 0.02 },
  onehand: { arm: A((b) => [[-b.sw * 1.3, b.mid + 0.03], [-b.sw * 1.26, b.hip + 0.045]], (b) => [[b.sw * 1.36, b.mid + 0.01], [0.022, b.sh + 0.135]]), feet: [-0.11, 0.11] },
  fistsup: { arm: A((b) => [[-b.sw * 1.35, b.mid + 0.0], [b.sw * 0.1, b.sh + 0.075]], (b) => [[b.sw * 1.75, b.sh + 0.15], [b.sw * 1.62, b.sh + 0.0]]), feet: [-0.21, 0.17], bend: 0.04, crouch: 0.045, tip: 0.05 },
  palms: { arm: A((b) => [[-b.sw * 1.7, b.mid + 0.0], [-b.sw * 0.9, b.hip - 0.075]], (b) => [[b.sw * 1.9, b.sh + 0.11], [b.sw * 2.75, b.sh + 0.02]]), feet: [-0.22, 0.18], bend: 0.045, crouch: 0.05, tip: 0.03 },
  needles: { arm: A((b) => [[-b.sw * 1.45, b.mid + 0.01], [-b.sw * 0.3, b.mid + 0.035]], (b) => [[b.sw * 2.05, b.sh + 0.075], [b.sw * 1.72, b.sh - 0.075]]), feet: [-0.18, 0.14], bend: 0.02, crouch: 0.02 },
  /* one who has nothing left */
  slump: { arm: (m, i, b) => [[m * b.sw * 1.1 + 0.02, b.mid + 0.05], [m * b.sw * 1.0 + 0.05, b.hip + 0.07]], tip: 0.2, feet: [-0.07, 0.07] },
};
/* where the hand that does it is, from the feet, for somebody who is 1 tall */
export const HAND_AT = { gather: [0.2, -0.36], thrust: [0.38, -0.59], slash: [0.45, -0.38], raise: [0.24, -0.97], lift: [0, -1.02], spread: [0.34, -0.76], slam: [0.36, -0.02], mouth: [0.1, -0.77], draw: [0.02, -0.36], clasp: [0.03, -0.56], hang: [0.12, -0.4] };
export const actOf = (name) => { const a = ACTS[name]; return a ? { arms: name, feet: a.feet, bend: a.bend || 0, tip: a.tip || 0, crouch: a.crouch || 0, knee: a.knee } : { arms: name }; };
