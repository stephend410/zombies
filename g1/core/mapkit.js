// CORE, the same on every map: what a map tells the core about itself. Every map has a small file of its own, map_core.js, loaded right before this one: globalThis.MAPSET = { ... }. What it leaves out reads as below
const MAP = {
  id: 'favela', // names the saves of this map's speed record
  start: { x: 0, z: 0, y: 0, d: 1.2 }, // where you begin and come back: the middle of four spots, how high the floor is, how far apart they are
  net: [-68, -66, 122, 116, 0], // the piece of the world that zombies can be in, for telling friends where they are: x, z, how wide, how deep, lowest floor
  doorNear: 2.4, // a door is yours to open when its floor is this close to yours
  deepAreas: 5, // from this area on a door says where it leads by itself
  // its words
  gum: 'Gum', chewed: ' chewed ', box: 'Mystery Box', door: 'Clear the way', shieldPart: 'Shield part', otherPart: 'Part of The Macaw', maxed: 'That gun is as good as it gets', shieldGone: ['Shield broken', 'Pick up a new one at the shield bench', 2.6],
  // the box, the bar, the doors and the power
  beamUp: 0, boxLight: [7, 1.5, .85, .24], // how far above the box its beam starts, and the light on what comes out: reach, red, green, blue
  bar: [0, -400], barFront: .5, barBack: 0, bare: /^The /, // where the bar stands (far off the map: none), how far in front of it you can see it from, a sign on its back too, names that take no 'the'
  machines: [], // perk machines besides the ones the world file sets out
  ownDoors: 0, // the map draws its own doors
  dark: [], gumLight: [.2, 1.1, .75], dim: .57, badge: null, // areas with lamps that wait for the power, the light on the bar, how dark it is before, where the badge lies
  altAreas: () => [], up: { why: () => 'Something is still missing', first: () => '', next: () => '' }, // what opens Weapon Upgrade here: the areas, why it is shut, what to do first, what comes next
  core: { wait: .5, hint: () => '' }, // the last part of the wonder weapon: when the game says that it fell, and where it hides
  van: [0, -400], vanLights: [0, .84, 3.85, .35, 0], cage: [0, -400], locks: [], // the ride out and its lamps: way it faces, how far apart, how far out, smoke height, stands on open ground; the caged bird and its locks
  gumKey: 'gums', // where your five are saved
  wild: null, floor: null, noMusic: [], noKeys: [], suit: 0, // its own challenge for the Jaguar Bow, its own floor sounds, music it goes without, buttons it goes without, sleeves of a space suit
  eyes: { a: [.44, .27, .22], b: [.47, .51, .49], c: [.33, .20, .17], d: [.38, .43, .42], g: [.045, .34, .035] }, // the eyes of the dead, and how much they glow
  // the menu and the counters
  fireworks: 0, moths: 1, menu: () => ({ up: 0, kit: [14, 37.5], crew: [-9, 38.2], ttl: [-15.5, 39.6, -1.18] }), logo: { w: 2.4, line: 1.92, end: 2.6, x: .34, pass: [600, 34] }, hud: {},
  ...(globalThis.MAPSET || {}),
};
MAP.hud = { left: ['flame', 'bird'], ...MAP.hud }; // its own round counter (wide, round), its own round on the pause card (pause), what is left to do on that card (left), when a fire altar needs no marker (noAltar)
// a world with one floor needs none of these. One with a floor above another brings its own
World.shut ||= function (x, y, z) { return World.block[World.ci(x, z)] === 1; }; // is this point inside something
World.Hb ||= function (x, z) { return World.H(x, z); }; // the floor under a thing that flies or rolls at that height
World.dy ||= function (d) { return World.H((d.r[0] + d.r[2]) / 2, (d.r[1] + d.r[3]) / 2); }; // the floor a door stands on
World.sn ||= function (s) { return s.w !== undefined ? World.ci(s.ix, s.iz) : World.ci(s.x, s.z); }; // the square a way in opens onto
World.areaOf ||= MAP.areaOf || function (x, z) { const k = World.ci(x, z); return World.kind[k] === 2 ? 1 : World.area[k]; }; // the area a place belongs to by name
World.areaAt ||= function (x, z) { return World.area[World.ci(x, z)]; };
// where player number i stands at the start, always on the floor
MAP.spot = i => { const S = MAP.start, x = S.x + (i % 2 ? S.d : -S.d) * (S.flip ? -1 : 1), z = S.z + (i > 1 ? -S.d : S.d); return [x, z, World.H(x, z, S.y)]; };
