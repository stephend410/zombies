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
  drumline: { name: 'Drumline', up: WORD('Carnival'), cls: 'smg', box: 1, mag: 64, res: 384, dmg: 82, rpm: 600, auto: 1, sp: 2.3, rec: .95, rl: 2.3, zoom: .82, mv: .98, pierce: 1, s: [520, .08, .65] },
  hush: { name: 'Hush 45', up: 'Dead Silent', cls: 'smg', cost: 2250, mag: 28, res: 252, dmg: 84, rpm: 720, auto: 1, sp: 1.2, rec: .55, rl: 1.45, zoom: .74, mv: 1.02, quiet: 1, pierce: 1, s: [600, .07, .4] },
  rattler: { name: 'Rattler', up: 'Snakebite', cls: 'rifle', cost: 2750, mag: 30, res: 240, dmg: 124, rpm: 560, auto: 1, sp: 2.0, rec: 1.5, rl: 1.95, zoom: .72, mv: .95, pierce: 2, s: [380, .12, .85] },
  kingfisher: { name: 'Kingfisher', up: 'Deep Diver', cls: 'rifle', cost: 2500, mag: 36, res: 288, dmg: 73, rpm: 880, auto: 1, sp: 1.2, rec: .70, rl: 1.7, zoom: .62, mv: 1, pierce: 1, s: [540, .09, .75] },
  landslide: { name: 'Landslide', up: 'Mudslide', cls: 'lmg', box: 1, mag: 125, res: 375, dmg: 78, rpm: 850, auto: 1, sp: 3.1, rec: .85, rl: 3.9, zoom: .78, mv: .86, pierce: 1, s: [360, .10, .85] },
  meteor: { name: 'Meteor RPG', up: 'Extinction', cls: 'launcher', box: 1, mag: 1, res: 18, dmg: 2600, rpm: 50, auto: 0, sp: .4, rec: 5, rl: 1.9, zoom: .72, mv: .90, proj: 'shell', s: [120, .3, 1] },
  spring: { name: 'Ballistic Knife', up: 'Ghost Blades', cls: 'blade', box: 1, mag: 1, res: 14, dmg: 1900, rpm: 100, auto: 0, sp: .2, rec: 1.2, rl: .75, zoom: .9, mv: 1.08, proj: 'blade', s: [600, .05, .4] },
  volt: { name: 'Power Line Bow', up: 'Blackout', cls: 'bow', bow: 1, box: 1, mag: 12, res: 60, dmg: 820, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  pipa: { name: WORD('Kite Bow'), up: 'Razor Line', cls: 'bow', bow: 1, box: 1, mag: 10, res: 60, dmg: 900, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  rojao: { name: 'Firework Bow', up: 'Grand Finale', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1100, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  berim: { name: 'Strangler Bow', up: 'Garden of Hands', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1000, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  gold50: { name: WORD('O Chefe'), up: WORD('The Boss'), up2: 'Golden Verdict', up3: WORD('King of the Block'), cls: 'revolver', cost: 3000, mag: 7, res: 63, dmg: 1150, rpm: 150, auto: 0, sp: 1.0, rec: 4.4, rl: 1.75, zoom: .78, mv: 1, pierce: 1, s: [210, .22, 1.05] },
  macaw: { name: WORD('The Macaw'), up: WORD('Scarlet Macaw'), up2: WORD('Storm Macaw'), cls: 'wonder', box: 1, wonder: 1, mag: 5, res: 25, dmg: 9999, rpm: 80, auto: 0, sp: .5, rec: 3.2, rl: 2.1, zoom: .85, mv: .98, proj: 'bird', s: [90, .5, 1] },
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
  c: { name: 'Finish', opts: [['blk', 'Black', ''], ['tan', 'Desert tan', '', { col: [.30, .24, .15] }], ['grn', WORD('Forest green'), '', { col: [.12, .17, .10] }], ['red', 'Brick red', '', { col: [.30, .07, .05] }], ['blu', WORD('Bay blue'), '', { col: [.06, .15, .28] }], ['gld', 'Gold', '', { col: [.62, .42, .12], shine: 1 }]] },
};
const KITTED = ['rivet', 'longshore', 'gaff', 'stitcher', 'switchback', 'barnacle', 'kettle', 'skimmer', 'twins', 'needle', 'wasp', 'drumline', 'hush', 'rattler', 'kingfisher', 'landslide', 'viper', 'hustle', 'hummer', 'hail'];
const KITDEF = { stitcher: 'dot', switchback: 'dot', skimmer: 'dot', rattler: 'dot', wasp: 'dot', hummer: 'dot', longshore: 'dot', hush: 'dot', landslide: 'dot', kingfisher: 'holo', hail: 'holo', kettle: 'holo' }; // the sight a gun comes with
const kitOf = id => { const k = Cfg.kits && (Cfg.kits[id] || id === 'hustle' && Cfg.kits.rivet) || {}; return { o: id === 'hustle' ? 'iron' : k.o || KITDEF[id] || 'iron', m: k.m || 'none', u: k.u || 'none', g: k.g || 'std', c: k.c || 'blk' }; };
const kitHas = (id, s) => KITTED.includes(id) && !(s === 'o' && (id === 'needle' || isDual(id))) && !(s === 'u' && (id === 'rivet' || id === 'viper' || isDual(id))) && !(s === 'm' && id === 'hush') && !(s === 'g' && id === 'drumline');
// starting classes
const CLASSES = [
  { id: 'side', name: 'Sidearm', gun: 'rivet', d: 'The usual start. A pistol and nothing to lose' }, { id: 'smg', name: 'Runner', gun: 'stitcher', d: 'Submachine gun, light on its feet' }, { id: 'ar', name: 'Rifleman', gun: 'switchback', d: 'Full auto rifle, good at everything' },
  { id: 'sg', name: 'Close up', gun: 'gaff', d: WORD('Pump shotgun for tight alleys') }, { id: 'dmr', name: 'Marksman', gun: 'longshore', d: 'Hard hitting single shots' }, { id: 'lmg', name: 'Heavy', gun: 'kettle', d: 'Belt fed and slow to carry' },
];
// parts you find on the map. They all stay with you
const PARTS = {
  sh1: { name: WORD('Fridge door'), set: 'shield', at: [[-20.6, 40.6], [20.4, 28.6], [13, 41]] }, sh2: { name: WORD('Seat belts'), set: 'shield', at: [[-16.6, -6.4], [16.6, 9.5], [-16.8, 25]] }, sh3: { name: WORD('Bus window'), set: 'shield', at: [[-40.6, 49.6], [40.8, 7], [-26.2, -.6]] },
  wp1: { name: WORD('Brass beak'), set: 'macaw', at: [[-15, -40.6], [15, -20.4], [5.5, -19.6]] }, wp2: { name: WORD('Glow feathers'), set: 'macaw', at: [[-41.6, -32], [-37.4, -25.2], [-40.8, -12]] }, wp3: { name: WORD('Bird cage'), set: 'macaw', at: [[40.8, -7.4], [40.6, -20.6], [40.8, -37]] },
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
  { id: 'luck', name: 'Black Cat', d: WORD('Your next Mystery Box has something special'), now: 1, c: '#8b6bff' }, { id: 'soup', name: 'House Special', d: 'One free perk', now: 1, c: '#ff5a45' },
];
const DROPS = { ammo: { name: 'Full Load', c: [.35, .9, 1], s: 'AMMO' }, glass: { name: 'One Shot', c: [1, .25, .2], t: 30, s: 'ONE SHOT' }, tide: { name: 'Clean Sweep', c: [.3, .6, 1], s: 'SWEEP' }, pay: { name: 'Double Pay', c: [1, .75, .2], t: 30, s: 'X2' }, fire: { name: 'Half Price', c: [.4, 1, .5], t: 20, s: 'HALF' } };
const CREW = [
  { id: 'mags', name: 'Chase', full: '', job: '', css: '#35c4b5', bio: '' },
  { id: 'desmond', name: 'Dex', full: '', job: '', css: '#e6b04a', bio: '' },
  { id: 'ottoline', name: 'Kayla', full: '', job: '', css: '#ef5b47', bio: '' },
  { id: 'tavi', name: 'Elliot', full: '', job: '', css: '#b06bf0', bio: '' },
];
