// what stands about outside and stops you. cabin_out.js draws the same list
const FURN_OUT = [
  // the old truck, nose to the east, in three pieces (its bed, the cab and the bonnet) that fit the drawing
  { n: 'car', t: 'b', x: 13.76, z: 43.52, hx: .92, hz: .95, yaw: .25, h: 1.05 }, { n: 'carcab', t: 'b', x: 15.34, z: 43.11, hx: .72, hz: .92, yaw: .25, h: 1.6 }, { n: 'carnose', t: 'b', x: 16.60, z: 42.79, hx: .58, hz: .92, yaw: .25, h: 1.12 },
  { n: 'snowman', v: 0, t: 'c', x: -12.6, z: 41.6, r: .62, h: 1.9 }, { n: 'snowman', v: 1, t: 'c', x: 19.4, z: 32.8, r: .55, h: 1.8 }, { n: 'snowman', v: 2, t: 'c', x: -6.4, z: -2.6, r: .55, h: 1.75 },
  { n: 'woodpile', t: 'b', x: -20, z: 22.5, hx: .5, hz: 1.3, yaw: 0, h: 1.3 }, { n: 'stump', t: 'c', x: -20.86, z: 23.5, r: .32, h: .5 }, { n: 'well', t: 'c', x: -20, z: 43.4, r: 1.0, h: 1.0 },
  { n: 'pine', t: 'c', x: -6, z: 45.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 5.4, z: 46.4, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 22.6, z: 38.4, r: .3, h: 9 }, { n: 'pine', t: 'c', x: -25.6, z: 20.2, r: .3, h: 9 }, { n: 'pine', t: 'c', x: -24.4, z: 3.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: -14.6, z: -8.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 13.4, z: -2.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 24.4, z: 6, r: .3, h: 9 },
  { n: 'gen', t: 'b', x: -26.8, z: -9.2, hx: .7, hz: 1.2, yaw: 0, h: 1.4 }, { n: 'drum', t: 'c', x: -27.35, z: -12.35, r: .33, h: .9 }, { n: 'drum', t: 'c', x: -26.62, z: -12.42, r: .33, h: .9 }, { n: 'cans', t: 'b', x: -27.5, z: -11.45, hx: .22, hz: .42, yaw: 0, h: .48 },
  { n: 'sleighbig', t: 'b', x: 17.6, z: 4.4, hx: 1.1, hz: 2.3, yaw: -.7, h: 1.4 }, { n: 'logs', t: 'b', x: -9.4, z: 7.6, hx: 1.5, hz: .6, yaw: .1, h: 1.0 }, { n: 'bench', t: 'b', x: 9.6, z: -4.6, hx: .35, hz: 1.0, yaw: 0, h: .5 }, { n: 'firepit', t: 'c', x: -7.4, z: 2.6, r: .85, h: .42 },
  { n: 'graves', v: 0, t: 'b', x: 33.6, z: -9.6, hx: .5, hz: .22, yaw: 0, h: 1.0 }, { n: 'graves', v: 1, t: 'b', x: 30.8, z: -10.2, hx: .5, hz: .22, yaw: .1, h: 1.0 }, { n: 'graves', v: 2, t: 'b', x: 27.8, z: -9.4, hx: .5, hz: .22, yaw: -.1, h: 1.0 }, { n: 'graves', v: 3, t: 'b', x: 29.2, z: -12.3, hx: .5, hz: .22, yaw: .12, h: 1.0 }, { n: 'graves', v: 4, t: 'b', x: 31.9, z: -6.6, hx: .5, hz: .22, yaw: -.16, h: 1.0 },
  // lights and signs on posts: striped canes along the front path, plain posts everywhere else (yaw: which way the arm points)
  ...[[-2.5, 40.4, 1], [2.5, 40.4, -1], [-2.5, 44.8, 1], [2.5, 44.8, -1]].map(([x, z, v]) => ({ n: 'cane', v, t: 'c', x, z, r: .12, h: 2.5 })),
  ...[[-22.3, 26.6, 0], [-22.4, 12.4, 0], [-20.9, -2.9, 0], [-3.4, 6.6, 0], [7.7, 6.2, 0], [24.9, -8.2, 0], [27.0, -.9, 0], [12.2, 40.6, 0], [-16.9, 45.0, 0]].map(([x, z, yaw]) => ({ n: 'lantern', yaw, t: 'c', x, z, r: .12, h: 2.4 })),
  { n: 'pole', t: 'c', x: -18.7, z: 3.0, r: .16, h: 6 }, { n: 'mail', t: 'c', x: 3.5, z: 47.9, r: .16, h: 1.25 }, { n: 'icesign', t: 'c', x: -3.4, z: -2.9, r: .1, h: 1.5 },
  // the two chimneys on the outside walls, drawn by cabin_house.js, and the little trees behind the presents, drawn by cabin_gifts.js
  ...[[-19.72, 28], [19.72, 28.5]].map(([x, z]) => ({ n: 'chimney', t: 'b', x, z, hx: .56, hz: 1.0, yaw: 0, h: 8 })),
  ...[[-17.12, 13], [17.32, 30.4], [8, 42.72], [-13, 2.28], [33, 25.32]].map(([x, z]) => ({ n: 'crtree', t: 'c', x, z, r: .26, h: 1.5 })),
  // the balcony's posts, drawn by cabin_house.js
  ...[-6.8, -2.6, 2.6, 6.8].map(x => ({ n: 'post', t: 'c', x, z: 36.8, r: .2, h: 3.5 })),
];
