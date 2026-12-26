World.kick = o => (o.h <= 1.1 && (o.t === 'c' ? o.r : o.t === 's' ? 9 : Math.max(o.hx, o.hz)) <= .30 && !o.keep);
const trem = n => { const t = performance.now() / 1000; return Math.sin(t * 71 + n * 2.1) * .62 + Math.sin(t * 113 + n * 4.7) * .38; };
// ================================ the box's light ================================
// it starts above whatever stands over the box, so you only ever see it against the sky: never inside a room, never through a wall. [x, z, the top of the house there], measured on the finished map
const BOXSKY = [[-12, 41.1, 16.9], [-29, 35.9, 8.9], [30, -21.1, 5.4], [9, -41.1, 22.7], [20.2, 22.5, 8.9], [-45.1, -35.4, 17.7], [-29, -1.1, 8.9]];
View.boxBeam = function (x, y, z, t) { const top = BOXSKY.find(q => hypot(q[0] - x, q[1] - z) < 1); if (top) y = Math.max(y, top[2]); const R = this.R, e = this.cam.eye, d = hypot(x - e[0], z - e[2]), w = clamp(d * .0062, .10, .62), k = (.92 + .08 * Math.sin(t * 1.7)) * smooth(1.5, 9, d) + .25; R.part(x, y + 70, z, w * 4.2, 1, .58, .15, .46 * Math.min(1, k), 0, 140, 0, 1); R.part(x, y + 70, z, w, 1, .86, .50, .80 * Math.min(1, k), 0, 140, 0, 1); };
