// Things Favela's shared code asks about that this place does not have, answered with "none".
const HALLD = [], GATES = [], SITE = { heads: [], badge: null }, makeGate = () => new Mesh();
const CABM = { kit: [-10.2, 31.4], crew: [-9.4, 31.6], ttl: [-9, 47.2, .28], light(R, t) { R.light(-6, 4.4, 41, 14, .9, .55, .28); } }; // where the menu's camera stands
// what your boots sound like
function cabFloor(x, z, y) { const W = World, k = W.ci(x, z); if (W.deck[k] && y > HI - .85) return 'wood'; const q = W.kind[k]; if (q === 2 || q === 3) return 'wood'; if (q === 4 || q === 5) return 'stone'; const a = W.area[k]; return a === 13 ? 'plank' : a === 4 ? 'tile' : a >= 11 && a <= 14 ? 'dirt' : 'wood'; }
// where the parts lie, and what they are called here
{ const P = PARTS, S = (k, n, at) => { P[k].name = n; P[k].at = at; };
  S('sh1', 'Sled runner', [[-11.2, 11.4], [-8.4, 21.2], [-17.8, 21]]); S('sh2', 'Leather straps', [[17.8, 23.4], [8.2, 33], [17.6, 33.2]]); S('sh3', 'Stained glass', [[-26.8, 36], [-22, 47.6], [23.4, 47.6]]);
  S('wp1', 'Leaf blower', [[-26.6, -6], [-21.6, -12], [-12, -12]]); S('wp2', 'Ice core', [[8.6, -8], [-3.6, -9.6], [16, -9]]); S('wp3', 'Copper kettle', [[17.8, 18.2], [8, 11], [16, 21.2]]); }
GUNS.macaw && Object.assign(GUNS.macaw, { name: 'Snowball Launcher' });
