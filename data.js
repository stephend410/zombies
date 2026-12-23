// Everything you can shoot, bolt on, drink or chew.
const GUNS = {
  rivet: { name: 'Harrow 9', up: 'Harrowing Nine', cls: 'pistol', mag: 12, res: 96, dmg: 52, rpm: 440, auto: 0, sp: 1.2, rec: 1.3, rl: 1.2, zoom: .84, mv: 1, s: [900, .10, .55] },
  longshore: { name: 'Longshore', up: 'Dead Reckoner', cls: 'rifle', cost: 500, mag: 12, res: 96, dmg: 120, rpm: 320, auto: 0, sp: 1.4, rec: 2.1, rl: 1.8, zoom: .70, mv: .96, pierce: 2, s: [420, .16, .85] },
  gaff: { name: 'Breaker 12', up: 'Hullbreaker', cls: 'shotgun', cost: 750, mag: 6, res: 54, dmg: 46, pel: 9, rpm: 95, auto: 0, sp: 4.2, rec: 4, rl: 2.1, zoom: .84, mv: .95, range: 16, s: [190, .26, 1], pump: 1 },
  stitcher: { name: 'Stitcher', up: 'Bone Stitcher', cls: 'smg', cost: 1200, mag: 36, res: 252, dmg: 44, rpm: 900, auto: 1, sp: 2.4, rec: .72, rl: 1.5, zoom: .80, mv: 1.03, s: [700, .07, .55] },
  switchback: { name: 'Switchback', up: 'Cold Front', cls: 'rifle', cost: 1500, mag: 30, res: 240, dmg: 72, rpm: 690, auto: 1, sp: 1.8, rec: .95, rl: 1.75, zoom: .70, mv: .98, pierce: 1, s: [480, .10, .75] },
  barnacle: { name: 'Bulwark 12', up: 'Tidewall', cls: 'shotgun', cost: 1600, mag: 10, res: 80, dmg: 42, pel: 7, rpm: 230, auto: 1, sp: 4.8, rec: 2.5, rl: 2.2, zoom: .84, mv: .94, range: 14, s: [230, .2, .95] },
  kettle: { name: 'Anvil 90', up: 'Hammer and Anvil', cls: 'lmg', cost: 2000, mag: 90, res: 360, dmg: 84, rpm: 600, auto: 1, sp: 2.8, rec: 1, rl: 3.2, zoom: .74, mv: .89, pierce: 2, s: [330, .12, .9] },
  needle: { name: 'Widowlight', up: 'Last Light', cls: 'sniper', box: 1, mag: 6, res: 42, dmg: 1050, rpm: 64, auto: 0, sp: 3.5, rec: 5, rl: 2.5, zoom: .34, mv: .93, pierce: 9, s: [260, .34, 1.1] },
  popper: { name: 'Mortar 6', up: 'Six Feet Under', cls: 'launcher', box: 1, mag: 6, res: 30, dmg: 680, rpm: 110, auto: 0, sp: 1, rec: 3, rl: 2.5, zoom: .82, mv: .93, proj: 'cork', s: [140, .16, .8] },
  foghorn: { name: 'Foghorn', up: 'Doom Sounder', cls: 'horn', box: 1, mag: 4, res: 28, dmg: 1700, rpm: 60, auto: 0, sp: 1, rec: 5, rl: 2.3, zoom: .9, mv: .92, cone: 11, s: [70, .8, 1.2] },
  twins: { name: 'Twin Vipers', up: 'Venom and Bite', cls: 'dual', box: 1, mag: 40, res: 280, dmg: 50, rpm: 980, auto: 1, sp: 3.4, rec: .75, rl: 1.9, zoom: .95, mv: 1.04, s: [820, .07, .55] },
  skimmer: { name: 'Skipshot', up: 'Seventh Skip', cls: 'rifle', box: 1, mag: 27, res: 216, dmg: 90, rpm: 920, burst: 3, auto: 0, sp: 1.7, rec: 1, rl: 1.8, zoom: .7, mv: .98, skip: 3, s: [560, .09, .7] },
  wasp: { name: 'Wasp', up: 'Yellow Jacket', cls: 'smg', box: 1, mag: 32, res: 256, dmg: 36, rpm: 1180, auto: 1, sp: 2.9, rec: .62, rl: 1.25, zoom: .84, mv: 1.07, s: [820, .06, .5] },
  drumline: { name: 'Drumline', up: 'Carnival', cls: 'smg', box: 1, mag: 64, res: 320, dmg: 58, rpm: 640, auto: 1, sp: 2.6, rec: .95, rl: 2.3, zoom: .82, mv: .98, s: [520, .08, .65] },
  hush: { name: 'Hush 45', up: 'Dead Silent', cls: 'smg', box: 1, mag: 28, res: 224, dmg: 78, rpm: 720, auto: 1, sp: 1.3, rec: .55, rl: 1.45, zoom: .74, mv: 1.02, quiet: 1, pierce: 1, s: [600, .07, .4] },
  rattler: { name: 'Rattler', up: 'Snakebite', cls: 'rifle', box: 1, mag: 30, res: 210, dmg: 118, rpm: 560, auto: 1, sp: 2.2, rec: 1.55, rl: 1.95, zoom: .72, mv: .95, pierce: 2, s: [380, .12, .85] },
  kingfisher: { name: 'Kingfisher', up: 'Deep Diver', cls: 'rifle', box: 1, mag: 36, res: 252, dmg: 70, rpm: 880, auto: 1, sp: 1.3, rec: .70, rl: 1.7, zoom: .62, mv: 1, pierce: 1, s: [540, .09, .75] },
  landslide: { name: 'Landslide', up: 'Mudslide', cls: 'lmg', box: 1, mag: 125, res: 375, dmg: 66, rpm: 860, auto: 1, sp: 3.4, rec: .85, rl: 3.9, zoom: .78, mv: .86, pierce: 1, s: [360, .10, .85] },
  meteor: { name: 'Meteor RPG', up: 'Extinction', cls: 'launcher', box: 1, mag: 1, res: 18, dmg: 2600, rpm: 50, auto: 0, sp: .4, rec: 5, rl: 1.9, zoom: .72, mv: .90, proj: 'shell', s: [120, .3, 1] },
  spring: { name: 'Ballistic Knife', up: 'Ghost Blades', cls: 'blade', box: 1, mag: 1, res: 14, dmg: 1900, rpm: 100, auto: 0, sp: .2, rec: 1.2, rl: .75, zoom: .9, mv: 1.08, proj: 'blade', s: [600, .05, .4] },
  volt: { name: 'Power Line Bow', up: 'Blackout', cls: 'bow', bow: 1, box: 1, mag: 12, res: 60, dmg: 820, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  pipa: { name: 'Kite Bow', up: 'Razor Line', cls: 'bow', bow: 1, box: 1, mag: 10, res: 60, dmg: 900, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  rojao: { name: 'Firework Bow', up: 'Grand Finale', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1100, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  berim: { name: 'Berimbau Bow', up: 'Last Song', cls: 'bow', bow: 1, box: 1, mag: 10, res: 50, dmg: 1000, rpm: 100, auto: 0, sp: .3, rec: 1.6, rl: 1.3, zoom: .72, mv: 1, proj: 'arrow', s: [300, .1, .5] },
  macaw: { name: 'The Macaw', up: 'Scarlet Macaw', up2: 'Storm Macaw', cls: 'wonder', box: 1, wonder: 1, mag: 6, res: 36, dmg: 9999, rpm: 80, auto: 0, sp: .5, rec: 3.2, rl: 2.1, zoom: .85, mv: .98, proj: 'bird', s: [90, .5, 1] },
};
// what the Gunsmith can bolt on. Each part changes how the gun looks and how it handles
const KIT = {
  o: { name: 'Sight', opts: [['iron', 'Iron sights', 'Clear view, nothing in the way'], ['dot', 'Red dot', 'Fast and simple', { zoom: .95 }], ['holo', 'Holo sight', 'Wide window, sharp ring', { zoom: .88 }], ['x3', '3x scope', 'For long lanes', { zoom: .52, sp: .85 }]] },
  m: { name: 'Muzzle', opts: [['none', 'Bare barrel', ''], ['brake', 'Muzzle brake', 'Kicks a third less', { rec: .66 }], ['supp', 'Suppressor', 'Quiet, almost no flash, a little steadier', { rec: .85, quiet: 1 }], ['long', 'Long barrel', 'Hits 15% harder', { dmg: 1.15 }]] },
  u: { name: 'Under barrel', opts: [['none', 'Nothing', ''], ['grip', 'Foregrip', 'Tighter from the hip', { sp: .68 }], ['laser', 'Laser', 'Much tighter from the hip', { sp: .5, laser: 1 }]] },
  g: { name: 'Magazine', opts: [['std', 'Standard', ''], ['ext', 'Extended', 'Half again as many rounds', { mag: 1.5 }], ['fast', 'Taped pair', 'Reloads a third faster', { rl: .67 }]] },
  c: { name: 'Finish', opts: [['blk', 'Black', ''], ['tan', 'Desert tan', '', { col: [.30, .24, .15] }], ['grn', 'Forest green', '', { col: [.12, .17, .10] }], ['red', 'Brick red', '', { col: [.30, .07, .05] }], ['blu', 'Bay blue', '', { col: [.06, .15, .28] }], ['gld', 'Gold', '', { col: [.62, .42, .12], shine: 1 }]] },
};
const KITTED = ['rivet', 'longshore', 'gaff', 'stitcher', 'switchback', 'barnacle', 'kettle', 'skimmer', 'twins', 'needle', 'wasp', 'drumline', 'hush', 'rattler', 'kingfisher', 'landslide'];
const kitOf = id => { const k = Cfg.kits && Cfg.kits[id] || {}, d = id === 'stitcher' || id === 'switchback' || id === 'skimmer' || id === 'rattler' || id === 'wasp' ? 'dot' : id === 'kingfisher' ? 'holo' : 'iron'; return { o: k.o || d, m: k.m || 'none', u: k.u || 'none', g: k.g || 'std', c: k.c || 'blk' }; };
const kitHas = (id, s) => KITTED.includes(id) && !(s === 'o' && (id === 'needle' || id === 'twins')) && !(s === 'u' && (id === 'rivet' || id === 'twins')) && !(s === 'm' && id === 'hush') && !(s === 'g' && id === 'drumline');
// starting classes
const CLASSES = [
  { id: 'side', name: 'Sidearm', gun: 'rivet', d: 'The usual start. A pistol and nothing to lose' }, { id: 'smg', name: 'Runner', gun: 'stitcher', d: 'Submachine gun, light on its feet' }, { id: 'ar', name: 'Rifleman', gun: 'switchback', d: 'Full auto rifle, good at everything' },
  { id: 'sg', name: 'Close up', gun: 'gaff', d: 'Pump shotgun for tight alleys' }, { id: 'dmr', name: 'Marksman', gun: 'longshore', d: 'Hard hitting single shots' }, { id: 'lmg', name: 'Heavy', gun: 'kettle', d: 'Belt fed and slow to carry' },
];
// parts you find on the map. They all stay with you
const PARTS = {
  sh1: { name: 'Fridge door', set: 'shield', at: [[-20.6, 40.6], [20.4, 28.6], [13, 41]] }, sh2: { name: 'Seat belts', set: 'shield', at: [[-16.6, -6.4], [16.6, 9.5], [-16.8, 17]] }, sh3: { name: 'Bus window', set: 'shield', at: [[-40.6, 12.6], [40.8, 7], [-26.2, -.6]] },
  wp1: { name: 'Brass beak', set: 'macaw', at: [[-15, -40.6], [15, -20.4], [5.5, -19.6]] }, wp2: { name: 'Glow feathers', set: 'macaw', at: [[-40.8, -39], [-24, -28], [-40.8, -12]] }, wp3: { name: 'Bird cage', set: 'macaw', at: [[40.8, -7.4], [40.6, -20.6], [40.8, -37]] },
};
const SOUPS = {
  broth: { name: 'Extra Health', cost: 2500, css: '#ff5a4a', col: [1, .22, .14], desc: 'Nearly double your health' },
  quick: { name: 'Fast Reload', cost: 3000, css: '#46d36a', col: [.16, 1, .34], desc: 'Reload twice as fast' },
  double: { name: 'Fast Fire', cost: 2000, css: '#ffb02e', col: [1, .58, .08], desc: 'Shoot a third faster and hit harder' },
  legs: { name: 'Fast Run', cost: 2000, css: '#4fc3ff', col: [.15, .66, 1], desc: 'Run faster and slide further' },
  second: { name: 'Self Revive', cost: 500, css: '#f4f0e4', col: [.95, .92, .82], desc: 'Gets you back up when you go down' },
  deadeye: { name: 'Headshots', cost: 1500, css: '#c77bff', col: [.62, .22, 1], desc: 'Headshots hit much harder, tighter aim' },
};
// t: seconds it lasts, now: happens at once, hold: goes in your pocket until you chew it
const GUMS = [
  { id: 'moon', name: 'Light Feet', d: 'Low gravity', t: 45, c: '#8fb7ff' }, { id: 'slip', name: 'Wet Tiles', d: 'Slides go twice as far and knock zombies down', t: 60, c: '#c9d2d8' }, { id: 'bottom', name: 'Bottomless', d: 'No reloading', t: 30, c: '#ffab3d' }, { id: 'hop', name: 'Heavy Landing', d: 'Your landings explode', t: 45, c: '#ff6233' },
  { id: 'bobble', name: 'Swollen Skulls', d: 'Zombies grow giant heads', t: 60, c: '#ff6f9f' }, { id: 'disco', name: 'Dance of the Dead', d: 'Every zombie stops to dance', t: 12, hold: 1, c: '#b45cff' }, { id: 'decoy', name: 'Lost Flare', d: 'Zombies chase a flare instead of you', t: 14, hold: 1, c: '#ff4338' }, { id: 'home', name: 'Homeward', d: 'Takes you straight back to the start', now: 1, hold: 1, c: '#bfc4b8' },
  { id: 'tab', name: 'Dead Man\u2019s Tab', d: 'Your next purchase is free', now: 1, c: '#43d088' }, { id: 'luck', name: 'Black Cat', d: 'Your next Mystery Box has something special', now: 1, c: '#8b6bff' }, { id: 'glaze', name: 'Free Upgrade', d: 'Upgrades the gun in your hands', now: 1, hold: 1, c: '#ff7a1c' }, { id: 'soup', name: 'House Special', d: 'One free perk', now: 1, c: '#ff5a45' },
  { id: 'feast', name: 'Last Supper', d: 'Every perk, free', now: 1, c: '#ffd45e' }, { id: 'coins', name: 'Grave Robber', d: 'Somewhere between 500 and 5,000 points', now: 1, c: '#f0c23a' }, { id: 'magnet', name: 'Iron Lung', d: 'Power-ups fly to you', t: 90, c: '#ff4152' }, { id: 'taffy', name: 'Cold Blood', d: 'Zombies move at half speed', t: 30, c: '#7fd3e8' },
  { id: 'hot', name: 'Hell Walker', d: 'You leave a trail of fire', t: 35, c: '#ff4f16' }, { id: 'urchin', name: 'Barbed', d: 'Anything that hits you gets blown back', t: 60, c: '#7a5cff' }, { id: 'ghost', name: 'Gone Ghost', d: 'Zombies can\u2019t see you', t: 12, hold: 1, c: '#dff2ff' }, { id: 'rain', name: 'Not Today', d: 'Next time you go down, you get straight up', now: 1, c: '#4d9dff' },
  { id: 'party', name: 'Lucky Strike', d: 'A random power-up, right here', now: 1, c: '#ff8ccb' }, { id: 'shower', name: 'Jackpot', d: 'Three random power-ups', now: 1, hold: 1, c: '#ffe066' }, { id: 'skip', name: 'Curtain Call', d: 'Ends the round', now: 1, hold: 1, c: '#8898bd' }, { id: 'lunch', name: 'Long Break', d: 'Next break lasts a minute longer', now: 1, c: '#c9a66d' },
  { id: 'chain', name: 'Live Wire', d: 'Shots jump to nearby zombies', t: 40, c: '#5cdcff' }, { id: 'fist', name: 'Sharp Edge', d: 'One-hit knife that heals you', t: 60, c: '#d0653f' }, { id: 'tips', name: 'Blood Money', d: 'Every hit pays extra', t: 45, c: '#82dd62' }, { id: 'tiny', name: 'Shrunken Dead', d: 'Tiny, weaker zombies', t: 45, c: '#ff8f77' },
  { id: 'fins', name: 'Bird Call', d: 'Calls two macaws, no gun needed', now: 1, hold: 1, c: '#3fb0b8' }, { id: 'pop', name: 'Pressure', d: 'A blast that throws everything back', now: 1, c: '#ff5f8c' },
];
const DROPS = { ammo: { name: 'Full Load', c: [.35, .9, 1], s: 'AMMO' }, glass: { name: 'One Shot', c: [1, .25, .2], t: 30, s: 'ONE SHOT' }, tide: { name: 'Clean Sweep', c: [.3, .6, 1], s: 'SWEEP' }, pay: { name: 'Double Pay', c: [1, .75, .2], t: 30, s: 'X2' }, fire: { name: 'Half Price', c: [.4, 1, .5], t: 20, s: 'HALF' } };
const CREW = [
  { id: 'mags', name: 'Rafa', full: 'Rafa Moura', job: 'Moto-taxi rider', css: '#35c4b5', bio: 'Knows every alley on the hill, and which ones to skip.' },
  { id: 'desmond', name: 'T\u00e9o', full: 'T\u00e9o Barros', job: 'Electrician', css: '#e6b04a', bio: 'Keeps the lights on for half the hill. Mostly legally.' },
  { id: 'ottoline', name: 'Lu', full: 'Lu Santana', job: 'Clinic nurse', css: '#ef5b47', bio: 'Steady hands and no patience for the dead.' },
  { id: 'tavi', name: 'Bia', full: 'Bia Nunes', job: 'Kite maker', css: '#b06bf0', bio: 'Flies them from the rooftops. Sharp lines, sharper eyes.' },
];
