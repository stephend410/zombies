// furniture you bump into on the ground floor of the house. The rooms file (cabin_rooms.js) draws the same list, so what you see is what stops you. Yaw 0 looks to +z (south)
const FURN_IN = (() => {
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, B = (n, x, z, hx, hz, yaw, h, o) => ({ n, t: 'b', x, z, hx, hz, yaw, h, ...o }), C = (n, x, z, r, h, o) => ({ n, t: 'c', x, z, r, h, ...o });
  // the dinner: the chairs stand tight to the table, so there is a wide way all round it
  const chairs = [[-22.15, 21.58, .12], [-20.9, 21.55, -.08], [-19.65, 21.60, .05], [-17.1, 21.55, -.14], [-15.75, 21.60, .10], [-22.2, 23.62, N - .1], [-20.95, 23.60, N + .08], [-19.6, 23.64, N + .16], [-17.15, 23.62, N - .12], [-15.6, 23.60, N + .06]].map(([x, z, a]) => B('dchair', x, z, .22, .22, a, .98)); 
  return [
    // great hall: everything hugs the walls, so the middle is free to run in
    { n: 'hearth', t: 'b', x: -10.3, z: 15.6, hx: .6, hz: 1.6, yaw: 0, h: 4 }, { n: 'trunk', t: 'c', x: 5.6, z: 25.2, r: .6, h: 7 }, { n: 'gifts', t: 'c', x: 5.6, z: 25.2, r: 1.7, h: 2.2 },
    B('wing', -10.12, 18.28, .42, .44, 1.95, 1.2), C('stable', -10.42, 12.62, .27, .58), B('logs', -10.42, 13.3, .36, .28, E, .55), C('irons', -10.45, 17.6, .13, .8), B('clock', -10.44, 19.24, .30, .24, E, 2.35),
    B('cons', -10.45, 26.3, .9, .24, E, .86, { lan: .86 }), B('htable', 4.15, 29.44, .8, .25, N, .84, { lan: .84 }), B('settle', -4.15, 29.42, .92, .27, N - .06, 1.25), C('nut', 10.48, 20.25, .28, 1.95), C('nut', 10.48, 24.75, .28, 1.95), B('cons2', 10.45, 15.55, .8, .24, W, .86, { lan: .86 }),
    B('grand', 9.42, 28.1, .80, 1.0, -2.55, 1.0), B('trophy', -10.50, 9.05, 1.0, .22, E, 2.1), B('nbench', -3.42, 13.4, 1.0, .24, W, .5), B('sbench', -10.48, 11.25, .9, .22, E, .48), C('fir', 10.35, 8.35, .48, 2.3), C('fir', -10.3, 29.2, .48, 2.3),
    // the party, cut off (drawn by cabin_feel_hall.js), all of it along the walls and the sides of the stairs: the middle of the hall belongs to whoever runs a horde round it. What blocked the way up is the heap at the foot of the stairs (cabin_ways.js)
    B('cham', -3.72, 16.6, .75, .48, W, .78), B('buffet', 3.55, 14.2, .42, 1.70, 0, .80), C('ctail', -9.35, 29.35, .30, 1.06), B('bsofa', -10.32, 24.35, 1.02, .46, E, .92), C('cheap', 10.2, 7.0, .55, .88),
    // dining hall
    { n: 'dtable', t: 'b', x: -19, z: 22.6, hx: 4.2, hz: .7, yaw: 0, h: .8 }, ...chairs, B('dhead', -23.68, 22.6, .27, .27, E, 1.4),
    B('sboard', -19.85, 27.42, 1.3, .27, N, .95, { lan: .95 }), B('china', -25.0, 17.62, .95, .26, 0, 2.3), B('trol', -12.5, 27.3, .5, .27, N, .85), C('gramo', -26.42, 18.05, .28, 1.1), C('cstand', -21.8, 17.72, .2, 1.6),
    // kitchen. The island is the cookie stand
    { n: 'island', t: 'b', x: -16.9, z: 11.65, hx: 3.1, hz: .42, yaw: 0, h: 1.1 },
    B('kcount', -16.5, 3.63, 1.85, .33, 0, .94), B('pantry', -11.86, 4.45, 1.2, .69, W, 4), B('range', -11.71, 6.58, .84, .42, W, .95), B('icebox', -11.62, 8.12, .66, .36, W, 1.85), B('iced', -12.27, 8.625, .31, .05, -.4363, 1.8), B('block', -16.5, 7.1, 1.1, .48, 0, .9, { lan: .9 }), B('bsack', -21.95, 3.75, .42, .28, .4, .3), B('kcrate', -11.52, 15.70, .34, .25, E, .32), B('kstool', -11.48, 14.95, .30, .20, E, .36), B('scount', -13.2, 16.4, 1.9, .35, N, .94, { lan: .94 }), B('brack', -15.95, 16.42, .6, .3, N, 1.95), B('hutch', -22.46, 4.95, .95, .27, E, 2.2), C('sacks', -20.9, 3.78, .36, .75),
    // library
    B('books', 18.0, 18.42, 3.85, .2, 0, 4), B('books', 11.45, 27.55, 1.75, .2, E, 4), B('books', 13.55, 29.52, 1.85, .2, N, 4), B('books', 19.7, 29.52, 2.0, .2, N, 4), B('ladder', 15.0, 18.82, .22, .26, 0, 2.6),
    B('tips', 13.1, 27.62, 1.40, .50, 0, 1.0), B('tips2', 13.1, 28.72, 1.40, .60, 0, 2.5), C('bpile', 21.15, 28.95, .50, .34), B('board', 11.72, 25.02, .66, .22, E, 1.85), B('arm', 18.35, 28.72, .48, .46, N - .25, 1.3), B('gcase', 20.0, 29.05, .65, .20, N, .5), C('night', 17.62, 29.05, .24, .55),
    B('desk', 17.0, 22.7, .96, .49, 1.47, .8, { lan: .8 }), B('dkchair', 17.82, 22.55, .25, .25, -1.65, 1.0), C('globe', 20.9, 19.55, .32, 1.1), B('catal', 21.55, 23.5, .55, .24, W, 1.15),
    // mud room. The sled bench by the back door is a machine
    B('cubby', 13.45, 17.55, 1.9, .27, N, 1.9), B('boots', 19.6, 17.54, 1.75, .27, N, .5), B('skis', 21.5, 16.3, .7, .2, W, 1.9), B('lboots', 19.6, 17.05, 1.7, .22, 0, .3), B('lboots', 13.45, 17.12, 1.8, .16, 0, .3), C('brolly', 14.88, 8.6, .21, .6), C('dogbed', 12.1, 16.15, .5, .2), B('mbench', 16.5, 13.3, 1.1, .22, 0, .46, { lan: .46 }), C('poles', 11.6, 8.65, .2, .65), B('sledst', 21.5, 10.75, .25, .20, W, 1.4),
  ];
})();
