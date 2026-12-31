/* How large things are in a room. The measure is somebody who is grown and stands in front of it: TALL of the height of the picture. Whoever draws a room and whoever stands in it (next/life.jsx) take it from here, so that a cup never gets as large as a head again.
     thing(w, h)   the size that furniture is drawn with: 0.29 of it is one meter. A low table is 0.14 of it high, a cushion 0.26 wide, a cup 0.05 */
export const TALL = 0.42;
/* how tall a child is, next to somebody who is grown */
export const tallAt = (age) => [0.32, 0.45, 0.52, 0.57, 0.61, 0.65, 0.68, 0.72, 0.76, 0.79, 0.82, 0.86, 0.9, 0.94, 0.97][age] || 1;
export const thing = (w, h) => Math.min(h, w * 0.56) * TALL * 1.38;
