import { dk, lt, lum, mix, oval, smooth } from "./paper.js";

/* Somebody who holds a newborn. It lies in the crook of one arm, wrapped in a blanket, with its face turned to them. It sleeps, and it is as small as it would be: its head is half as large as theirs.
     holding(o)   the part of a pose for drawLook (ui/figures.js) that has to do with it. o: { skin, hair, cloth, trim: the edge of the blanket, breath: 0 to 1 } */
export const holding = (o) => ({ arms: "cradle", held: (k) => {
  const { F, I, bar, near, sw, mid } = k, w = sw / 0.108, b = (o.breath || 0) * 0.0035, soft = near({ flat: 1 });
  /* the head: where it lies, and how far it leans */ const hx = 0.05 * w, hy = mid - 0.071, r = 0.5, C = Math.cos(r), S = Math.sin(r), at = (l) => l.map(([x, y, c]) => [hx + x * C - y * S, hy + x * S + y * C, c]);
  const cloth = o.cloth, dark = dk(cloth, 0.1), skin = o.skin, hair = o.hair;
  /* the blanket behind the head, the head, and what little hair there is */
  F(at(smooth([[-0.07, 0.045], [-0.079, -0.012], [-0.05, -0.071], [0.006, -0.088], [0.06, -0.066], [0.08, -0.008], [0.066, 0.05], [0, 0.075]])), dark);
  F(at(smooth([[-0.055, -0.004], [-0.046, -0.044], [0, -0.062], [0.046, -0.044], [0.055, -0.004], [0.043, 0.036], [0.012, 0.055], [-0.02, 0.054], [-0.046, 0.034]])), skin, near());
  I(at(smooth([[-0.049, -0.022], [-0.043, -0.05], [0, -0.066], [0.043, -0.05], [0.049, -0.022], [0.03, -0.042], [0.012, -0.034], [-0.004, -0.045], [-0.024, -0.036]])), hair);
  /* asleep: the lids are two lines, a little lower than the middle, because the face is small and the forehead is high */
  /* on dark skin a line has to be nearly black, and a little wider, to be seen */ const dim = lum(skin) < 0.34, line = dim ? "#140a0c" : dk(mix(skin, "#4a2a26", 0.72), 0.12), lw = dim ? 1.35 : 1; [-1, 1].forEach((m) => bar(at([[m * 0.012, 0.006], [m * 0.024, 0.0115], [m * 0.037, 0.005]]), [0.0032 * lw, 0.0056 * lw, 0.0032 * lw], line));
  [-1, 1].forEach((m) => I(at(oval(m * 0.034, 0.022, 0.011, 0.008)), mix(skin, "#e0685c", 0.3), { plain: 1 })); bar(at([[-0.0035, 0.0165], [0.0035, 0.0165]]), 0.004, dk(skin, 0.17)); bar(at([[-0.007, 0.0315], [0, 0.0325], [0.006, 0.031]]), 0.0038, line);
  /* the hand that carries it from below, and then the blanket: it goes from under the chin to the feet, and one corner lies over the other */
  k.arm(1, mid + 0.03);
  const W = (l) => l.map(([x, y, c]) => [x * w, mid + y - b, c]);
  F(W(smooth([[0.108, -0.028], [0.066, -0.018], [0.016, -0.046], [-0.014, -0.068], [-0.066, -0.048], [-0.108, -0.008], [-0.126, 0.042], [-0.112, 0.084], [-0.056, 0.104], [0.026, 0.09], [0.096, 0.05], [0.118, 0.008]])), cloth);
  F(W(smooth([[0.108, -0.026], [0.064, -0.014], [0.018, -0.04], [-0.012, 0.008], [-0.058, 0.06], [-0.078, 0.105], [0.022, 0.091], [0.094, 0.051], [0.118, 0.01]])), lt(cloth, 0.22), soft);
  bar(W([[0.018, -0.04], [-0.012, 0.008], [-0.058, 0.06], [-0.078, 0.105]]), [0.006, 0.0095, 0.006], o.trim); bar(W([[-0.066, -0.026], [-0.086, 0.006], [-0.09, 0.03]]), [0.002, 0.006, 0.002], dk(cloth, 0.16)); bar(W([[-0.036, -0.034], [-0.056, 0.004]]), [0.002, 0.005, 0.002], dk(cloth, 0.13));
  k.arm(0, mid - 0.034);
} });
