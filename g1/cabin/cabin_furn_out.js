// what stands about outside and stops you. cabin_out.js draws the same list, so what you see is what you bump into. Yaw 0 looks to +z (south). lv: 'deck' things stand on the deck's boards (World.H knows)
const FURN_OUT = [
  // ---- front yard. The pickup, nose to the road, in three pieces (cab, bed, bonnet) that fit the drawing. Its middle is VAN
  { n: 'pickup', t: 'b', x: 14.10, z: 38.33, hx: .90, hz: .72, yaw: .3, h: 1.6 }, { n: 'pickbed', t: 'b', x: 13.62, z: 36.76, hx: .95, hz: .97, yaw: .3, h: 1.08 }, { n: 'picknose', t: 'b', x: 14.49, z: 39.59, hx: .93, hz: .64, yaw: .3, h: 1.12 },
  { n: 'snowman', v: 0, t: 'c', x: -10.4, z: 41.8, r: .62, h: 1.9 }, { n: 'snowman', v: 1, t: 'c', x: 18.4, z: 47.6, r: .55, h: 1.8 },
  { n: 'sled', t: 'b', x: -12.4, z: 34.9, hx: .28, hz: .58, yaw: .5, h: .34 },
  ...[35.3, 39.0, 42.7, 46.4].flatMap(z => [{ n: 'cane', v: 1, t: 'c', x: -2.2, z, r: .12, h: 2.9 }, { n: 'cane', v: -1, t: 'c', x: 2.2, z, r: .12, h: 2.9 }]),
  { n: 'pine', lit: 1, t: 'c', x: -12.2, z: 47.0, r: .3, h: 9 }, { n: 'pine', lit: 1, t: 'c', x: 9.2, z: 45.0, r: .3, h: 9 },
  // ---- the drive: what the plough pushed aside, the letter box, tonight's delivery, two lamps
  { n: 'bank', t: 'b', x: 22.95, z: 34.4, hx: .8, hz: 3.6, yaw: 0, h: .8 }, { n: 'bank', t: 'b', x: 39.15, z: 37.0, hx: .8, hz: 2.5, yaw: 0, h: .85 }, { n: 'bank', t: 'b', x: 23.7, z: 49.1, hx: 1.5, hz: .8, yaw: 0, h: .75 }, { n: 'bank', t: 'b', x: 37.8, z: 49.1, hx: 2.0, hz: .8, yaw: 0, h: .8 }, { n: 'bank', t: 'b', x: 39.1, z: 25.6, hx: .8, hz: 1.4, yaw: 0, h: .75 },
  { n: 'mail', t: 'c', x: 25.9, z: 49.0, r: .16, h: 1.25 }, { n: 'parcels', t: 'b', x: 34.6, z: 48.9, hx: .55, hz: .42, yaw: .15, h: .72 },
  { n: 'lamppost', t: 'c', x: 23.1, z: 46.6, r: .13, h: 2.7 }, { n: 'lamppost', t: 'c', x: 38.9, z: 33.7, r: .13, h: 2.7 },
  // ---- the side path
  { n: 'woodpile', t: 'b', x: 30, z: 7.15, hx: 1.9, hz: .48, yaw: 0, h: 1.35 }, { n: 'stump', t: 'c', x: 29.2, z: 4.6, r: .34, h: .5 }, { n: 'wash', t: 'b', x: 22.4, z: -5.35, hx: 3.6, hz: .10, yaw: 0, h: 2.0 },
  { n: 'pine', t: 'c', x: 21.4, z: 4.2, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 36.6, z: 2.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 26.0, z: 1.6, r: .3, h: 9 }, { n: 'pine', t: 'c', x: 32.2, z: .8, r: .3, h: 9 }, { n: 'lantern', v: -1, t: 'c', x: 37.6, z: -3.4, r: .12, h: 2.4 }, { n: 'sidelamp', t: 'c', x: 24.0, z: 7.3, r: .12, h: 2.4 },
  // ---- the back deck
  { n: 'tub', t: 'c', x: -12.8, z: -1.6, r: 1.08, h: .95 }, { n: 'grill', t: 'c', x: 10.2, z: 5.1, r: .40, h: 1.1 },
  { n: 'chair', t: 'b', x: -4.7, z: 4.9, hx: .38, hz: .44, yaw: Math.PI - .2, h: .95 }, { n: 'chair', t: 'b', x: -3.1, z: 4.95, hx: .38, hz: .44, yaw: Math.PI + .25, h: .95 }, { n: 'chair', t: 'b', x: -9.6, z: -4.9, hx: .38, hz: .44, yaw: Math.PI + .1, h: .95 }, { n: 'chair', t: 'b', x: -7.9, z: -4.8, hx: .38, hz: .44, yaw: Math.PI - .25, h: .95 },
  // the balcony's posts on the deck and the porch's posts, drawn by cabin_house.js
  ...[-10.6, -5.3, 5.3, 10.6].map(x => ({ n: 'post', t: 'c', x, z: .35, r: .20, h: 3.6 })), ...[-8.6, -3.05, 3.05, 8.6].map(x => ({ n: 'post', t: 'c', x, z: 32.75, r: .34, h: 3.4 })),
  // the stone buttresses at the house's corners, drawn by cabin_shell.js
  ...[[22.37, 30.37], [38.37, 24.37], [-11.37, 30.37], [38.37, 7.63]].map(([x, z]) => ({ n: 'butt', t: 'b', x, z, hx: .62, hz: .62, yaw: 0, h: 2.3 })),
  // ---- the woods. Lanterns on posts show the way
  ...[[-6.1, -15.0, 1], [13.0, -13.1, 1], [25.5, -12.0, 1], [36.0, -11.2, -1], [25.5, -19.4, -1], [17.3, -27.0, 1], [10.4, -27.3, 1], [-17.0, -22.4, 1], [-20.6, -13.0, 1], [-28.4, -17.6, -1], [-33.6, -13.4, -1], [-25.4, -29.2, -1]].map(([x, z, v]) => ({ n: 'lantern', v, t: 'c', x, z, r: .12, h: 2.4 })),
  { n: 'bigsnow', t: 'c', x: -1.4, z: -34, r: .9, h: 2.8 }, ...[[1.35, -31.9, 0], [2.0, -33.9, 1], [1.4, -36.1, 2], [-.2, -37.2, 3], [-2.9, -37.1, 4], [-4.5, -35.9, 5], [-5.0, -34.1, 6]].map(([x, z, v]) => ({ n: 'small', v, t: 'c', x, z, r: .30, h: .95 })),
  { n: 'bench', t: 'b', x: -11.6, z: -19.7, hx: 1.0, hz: .28, yaw: .25, h: .5 },
  { n: 'well', t: 'c', x: -40.1, z: -12.4, r: 1.0, h: 1.0 },
  { n: 'graves', v: 0, t: 'b', x: -35.0, z: -25.2, hx: .5, hz: .22, yaw: 1.4, h: 1.0 }, { n: 'graves', v: 1, t: 'b', x: -34.5, z: -28.2, hx: .5, hz: .22, yaw: 1.1, h: 1.0 }, { n: 'graves', v: 2, t: 'b', x: -31.9, z: -31.2, hx: .5, hz: .22, yaw: .3, h: 1.0 }, { n: 'graves', v: 3, t: 'b', x: -29.2, z: -31.3, hx: .5, hz: .22, yaw: -.12, h: 1.0 }, { n: 'graves', v: 4, t: 'b', x: -26.4, z: -23.2, hx: .5, hz: .22, yaw: -2.2, h: 1.0 },
  // where the sleigh came down: the hull, its torn-off prow, two burst sacks and the bigger presents
  { n: 'sleigh', t: 'b', x: 25.6, z: -30.2, hx: 1.12, hz: 2.3, yaw: -2.29, h: 1.5 }, { n: 'prow', t: 'c', x: 22.9, z: -32.5, r: .62, h: 1.1 }, { n: 'sack', v: 0, t: 'c', x: 27.25, z: -31.1, r: .56, h: .85 }, { n: 'sack', v: 1, t: 'c', x: 25.2, z: -28.15, r: .50, h: .7 },
  { n: 'papercrate', t: 'b', x: 21.98, z: -35.86, hx: .27, hz: .27, yaw: .35, h: .62 }, // the third roll of wrapping paper stands in it
  { n: 'gift', v: 0, t: 'b', x: 23.3, z: -29.4, hx: .24, hz: .24, yaw: .5, h: .42 }, { n: 'gift', v: 1, t: 'b', x: 28.3, z: -30.2, hx: .27, hz: .27, yaw: 1.1, h: .36 }, { n: 'gift', v: 2, t: 'b', x: 26.4, z: -33.1, hx: .22, hz: .22, yaw: .2, h: .48 },
];
