// Small maths helpers. Matrices are column-major Float32Array(16). Forward is -Z.
const M = {
  id() { const o = new Float32Array(16); o[0] = o[5] = o[10] = o[15] = 1; return o; },
  mul(o, a, b) {
    for (let c = 0; c < 4; c++) {
      const x = b[c * 4], y = b[c * 4 + 1], z = b[c * 4 + 2], w = b[c * 4 + 3];
      T16[c * 4] = a[0] * x + a[4] * y + a[8] * z + a[12] * w;
      T16[c * 4 + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w;
      T16[c * 4 + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w;
      T16[c * 4 + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w;
    }
    o.set(T16); return o;
  },
  persp(o, fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); o.fill(0); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(o, l, r, b, t, n, f) { o.fill(0); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  // rotation order: Y * X * Z, then translation
  trs(o, x, y, z, ry, rx, rz, s = 1) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    o[0] = (cy * cz + sy * sx * sz) * s; o[1] = cx * sz * s; o[2] = (-sy * cz + cy * sx * sz) * s; o[3] = 0;
    o[4] = (-cy * sz + sy * sx * cz) * s; o[5] = cx * cz * s; o[6] = (sy * sz + cy * sx * cz) * s; o[7] = 0;
    o[8] = sy * cx * s; o[9] = -sx * s; o[10] = cy * cx * s; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  },
  // rigid inverse
  inv(o, m) {
    const s = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
    const a = m[0] * s, b = m[4] * s, c = m[8] * s, d = m[1] * s, e = m[5] * s, f = m[9] * s, g = m[2] * s, h = m[6] * s, i = m[10] * s, x = m[12], y = m[13], z = m[14];
    o[0] = a; o[1] = b; o[2] = c; o[3] = 0; o[4] = d; o[5] = e; o[6] = f; o[7] = 0; o[8] = g; o[9] = h; o[10] = i; o[11] = 0;
    o[12] = -(a * x + d * y + g * z); o[13] = -(b * x + e * y + h * z); o[14] = -(c * x + f * y + i * z); o[15] = 1; return o;
  },
  pt(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; },
};
const T16 = new Float32Array(16);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const TAU = Math.PI * 2;
const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const hypot = (a, b = 0, c = 0, d = 0) => Math.sqrt(a * a + b * b + c * c + d * d); // the built-in one is slow and leaves litter behind
// seeded generator, so the map is identical on every device
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// tiling value noise, period p cells
const hash2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = ((xi % p) + p) % p, b = (a + 1) % p, c = ((yi % p) + p) % p, d = (c + 1) % p; return lerp(lerp(hash2(a, c, s), hash2(b, c, s), u), lerp(hash2(a, d, s), hash2(b, d, s), u), v); };
const fbm = (x, y, p, s, o = 4) => { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * vnoise(x, y, p, s + i); x *= 2; y *= 2; p *= 2; a *= .5; } return v / (1 - Math.pow(.5, o)); };
const noise3 = (x, y, z) => vnoise(x + z * 1.7, y - z * 1.3, 4096, 7);

;
// Everything you can shoot, bolt on, drink or chew.
const GUNS = {
  rivet: { name: 'Hustler', up: 'Hustle and Bustle', up2: 'High Rollers', up3: 'Kings of the Street', cls: 'pistol', mag: 14, res: 112, dmg: 62, rpm: 450, auto: 0, sp: 1.1, rec: 1.25, rl: 1.15, zoom: .84, mv: 1, s: [900, .10, .55] },
  longshore: { name: 'Executioner', up: 'Last Rites', up2: 'The Headsman', up3: 'Kingdom Come', cls: 'rifle', cost: 500, mag: 12, res: 108, dmg: 150, rpm: 300, auto: 0, sp: 1.2, rec: 2.3, rl: 1.8, zoom: .66, mv: .96, pierce: 3, s: [420, .16, .85] },
  gaff: { name: 'Loudmouth', up: 'Bigmouth', up2: 'Foul Mouth', up3: 'Famous Last Words', cls: 'shotgun', cost: 750, mag: 6, res: 60, dmg: 52, pel: 9, rpm: 92, auto: 0, sp: 4.0, rec: 4, rl: 2.1, zoom: .84, mv: .95, range: 18, s: [190, .26, 1], pump: 1 },
  stitcher: { name: 'Stitcher', up: 'Bone Stitcher', cls: 'smg', cost: 1200, mag: 36, res: 288, dmg: 52, rpm: 850, auto: 1, sp: 2.2, rec: .68, rl: 1.5, zoom: .80, mv: 1.03, s: [700, .07, .55] },
  switchback: { name: 'Jaguar', up: 'Black Jaguar', up2: 'Apex Hunter', up3: 'Jungle King', cls: 'rifle', cost: 1500, mag: 30, res: 270, dmg: 80, rpm: 700, auto: 1, sp: 1.7, rec: .95, rl: 1.75, zoom: .70, mv: .98, pierce: 1, s: [480, .10, .75] },
  barnacle: { name: 'Thunderclap', up: 'Thunderhead', up2: 'Storm Front', up3: 'Wrath of Heaven', cls: 'shotgun', cost: 1600, mag: 8, res: 80, dmg: 64, pel: 9, rpm: 128, auto: 1, sp: 4.2, rec: 4.2, rl: 2.2, zoom: .84, mv: .94, range: 19, pierce: 1, s: [230, .2, .95] },
  backhand: { name: 'Backhand', up: 'Double Slap', up2: 'Knockout', up3: 'Lights Out', cls: 'shotgun', cost: 900, mag: 2, res: 48, dmg: 78, pel: 12, rpm: 300, auto: 0, sp: 6.6, rec: 5, rl: 1.35, zoom: .90, mv: 1.05, range: 13, pierce: 1, s: [200, .24, 1] },
  hail: { name: 'Hailstorm', up: 'Ice Storm', up2: 'Blizzard', up3: 'Whiteout', cls: 'shotgun', box: 1, mag: 24, res: 144, dmg: 31, pel: 8, rpm: 330, auto: 1, sp: 5.4, rec: 1.7, rl: 2.9, zoom: .84, mv: .91, range: 15, s: [240, .16, .9] },
  kettle: { name: 'Sledgehammer', up: 'Wrecking Ball', up2: 'Demolition Day', up3: 'Earthbreaker', cls: 'lmg', box: 1, mag: 80, res: 320, dmg: 152, rpm: 460, auto: 1, sp: 2.4, rec: 1.45, rl: 3.2, zoom: .74, mv: .87, pierce: 3, s: [330, .12, .9] },
  needle: { name: 'Widowlight', up: 'Last Light', cls: 'sniper', box: 1, mag: 6, res: 48, dmg: 1400, rpm: 64, auto: 0, sp: 3.5, rec: 5, rl: 2.5, zoom: .34, mv: .93, pierce: 9, s: [260, .34, 1.1] },
  popper: { name: 'Mortar 6', up: 'Six Feet Under', cls: 'launcher', box: 1, mag: 6, res: 30, dmg: 680, rpm: 110, auto: 0, sp: 1, rec: 3, rl: 2.5, zoom: .82, mv: .93, proj: 'cork', s: [140, .16, .8] },
  foghorn: { name: 'Foghorn', up: 'Doom Sounder', cls: 'horn', box: 1, mag: 4, res: 28, dmg: 1700, rpm: 60, auto: 0, sp: 1, rec: 5, rl: 2.3, zoom: .9, mv: .92, cone: 11, s: [70, .8, 1.2] },
  viper: { name: 'Viper', up: 'Venom', up2: 'Black Mamba', up3: 'Kiss of Death', cls: 'pistol', box: 1, mag: 24, res: 240, dmg: 60, rpm: 800, auto: 1, sp: 2.2, rec: .8, rl: 1.25, zoom: .84, mv: 1.05, s: [820, .07, .55] },
  twins: { name: 'Twin Vipers', up: 'Venom and Bite', cls: 'dual', box: 1, mag: 48, res: 336, dmg: 58, rpm: 1160, auto: 1, sp: 2.9, rec: .72, rl: 1.9, zoom: .86, mv: 1.04, s: [820, .07, .55] },
  skimmer: { name: 'Skipshot', up: 'Seventh Skip', cls: 'rifle', box: 1, mag: 30, res: 240, dmg: 98, rpm: 940, burst: 3, auto: 0, sp: 1.5, rec: 1, rl: 1.8, zoom: .7, mv: .98, skip: 3, s: [560, .09, .7] },
  wasp: { name: 'Wasp', up: 'Yellow Jacket', cls: 'smg', cost: 1500, mag: 32, res: 288, dmg: 44, rpm: 1050, auto: 1, sp: 2.7, rec: .6, rl: 1.1, zoom: .84, mv: 1.08, s: [820, .06, .5] },
  hummer: { name: 'Hummingbird', up: 'Blur', up2: 'Thousand Wings', up3: 'Speed of Sound', cls: 'smg', box: 1, mag: 50, res: 400, dmg: 41, rpm: 1500, auto: 1, sp: 2.8, rec: .42, rl: 1.6, zoom: .82, mv: 1.06, s: [900, .05, .5] },
  drumline: { name: 'Drumline', up: 'Carnival', cls: 'smg', box: 1, mag: 64, res: 384, dmg: 82, rpm: 600, auto: 1, sp: 2.3, rec: .95, rl: 2.3, zoom: .82, mv: .98, pierce: 1, s: [520, .08, .65] },
  hush: { name: 'Hush 45', up: 'Dead Silent', cls: 'smg', cost: 2250, mag: 28, res: 252, dmg: 84, rpm: 720, auto: 1, sp: 1.2, rec: .55, rl: 1.45, zoom: .74, mv: 1.02, quiet: 1, pierce: 1, s: [600, .07, .4] },
  rattler: { name: 'Rattler', up: 'Snakebite', cls: 'rifle', cost: 2750, mag: 30, res: 240, dmg: 124, rpm: 560, auto: 1, sp: 2.0, rec: 1.5, rl: 1.95, zoom: .72, mv: .95, pierce: 2, s: [380, .12, .85] },
  kingfisher: { name: 'Kingfisher', up: 'Deep Diver', cls: 'rifle', cost: 2500, mag: 36, res: 288, dmg: 73, rpm: 880, auto: 1, sp: 1.2, rec: .70, rl: 1.7, zoom: .62, mv: 1, pierce: 1, s: [540, .09, .75] },
  landslide: { name: 'Landslide', up: 'Mudslide', cls: 'lmg', box: 1, mag: 125, res: 375, dmg: 78, rpm: 850, auto: 1, sp: 3.1, rec: .85, rl: 3.9, zoom: .78, mv: .86, pierce: 1, s: [360, .10, .85] },
  meteor: { name: 'Meteor RPG', up: 'Extinction', cls: 'launcher', box: 1, mag: 1, res: 18, dmg: 2600, rpm: 50, auto: 0, sp: .4, rec: 5, rl: 1.9, zoom: .72, mv: .90, proj: 'shell', s: [120, .3, 1] },
  spring: { name: 'Ballistic Knife', up: 'Ghost Blades', cls: 'blade', box: 1, mag: 1, res: 14, dmg: 1900, rpm: 100, auto: 0, sp: .2, rec: 1.2, rl: .75, zoom: .9, mv: 1.08, proj: 'blade', s: [600, .05, .4] },
  volt: { name: 'Power Line Bow', up: 'Blackout', cls: 'bow', bow: 1, box: 1, mag: 12, res: 60, dmg: 820, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  pipa: { name: 'Kite Bow', up: 'Razor Line', cls: 'bow', bow: 1, box: 1, mag: 10, res: 60, dmg: 900, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  rojao: { name: 'Firework Bow', up: 'Grand Finale', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1100, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  berim: { name: 'Strangler Bow', up: 'Garden of Hands', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1000, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  gold50: { name: 'O Chefe', up: 'The Boss', up2: 'Golden Verdict', up3: 'King of the Block', cls: 'revolver', cost: 3000, mag: 7, res: 63, dmg: 1150, rpm: 150, auto: 0, sp: 1.0, rec: 4.4, rl: 1.75, zoom: .78, mv: 1, pierce: 1, s: [210, .22, 1.05] },
  macaw: { name: 'The Macaw', up: 'Scarlet Macaw', up2: 'Storm Macaw', cls: 'wonder', box: 1, wonder: 1, mag: 5, res: 25, dmg: 9999, rpm: 80, auto: 0, sp: .5, rec: 3.2, rl: 2.1, zoom: .85, mv: .98, proj: 'bird', s: [90, .5, 1] },
};
// what the starting pistol turns into at the Forge: a pair, with rounds that blow up. xp: how far the blast reaches. Never in the box, never on a wall
Object.defineProperty(GUNS, 'hustle', { enumerable: false, configurable: true, writable: true, value: { name: 'Hustler', up: GUNS.rivet.up, up2: GUNS.rivet.up2, up3: GUNS.rivet.up3, cls: 'dual', mag: 16, res: 112, dmg: 105, rpm: 400, auto: 0, sp: 1.6, rec: 1.7, rl: 1.8, zoom: .86, mv: 1.02, xp: 1.9, s: [500, .14, .8] } });
// one gun in each hand
const isDual = id => !!GUNS[id] && GUNS[id].cls === 'dual';
// what the Armory can bolt on. Each part changes how the gun looks and how it handles
const KIT = {
  o: { name: 'Sight', opts: [['iron', 'Iron sights', 'Clear view, nothing in the way'], ['dot', 'Red dot', 'Fast and simple', { zoom: .95 }], ['holo', 'Holo sight', 'Wide window, sharp ring', { zoom: .88 }], ['x3', '3x scope', 'For long lanes', { zoom: .52, sp: .85 }]] },
  m: { name: 'Muzzle', opts: [['none', 'Bare barrel', ''], ['brake', 'Muzzle brake', 'Kicks a third less', { rec: .66 }], ['supp', 'Suppressor', 'Quiet, almost no flash, a little steadier', { rec: .85, quiet: 1 }], ['long', 'Long barrel', 'Hits 15% harder', { dmg: 1.15 }]] },
  u: { name: 'Under barrel', opts: [['none', 'Nothing', ''], ['grip', 'Foregrip', 'Tighter from the hip', { sp: .68 }], ['laser', 'Laser', 'Much tighter from the hip', { sp: .5, laser: 1 }]] },
  g: { name: 'Magazine', opts: [['std', 'Standard', ''], ['ext', 'Extended', 'Half again as many rounds', { mag: 1.5 }], ['fast', 'Taped pair', 'Reloads a third faster', { rl: .67 }]] },
  c: { name: 'Finish', opts: [['blk', 'Black', ''], ['tan', 'Desert tan', '', { col: [.30, .24, .15] }], ['grn', 'Forest green', '', { col: [.12, .17, .10] }], ['red', 'Brick red', '', { col: [.30, .07, .05] }], ['blu', 'Bay blue', '', { col: [.06, .15, .28] }], ['gld', 'Gold', '', { col: [.62, .42, .12], shine: 1 }]] },
};
const KITTED = ['rivet', 'longshore', 'gaff', 'stitcher', 'switchback', 'barnacle', 'kettle', 'skimmer', 'twins', 'needle', 'wasp', 'drumline', 'hush', 'rattler', 'kingfisher', 'landslide', 'viper', 'hustle', 'hummer', 'hail'];
const KITDEF = { stitcher: 'dot', switchback: 'dot', skimmer: 'dot', rattler: 'dot', wasp: 'dot', hummer: 'dot', longshore: 'dot', hush: 'dot', landslide: 'dot', kingfisher: 'holo', hail: 'holo', kettle: 'holo' }; // the sight a gun comes with
const kitOf = id => { const k = Cfg.kits && (Cfg.kits[id] || id === 'hustle' && Cfg.kits.rivet) || {}; return { o: id === 'hustle' ? 'iron' : k.o || KITDEF[id] || 'iron', m: k.m || 'none', u: k.u || 'none', g: k.g || 'std', c: k.c || 'blk' }; };
const kitHas = (id, s) => KITTED.includes(id) && !(s === 'o' && (id === 'needle' || isDual(id))) && !(s === 'u' && (id === 'rivet' || id === 'viper' || isDual(id))) && !(s === 'm' && id === 'hush') && !(s === 'g' && id === 'drumline');
// starting classes
const CLASSES = [
  { id: 'side', name: 'Sidearm', gun: 'rivet', d: 'The usual start. A pistol and nothing to lose' }, { id: 'smg', name: 'Runner', gun: 'stitcher', d: 'Submachine gun, light on its feet' }, { id: 'ar', name: 'Rifleman', gun: 'switchback', d: 'Full auto rifle, good at everything' },
  { id: 'sg', name: 'Close up', gun: 'gaff', d: 'Pump shotgun for tight alleys' }, { id: 'dmr', name: 'Marksman', gun: 'longshore', d: 'Hard hitting single shots' }, { id: 'lmg', name: 'Heavy', gun: 'kettle', d: 'Belt fed and slow to carry' },
];
// parts you find on the map. They all stay with you
const PARTS = {
  sh1: { name: 'Fridge door', set: 'shield', at: [[-20.6, 40.6], [20.4, 28.6], [13, 41]] }, sh2: { name: 'Seat belts', set: 'shield', at: [[-16.6, -6.4], [16.6, 9.5], [-16.8, 25]] }, sh3: { name: 'Bus window', set: 'shield', at: [[-40.6, 49.6], [40.8, 7], [-26.2, -.6]] },
  wp1: { name: 'Brass beak', set: 'macaw', at: [[-15, -40.6], [15, -20.4], [5.5, -19.6]] }, wp2: { name: 'Glow feathers', set: 'macaw', at: [[-41.6, -32], [-37.4, -25.2], [-40.8, -12]] }, wp3: { name: 'Bird cage', set: 'macaw', at: [[40.8, -7.4], [40.6, -20.6], [40.8, -37]] },
  wp4: { name: 'Motor core', set: 'macaw', at: [], drop: 1 }, // the red one by the statue has it (dusty.js). Keep it last: its place in this list is its bit in co-op
};
const SOUPS = {
  broth: { name: 'Extra Health', cost: 2500, css: '#ff5a4a', col: [1, .22, .14], desc: 'Nearly double your health' },
  quick: { name: 'Fast Reload', cost: 3000, css: '#46d36a', col: [.16, 1, .34], desc: 'Reload twice as fast' },
  double: { name: 'Fast Fire', cost: 2000, css: '#ffb02e', col: [1, .58, .08], desc: 'Shoot a third faster and hit harder' },
  legs: { name: 'Fast Run', cost: 2000, css: '#4fc3ff', col: [.15, .66, 1], desc: 'Run faster and slide further' },
  second: { name: 'Self Revive', cost: 500, css: '#f4f0e4', col: [.95, .92, .82], desc: 'Alone: gets you up. With teammates: you revive them twice as fast' },
};
// t: seconds it lasts, now: happens at once, hold: goes in your pocket until you chew it
const GUMS = [
  { id: 'bottom', name: 'Bottomless', d: 'No reloading', t: 30, c: '#ffab3d' }, { id: 'disco', name: 'Dance of the Dead', d: 'Every zombie stops to dance', t: 12, hold: 1, c: '#b45cff' }, { id: 'decoy', name: 'Lost Flare', d: 'Zombies chase a flare instead of you', t: 14, hold: 1, c: '#ff4338' }, { id: 'ghost', name: 'Gone Ghost', d: 'Zombies can\u2019t see you', t: 12, hold: 1, c: '#dff2ff' },
  { id: 'taffy', name: 'Cold Blood', d: 'Zombies move at half speed', t: 30, c: '#7fd3e8' }, { id: 'chain', name: 'Live Wire', d: 'Shots jump to nearby zombies', t: 40, c: '#5cdcff' }, { id: 'fist', name: 'Sharp Edge', d: 'One-hit knife that heals you', t: 60, c: '#d0653f' }, { id: 'urchin', name: 'Barbed', d: 'Anything that hits you gets blown back', t: 60, c: '#7a5cff' },
  { id: 'rain', name: 'Not Today', d: 'Next time you go down, you get straight up', now: 1, c: '#4d9dff' }, { id: 'coins', name: 'Grave Robber', d: 'Somewhere between 500 and 5,000 points', now: 1, c: '#f0c23a' }, { id: 'party', name: 'Lucky Coin', d: 'A random power-up, right here', now: 1, c: '#ff8ccb' }, { id: 'tips', name: 'Dirty Cash', d: 'Every hit pays extra', t: 45, c: '#82dd62' },
  { id: 'luck', name: 'Black Cat', d: 'Your next Mystery Box has something special', now: 1, c: '#8b6bff' }, { id: 'soup', name: 'House Special', d: 'One free perk', now: 1, c: '#ff5a45' },
];
const DROPS = { ammo: { name: 'Full Load', c: [.35, .9, 1], s: 'AMMO' }, glass: { name: 'One Shot', c: [1, .25, .2], t: 30, s: 'ONE SHOT' }, tide: { name: 'Clean Sweep', c: [.3, .6, 1], s: 'SWEEP' }, pay: { name: 'Double Pay', c: [1, .75, .2], t: 30, s: 'X2' }, fire: { name: 'Half Price', c: [.4, 1, .5], t: 20, s: 'HALF' } };
const CREW = [
  { id: 'mags', name: 'Chase', full: '', job: '', css: '#35c4b5', bio: '' },
  { id: 'desmond', name: 'Dex', full: '', job: '', css: '#e6b04a', bio: '' },
  { id: 'ottoline', name: 'Kayla', full: '', job: '', css: '#ef5b47', bio: '' },
  { id: 'tavi', name: 'Elliot', full: '', job: '', css: '#b06bf0', bio: '' },
];

;
// Controller, touch, keyboard and mouse, all feeding the same set of actions.
const ACTS = [['fire', 'Fire'], ['aim', 'Aim'], ['jump', 'Jump'], ['slide', 'Crouch / slide'], ['melee', 'Knife / let a bow down'], ['use', 'Reload / use'], ['swap', 'Swap gun'], ['nade', 'Grenade'], ['gum', 'Chew pocket gum'], ['bird', 'White Reaper'], ['boom', 'Special throw'], ['sprint', 'Sprint / hold breath'], ['shield', 'Shield up / down'], ['pause', 'Pause']];
const PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L stick', 'R stick', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home'];
// two buttons pressed together count as one: 45 is LB + RB, 67 is LT + RT
const CHORD = { 45: [4, 5], 67: [6, 7] }, CHW = 80;
const PRESETS = { 'Standard': { fire: 7, aim: 6, jump: 0, slide: 1, melee: 11, use: 2, swap: 3, nade: 5, gum: 14, bird: 45, boom: 4, sprint: 10, shield: 15, pause: 9 }, 'Slide on stick': { fire: 7, aim: 6, jump: 0, slide: 11, melee: 1, use: 2, swap: 3, nade: 5, gum: 14, bird: 45, boom: 4, sprint: 10, shield: 15, pause: 9 }, 'Bumper shooter': { fire: 5, aim: 4, jump: 0, slide: 1, melee: 11, use: 2, swap: 3, nade: 7, gum: 14, bird: 67, boom: 6, sprint: 10, shield: 15, pause: 9 }, 'Bumper jumper': { fire: 7, aim: 6, jump: 4, slide: 1, melee: 5, use: 2, swap: 3, nade: 11, gum: 14, bird: 12, boom: 13, sprint: 10, shield: 15, pause: 9 } };
const DEF = { preset: 'Standard', bind: { ...PRESETS.Standard }, invY: false, invX: false, flip: false, sx: 6, sy: 6, ads: .7, dead: .12, assist: true, sens: 0, autoRun: true, aimTog: false, btns: 'Auto', mus: true, mvol: .7, fov: 80, snd: true, vol: .8, cls: 'side', kits: {}, quality: 'Auto', crew: 'mags', best: 0, name: '' };
// each frozen older version (its own folder, web/freeze.sh) keeps its own settings. The first time, it takes over your controls and sound from the newest one, and nothing it might not know
const CFGKEY = 'favela1' + (globalThis.FAVELA && FAVELA.dir ? '_' + FAVELA.dir : '');
const carry = o => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of ['invY', 'invX', 'flip', 'sx', 'sy', 'ads', 'dead', 'assist', 'autoRun', 'aimTog', 'btns', 'mus', 'mvol', 'fov', 'snd', 'vol']) if (typeof o[k] === typeof DEF[k]) r[k] = o[k]; if (['Auto', 'Sharp', 'Smooth'].includes(o.quality)) r.quality = o.quality; if (PRESETS[o.preset]) { r.preset = o.preset; r.bind = { ...PRESETS[o.preset] }; } else if (o.bind) { r.preset = 'Custom'; r.bind = {}; for (const k in DEF.bind) if (Number.isInteger(o.bind[k])) r.bind[k] = o.bind[k]; } return r; };
const Cfg = (() => { let c = {}; const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }; const n = get(CFGKEY) || (CFGKEY !== 'favela1' ? carry(get('favela1')) || {} : null); if (n) c = n; else { const o = get('brinefall2'); if (o) { delete o.snd; delete o.best; if (o.bind && Object.values(o.bind).includes(15)) o.bind.shield = -1; c = o; } } if (c.bind && c.bind.bird === undefined) { const q = PRESETS[c.preset]; if (q) c.bind = { ...q }; else c.bind = { ...c.bind, gum: 14, bird: c.bind.gum ?? 4, boom: 13 }; } if (c.bind && c.bv !== 14) { const q = PRESETS[c.preset]; if (q) c.bind = { ...q }; else { const b = c.bind; if (b.bird === 4 && Object.keys(b).every(k => k === 'bird' || (b[k] !== 4))) { b.bird = 45; if (b.boom === 13 || b.boom === undefined) b.boom = 4; } } } c.bv = 14; if (c.mv !== 1) { c.mus = true; if (!(c.mvol >= .15)) c.mvol = DEF.mvol; c.mv = 1; } /* music plays from the start for everybody, once; what you pick after that stays */ const o = { ...DEF, ...c, bind: { ...DEF.bind, ...(c.bind || {}) }, kits: { ...(c.kits || {}) } }; if (typeof CREW !== 'undefined' && !CREW.some(c => c.id === o.crew)) o.crew = DEF.crew; return o; })(); // keeps your controller setup from the older version
// which names and shapes your controller has. Browsers call them all sorts of things: "DualSense Wireless Controller (... Vendor: 054c ...)", "Wireless Controller Extended Gamepad" on an iPad, "Xbox Wireless Controller (045e ...)"
const PADPS = ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'PS', 'Touchpad'];
const padIs = id => { id = String(id || ''); return /xbox|x-?input|045e|microsoft/i.test(id) ? 'Xbox' : /sony|playstation|dual ?sense|dual ?shock|054c|^\s*(ps[345]\b|wireless controller)/i.test(id) ? 'PlayStation' : ''; };
const padKind = () => Cfg.btns === 'PlayStation' || Cfg.btns === 'Xbox' ? Cfg.btns : padIs(In.pad ? In.pad.id : In.padName) || 'Xbox';
const padName = i => { const L = padKind() === 'PlayStation' ? PADPS : PADN, c = CHORD[i]; return c ? L[c[0]] + ' + ' + L[c[1]] : L[i] || 'none'; };
const saveCfg = () => { try { localStorage.setItem(CFGKEY, JSON.stringify(Cfg)); } catch (e) { } };
const In = {
  mx: 0, my: 0, lx: 0, ly: 0, mouseX: 0, mouseY: 0, d: {}, p: {}, was: {}, keys: {}, pad: null, padName: '', mode: 'touch', nav: {}, navWas: {}, rep: 0, raw: [], rawWas: [], capture: null, touches: new Map(), tbtn: [], stick: null,
  KEY: { KeyW: 'f', KeyS: 'b', KeyA: 'l', KeyD: 'r', Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyC: 'slide', KeyR: 'use', KeyF: 'use', KeyE: 'aim', KeyQ: 'swap', KeyV: 'melee', KeyG: 'nade', KeyX: 'gum', KeyB: 'bird', KeyH: 'boom', KeyT: 'shield', Escape: 'pause', KeyP: 'pause' },
  init(el) {
    this.el = el; const on = (t, e, f, o) => t.addEventListener(e, f, o); on(window, 'keydown', e => { if (e.repeat) return; this.keys[e.code] = 1; this.mode = 'keys'; Snd.start(); if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); }); on(window, 'keyup', e => { this.keys[e.code] = 0; }); on(window, 'blur', () => { this.keys = {}; });
    on(el, 'mousemove', e => { if (G.mode === 'play' && (document.pointerLockElement === el || this.noLock)) { if (this.noLock) this.edgeX = e.clientX < innerWidth * .06 ? -1 : e.clientX > innerWidth * .94 ? 1 : 0; this.mouseX += e.movementX; this.mouseY += e.movementY; } else if (e.buttons & 1 && UI.sdrag) UI.slide(e.clientX); else { UI.sdrag = 0; UI.hover(e.clientX, e.clientY); } }); on(el, 'mousedown', e => { this.mode = 'keys'; Snd.start(); if (G.mode === 'play') { if (document.pointerLockElement !== el && el.requestPointerLock) { const no = () => { this.noLock = true; }; try { const q = el.requestPointerLock(); q && q.catch && q.catch(no); } catch (_) { no(); } } else if (!el.requestPointerLock) this.noLock = true; { const b = 'M' + (e.ctrlKey ? 2 : e.button); this.keys[b] = 1; (this.tap = this.tap || {})[b] = 1; } } else UI.tap(e.clientX, e.clientY); }); on(window, 'mouseup', e => { this.keys['M' + e.button] = 0; if (e.button === 0) this.keys.M2 = e.ctrlKey ? 0 : this.keys.M2; }); on(document, 'pointerlockerror', () => { this.noLock = true; }); on(el, 'contextmenu', e => e.preventDefault()); on(document, 'pointerlockchange', () => { if (!document.pointerLockElement && G.mode === 'play' && this.mode === 'keys' && !Net.on) G.pause(); });
    const T = f => e => { e.preventDefault(); try { if (!document.hasFocus || !document.hasFocus()) window.focus(); } catch (_) { } Snd.start(); // an iPad only hands the controller to the page you touched last
      this.mode = 'touch'; for (const t of e.changedTouches) f(t); }; on(el, 'touchstart', T(t => this.tstart(t)), { passive: false }); on(el, 'touchmove', T(t => this.tmove(t)), { passive: false }); on(el, 'touchend', e => { T(t => this.tend(t))(e); Snd.unlock(); if (this.fs) { const f = this.fs; this.fs = null; f(); } }, { passive: false }); on(el, 'click', () => Snd.unlock()); on(el, 'touchcancel', T(t => this.tend(t)), { passive: false });
    on(window, 'gamepadconnected', e => { this.padName = e.gamepad.id; UI.toast(padIs(e.gamepad.id) === 'PlayStation' ? 'PlayStation controller connected' : 'Controller connected'); }); on(window, 'gamepaddisconnected', () => { this.pad = null; UI.toast('Controller disconnected'); if (G.mode === 'play' && !Net.on) G.pause(); });
  },
  // two buttons at once call the White Reaper. The first one down waits up to 80 ms for the other; let go sooner, or alone for that long, and it does its own job. Nothing waits until you own the bird
  ch: { st: 0, t: 0 }, chord(raw, B, d) {
    const c = CHORD[B.bird], C = this.ch; if (!c || G.mode !== 'play' || !(G.P && G.P.bird)) { C.st = 0; return null; } const a = raw[c[0]] > .28, b = raw[c[1]] > .28, now = performance.now(), own = i => { for (const [k] of ACTS) if (B[k] === c[i]) d[k] = 1; };
    if (!a && !b) { if (C.st === 1) own(C.i); C.st = 0; return c; } if (C.st === 0) { C.st = 1; C.t = now; C.i = a ? 0 : 1; if (a && b) C.st = 2; } else if (C.st === 1) { if (a && b) C.st = 2; else if (!(C.i ? b : a)) { own(C.i); C.i ^= 1; C.t = now; } else if (now - C.t >= CHW) C.st = 3; } if (C.st === 2) d.bird = 1; return C.st === 3 ? null : c;
  },
  tstart(t) { if (G.mode !== 'play') { UI.tap(t.clientX, t.clientY); this.touches.set(t.identifier, { k: 'ui', x: t.clientX, y: t.clientY }); return; } const b = this.tbtn.find(b => hypot(t.clientX - b.x, t.clientY - b.y) < b.r * 1.15); if (b) { this.touches.set(t.identifier, { k: b.a, x: t.clientX, y: t.clientY, look: b.a === 'fire' || b.a === 'aim' }); return; } if (t.clientX < innerWidth * .42) this.touches.set(t.identifier, { k: 'move', ox: t.clientX, oy: t.clientY, x: t.clientX, y: t.clientY }); else this.touches.set(t.identifier, { k: 'look', x: t.clientX, y: t.clientY }); },
  tmove(t) { const q = this.touches.get(t.identifier); if (!q) return; if (q.k === 'look' || q.look) { this.tx = (this.tx || 0) + t.clientX - q.x; this.ty = (this.ty || 0) + t.clientY - q.y; } if (q.k === 'ui') UI.drag(t.clientX, t.clientY, t.clientY - q.y); q.x = t.clientX; q.y = t.clientY; }, tend(t) { this.touches.delete(t.identifier); },
  // several controllers can be listed, some of them asleep or not a controller at all: the one somebody last pressed or pushed is the one that plays
  pickPad(L) { let std = null, any = null, own = null; for (const g of L) { if (!g || !g.connected) continue; any ||= g; if (g.mapping === 'standard') std ||= g; let b = false; for (const q of g.buttons) if (typeof q === 'number' ? q > .5 : q.pressed || q.value > .5) { b = true; break; } if (b && g.mapping === (std || any).mapping) { if (this.padI !== g.index) this.rest = null; this.padI = g.index; } if (g.index === this.padI) own = g; } return own && (own.mapping === 'standard' || !std) ? own : std || any; },
  // a stick left alone rarely sits at exactly nothing. One that has once come home to its middle is trusted from then on, and a worn one that never comes home gets a dead spot where it rests. Nothing is ever taken off your push:
  // that was the bug from 2.04 on. Any small steady push held for a second and a half became the new middle, and everything after that leaned the other way
  // and when the page is not the one being looked at, browsers keep handing out the last position for ever: a stick that has not reported while the page has no focus counts as let go
  calm(pad, a) { const now = performance.now(), id = pad.id + '|' + pad.index; if (this.restFor !== id) { this.restFor = id; this.rest = null; } const R = this.rest ||= [0, 1].map(() => ({ x: 0, y: 0, t: now, h: 0, ok: 0, at: null })); if (pad.timestamp !== this.padTs) { this.padTs = pad.timestamp; this.padAt = now; } if (pad.timestamp && now - this.padAt > 350 && typeof document !== 'undefined' && document.hasFocus && !document.hasFocus()) { a[0] = a[1] = a[2] = a[3] = 0; return; }
    for (let i = 0; i < 2; i++) { const q = R[i], x = a[i * 2] || 0, y = a[i * 2 + 1] || 0, l = hypot(x, y); if (l < .09) { if (!q.h) q.h = now; else if (now - q.h > 250) { q.ok = 1; q.at = null; } } else q.h = 0; if (q.ok) continue; if (hypot(x - q.x, y - q.y) > .006 || l > .3) { q.x = x; q.y = y; q.t = now; } else if (now - q.t > 3000) q.at = [q.x, q.y]; if (q.at && hypot(x - q.at[0], y - q.at[1]) < .05) a[i * 2] = a[i * 2 + 1] = 0; } },
  poll(dt) {
    const d = {}, B = Cfg.bind; let mx = 0, my = 0, lx = 0, ly = 0; let pad = null; this.padErr = ''; try { pad = this.pickPad(navigator.getGamepads ? navigator.getGamepads() : []); } catch (e) { this.padErr = e.message; }
    this.pad = pad; const raw = pad ? pad.buttons.map(b => typeof b === 'number' ? b : Math.max(b.pressed ? 1 : 0, b.value || 0)) : [];
    let ax4 = pad ? [0, 1, 2, 3].map(i => pad.axes[i] || 0) : []; if (pad && (pad.mapping !== 'standard' || raw.length < 8)) { // some controllers report their triggers as sticks that rest at -1
      if (this.restId !== pad.id && pad.axes.some(v => v !== 0)) { this.restId = pad.id; this.trig = pad.axes.map((v, i) => i > 1 && v < -.85 ? i : -1).filter(i => i >= 0).slice(0, 2); } const T = this.trig || []; if (T.length === 2) { T.forEach((a, k) => { raw[6 + k] = Math.max(raw[6 + k] || 0, (pad.axes[a] + 1) / 2); }); const rest = pad.axes.map((v, i) => i).filter(i => i > 1 && !T.includes(i)); ax4 = [pad.axes[0], pad.axes[1], pad.axes[rest[0]] || 0, pad.axes[rest[1]] || 0]; } }
    const wk = pad && typeof WALK !== 'undefined' ? WALK.read(pad, ax4[Cfg.flip ? 2 : 0], ax4[Cfg.flip ? 3 : 1]) : null; if (pad) this.calm(pad, ax4); /* calm is for the looking stick; walking is all in stick.js */ const N = {}; if (pad) {
      this.padName = pad.id; const dz = Cfg.dead, ax = (x, y) => { const l = hypot(x, y); if (l < dz) return [0, 0]; const k = Math.min(1, (l - dz) / (.96 - dz)) / l; return [x * k, y * k]; }; let L = ax(ax4[0], ax4[1]), R = ax(ax4[2], ax4[3]); if (Cfg.flip) [L, R] = [R, L]; if (wk) L = wk.nav; if (hypot(...L) + hypot(...R) > 0 || raw.some(v => v > .5)) this.mode = 'pad'; mx = wk ? wk.x : L[0]; my = wk ? wk.y : L[1]; /* the front page has input.js without stick.js */ lx = R[0]; ly = R[1];
      const cw = this.chord(raw, B, d); for (const [a] of ACTS) if (raw[B[a]] > (a === 'aim' || a === 'fire' ? .14 : .28) && !(cw && cw.includes(B[a]))) d[a] = 1; if (raw[12] > .5) { if (!Object.values(B).includes(12)) d.gum = 1; }
      N.up = raw[12] > .5 || L[1] < -.55; N.down = raw[13] > .5 || L[1] > .55; N.left = raw[14] > .5 || L[0] < -.55; N.right = raw[15] > .5 || L[0] > .55; N.ok = raw[0] > .5; N.back = raw[1] > .5; N.start = raw[9] > .5; if (raw.some((v, i) => v > .5 && !(this.rawWas[i] > .5))) Snd.start();
      if (this.capture) { const i = raw.findIndex((v, i) => v > .5 && !(this.rawWas[i] > .5) && i !== 16); if (i >= 0) { const f = this.capture; this.capture = null; f(i); this.rawWas = raw; this.navWas = { ok: 1, back: 1, start: 1, up: 1, down: 1, left: 1, right: 1 }; this.d = {}; this.p = {}; this.nav = {}; return; } }
    } this.rawWas = raw; this.raw = raw;
    const K = this.keys; for (const c in this.KEY) if (K[c]) d[this.KEY[c]] = 1; if (d.f) my -= 1; if (d.b) my += 1; if (d.l) mx -= 1; if (d.r) mx += 1; const tp = this.tap || {}; this.tap = null; if (K.M0 || tp.M0) d.fire = 1; if (K.M2 || tp.M2) d.aim = 1; if (K.ArrowUp || K.KeyW) N.up = 1; if (K.ArrowDown || K.KeyS) N.down = 1; if (K.ArrowLeft || K.KeyA) N.left = 1; if (K.ArrowRight || K.KeyD) N.right = 1; if (K.Enter || K.Space) N.ok = 1; if (K.Escape) N.back = 1;
    for (const q of this.touches.values()) { if (q.k === 'move') { const R = Math.min(innerWidth, innerHeight) * .075; let x = (q.x - q.ox) / R, y = (q.y - q.oy) / R; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; if (l > 1.35 && y < -.6) d.sprint2 = 1; } mx = x; my = y; } else if (q.k !== 'look' && q.k !== 'ui') d[q.k] = 1; }
    // aiming: hold to aim, or tap once to keep the sights up (always on mouse and touch, on a controller when the setting is Toggle)
    { const h = !!d.aim, now = performance.now(); if (G.mode !== 'play') this.latch = this.aimWas = this.aimOff = false; else { if (h && !this.aimWas) { this.aimT = now; this.aimPad = pad && raw[B.aim] > .14; if (this.latch) { this.latch = false; this.aimOff = true; } } if (!h && this.aimWas) { if (!this.aimOff && (Cfg.aimTog || (!this.aimPad && now - this.aimT < 240))) this.latch = true; this.aimOff = false; } this.aimWas = h; if (d.sprint || d.swap || d.melee || d.nade) this.latch = false; if (this.aimOff) delete d.aim; else if (this.latch) d.aim = 1; } }
    if (this.noLock && this.mode === 'keys' && this.edgeX) lx = this.edgeX * .8;
    const l = hypot(mx, my); if (l > 1) { mx /= l; my /= l; } this.mx = mx; this.my = my; this.lx = lx; this.ly = ly; this.dx = this.mouseX; this.dy = this.mouseY; this.mouseX = this.mouseY = 0; this.tdx = this.tx || 0; this.tdy = this.ty || 0; this.tx = this.ty = 0; const p = {}; for (const a in d) if (!this.d[a]) p[a] = 1; this.up = {}; for (const a in this.d) if (!d[a]) this.up[a] = 1; this.d = d; this.p = p;
    this.rep -= dt; const nav = {}; let any = false; for (const a in N) if (N[a]) { const dir = a !== 'ok' && a !== 'back' && a !== 'start'; if (!this.navWas[a]) { nav[a] = 1; if (dir) this.rep = .38; } else if (dir) { any = true; if (this.rep <= 0) nav[a] = 1; } } if (any && this.rep <= 0) this.rep = .11; this.nav = nav; this.navWas = Object.fromEntries(Object.entries(N).filter(e => e[1]));
  },
};
