// Silent Night: an old log cabin a rich family lives in, on Christmas Eve. This file is the plan of the place: rooms, walls, stairs, doors, windows, machines, and how people, bullets and the dead move through it.
// Walls here are thin (they run along the lines between squares), and the upstairs is a second floor over part of the ground floor. The great hall is open to the roof.
const GX = 96, GZ = 116, OX = -48, OZ = -60, LO = 1.5, HI = 5.8;
const YD = 1.2, WD = -.6, CY = -2.4, TOPC = 9.4, HQF = 7.6, STZ = 0, YARD = 'the Front Yard'; // yard, the woods (the hill drops behind the house), cellar floor, upstairs ceiling
const AREAS = ['The Front Yard', 'The Porch', 'The Great Hall', 'The Dining Hall', 'The Kitchen', 'The Library', 'The Mud Room', 'The Garage', 'The Cellar', 'The Gallery', 'The Master Bedroom', 'The Gift Room', 'The Playroom', 'The Attic Store', 'The Balcony', 'The Rooftop', 'The Back Deck', 'The Woods', 'The Side Path', 'The Drive'];
// the same by name, so nobody has to count. Use these, never a bare number
const AR = { yard: 0, porch: 1, hall: 2, dining: 3, kitchen: 4, library: 5, mud: 6, garage: 7, cellar: 8, gallery: 9, master: 10, gift: 11, play: 12, attic: 13, balcony: 14, roof: 15, deck: 16, woods: 17, side: 18, drive: 19 };
// what is on the ground (and below it). x0,z0,x1,z1,area. The first one that names a square wins
const STR = [-3, 9, 3, 19], CLS = [-30, 7, -23, 10], BLK = [-40, -6, -37, 2], DKS = [-4, -10, 4, -6], POND = [-8, -28, 7.4, 5.6], VOID = [-8, 9, 8, 30]; // the grand stairs, cellar stairs, the way up from the cellar to the woods, the deck's steps, the pond, the open middle of the great hall
const RECTS = [[-9, 30, 9, 33, 1], [-11, 6, 11, 30, 2], [-27, 17, -11, 28, 3], [-23, 3, -11, 17, 4], [11, 18, 22, 30, 5], [11, 8, 22, 18, 6], [22, 8, 38, 24, 7],
  [-45, 2, -30, 18, 8], [-30, 7, -23, 10, 8], [-40, -6, -37, 2, 8], [-4, -10, 4, -6, 16], [-15, -6, 15, 3, 16], [-11, 3, 11, 6, 16], [11, 3, 15, 8, 16],
  [-16, 30, 22, 50, 0], [22, 24, 40, 50, 19], [15, -6, 40, 8, 18]];
