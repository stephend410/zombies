// Things Favela's shared code asks about that this place does not have, answered with "none".
const HALLD = [], GATES = [], SITE = { heads: [], badge: null }, makeGate = () => new Mesh();
const CABM = { kit: [-6.6, 18, 1.0], crew: [-6.2, 19, 1.0], ttl: [0, 3.4, 56], light() { } }; // where the menu's camera stands
// what your boots sound like
function cabFloor(x, z, y) { const W = World, k = W.ci(x, z); if (W.deck[k] && y > HI - .85) return W.uar[k] === AR.roof ? 'dirt' : W.uar[k] === AR.balcony ? 'plank' : 'wood'; const q = W.kind[k]; if (q === 2 || q === 3 || q === 6) return 'wood'; if (q === 4 || q === 5) return 'stone'; const a = W.area[k]; return a === AR.garage ? 'stone' : a === AR.kitchen ? 'tile' : a === AR.yard || a >= AR.woods ? 'dirt' : a === AR.porch || a === AR.deck ? 'plank' : 'wood'; }
// where the parts lie, and what they are called here
{ const P = PARTS, S = (k, n, at) => { P[k].name = n; P[k].at = at; };
  S('sh1', 'Sled rails', [[-24.6, 18.4], [-12.4, 26.6], [-22, 15.8]]); S('sh2', 'Sled board', [[24, 10], [36.2, 22.2], [23.4, 22.6]]); S('sh3', 'Rope', [[12.6, 28.4], [20.4, 28.6], [14, 25]]);
  S('wp1', 'Leaf blower', [[-13, -4.6], [13, 1], [8, -4.6]]); S('wp2', 'Ice core', [[-5, -20], [-15, -33], [2.4, -25]]); S('wp3', 'Copper kettle', [[20, -30], [27, -27], [-31, -27]]); }
delete PARTS.wp4; // Favela's fourth part, out of the Enforcer's motorcycle
GUNS.macaw && Object.assign(GUNS.macaw, { name: 'Snowball Launcher' });

// how a place answers a step: [echo in the big room sense, how loud the first slap off the walls is, how late it comes]
function cabEcho(x, z, y) { const W = World, k = W.ci(x, z); if (k < 0) return [.05, 0, 0]; const up = y !== undefined && y > HI - .85, a = up && W.uar ? W.uar[k] : W.area[k]; if (up ? !W.uroof[k] : !W.roof[k]) return [.03, 0, 0]; if (a === AR.cellar) return [.30, .26, .09]; if (a === AR.hall || a === AR.gallery) return [.24, .20, .08]; if (a === AR.garage) return [.24, .22, .06]; return [.12, .11, .045]; } // snow outside swallows everything
