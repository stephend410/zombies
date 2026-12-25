// The patrol car in the first street: hit the trunk with your knife and it pops. Inside lies the only revolver in the game. Host and guests share the open lid.
const TKC = { x: 5.5, z: 36.6, a: .14 + Math.PI / 2, cost: 3000, ammo: 1500, ammo2: 2500, tag: 38001 };
// not enumerable on purpose: nothing that goes through the list of guns (box, wall racks, prizes) can ever pick it
Object.defineProperty(GUNS, 'patrol', { enumerable: false, configurable: true, writable: true, value: { name: 'Patrol .38', up: 'Night Shift', up2: 'Last Warning', up3: 'Dawn Verdict', cls: 'revolver', trunk: 1, mag: 6, res: 60, dmg: 620, rpm: 165, auto: 0, sp: .9, rec: 3.3, rl: 2.35, zoom: .74, mv: 1.02, pierce: 2, s: [260, .2, 1] } });
LVM.patrol = [1, 2.8, 6.5, 14]; Feel.GUN.revolver = [.82, .68, 150];
if (typeof FXAT !== 'undefined' && FXAT.g_dmr) FXAT.g_revolver = FXAT.g_dmr; Snd.MIX.g_revolver = [1, .42, 1, .03]; Object.assign(Snd.MIX, { tkclick: [.8, .05], tkpop: [1, .35, .8], tkbrass: [.7, .1], tkthump: [.9, .3, 1, .03] });
Object.assign(FX, {
  tkthump(s, t, at) { const o = at(.55, .3); s.tone(o, t, .16, 165, 1, 'sine', 42); s.noise(o, t, .07, 1500, .7, 'lowpass', 180); s.noise(o, t + .012, .10, 700, .5, 'bandpass', 260, 1.2); },
  tkclick(s, t, at) { const o = at(.30, .05); s.noise(o, t, .018, 4200, .8, 'bandpass', 2300, 6); s.tone(o, t, .02, 1650, .22, 'square', 800); s.noise(o, t + .042, .02, 2700, .5, 'bandpass', 1500, 5); },
  tkpop(s, t, at) { const o = at(.8, .4); s.noise(o, t, .05, 3400, 1, 'bandpass', 1200, 2); s.tone(o, t, .22, 196, .9, 'triangle', 92); s.tone(o, t, .34, 517, .26, 'triangle', 488); s.tone(o, t, .26, 811, .14, 'triangle', 770); s.noise(o, t + .06, .05, 2200, .6, 'bandpass', 900, 4); s.noise(o, t + .10, .34, 620, .32, 'bandpass', 1750, 9); s.tone(o, t + .40, .12, 150, .5, 'sine', 70); s.noise(o, t + .40, .05, 1500, .5, 'lowpass', 300); },
  tkbrass(s, t, at) { const o = at(.26, .15); for (let i = 0; i < 6; i++) { const d = i * .045 + Math.random() * .03; s.tone(o, t + d, .07, 3100 + Math.random() * 1500, .22, 'triangle', 2700); s.noise(o, t + d, .015, 5200, .25, 'bandpass', 3600, 6); } },
});
// ---- the revolver: worn blued steel and dark walnut, grip at the origin, barrel towards -Z ----
const TKG = { y: .0560, c: .0440, r: .0188, ch: .0116, z0: -.0195, z1: -.0610 };
function makePatrolGun(kit) {
  const T = gunTools({ ...kit, o: 'iron', m: 'none', u: 'none', g: 'std', col: null }), { m, mag, S2, B, DK, b, e, c, t, both, screw, guard, out } = T, K = MAT.gun, F = [.108, .116, .136], F2 = [.165, .172, .192], WD = [.190, .088, .042], WK = MAT.wood, { y, c: yc, r, ch, z0, z1 } = TKG, parts = {}, zm = -.186, fr = (p, w, x = 0, v = .0028, col = F) => e(p, w, col, K, v, m, x);
  // frame: the hump and hammer housing, the strap over the cylinder, the post that holds the barrel, the bar underneath
  fr([[-.0165, .018], [-.0165, .0660], [-.010, .0702], [.006, .0690], [.016, .0600], [.0285, .0470], [.0335, .0360], [.030, .0240], [.024, .0150]], .0172); m.lat(0, yc, -.0110, [[0, 0], [.0170, 0], [.0196, -.0022], [.0196, -.0062], [0, -.0062]], 30, F, K, 'z', 0, false);
  fr([[.008, .0665], [.008, .0700], [-.066, .0716], [-.072, .0690], [-.072, .0655], [-.060, .0640], [-.012, .0640]], .0140); fr([[-.0628, .0160], [-.0628, .0700], [-.0790, .0700], [-.0830, .0640], [-.0830, .0330], [-.0760, .0180]], .0158); fr([[-.078, .0170], [-.072, .0245], [.026, .0245], [.027, .0120], [-.020, .0105], [-.066, .0115]], .0158);
  T.groove(.0668, -.030, .0141, .0010, .046); for (let i = 0; i < 14; i++) b(0, .07125 - i * .00006, -.058 + i * .0044, .0078, .0007, .0016, DK, 0, 0); screw(.0205, .010, .0172, .0030); screw(.0165, -.052, .0158, .0024); screw(.0480, .016, .0172, .0026); T.marks(.0290, .0185, .0172, 5, 3, .0028); T.marks(.0420, -.0660, .0158, 4, 8, .0026);
  // side plate line, thumb latch, a maker's mark that is only a ring
  both(s => { m.rod([s * .0087, .0265, -.012], [s * .0087, .0265, .022], .0004, DK, 0, 4); m.rod([s * .0087, .0265, .022], [s * .0087, .0520, .021], .0004, DK, 0, 4); }); b(-.0102, .0480, -.0020, .0036, .0088, .0170, F2, K, .0016); for (let i = 0; i < 5; i++) b(-.0122, .0480, .0040 - i * .0026, .0008, .0078, .0011, DK, 0, 0); T.ring(0, 0, 0, .0001, .0001, F, K, 0, 3);
  // barrel, rib, the lug the rod locks into, front blade
  m.lat(0, y, -.0780, [[0, 0], [.0106, 0], [.0104, -.006], [.0092, -.012], [.0086, -.096], [.0090, -.1020], [.0088, -.1065], [.0072, -.1080], [.0052, -.1080], [.0050, -.100], [0, -.100]], 28, F, K, 'z', 0, false); m.cyl(0, y, zm + .0065, .0049, .001, DK, 0, 'z', 16); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.box(Math.cos(a) * .0050, y + Math.sin(a) * .0050, zm + .003, .0009, .0009, .006, F2, K, 0); }
  fr([[-.078, y + .006], [-.078, .0700], [-.174, .0680], [-.180, .0640], [-.180, y + .006]], .0072); for (let i = 0; i < 20; i++) b(0, .0702 - i * .000105, -.083 - i * .0044, .0050, .0006, .0016, DK, 0, 0); T.loft([[-.078, yc - .001, .0072, .0062], [-.084, yc - .001, .0074, .0066], [-.128, yc + .000, .0070, .0062], [-.136, yc + .003, .0058, .0040]], F, K); m.cyl(0, yc - .001, -.137, .0030, .004, S2, K, 'z', 12); both(s => b(s * .0070, yc - .001, -.106, .0012, .0040, .040, DK, 0, .0004));
  e([[-.1600, .0670], [-.1730, .0790], [-.1775, .0790], [-.1790, .0660]], .0032, F2, K, .0006); m.rod([0, .0752, -.1684], [0, .0787, -.1722], .0011, [1, .40, .08], 0, 7, .0011, .9); both(s => { b(s * .0050, .0745, .0020, .0042, .0092, .0052, F, K, .0008); m.ball(s * .0050, .0772, .0049, .0009, [.9, .85, .7], 0, 6, .8); }); b(0, .0712, .0020, .0140, .0030, .0056, F, K, .0008);
  guard(-.0350, .0150, .0320, F);
  // walnut grip, a flared foot, cut diamonds, a brass medallion and the steel strap down the back
  { const y0 = .0180, L = [[0, -.0165, .0275, .80], [-.012, -.0100, .0318, .94], [-.026, -.0050, .0338, 1.02], [-.042, .0005, .0385, 1.05], [-.060, .0055, .0465, 1.08], [-.078, .0085, .0560, 1.16], [-.094, .0100, .0625, 1.24], [-.103, .0120, .0640, 1.22], [-.108, .0165, .0610, 1.02]], w = .0268; T.loft(L.map(([Y, a, d, k]) => [(a + d) / 2, y0 + Y * .84, w * .5 * k, (d - a) / 2, 2.35, 1, -.10]), WD, WK, m, 24); const dk = WD.map(v => v * .40);
    both(s => { for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const q = i / 8, n = 1 - Math.abs(q - .5) * 1.1; if (Math.abs(j - 2) / 2.3 > n) continue; const Y = y0 - .030 - i * .0047, sw = lerp(1.035, 1.12, q); m.box(s * (w * .5 * sw - .0002), Y, .0150 + i * .0022 + j * .0052, .0010, .0030, .0030, dk, WK, 0); } m.cyl(s * w * .49, y0 - .0190, .0130, .0048, .0016, B, K, 'x', 16); m.cyl(s * w * .52, y0 - .0190, .0130, .0030, .0014, F2, K, 'x', 12); screw(y0 - .0720, .0350, w * 1.18, .0026); }); T.out.gp = [.002, .0170]; T.loft([[.0285, .0300, .0062, .0045], [.0325, .0050, .0060, .0030], [.0385, -.0230, .0060, .0024], [.0480, -.0430, .0060, .0024]].map(([z, Y, a, h]) => [z, Y, a, h, 2.4, 1, -.1]), F, K, m, 12); }
  // the cylinder: six holes, six flutes, the ratchet at the back
  { const L = z0 - z1, N = 72, P = []; for (let j = 0; j < 4; j++) { const z = [z0, z0 - .013, z0 - .019, z1][j], d = [0, 0, .0036, .0036][j], R0 = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, u = Math.abs(((a / TAU * 6 + .5) % 1) - .5) * 2, f = d * Math.max(0, 1 - Math.pow((u - 0) / .42, 2)); const rr = r - f - (j === 0 || j === 3 ? .0004 : 0); R0.push([Math.cos(a + TAU / 12) * rr, yc + Math.sin(a + TAU / 12) * rr, z]); } P.push(R0); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N; mag.quad(P[j][i], P[j][k], P[j + 1][k], P[j + 1][i], F, K); } for (const [R0, z, s] of [[P[0], z0, 1], [P[3], z1, -1]]) for (let i = 0; i < N; i++) { const k = (i + 1) % N, C = [0, yc, z]; s > 0 ? mag.quad(C, R0[i], R0[k], C, F2, K) : mag.quad(C, R0[k], R0[i], C, F2, K); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12 + TAU / 12, X = Math.cos(a) * ch, Y = yc + Math.sin(a) * ch; mag.cyl(X, Y, z1 - .0002, .0050, .0010, DK, 0, 'z', 16); mag.cyl(X, Y, z0 + .0001, .0053, .0010, DK, 0, 'z', 16); const n = a + TAU / 12; mag.box(Math.cos(n) * (r - .0002), yc + Math.sin(n) * (r - .0002), z0 - .0085, .0028, .0028, .0042, DK, 0, .0006); } }
  const rnd6 = f => { for (let i = 0; i < 6; i++) { const a = (i + 1) / 6 * TAU; f(Math.cos(a) * ch, Math.sin(a) * ch); } }, cas = (q, x, Y, live) => { q.lat(x, Y, .0010, [[0, 0], [.0054, 0], [.0054, -.0013], [.0047, -.0018], [.0047, -.0290], [live ? .0044 : .0032, -.0290], [0, live ? -.0290 : -.004]], 12, B, K, 'z'); q.cyl(x, Y, .0014, .0021, .0009, S2, K, 'z', 9); if (live) q.lat(x, Y, -.0278, [[.0044, 0], [.0042, -.005], [.0030, -.0100], [0, -.0122]], 10, [.30, .30, .32], K, 'z'); };
  { const q = parts.arm = new Mesh(); q.cyl(0, yc, (z1 - .070) / 2 - .0005, .0052, .0100, F2, K, 'z', 14); q.ext([[-.0640, .0150], [-.0640, yc + .004], [-.0725, yc + .004], [-.0745, .0150]], -.0012, .0100, F, K, .0012); q.cyl(0, .0170, -.0400, .0040, .058, F2, K, 'z', 12); } // the arm it swings on
  { const q = parts.star = new Mesh(); q.cyl(0, yc, -.0990, .0024, .0650, S2, K, 'z', 12); q.cyl(0, yc, -.1300, .0036, .0060, S2, K, 'z', 12); q.cyl(0, yc, z0 + .0006, .0066, .0016, S2, K, 'z', 6); } // rod and star
  { const q = parts.ham = new Mesh(); q.ext([[.0010, .0560], [-.0030, .0660], [-.0010, .0695], [.0080, .0700], [.0185, .0722], [.0210, .0705], [.0145, .0660], [.0120, .0600], [.0130, .0540]], 0, .0066, F2, K, .0010); for (let i = 0; i < 5; i++) q.box(0, .0722 - i * .0005, .0180 - i * .0022, .0082, .0008, .0010, DK, 0, 0); out.hamP = [0, .0520, .0100]; }
  { const q = parts.shell = new Mesh(); rnd6((x, Y) => cas(q, x, Y, 1)); } { const q = parts.seeds = new Mesh(); cas(q, 0, 0, 0); }
  { const q = parts.seed = new Mesh(); q.lat(0, 0, .0175, [[0, 0], [.0155, 0], [.0172, -.0020], [.0172, -.0130], [.0160, -.0145], [0, -.0145]], 26, [.020, .021, .024], MAT.gloss, 'z'); q.lat(0, 0, .0360, [[0, 0], [.0070, 0], [.0082, -.002], [.0082, -.0150], [.0060, -.0185], [0, -.0185]], 18, [.060, .062, .066], K, 'z'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.box(Math.cos(a) * .0082, Math.sin(a) * .0082, .0270, .0014, .0014, .0120, DK, 0, 0); } }
  Object.assign(out, { sight: .0792, mz: [0, y, zm - .004], lh: [-.022, -.046, .012], rh: [0, -.02, .02], crane: [-.0050, .0170, 0], drum: [0, yc, 0], wheel: tkWheel, wheelH: tkHand });
  return { m, mag, slide: new Mesh(), parts, ...out, kit };
}
// ---- moving parts, drawn by arms.js ----
const TKLP = [-.020, .057, .000, 1.0, -.16, -.40]; // how the open gun is held while the rounds go in
const TKLH = [-.012, -.055, .076, -.90, .50, .10];
const TKR = { rod: [.235, .275, .30, .345], in: [.575, .665], off: [.715, .775] };
function tkWheel(D, { m, pt, drM, S, f, on, w, P }) {
  const { X, E, piv } = View.arms.kit, yc = TKG.c, cap = 6, k = P.fireT, turn = on ? 0 : (cap - w.mag - 1 + smooth(-.02, .11, k)) * TAU / 6, C = X(drM, E([0, yc, 0, 0, 0, turn]), E([0, -yc, 0]));
  D(m.mag, C); D(pt.arm, drM); const r = TKR.rod, st = on ? .019 * (smooth(r[0], r[1], f) - smooth(r[2], r[3], f)) : 0; D(pt.star, st ? X(drM, E([0, 0, st])) : drM);
  D(pt.ham, piv(m.hamP, 0, on || k > .3 ? 0 : k < .035 ? 0 : -.0 - .62 * smooth(.05, .10, k) * (1 - smooth(.13, .22, k)), 0));
  const at = X(C, E([0, yc, TKG.z0])); if (!on) { D(pt.shell, at); return; }
  if (f < r[0]) D(pt.shell, at); else if (f < .52) { const u = (f - r[1]) * P.rlT; for (let i = 0; i < 6; i++) { const a = (i + 1) / 6 * TAU, x = Math.cos(a) * TKG.ch, y = Math.sin(a) * TKG.ch, h = hash2(i, 4, 7), g = hash2(i, 9, 2); if (u < 0) D(pt.seeds, X(at, E([x, y, st]))); else if (u < .5) { const v = Math.max(0, u - .02 - h * .03); D(pt.seeds, X(at, E([x * (1 + v * 5) - v * .10, y * (1 + v * 4) - 2.6 * v * v, st + v * (.55 + g * .3) + v * v * 1.1, (h - .5) * v * 14, v * (6 + g * 8), 0]))); } } }
  // the speed loader: rides in the hand, seats, lets go
  const q = tkLoad({ m, drM, f }); if (f > .44 && f < TKR.off[0]) { D(pt.shell, X(q, E([0, 0, 0]))); D(pt.seed, q); } else if (f >= TKR.off[0]) { D(pt.shell, at); const v = (f - TKR.off[0]) * P.rlT; if (v < .55) { const o = X(at, E([-.02 * v - v * v * .6, -3.4 * v * v, .10 * v + .05 * v, v * 3, v * 7, .30])); D(pt.seed, o); } }
}
function tkLoad({ m, drM, f }) { const { X, E, mix } = View.arms.kit, at = X(drM, E([0, TKG.c, TKG.z0])), a = smooth(.50, TKR.in[0], f), b = smooth(...TKR.in, f), tw = smooth(.675, .705, f) * .3, P = View.arms.tkP; const near = X(at, E([-.004 * (1 - b), .003 * (1 - b), .046 * (1 - b), 0, .10 * (1 - b), 0])); if (a >= 1 || !P) return X(near, tw ? E([0, 0, 0, 0, 0, 0]) : E([0, 0, 0])); return mix(X(P, E([.004, .030, -.020, 0, .5, 0])), near, a); }
function tkHand(k, { m, drM, pouch, f, on }) {
  const { X, E, palm, fist } = View.arms.kit; View.arms.tkP = pouch; const c = TKG.c;
  if (k === 'drum') { const p = M.pt(drM, -.012, c + .004, -.040); return [palm([p[0] - .030, p[1] + .004, p[2] + .030], -.75, .40, -1.35), 1]; }
  if (k === 'rod') { const r = TKR.rod, st = .019 * (smooth(r[0], r[1], f) - smooth(r[2], r[3], f)), p = M.pt(drM, 0, c, -.136 + st); return [palm([p[0] - .012, p[1] - .018, p[2] - .012], -.20, 1.10, -.30), 1]; }
  if (k === 'load') { const q = tkLoad({ m, drM, f: Math.min(f, TKR.off[0]) }); const p = M.pt(q, 0, 0, .026); return [palm([p[0] + TKLH[0], p[1] + TKLH[1], p[2] + TKLH[2]], TKLH[3], TKLH[4], TKLH[5]), 1]; }
  return null;
}
{ const A = View.arms.kit, H = View.hn; A.KIND.patrol = 'wheel'; H.low.id.patrol = 1; Object.assign(H.fit.HOLD, { rod: ['cup', 1], load: ['pinch', 1] }); const Z = [0, 0, 0, 0, 0, 0];
  A.RL.wheel = () => ({ pose: [[0, Z], [.10, [-.050, .060, .040, .34, .24, -.26]], [.17, [-.052, .062, .040, .36, .30, -.30]], [.225, [-.050, .070, .050, .34, .92, -.16]], [.27, [-.050, .062, .050, .34, .95, -.16]], [.36, [-.050, .070, .050, .34, .88, -.16]], [.50, TKLP], [.655, TKLP], [.675, TKLP.map((v, i) => v - (i === 1 ? .007 : 0))], [.71, TKLP], [.79, [-.040, .060, .030, .45, .05, -.28]], [.86, [-.040, .050, .030, .26, .10, -.16]], [.89, [-.034, .052, .030, .22, .12, -.08]], [1, Z]],
    drum: [[.085, 0], [.15, .88], [.80, .88], [.87, 0]], lh: [[0, 'rest'], [.075, 'drum'], [.155, 'drum'], [.225, 'rod'], [.335, 'rod'], [.43, 'pouch'], [.50, 'pouch'], [.575, 'load'], [.73, 'load'], [.795, 'drum'], [.88, 'drum'], [1, 'rest']], snd: [[.085, 'a_latch'], [.145, 'mag1'], [.24, 'a_scrape'], [.40, 'tkbrass'], [.64, 'mag2'], [.69, 'tkclick'], [.86, 'a_shut']] }); }