// the woods: clearings and the trails between them, everything else is thick trees. x0,z0,x1,z1,half width
const TRAIL = [[-9, -11, 9, -11, 5], [0, -14, -8, -24, 4], [-8, -28, -8, -28, 11.5], [9, -11, 22, -9, 3.4], [22, -9, 34, -9, 3.6], [20, -10, 24, -26, 3.4], [24, -31, 24, -31, 8.6], [0, -29, 24, -31, 3.2], [-9, -11, -30, -10, 3.4], [-37, -10.5, -31, -10.5, 4.4], [-32, -11, -30, -24, 3.2], [-30, -26, -30, -26, 6], [-29, -27, -12, -29, 3.2]];
const inTrail = (x, z) => { if (typeof WOODS !== 'undefined') return WOODS.in(x, z); if (z > -6 || z < -43 || x < -42 || x > 40) return false; for (const [a, b, c, d, r] of TRAIL) { const vx = c - a, vz = d - b, l = vx * vx + vz * vz, t = l ? Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / l)) : 0; if (Math.hypot(x - a - vx * t, z - b - vz * t) < r) return true; } return false; };
// what is upstairs
const UPR = [[-11, 6, 11, 9, 9], [-11, 9, -8, 27, 9], [8, 9, 11, 27, 9], [-23, 17, -11, 28, 10], [-23, 3, -11, 17, 11], [11, 18, 22, 30, 12], [11, 8, 22, 18, 13], [-11, 0, 11, 6, 14], [22, 8, 38, 24, 15]];
// ---- walls. ax: which way it runs, c: the line it stands on, u0..u1, floor, thickness, ex: which side is outside, holes [from, to, kind, door number or window]
// six things to buy open the house: the front door, the west rooms (dining hall and kitchen), the east rooms (library and mud room), the cellar, the heap on the grand stairs (all of upstairs) and the two garden gates. The power opens the rest
const DOORS = [ // pw: opens by itself with the power. rl: opens with the three rolls of wrapping paper. g: open together. st: the heap on the stairs. gap: boards over a hole in a railing
  { r: [-2, 29, 2, 30], cost: 750, a: [0, 2], ax: 'x', to: AREAS[2] },
  { r: [-11, 20, -10, 23], cost: 750, g: 'west', a: [2, 3], ax: 'z', to: AREAS[3] },
  { r: [-20, 16, -17, 17], cost: 750, g: 'west', a: [3, 4], ax: 'x', to: AREAS[4] },
  { r: [10, 21, 11, 24], cost: 750, g: 'east', a: [2, 5], ax: 'z', to: AREAS[5] },
  { r: [10, 11, 11, 14], cost: 750, g: 'east', a: [2, 6], ax: 'z', to: AREAS[6] },
  { r: [21, 12, 22, 15], cost: 1000, pw: 1, a: [6, 7], ax: 'z', to: AREAS[7] },
  { r: [-9, 6, -6, 7], cost: 1000, pw: 1, a: [2, 16], ax: 'x', to: AREAS[16] },
  { r: [21, 40, 22, 44], cost: 1000, g: 'out', a: [0, 19], ax: 'z', to: AREAS[19] },
  { r: [-23, 7, -22, 10], cost: 1000, a: [4, 8], ax: 'z', to: AREAS[8] },
  { r: [27, 23, 33, 24], cost: 1000, pw: 1, a: [7, 19], ax: 'x', to: AREAS[19] },
  { r: [-40, -6, -37, -5], cost: 1000, pw: 1, a: [8, 17], ax: 'x', to: AREAS[17] },
  { r: [15, 8, 18, 9], cost: 1000, pw: 1, a: [6, 18], ax: 'x', to: AREAS[18] },
  { r: [31, -6, 35, -5], cost: 1000, g: 'out', a: [18, 17], ax: 'x', to: AREAS[17] },
  { r: [-11, 20, -10, 23], cost: 1000, g: 'up', a: [9, 10], ax: 'z', to: AREAS[10], up: 1 },
  { r: [10, 21, 11, 24], cost: 1000, g: 'up', a: [9, 12], ax: 'z', to: AREAS[12], up: 1 },
  { r: [-11, 11, -10, 14], cost: 1000, pw: 1, rl: 1, a: [9, 11], ax: 'z', to: AREAS[11], up: 1 },
  { r: [-2, 6, 2, 7], cost: 1000, pw: 1, a: [9, 14], ax: 'x', to: AREAS[14], up: 1 },
  { r: [21, 13, 22, 16], cost: 1000, pw: 1, a: [13, 15], ax: 'z', to: AREAS[15], up: 1 },
  // new ones go at the end: saves, friends' games and DN count on the order. These stand on a line and have no wall round them (cabin_ways.js draws them)
  { r: [-3, 19, 3, 19], cost: 1000, g: 'up', st: 1, a: [2, 9], ax: 'x', to: AREAS[9] },
  { r: [-8, 12, -8, 14], cost: 500, gap: 1, a: [9, 2], ax: 'z', to: AREAS[2], up: 1 },
  { r: [8, 12, 8, 14], cost: 500, gap: 1, a: [9, 2], ax: 'z', to: AREAS[2], up: 1 },
  { r: [-9, 0, -7, 0], cost: 500, gap: 1, a: [14, 16], ax: 'x', to: AREAS[16], up: 1 },
  { r: [24, 8, 26, 8], cost: 500, gap: 1, a: [15, 18], ax: 'x', to: AREAS[18], up: 1 },
  { r: [15, -4, 15, -2], cost: 500, gap: 1, a: [16, 18], ax: 'z', to: AREAS[18] },
];
// where a railing has given way before anybody came: [x0, z0, x1, z1, floor, which way is down (x, z)]
const GAPS0 = [[-10, 27, -8, 27, HI, 0, 1], [8, 22, 8, 24, HI, -1, 0], [6, 0, 8, 0, HI, 0, -1], [15, 1, 15, 3, LO, 1, 0]];
const DN = { front: 0, dining: 1, kitchen: 2, library: 3, mud: 4, garage: 5, deck: 6, gate: 7, cellar: 8, gdoor: 9, hatch: 10, back: 11, side: 12, master: 13, play: 14, gift: 15, balcony: 16, roof: 17, stairs: 18 };
// kinds of hole: door, arch, win (boarded, the dead climb in), pane (tall glass nobody gets through)
const WALLS = [
  { ax: 'x', c: 30, u: [-11, 11], lv: 0, th: .5, ex: 1, h: [[-2, 2, 'door', 0], [-6.4, 0, 'win'], [6.4, 0, 'win']] },
  { ax: 'x', c: 6, u: [-11, 11], lv: 0, th: .5, ex: -1, h: [[-9, -6, 'door', 6], [0, 0, 'win'], [7.5, 0, 'win']] },
  { ax: 'z', c: -11, u: [3, 6], lv: 0, th: .5, ex: 1, h: [] },
  { ax: 'z', c: -11, u: [6, 28], lv: 0, th: .34, h: [[20, 23, 'door', 1]] },
  { ax: 'z', c: -11, u: [28, 30], lv: 0, th: .5, ex: -1, h: [] },
  { ax: 'z', c: 11, u: [6, 8], lv: 0, th: .5, ex: 1, h: [] },
  { ax: 'z', c: 11, u: [8, 30], lv: 0, th: .34, h: [[11, 14, 'door', 4], [21, 24, 'door', 3]] },
  { ax: 'x', c: 28, u: [-27, -11], lv: 0, th: .5, ex: 1, h: [[-23.6, 0, 'win'], [-16, 0, 'win']] },
  { ax: 'z', c: -27, u: [17, 28], lv: 0, th: .5, ex: -1, h: [[22.5, 0, 'win']] },
  { ax: 'x', c: 17, u: [-27, -23], lv: 0, th: .5, ex: -1, h: [] },
  { ax: 'x', c: 17, u: [-23, -11], lv: 0, th: .34, h: [[-20, -17, 'door', 2]] },
  { ax: 'x', c: 3, u: [-23, -11], lv: 0, th: .5, ex: -1, h: [[-19.4, 0, 'win'], [-13.6, 0, 'win']] },
  { ax: 'z', c: -23, u: [3, 17], lv: 0, th: .5, ex: -1, h: [[7, 10, 'door', 8], [13.5, 0, 'win']] },
  { ax: 'x', c: 30, u: [11, 22], lv: 0, th: .5, ex: 1, h: [[16.5, 0, 'win']] },
  { ax: 'z', c: 22, u: [24, 30], lv: 0, th: .5, ex: 1, h: [[27, 0, 'win']] },
  { ax: 'z', c: 22, u: [8, 24], lv: 0, th: .5, h: [[12, 15, 'door', 5]] },
  { ax: 'x', c: 18, u: [11, 22], lv: 0, th: .34, h: [] },
  { ax: 'x', c: 8, u: [11, 22], lv: 0, th: .5, ex: -1, h: [[15, 18, 'door', 11], [13, 0, 'win']] },
  { ax: 'x', c: 24, u: [22, 38], lv: 0, th: .5, ex: 1, h: [[27, 33, 'door', 9]] },
  { ax: 'x', c: 8, u: [22, 38], lv: 0, th: .5, ex: -1, h: [[26, 0, 'win'], [34, 0, 'win']] },
  { ax: 'z', c: 38, u: [8, 24], lv: 0, th: .5, ex: 1, h: [[16, 0, 'win']] },
  // upstairs
  { ax: 'x', c: 30, u: [-11, 11], lv: 1, th: .5, ex: 1, h: [[-6.5, -2.5, 'pane'], [-1.8, 1.8, 'pane'], [2.5, 6.5, 'pane']] },
  { ax: 'x', c: 6, u: [-11, 11], lv: 1, th: .5, ex: -1, h: [[-2, 2, 'door', 16], [-6.5, 0, 'win'], [6.5, 0, 'win']] },
  { ax: 'z', c: -11, u: [3, 6], lv: 1, th: .5, ex: 1, h: [] },
  { ax: 'z', c: -11, u: [6, 28], lv: 1, th: .34, h: [[11, 14, 'door', 15], [20, 23, 'door', 13]] },
  { ax: 'z', c: -11, u: [28, 30], lv: 1, th: .5, ex: -1, h: [] },
  { ax: 'z', c: 11, u: [6, 8], lv: 1, th: .5, ex: 1, h: [] },
  { ax: 'z', c: 11, u: [8, 30], lv: 1, th: .34, h: [[21, 24, 'door', 14]] },
  { ax: 'x', c: 28, u: [-23, -11], lv: 1, th: .5, ex: 1, h: [[-15, 0, 'win']] },
  { ax: 'z', c: -23, u: [3, 28], lv: 1, th: .5, ex: -1, h: [[9.5, 0, 'win'], [21.5, 0, 'win']] },
  { ax: 'x', c: 17, u: [-23, -11], lv: 1, th: .34, h: [] },
  { ax: 'x', c: 3, u: [-23, -11], lv: 1, th: .5, ex: -1, h: [[-20.8, 0, 'win']] },
  { ax: 'x', c: 30, u: [11, 22], lv: 1, th: .5, ex: 1, h: [[16.5, 0, 'win']] },
  { ax: 'z', c: 22, u: [24, 30], lv: 1, th: .5, ex: 1, h: [[27, 0, 'win']] },
  { ax: 'z', c: 22, u: [8, 24], lv: 1, th: .5, ex: 1, h: [[13, 16, 'door', 17]] },
  { ax: 'x', c: 18, u: [11, 22], lv: 1, th: .34, h: [[14, 17, 'arch']] },
  { ax: 'x', c: 8, u: [11, 22], lv: 1, th: .5, ex: -1, h: [[19.4, 0, 'win']] },
  // outdoors: fences with a gate in them, and the hatch at the top of the cellar's back steps
  { ax: 'z', c: 22, u: [30, 50], lv: 0, th: .24, fence: 1, y: [YD - .4, YD + 1.7], h: [[40, 44, 'door', 7]] },
  { ax: 'x', c: -6, u: [15, 40], lv: 0, th: .24, fence: 1, y: [WD - .6, YD + 1.5], h: [[31, 35, 'door', 12]] },
  { ax: 'x', c: -5, u: [-40, -37], lv: 0, th: .2, st: 1, y: [CY, 2.2], h: [[-40, -37, 'door', 10]] },
];
const FACE = { s: Math.PI, n: 0, e: -Math.PI / 2, w: Math.PI / 2 }; // f: the way a thing looks
// where the dead come over the fence: x, z on the fence line, and the way in (a, b points OUT, like a window)
const FENCES = [[-16, 37, -1, 0], [-16, 45, -1, 0], [-9, 50, 0, 1], [5, 50, 0, 1], [15, 50, 0, 1], [40, 32, 1, 0], [40, 42, 1, 0], [30, 50, 0, 1], [40, 1, 1, 0], [40, -4, 1, 0]];
// machines, wall guns and benches. up: upstairs. The first two crates are where the presents can start
const SPOTS = [
  { k: 'crate', x: -6.2, z: 26.2, f: 's' }, { k: 'crate', x: 20.2, z: 25.4, f: 'w' }, { k: 'crate', x: 13, z: 45, f: 'n' }, { k: 'crate', x: 36.6, z: 45, f: 'w' }, { k: 'crate', x: 12.7, z: 4.1, f: 'n' }, { k: 'crate', x: -16.4, z: -26, f: 'e' }, { k: 'crate', x: 28.6, z: -34, f: 'w' },
  { k: 'gum', x: -16.9, z: 11.5, f: 's' },
  { k: 'kiln', x: -14.6, z: 6.6, f: 's', up: 1 }, { k: 'shbench', x: 20.2, z: 8.75, f: 's' }, { k: 'wpbench', x: -1.4, z: -33.2, f: 's' },
  { k: 'soup', id: 'second', x: -7.8, z: 30.75, f: 's' }, { k: 'soup', id: 'broth', x: -26.3, z: 26.2, f: 'e' }, { k: 'soup', id: 'quick', x: 12.6, z: 18.65, f: 's' }, { k: 'soup', id: 'double', x: 37.3, z: 21, f: 'w' }, { k: 'soup', id: 'legs', x: -22.3, z: 26.2, f: 'e', up: 1 },
  { k: 'wall', id: 'longshore', x: 8.6, z: 30.35, f: 's' }, { k: 'wall', id: 'gaff', x: -4.2, z: 30.35, f: 's' }, { k: 'wall', id: 'stitcher', x: -14, z: 17.3, f: 's' }, { k: 'wall', id: 'switchback', x: 16.6, z: 17.7, f: 'n' }, { k: 'wall', id: 'backhand', x: 22.4, z: 20.4, f: 'e' }, { k: 'wall', id: 'barnacle', x: 13.4, z: 29.65, f: 'n', up: 1 }, { k: 'wall', id: 'gaff', x: 10.7, z: 17.4, f: 'w' },
  { k: 'power', x: -44.4, z: 10, f: 'e' }, { k: 'altar', n: 0, x: 21.1, z: 21.6, f: 'w' }, { k: 'altar', n: 1, x: -21.9, z: 18.4, f: 'e', up: 1 }, { k: 'altar', n: 2, x: 22.6, z: -36.2, f: 's' },
];
const FURN = [...FURN_IN, ...FURN_UP, ...FURN_OUT]; // cabin_furn_in.js, cabin_furn_up.js and cabin_furn_out.js
const OBST = FURN.filter(o => !o.up), UPS = FURN.filter(o => o.up);
const N8 = [1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1];
const WINW = .95, WINB = .72, WINT = 2.30, BOARDS = 5;
const INN = new Set([1, 2, 3, 4, 5, 6, 7, 16]); // these stand on the ground floor's boards

const World = {
  dh: new Float32Array(GX * GZ).fill(HI), // how high the upper floor hangs over each square: the same everywhere here
  N: GX * GZ, area: new Int8Array(GX * GZ).fill(-1), roof: new Uint8Array(GX * GZ), cl: new Float32Array(GX * GZ), block: new Uint8Array(GX * GZ), obs: new Uint8Array(GX * GZ), uobs: new Uint8Array(GX * GZ), deck: new Uint8Array(GX * GZ), uroof: new Uint8Array(GX * GZ), kind: new Uint8Array(GX * GZ), uar: new Int8Array(GX * GZ).fill(-1), wz: new Uint8Array(GX * GZ), top: new Float32Array(GX * GZ).fill(-9),
  solids: [], ups: UPS, rails: [], doorOpen: [], open: new Set([0, 1]), lights: [], signs: {}, spawns: [], wins: [], locks: [], jd: DOORS.length, spans: [], sp: [], eb: new Uint8Array(GX * GZ * 2),
  ci(x, z) { const i = Math.floor(x - OX), j = Math.floor(z - OZ); return i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i; },
  // how high the ground is. Two floors share the grid: pass a height to ask for whichever one you are standing on. Without a height it is the ground floor, except right at something that stands upstairs
  H(x, z, y) { const k = this.ci(x, z); if (k >= 0) { if (y !== undefined ? this.deck[k] && y > HI - .85 : this.upc && this.upc[k] && this.upAt(x, z)) return HI; const q = this.kind[k]; if (q === 2) return this.climbY(z); if (q === 3) return LO + (CY - LO) * clamp((CLS[2] - .15 - x) / (CLS[2] - CLS[0] - .3), 0, 1); if (q === 4) return CY; if (q === 5) return CY + (WD - CY) * clamp((BLK[3] - .15 - z) / (BLK[3] - BLK[1] - .3), 0, 1); if (q === 6) return WD + (LO - WD) * clamp((z - DKS[1] - .15) / (DKS[3] - DKS[1] - .3), 0, 1); } return this.H0(x, z); },
  // for things that are thrown: the upper floor only counts once you are really over it
  Hb(x, z, y) { const k = this.ci(x, z); return k >= 0 && this.deck[k] ? y > HI - .2 ? HI : this.H(x, z, 0) : this.H(x, z, 0); },
  upAt(x, z) { for (const q of this.upL) if (Math.abs(q[0] - x) < 1.25 && Math.abs(q[1] - z) < 1.25) return true; return false; },
  climbY(z) { return LO + (HI - LO) * clamp((STR[3] - .15 - z) / (STR[3] - STR[1] - .3), 0, 1); }, climbX() { return LO; },
  H0(x, z) { const k = this.ci(x, z); return k >= 0 && INN.has(this.area[k]) ? LO : this.snow(x, z); },
  dy(d) { return d.up ? HI : d.gap || d.st ? LO : this.H((d.r[0] + d.r[2]) / 2, (d.r[1] + d.r[3]) / 2, 0); }, // the floor a door stands on
  // the snow: flat in front, falling away behind the house down to the woods, with the pond's ice sunk in it
  snow(x, z) { const p = hypot((x - POND[0]) / POND[2], (z - POND[1]) / POND[3]), b = lerp(WD, YD, smooth(-8, 7.5, z)), w = b + .10 * Math.sin(x * .41 + 1.3) * Math.cos(z * .37 + .4) + .06 * Math.sin(x * .9 + z * .63), hx = Math.max(-27 - x, x - 38, 0), hz = Math.max(3 - z, z - 33, 0), e = clamp(Math.max(hx, hz) / 2, 0, 1); return lerp(WD - .22, lerp(b, w, e), smooth(.92, 1.35, p)); },
  steps(x, z) { return this.kind[this.ci(x, z)] > 0; },
  ceil(x, z, y) { const k = this.ci(x, z); return k < 0 ? 99 : this.deck[k] ? y < HI - .85 ? HI - .26 : this.uroof[k] ? TOPC : 99 : this.roof[k] ? this.cl[k] : 99; },
  node(x, z, y) { const k = this.ci(x, z); return k >= 0 && y !== undefined && this.deck[k] && y > HI - .85 ? k + this.N : k; },
  nh(n) { return n >= this.N ? HI : this.gh[n]; },
  sn(s) { const w = s.w !== undefined, c = this.ci(w ? s.ix : s.x, w ? s.iz : s.z); return s.up ? c + this.N : c; }, // the square a way in opens onto
  areaAt(x, z, y) { const k = this.ci(x, z); if (k < 0) return -1; return this.deck[k] && y > HI - .85 || this.kind[k] === 2 && y > 3 ? this.uar[k] < 0 ? AR.gallery : this.uar[k] : this.area[k]; },
  placeAt(x, z, y) { return AREAS[this.areaAt(x, z, y ?? 0)] || ''; },
  oD(o, x, z) { let dx = x - o.x, dz = z - o.z; if (o.t === 'c') { const l = hypot(dx, dz) || 1e-4; return [l - o.r, dx / l, dz / l]; } const c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; let nx, nz, d; const ax = Math.abs(lx) - o.hx, az = Math.abs(lz) - o.hz; if (ax > 0 || az > 0) { nx = Math.max(ax, 0) * Math.sign(lx); nz = Math.max(az, 0) * Math.sign(lz); d = hypot(nx, nz); nx /= d; nz /= d; } else if (ax > az) { d = ax; nx = Math.sign(lx) || 1; nz = 0; } else { d = az; nx = 0; nz = Math.sign(lz) || 1; } return [d, nx * c + nz * s, -nx * s + nz * c]; },
  solidCell(k) { return k < 0 || this.area[k] < 0; },
  walk(x, z) { const k = this.ci(x, z); return !this.solidCell(k) && !this.obs[k]; },
  // ---- the thin walls. A span is a box: x0,z0,x1,z1,y0,y1, d: its door (gone when that door is open), g: only stops bodies, not bullets (a window)
  on(s) { return s.d < 0 || !this.doorOpen[s.d]; },
  near(x, z, r, f) { const i0 = Math.max(0, Math.floor(x - OX - r)), i1 = Math.min(GX - 1, Math.floor(x - OX + r)), j0 = Math.max(0, Math.floor(z - OZ - r)), j1 = Math.min(GZ - 1, Math.floor(z - OZ + r)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const L = this.sp[j * GX + i]; if (L) for (const s of L) if (f(s)) return true; } return false; },
  hitW(x, y, z) { const L = this.sp[this.ci(x, z)]; if (L) for (const s of L) if (!s.g && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1 && this.on(s)) return true; return false; },
  shut(x, y, z) { const k = this.ci(x, z); if (k < 0) return true; if (this.deck[k] && y < HI && y > HI - .25) return true; return this.hitW(x, y, z); },
  // does the straight line between two points at this height run into a wall, or come closer to one than pad?
  wallLine(ax, az, bx, bz, y, pad = 0, bodies = 1) { const x0 = Math.min(ax, bx) - pad, x1 = Math.max(ax, bx) + pad, z0 = Math.min(az, bz) - pad, z1 = Math.max(az, bz) + pad, dx = bx - ax, dz = bz - az; for (const s of this.spans) { if (s.x1 < x0 || s.x0 > x1 || s.z1 < z0 || s.z0 > z1 || y < s.y0 || y > s.y1 || s.g && !bodies || !this.on(s)) continue; let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-6) { if (ax < s.x0 - pad || ax > s.x1 + pad) continue; } else { const a = (s.x0 - pad - ax) / dx, b = (s.x1 + pad - ax) / dx; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (Math.abs(dz) < 1e-6) { if (az < s.z0 - pad || az > s.z1 + pad) continue; } else { const a = (s.z0 - pad - az) / dz, b = (s.z1 + pad - az) / dz; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (t0 < t1) return true; } return false; },
  build() {
    const q5 = r => r[5] === undefined ? -2 : r[5], S = this.spans = [], E = this.edge = [new Int8Array(this.N * 2).fill(-1), new Int8Array(this.N * 2).fill(-1)]; // edge[floor][cell*2 + (0: its +x side, 1: its +z side)]: -1 open, -2 wall, 0.. the door in it
    const add = (w, u0, u1, y0, y1, d = -1, g = 0, t = w.th) => { if (u1 - u0 < .01) return; const X = w.ax === 'x', s = { x0: X ? u0 : w.c - t / 2, x1: X ? u1 : w.c + t / 2, z0: X ? w.c - t / 2 : u0, z1: X ? w.c + t / 2 : u1, y0, y1, d, g, lv: w.lv }; S.push(s); };
    const mark = (w, u0, u1, v) => { for (let u = Math.floor(u0); u < u1; u++) { const k = w.ax === 'x' ? this.ci(u + .5, w.c - .5) * 2 + 1 : this.ci(w.c - .5, u + .5) * 2; E[w.lv][k] = v; } };
    for (const w of WALLS) { const y0 = w.y ? w.y[0] : w.lv ? HI - .1 : LO - .6, y1 = w.y ? w.y[1] : w.lv ? TOPC + .6 : HI, f = w.y ? w.y[0] : w.lv ? HI : LO, H = w.h.slice().sort((a, b) => a[0] - b[0]); let u = w.u[0]; mark(w, w.u[0], w.u[1], -2);
      for (const h of H) { if (h[2] === 'win') { const c = h[0]; add(w, u, c - WINW, y0, y1); add(w, c - WINW, c + WINW, y0, f + WINB); add(w, c - WINW, c + WINW, f + WINT, y1); add(w, c - WINW, c + WINW, f + WINB, f + WINT, -1, 1); u = c + WINW; const s = w.ex, X = w.ax === 'x'; this.wins.push({ x: X ? c : w.c + s * w.th / 2, z: X ? w.c + s * w.th / 2 : c, y: f, a: X ? 0 : s, b: X ? s : 0, up: w.lv, wall: w }); }
        else if (h[2] === 'pane') continue;
        else { add(w, u, h[0], y0, y1); if (!w.st && !w.fence) add(w, h[0], h[1], f + 2.55, y1); if (h[2] === 'door') { add(w, h[0], h[1], w.st ? f - 1 : y0, w.st ? f + 5.4 : w.fence ? y1 : f + 2.56, h[3], 0, .16); DOORS[h[3]].w = w; DOORS[h[3]].o = h; } mark(w, h[0], h[1], h[2] === 'door' ? h[3] : -1); u = h[1]; } }
      add(w, u, w.u[1], y0, y1); }
    for (const [Y, x0, z0, x1, z1] of typeof FILLS === 'undefined' ? [] : FILLS) S.push({ x0, z0, x1, z1, y0: Y - .5, y1: Y + 1.9, d: -1, g: 1, lv: Y === HI ? 1 : 0, fl: 1 }); // the gaps between things along the walls (cabin_fills.js)
    this.sp = new Array(this.N); for (const s of S) for (let z = Math.floor(s.z0 - OZ); z <= Math.floor(s.z1 - OZ); z++) for (let x = Math.floor(s.x0 - OX); x <= Math.floor(s.x1 - OX); x++) if (x >= 0 && z >= 0 && x < GX && z < GZ) (this.sp[z * GX + x] ||= []).push(s);
    { const s = DN.stairs; for (const [y0, y1, g] of [[LO - .5, LO + 1.25, 0], [LO + 1.25, LO + 3.6, 1]]) S.push({ x0: -3, x1: 3, z0: 17.75, z1: 18.95, y0, y1, d: s, g, lv: 0 }); for (let x = -3; x < 3; x++) E[0][this.ci(x + .5, 18.5) * 2 + 1] = s; for (const q of S.slice(-2)) for (let x = -3; x < 3; x++) for (const z of [17, 18]) (this.sp[this.ci(x + .5, z + .5)] ||= []).push(q); } // the heap at the foot of the stairs
    // rails stop walking across an edge on either floor. One with boards over a hole counts as the door it is
    for (const r of this.rails) { const v = r[0] === r[2]; for (let u = v ? r[1] : r[0]; u < (v ? r[3] : r[2]); u++) { const k = v ? this.ci(r[0] - .5, u + .5) * 2 : this.ci(u + .5, r[1] - .5) * 2 + 1; for (const lv of r[4] === 'c' ? [0, 1] : r[4] === HI ? [1] : [0]) if (E[lv][k] === -1) E[lv][k] = q5(r); } }
  },
  // which of the eight ways out of a square are shut
  edges() { const E = this.edge, o = v => v === -1 || v >= 0 && this.doorOpen[v]; for (let lv = 0; lv < 2; lv++) { const e = E[lv], A = lv * this.N; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = j * GX + i, R = o(e[k * 2]), D = o(e[k * 2 + 1]), L = i ? o(e[(k - 1) * 2]) : false, U = j ? o(e[(k - GX) * 2 + 1]) : false, rd = i < GX - 1 && j < GZ - 1; let b = 0; if (!R) b |= 1; if (!L) b |= 2; if (!D) b |= 4; if (!U) b |= 8;
      // a diagonal needs all four sides round its corner open
      if (!(R && D && rd && o(e[(k + 1) * 2 + 1]) && o(e[(k + GX) * 2]))) b |= 16; if (!(R && U && i < GX - 1 && j && o(e[(k + 1 - GX) * 2 + 1]) && o(e[(k - GX) * 2]))) b |= 32; if (!(L && D && i && j < GZ - 1 && o(e[(k - 1) * 2 + 1]) && o(e[(k - 1 + GX) * 2]))) b |= 64; if (!(L && U && i && j && o(e[(k - 1 - GX) * 2 + 1]) && o(e[(k - 1 - GX) * 2]))) b |= 128; this.eb[k + A] = b; } } },
  // from square a (0..2N) in direction n to square m: shut? When you drop from the upper floor it is the upper floor's edge that counts
  shutE(a, m, n) { const N = this.N, u = a >= N || m >= N; return this.eb[a % N + (u ? N : 0)] >> n & 1; },
  // up or down through a ceiling? Then it is no way at all
  thru(a, b) { const N = this.N, u = a >= N, v = b >= N; return u !== v ? !!this.deck[u ? b : a] : !u && (this.deck[a] && this.nh(b) > HI - .85 || this.deck[b] && this.nh(a) > HI - .85); },
  // slide a circle out of walls, ledges and furniture
  push(p, r, y, rail) {
    const hy = y !== undefined, Y = hy ? y : LO; if (rail) for (const q of this.rails) { if (q[5] !== undefined && this.doorOpen[q[5]] || y < (q[4] === 'c' ? this.climbY(clamp(p.z, q[1], q[3])) - .35 : q[4]) - .6 || q[4] === LO && y > HI - 1) continue; const v = q[0] === q[2], a = v ? p.z : p.x, was = v ? rail.x - q[0] : rail.z - q[1], now = v ? p.x - q[0] : p.z - q[1], s = was < 0 ? -1 : 1; if (a < q[v ? 1 : 0] - .1 || a > q[v ? 3 : 2] + .1 || Math.abs(was) > 1.6 || now * s >= .26) continue; if (v) p.x = q[0] + s * .26; else p.z = q[1] + s * .26; }
    else if (hy) this.hold(p, y); // the dead and the rest of them are held by the same railings: nobody walks through a banister
    for (let it = 0; it < 4; it++) {
      const i0 = Math.floor(p.x - OX - r), i1 = Math.floor(p.x - OX + r), j0 = Math.floor(p.z - OZ - r), j1 = Math.floor(p.z - OZ + r);
      if (it < 3) for (const o of this.solids) { if (Math.abs(p.x - o.x) > 6 || Math.abs(p.z - o.z) > 6) continue; const b = this.H(o.x, o.z, 0); if (hy && (y > b + o.h - (o.h <= 1.6 ? rail ? .52 : .30 : .05) || y + 1.7 < b)) continue; if (rail && this.kick(o)) continue; const q = this.oD(o, p.x, p.z), post = rail && o.t === 'c' && o.r < .32, R = post ? Math.min(r, .3) : r; if (q[0] < R) { p.x += q[1] * (R - q[0]); p.z += q[2] * (R - q[0]); } }
      if (it < 3 && hy && y > HI - .3) for (const o of this.ups) { if (y > HI + o.h - (rail && o.h <= 1.6 ? .52 : 0) || rail && this.kick(o)) continue; const q = this.oD(o, p.x, p.z); if (q[0] < r) { p.x += q[1] * (r - q[0]); p.z += q[2] * (r - q[0]); } }
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i; if (!this.solidCell(k) && !(hy && this.gh[k] > y + .8 && this.H(clamp(p.x, i + OX + .01, i + OX + .99), clamp(p.z, j + OZ + .01, j + OZ + .99), y) > y + .8) && !(hy && this.kind[k] > 2 && this.cl[k] < y + .5)) continue; const x0 = i + OX, z0 = j + OZ; this.out(p, r, x0, z0, x0 + 1, z0 + 1); }
      let hit = 0; this.near(p.x, p.z, r + .25, s => { if (s.y1 > Y + .35 && s.y0 < Y + 1.6 && this.on(s) && this.out(p, r, s.x0, s.z0, s.x1, s.z1)) hit = 1; return false; }); if (!hit && it) break;
    }
  },
  hold(p, y) { for (const q of this.rails) { if (q[5] !== undefined && this.doorOpen[q[5]]) continue; const v = q[0] === q[2], a = v ? p.z : p.x, n = v ? p.x - q[0] : p.z - q[1]; if (Math.abs(n) >= .26 || a < q[v ? 1 : 0] || a > q[v ? 3 : 2]) continue; const c = q[4] === 'c', l = c ? this.climbY(clamp(p.z, q[1], q[3])) : q[4]; if (c ? y < l - .95 || y > l + .6 : Math.abs(y - l) > .12) continue; const s = n < 0 ? -.26 : .26; if (v) p.x = q[0] + s; else p.z = q[1] + s; } },
  // does the line between two spots on the same floor cross a railing?
  railLine(ax, az, bx, bz, y) { for (const q of this.rails) { if (q[5] !== undefined && this.doorOpen[q[5]]) continue; const v = q[0] === q[2], c = v ? q[0] : q[1], a = (v ? ax : az) - c, b = (v ? bx : bz) - c; if (a * b >= 0) continue; const t = a / (a - b), u = v ? az + (bz - az) * t : ax + (bx - ax) * t; if (u < q[v ? 1 : 0] - .1 || u > q[v ? 3 : 2] + .1) continue; const l = q[4] === 'c' ? this.climbY(clamp(u, q[1], q[3])) : q[4]; if (q[4] === 'c' ? y > l - 1.1 && y < l + 1.2 : Math.abs(y - l) < .9) return true; } return false; },
  out(p, r, x0, z0, x1, z1) { const qx = clamp(p.x, x0, x1), qz = clamp(p.z, z0, z1), dx = p.x - qx, dz = p.z - qz, d = hypot(dx, dz); if (d >= r) return false; if (d < 1e-5) { const L = p.x - x0, R = x1 - p.x, U = p.z - z0, D = z1 - p.z, m = Math.min(L, R, U, D); if (m === L) p.x = x0 - r; else if (m === R) p.x = x1 + r; else if (m === U) p.z = z0 - r; else p.z = z1 + r; } else { p.x += dx / d * (r - d); p.z += dz / d * (r - d); } return true; },
  tops(x, z, y, r) { let b = -99; for (const o of y > HI - .85 ? this.ups : this.solids) { if (o.h > 1.6 || Math.abs(x - o.x) > 6 || Math.abs(z - o.z) > 6) continue; const t = (o.up ? HI : this.H(o.x, o.z, 0)) + o.h; if (t > y + .53 || t < y - 2.5 || t > y + .02 && this.kick(o) || t <= b) continue; if (this.oD(o, x, z)[0] < r) b = t; } return b; },
  free(x, z, y, r = .36) { const i0 = Math.floor(x - OX - r), i1 = Math.floor(x - OX + r), j0 = Math.floor(z - OZ - r), j1 = Math.floor(z - OZ + r); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i; if (!this.solidCell(k)) continue; const qx = clamp(x, i + OX, i + OX + 1), qz = clamp(z, j + OZ, j + OZ + 1); if ((x - qx) ** 2 + (z - qz) ** 2 < r * r) return false; }
    if (this.near(x, z, r + .25, s => s.y1 > y + .35 && s.y0 < y + 1.6 && this.on(s) && (x - clamp(x, s.x0, s.x1)) ** 2 + (z - clamp(z, s.z0, s.z1)) ** 2 < r * r)) return false;
    for (const o of this.solids) { if (Math.abs(x - o.x) > 6 || Math.abs(z - o.z) > 6) continue; const b = this.H(o.x, o.z, 0); if (y > b + o.h - .05 || y + 1.7 < b) continue; if (this.oD(o, x, z)[0] < r) return false; } if (y > HI - .3) for (const o of this.ups) if (y < HI + o.h && this.oD(o, x, z)[0] < r) return false; return true; },
  // every spot you can walk to from the start with all the doors open, on both floors, in quarter metres
  mapReach() { const q = 4, W = GX * q, H = GZ * q, T = W * H, R = this.rch = new Uint8Array(T * 2), sv = this.doorOpen; this.doorOpen = DOORS.map(() => 1); const X = i => OX + (i + .5) / q, Z = j => OZ + (j + .5) / q, st = [[Math.floor((.5 - OX) * q) + Math.floor((43.5 - OZ) * q) * W, YD]]; R[st[0][0]] = 1; const nx = []; while (st.length) { const [k0, h] = st.pop(), k = k0 % T, i = k % W, j = k / W | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + a, n = j + b; if (m < 0 || n < 0 || m >= W || n >= H) continue; const x = X(m), z = Z(n), y = this.H(x, z, h), e = n * W + m + (y === HI && this.deck[this.ci(x, z)] ? T : 0); if (R[e] || y - h > .8 || h - y > .8 || !this.free(x, z, y, .30)) continue; R[e] = 1; st.push([e, y]); } } this.doorOpen = sv; },
  reach(x, z) { if (!this.rch) return true; const W = GX * 4, T = W * GZ * 4, i = Math.floor((x - OX) * 4), j = Math.floor((z - OZ) * 4); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const e = (j + b) * W + i + a; if (this.rch[e] || this.rch[e + T]) return true; } return false; },
  // how far a bullet flies before it meets something
  ray(x, y, z, dx, dy, dz, max = 70) {
    const st = .14; for (let t = st; t < max; t += st) { const X = x + dx * t, Y = y + dy * t, Z = z + dz * t, k = this.ci(X, Z); if (k < 0) return { t, air: true }; const L = this.sp[k]; if (L) for (const s of L) if (!s.g && X > s.x0 && X < s.x1 && Z > s.z0 && Z < s.z1 && Y > s.y0 && Y < s.y1 && this.on(s)) return { t };
      if (this.deck[k] && Y < HI + .02 && Y > HI - .26) return { t, g: dy < 0 }; const h = this.kind[k] ? this.H(X, Z, 0) : this.gh[k] + (this.roof[k] ? 0 : -.05); if (Y < h) return { t, g: true }; if (this.roof[k] && Y > this.cl[k] - .05 && Y < this.cl[k] + (this.kind[k] ? 3 : .5)) return { t };
      if (this.uobs[k] && Y > HI) for (const o of this.ups) if (Y < HI + o.h && this.oD(o, X, Z)[0] < 0) return { t }; if (this.area[k] < 0) { if (Y < h + 3.2 || Y < this.top[k]) return { t }; if (Y > 24) return { t: max, air: true }; } else if (this.obs[k] && Y < HI) for (const o of this.solids) { if (Math.abs(o.x - X) > 5 || Math.abs(o.z - Z) > 5) continue; if (Y < o.h + this.H(o.x, o.z, 0) && this.oD(o, X, Z)[0] < 0) return { t }; } } return { t: max, air: true };
  },
  // is there a wall or a shut door between here and there? The last bit doesn't count: most things you use hang on a wall themselves
  sight(ax, az, bx, bz, y, stop = .6) { const d = hypot(bx - ax, bz - az) || 1, k = Math.max(0, d - stop) / d; if (this.wallLine(ax, az, lerp(ax, bx, k), lerp(az, bz, k), y + 1.3, 0, 0)) return false; const up = y > HI - .5; for (let t = .15; t < d - stop; t += .2) { const x = lerp(ax, bx, t / d), z = lerp(az, bz, t / d), c = this.ci(x, z); if (c < 0 || this.area[c] < 0) return false; if (up ? this.uobs[c] : this.obs[c]) for (const o of up ? this.ups : this.solids) if (o.h >= 1.85 && this.oD(o, x, z)[0] < 0 && hypot(o.x - bx, o.z - bz) > Math.max(o.hx || o.r || 0, o.hz || 0) + .7) return false; } return true; },
  clearLine(ax, az, bx, bz, ay, by) { if (ay === undefined) ay = by = LO; if (Math.abs(ay - by) > .9 && !(this.kind[this.ci(ax, az)] || this.kind[this.ci(bx, bz)])) return false; if (!this.doorOpen[DN.stairs] && Math.min(ay, by) < HI - .5 && (az - 18.4) * (bz - 18.4) < 0 && Math.abs(lerp(ax, bx, (18.4 - az) / (bz - az))) < 3.3) return false; /* over the heap on the stairs nobody comes */ if (this.wallLine(ax, az, bx, bz, ay + 1, .34) || this.railLine(ax, az, bx, bz, ay)) return false; return this.clearY(ax, az, bx, bz, ay); },
  clearY(ax, az, bx, bz, y) { const d = hypot(bx - ax, bz - az), n = Math.ceil(d / .45), ux = (bz - az) / d * .34, uz = -(bx - ax) / d * .34; for (let i = 1; i < n; i++) { const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), h = this.H(x, z, y); if (Math.abs(h - y) > .8) return false; for (const s of [-1, 1]) { const X = x + ux * s, Z = z + uz * s, k = this.ci(X, Z); if (this.solidCell(k) || Math.abs(this.H(X, Z, y) - h) > .8 || (h > HI - .3 ? this.uobs[k] : this.obs[k])) return false; } y = h; } return true; },
  step(n, f) { const N = this.N, k = n % N, i = k % GX, j = k / GX | 0, h = this.nh(n); let b = -1, bv = f[n]; for (let q = 0; q < 8; q++) { const di = N8[q * 2], dj = N8[q * 2 + 1], a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; const m = c * GX + a; for (const e of [m, m + N]) { if (f[e] >= bv || !this.nav[e] || this.shutE(n, e, q) || this.thru(n, e)) continue; const dh = this.nh(e) - h; if (dh > .66) continue; if (di && dj && (dh < -.75 || !this.nav[j * GX + a + (e >= N ? N : 0)] || !this.nav[c * GX + i + (e >= N ? N : 0)])) continue; bv = f[e]; b = e; } } return b; },
  OPP: [1, 0, 3, 2, 7, 6, 5, 4],
  flow(x, z, out, y) {
    out.fill(65535); const N = this.N; let s = this.node(x, z, y); if (s < 0) return; if (!this.nav[s]) { let b = 1e9, bk = s; const L = s >= N ? N : 0; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const k = s % N + i + j * GX; if (k >= 0 && k < N && this.nav[k + L]) { const c = i * i + j * j + (y !== undefined && Math.abs((L ? HI : this.gh[k]) - y) > 1.7 ? 100 : 0); /* on your own level first, not the snow behind the wall */ if (c < b && !this.wallLine(x, z, k % GX + OX + .5, (k / GX | 0) + OZ + .5, (L ? HI : this.gh[k]) + 1)) { b = c; bk = k + L; } } } s = bk; }
    const B = this._b ||= Array.from({ length: 64 }, () => []); for (const b of B) b.length = 0; out[s] = 0; B[0].push(s); let left = 1;
    for (let d = 0; left > 0; d++) { const b = B[d & 63]; for (let q = 0; q < b.length; q++) { const k0 = b[q]; left--; if (out[k0] !== d) continue; const k = k0 % N, i = k % GX, j = k / GX | 0, h = this.nh(k0), up = k0 >= N; for (let n = 0; n < 8; n++) { const di = N8[n * 2], dj = N8[n * 2 + 1], a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; const m0 = c * GX + a; for (let l = 0; l < 2; l++) { const m = m0 + l * N; if (this.nav[m] === 0 || this.shutE(k0, m, n) || this.thru(k0, m)) continue; const dh = this.nh(m) - h; if (dh < -.66) continue; if (di && dj && (dh > .75 || this.nav[j * GX + a + (up ? N : 0)] === 0 || this.nav[c * GX + i + (up ? N : 0)] === 0)) continue; const e = d + (di && dj ? 14 : 10) + (this.nav[m] - 1) * 5 + (dh > .75 ? 24 : 0); if (e < out[m]) { out[m] = e; B[e & 63].push(m); left++; } } } } b.length = 0; }
  },
  renav() { this.nav ||= new Uint8Array(this.N * 2); this.edges(); const N = this.N, ok = k => !this.solidCell(k) && !this.obs[k], ou = k => k >= 0 && k < N && this.deck[k] && !this.uobs[k]; for (let k = 0; k < N; k++) { if (!ok(k)) this.nav[k] = 0; else { let c = this.eb[k] ? 2 : 1; for (let n = 0; n < 8 && c === 1; n++) if (!ok(k + N8[n * 2] + N8[n * 2 + 1] * GX)) c = 2; this.nav[k] = c; } if (!ou(k)) this.nav[k + N] = 0; else { let c = this.eb[k + N] ? 2 : 1; for (let n = 0; n < 8 && c === 1; n++) if (this.uobs[k + N8[n * 2] + N8[n * 2 + 1] * GX]) c = 2; this.nav[k + N] = c; } } },
  openDoor(i) { const d = DOORS[i]; if (this.doorOpen[i]) return; if (d.g) DOORS.forEach((q, k) => { if (q.g === d.g && k !== i && !this.doorOpen[k]) this.freeDoor(k); }); this.freeDoor(i); },
  freeDoor(i) { DOORS[i].t = 0; this.doorOpen[i] = 1; this.renav(); this.openAreas(); },
  openAreas() { const J = [[0, 1], [12, 13], [16, 17]]; let ch = true; while (ch) { ch = false; DOORS.forEach((q, k) => { if (this.doorOpen[k] && this.open.has(q.a[0]) !== this.open.has(q.a[1])) { this.open.add(q.a[0]); this.open.add(q.a[1]); ch = true; } }); for (const [a, b] of J) if (this.open.has(a) !== this.open.has(b)) { this.open.add(a); this.open.add(b); ch = true; } } },
  reset() { this.open = new Set([0, 1]); this.doorOpen = DOORS.map(() => 0); DOORS.forEach(d => { d.t = 0; }); for (const w of this.wins) { w.bd = w.fence ? 0 : BOARDS; w.hit = 0; } this.renav(); },
  inWin() { return false; }, hqY() { return HI; },
  init() {
    const fill = (L, f) => { for (const [x0, z0, x1, z1, a] of L) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) f(this.ci(x + .5, z + .5), a); };
    this.upL = []; this.upc = null; fill(RECTS, (k, a) => { if (this.area[k] < 0) this.area[k] = a; }); fill(UPR, (k, a) => { this.deck[k] = 1; this.uar[k] = a; });
    for (let k = 0; k < this.N; k++) if (this.area[k] < 0 && inTrail(k % GX + OX + .5, (k / GX | 0) + OZ + .5)) this.area[k] = AR.woods;
    fill([[...STR, 2], [...CLS, 3], [-45, 2, -30, 18, 4], [...BLK, 5], [...DKS, 6]], (k, q) => { this.kind[k] = q; });
    this.gh = new Float32Array(this.N); for (let k = 0; k < this.N; k++) this.gh[k] = this.H(k % GX + OX + .5, (k / GX | 0) + OZ + .5, 0);
    for (let k = 0; k < this.N; k++) { const x = k % GX + OX + .5, z = (k / GX | 0) + OZ + .5, a = this.area[k], q = this.kind[k]; this.roof[k] = a >= AR.hall && a <= AR.cellar || a === AR.porch ? 1 : 0; this.uroof[k] = this.deck[k] && this.uar[k] < AR.balcony ? 1 : 0; this.cl[k] = a === AR.cellar ? q === 3 ? Math.min(LO + 2.9, this.gh[k] + 3.3) : q === 5 ? this.gh[k] + 3.1 : CY + 3.45 : a === AR.garage ? HI - .45 : a === AR.porch ? HI - .3 : this.uroof[k] || a === AR.hall ? TOPC : HI - .2; if (q === 5 && z < -3) this.roof[k] = 0; if (this.deck[k]) for (const o of this.ups) if (this.oD(o, x, z)[0] < .5) this.uobs[k] = 1; }
    this.rails = [[-8, 9, -8, 27, HI], [8, 9, 8, 27, HI], [-11, 27, -8, 27, HI], [8, 27, 11, 27, HI], [-8, 9, -3, 9, HI], [3, 9, 8, 9, HI], [-3, 9, -3, 19, 'c'], [3, 9, 3, 19, 'c'], [-11, 0, 11, 0, HI], [-11, 0, -11, 3, HI], [11, 0, 11, 6, HI], [38, 8, 38, 24, HI], [22, 8, 38, 8, HI], [22, 24, 27, 24, HI], [33, 24, 38, 24, HI], [-15, -6, -4, -6, LO], [4, -6, 15, -6, LO], [-15, -6, -15, 3, LO], [15, -6, 15, 8, LO]];
    // a hole in a railing: the railing becomes two, and a boarded hole is a third one that goes with its door
    for (const g of [...GAPS0, ...DOORS.flatMap((d, i) => d.gap ? [[...d.r, d.up ? HI : LO, i]] : [])]) { const v = g[0] === g[2], R = this.rails, n = R.findIndex(q => q[4] === g[4] && q[5] === undefined && (q[0] === q[2]) === v && (v ? q[0] === g[0] && q[1] <= g[1] && q[3] >= g[3] : q[1] === g[1] && q[0] <= g[0] && q[2] >= g[2])); if (n < 0) { console.warn('no railing at', g.join()); continue; } const q = R[n], A = [q[0], q[1], v ? q[2] : g[0], v ? g[1] : q[3], q[4]], B = [v ? q[0] : g[2], v ? g[3] : q[1], q[2], q[3], q[4]]; R.splice(n, 1, ...[A, B].filter(r => r[2] - r[0] + r[3] - r[1] > .05), ...(g.length === 6 ? [[g[0], g[1], g[2], g[3], g[4], g[5]]] : [])); }
    this.build(); this.solids = [...OBST];
    for (const s of SPOTS) { if (s.k === 'kiln' && s.up) this.upL.push([s.x, s.z]); if (s.k === 'wall' || s.k === 'kiln' || s.k === 'gum') continue; const w = s.k === 'crate' ? [1.05, .5, 1] : s.k === 'shbench' ? [1.0, .45, 1.1] : s.k === 'wpbench' ? null : s.k === 'power' ? [.95, .34, 2.4] : s.k === 'altar' ? null : 0, ns = s.f === 's' || s.f === 'n'; if (w === null) { if (s.up) this.upL.push([s.x, s.z]); continue; } const o = w ? { t: 'b', x: s.x, z: s.z, hx: ns ? w[0] : w[1], hz: ns ? w[1] : w[0], yaw: 0, h: w[2] } : { t: 'c', x: s.x, z: s.z, r: s.k === 'wheel' ? .6 : .55, h: 2.2 }; if (s.k === 'crate') continue; if (s.up) { o.up = 1; this.ups.push(o); this.upL.push([s.x, s.z]); } else this.solids.push(o); }
    for (const s of SPOTS) if (s.up && s.k === 'wall') this.upL.push([s.x, s.z]);
    this.upc = new Uint8Array(this.N); for (const [x, z] of this.upL) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const k = this.ci(x + a, z + b); if (k >= 0) this.upc[k] = 1; }
    for (let k = 0; k < this.N; k++) if (this.deck[k]) for (const o of this.ups) if (this.oD(o, k % GX + OX + .5, (k / GX | 0) + OZ + .5)[0] < .5) this.uobs[k] = 1;
    for (let k = 0; k < this.N; k++) if (this.area[k] < 0) this.top[k] = 5;
    for (const [x, z, a, b] of FENCES) this.wins.push({ x, z, y: this.H(x - a * .6, z - b * .6, 0) - .15, a, b, up: 0, fence: 1 }); // over the fence works like a window with no boards
    this.wins.forEach((w, n) => { w.n = n; w.b0 = w.bd = w.fence ? 0 : BOARDS; w.hit = 0; w.yaw = Math.atan2(w.a, w.b); w.fa = this.wins.length; });
    // the ways in: every window, then drifts and dark corners the dead dig themselves out of
    const S = this.spawns = this.wins.map(w => ({ x: w.x + w.a * 2.1, z: w.z + w.b * 2.1, ix: w.x - w.a * 1.0, iz: w.z - w.b * 1.0, w: w.n, up: w.up, a: this.areaAt(w.x - w.a, w.z - w.b, w.y) }));
const G_ = [[-14, 33.5], [-3, 47], [10, 47.4], [20, 34], [25, 47], [37.6, 28], [25, 27], [-13, -4], [13.4, 5.6], [20, 0], [37, 5], [-7, -13.6], [8, -14], [-16, -21], [0, -24], [-16, -32], [-2, -36], [24, -24.5], [18, -34], [30, -28], [30, -11], [-22, -9], [-36, -13], [-32, -29], [-43, 4], [-32, 16.4], [-43, 16], [33.9, 12.4], [24, 22.4]]; for (const [x, z] of G_) S.push({ x, z, a: this.area[this.ci(x, z)], dx: 0, dz: 0 });
    this.mark(); this.reset();
  },
  mark() { for (let k = 0; k < this.N; k++) { if (this.obs[k]) continue; const x = k % GX + OX + .5, z = (k / GX | 0) + OZ + .5; for (const o of this.solids) if (Math.abs(o.x - x) < 5 && Math.abs(o.z - z) < 5 && this.oD(o, x, z)[0] < .42) { this.obs[k] = 1; break; } } },
};
World.lamps = []; World.fireB = []; World.pumps = []; World.poles = []; World.bulbs = [];