// ---- the trunk ----
const TK = {
  open: 0, t: 0, F: (x, z) => { const c = Math.cos(TKC.a), s = Math.sin(TKC.a); return [TKC.x + c * x + s * z, TKC.z - s * x + c * z]; },
  // where somebody stands, seen from the car: x across, z towards the back
  L: P => { const c = Math.cos(TKC.a), s = Math.sin(TKC.a), x = P.x - TKC.x, z = P.z - TKC.z; return [c * x - s * z, s * x + c * z]; },
  off: () => { const P = G.P, [x, z] = TK.F(0, 1.74); return Math.abs(angd(P.yaw, Math.atan2(-(x - P.x), -(z - P.z)))); },
  // how far you are from the back end of the car, or 9 when you can't touch it from there
  d(P) { if (P.y > 1.6) return 9; const [x, z] = this.L(P); return z < 1.05 ? 9 : hypot(Math.max(0, Math.abs(x) - .87), Math.max(0, z - 2.12)); },
  pop(by) { if (this.open) return; this.open = 1; this.t = 0; const [x, z] = this.F(0, 2.05); Snd.play('tkpop', x, z); for (let i = 0; i < 22; i++) { const [X, Z] = this.F(rnd(-.35, .35), 2.06), [dx, dz] = this.F(rnd(-1.6, 1.6), rnd(.6, 3.2)); G.parts.push({ k: 1, x: X, y: .93, z: Z, s: rnd(.008, .014), c: [1, .74, .34], a: 1, t: 0, l: rnd(.25, .7), vx: dx - TKC.x, vy: rnd(1, 4.2), vz: dz - TKC.z, g: 11, st: .035 }); } for (let i = 0; i < 6; i++) G.dust(x + rnd(-.4, .4), .9, z + rnd(-.3, .3), .5); G.lights.push({ x, y: 1.2, z, r: 5, c: [2.2, 1.4, .5], t: 0, l: .16 });
    if (by === Net.me) { G.shake = Math.max(G.shake, .22); Feel.rum && Feel.rum(.7, .5, 130); } },
};
function tkMeshes(R) {
  const W = [.15, .148, .14], S = [.035, .032, .030], lid = new Mesh(), box = new Mesh(), N = [.055, .054, .052];
  lid.ext([[0, 0], [.10, .003], [.62, -.055], [.645, -.075], [.640, -.095], [.610, -.075], [.10, -.018], [0, -.016]], 0, 1.445, W, MAT.rust, .005); for (const [x, z, w, d, r] of [[.20, .47, .34, .12, .10], [-.10, .52, .22, .08, -.16], [.05, .30, .16, .09, .35]]) lid.add(new Mesh().box(0, 0, 0, w, .006, d, S, MAT.rust, .003), M.trs(M.id(), x, .0035 - (z - .10) * .1115, z, r, .1115, 0)); // knocked about: scorched dents
  for (let i = 0; i < 7; i++) { const z = .42 + hash2(i, 2, 5) * .16, x = -.3 + hash2(i, 8, 1) * .6; lid.add(new Mesh().box(0, 0, 0, .10 + hash2(i, 1, 1) * .12, .002, .005, [.42, .42, .40], MAT.metal, 0), M.trs(M.id(), x, .0075 - (z - .10) * .1115, z, (hash2(i, 5, 5) - .5) * 1.6, .1115, 0)); } lid.cyl(.0, -.082, .648, .017, .012, [.40, .39, .36], MAT.metal, 'z', 16); lid.box(0, -.082, .655, .004, .014, .002, [.01, .01, .01], 0, 0);
  for (const s of [-1, 1]) { lid.add(new Mesh().box(0, 0, 0, .05, .02, .50, N, MAT.metal, .004), M.trs(M.id(), s * .52, -.045, .33, 0, .10, 0)); lid.add(new Mesh().box(0, 0, 0, .04, .018, .60, N, MAT.metal, .004), M.trs(M.id(), s * .24, -.045, .33, s * .62, .10, 0)); lid.rod([s * .66, -.02, .02], [s * .68, -.17, .06], .009, N, MAT.metal, 6); } lid.box(0, -.068, .575, .10, .03, .04, [.16, .16, .16], MAT.metal, .004);
  // inside: bare metal, a mat, a wool cloth, a lamp, and what an officer keeps back there
  const y = .645; box.quad([-.70, y + .004, 2.02], [.70, y + .004, 2.02], [.70, y + .004, 1.41], [-.70, y + .004, 1.41], [.05, .049, .047], MAT.plain); for (const s of [-1, 1]) { const a = [s * .722, y, 1.41], b = [s * .722, y, 2.02], c = [s * .722, .925, 2.02], d = [s * .722, .985, 1.41]; s > 0 ? box.quad(a, b, c, d, N, MAT.metal) : box.quad(b, a, d, c, N, MAT.metal); } box.box(0, .815, 1.408, 1.44, .34, .012, N, MAT.metal, .002); for (let k = 0; k < 6; k++) box.box(-.6 + k * .24, .80, 1.417, .03, .30, .012, N.map(v => v * .7), MAT.metal, .003);
  { const nx = 22, nz = 14, x0 = -.27, x1 = .25, a = 1.475, b = 1.835, H = (i, j) => { const u = i / nx, v = j / nz, e = Math.min(u, 1 - u, v, 1 - v), k = hash2(i >> 1, j >> 1, 9); return y + .010 + smooth(0, .12, e) * .006 + Math.sin(u * 9 + v * 5) * .0035 + Math.sin(u * 21 - v * 13) * .0022 + (e < .1 ? k * .010 : 0); }, P = (i, j) => [lerp(x0, x1, i / nx) + Math.sin(j * .9) * .006, H(i, j), lerp(a, b, j / nz) + Math.sin(i * .7) * .008]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const s = (j === 2 || j === 11) ? 1.7 : 1; box.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), [.20 * s, .225 * s, .26 * s], MAT.cloth); } }
  box.box(.42, y + .033, 1.60, .125, .056, .085, [.20, .165, .10], MAT.cloth, .004); box.box(.42, y + .0625, 1.60, .110, .003, .070, [.27, .23, .15], MAT.cloth, 0); for (let k = 0; k < 5; k++) { const x = .33 + k * .035, z = 1.735 + (k % 2) * .03; box.lat(x, y + .010, z, [[.0054, 0], [.0047, -.002], [.0047, -.029], [.0040, -.034], [0, -.041]], 10, [.52, .37, .17], MAT.metal, k % 2 ? 'x' : 'z'); }
  box.rod([-.60, y + .020, 1.50], [-.38, y + .020, 1.92], .011, [.20, .20, .21], MAT.metal, 8); box.rod([-.60, y + .020, 1.50], [-.64, y + .06, 1.47], .011, [.20, .20, .21], MAT.metal, 8); box.cyl(-.375, y + .020, 1.93, .018, .03, [.20, .20, .21], MAT.metal, 'z', 10); box.lat(.57, y + .012, 1.86, [[.060, 0], [.075, .006], [.075, .018], [.060, .022]], 20, [.32, .05, .03], MAT.gloss, 'y');
  box.box(0, .955, 1.432, .16, .034, .030, [.10, .10, .10], MAT.metal, .004); box.box(0, .952, 1.449, .13, .020, .006, [1, .84, .58], 0, .002, 1);
  const g = makePatrolGun({}), gun = new Mesh(); for (const q of [g.m, g.mag, g.parts.arm, g.parts.star, g.parts.ham]) { for (let i = 2; i < q.e.length; i += 3) { if (q.e[i] === .5) q.e[i] = .71; if (q.e[i - 2] === MAT.gun) { q.e[i - 2] = MAT.plain; q.c[i - 2] *= .55; q.c[i - 1] *= .60; q.c[i] *= .72; } } gun.add(q); } // matt steel: down there it would only mirror the street lamps and look like gold
  return { lid: R.mesh(lid), box: R.mesh(box), gun: R.mesh(gun) };
}
{ const l0 = View.load, q0 = View.quest, s0 = G.start, st0 = G.stab, n0 = G.near, f0 = G.fire, mg0 = G.magOf, wo = G.wOut, wi = G.wIn, h0 = Net.handle, rl0 = G.reload;
  View.load = function* (R, mk) { yield* l0.call(this, R, mk); yield 'Locking the trunk'; this.guns.patrol = this.gunMesh('patrol'); this.tkM = tkMeshes(R); };
  View.quest = function (dt, t) {
    q0.call(this, dt, t); const M0 = this.tkM, e = this.cam.eye; if (!M0) return; const d = hypot(TKC.x - e[0], TKC.z - e[2]); if (d > 60) return; if (TK.open && G.mode === 'play') TK.t += dt || 0; const R = this.R, B = M.trs(M.id(), TKC.x, 0, TKC.z, TKC.a, 0, 0, TKC.s || 1), u = TK.t, k = TK.open ? smooth(0, .26, u) * 1.14 - .14 * smooth(.24, .42, u) + (u < 1.4 ? Math.sin((u - .4) * 16) * .03 * Math.max(0, 1 - u / 1.4) * (u > .4 ? 1 : 0) : 0) : 0;
    R.draw(M0.lid, M.mul(M.id(), B, M.trs(M.id(), 0, 1.004, 1.392, TK.open ? 0 : .006, -1.22 * k + (TK.open ? 0 : -.012), TK.open ? .03 * k : 0))); if (!TK.open || d > 34) return;
    R.draw(M0.box, B); R.draw(M0.gun, M.mul(M.id(), B, M.trs(M.id(), .055, .645 + .040, 1.665, Math.PI / 2 - .16, 0, -Math.PI / 2 + .04, 1.22))); const [x, z] = TK.F(0, 1.62), g = smooth(.05, .5, u); if (d < 26) R.light(x, .99, z, 2.0, .85 * g, .76 * g, .60 * g);
  };
  Object.assign(G, {
    start() { TK.open = 0; TK.t = 0; s0.call(this); },
    stab() { st0.call(this); if (!TK.open && TK.d(this.P) < 1.35 && TK.off() < .85) { TK.pop(Net.me); Net.ev('tkopen', 1); } },
    tkCost() { const w = this.P.guns.find(w => w.id === 'patrol'); return w ? (w.up ? TKC.ammo2 : TKC.ammo) : TKC.cost; },
    near() {
      let n = n0.call(this); const P = this.P; if (n && n.k === 'kiln' && n.sub && P.guns[P.cur].id === 'patrol') n = { ...n, sub: n.sub.replace('bigger magazine', 'faster reload') }; if ((n && (n.k === 'revive' || n.k === 'board')) || P.down || P.dead) return n; const d = TK.d(P); if (d > 1.7) return n; const a = TK.off(); if (a > .75 || (n && a > .35)) return n;
      if (!TK.open) return d < 1.35 ? { k: 'tk', txt: 'Dented trunk', sub: 'Hit it with your knife', done: 1 } : n; if (TK.t < .5) return n; const w = P.guns.find(w => w.id === 'patrol');
      return { k: 'tk', txt: w ? 'Ammo for ' + this.nameOf(w) : GUNS.patrol.name, sub: w ? '' : 'A strong six-shot revolver', cost: this.tkCost(), act: () => this.tkBuy() };
    },
    tkBuy() { const P = this.P, w = P.guns.find(w => w.id === 'patrol'); if (w) { w.res = this.resOf(w); w.mag = this.magOf(w); Snd.play('mag2'); } else { this.give('patrol'); this.msg = { a: GUNS.patrol.name, b: 'Six shots. Make them count', t: 2.6 }; } },
    magOf(w) { return w.id === 'patrol' ? 6 : mg0.call(this, w); }, // six holes, whatever the level: upgrades hit harder and reload faster
    reload(w, g) { rl0.call(this, w, g); const P = this.P; if (w.id === 'patrol' && P.rlw === w && P.rl === g.rl && w.up) P.rl = P.rlT = g.rl * [1, .9, .82, .72][w.up]; },
    fire(w, g, free) { f0.call(this, w, g, free); if (w.id === 'patrol') { Snd.play('tkthump'); this.later(.10, () => Snd.play('tkclick')); } },
    wOut() { const o = wo.call(this); if (TK.open) o.push(TKC.tag); return o; },
    wIn(w) { wi.call(this, w); if (Array.isArray(w) && !TK.open && this.t > 1.5 && w.includes(TKC.tag)) { TK.open = 1; TK.t = 9; } },
  });
  Net.handle = function (q, k, d) { if (k === 'tkopen') { if (this.playing) TK.pop(q.id); return; } h0.call(this, q, k, d); };
}
