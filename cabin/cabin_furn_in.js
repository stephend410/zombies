// furniture you bump into on the ground floor of the house. The rooms file (cabin_rooms.js) draws the same list, so what you see is what stops you. Yaw 0 looks to +z (south)
const FURN_IN = (() => {
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, B = (n, x, z, hx, hz, yaw, h, o) => ({ n, t: 'b', x, z, hx, hz, yaw, h, ...o }), C = (n, x, z, r, h, o) => ({ n, t: 'c', x, z, r, h, ...o });
  const chairs = []; for (let i = 0; i < 5; i++) { const x = -22.1 + i * 1.55; chairs.push(B('dchair', x, 21.74, .22, .22, [0, .10, 0, -.12, 0][i], .98)); if (i !== 2) chairs.push(B('dchair', x, 23.46, .22, .22, N + [0, -.08, 0, 0, .14][i], .98)); }
  return [
    // great hall: everything hugs the walls, so the middle is free to run in
    { n: 'hearth', t: 'b', x: -10.3, z: 15.6, hx: .6, hz: 1.6, yaw: 0, h: 4 }, { n: 'trunk', t: 'c', x: 5.6, z: 25.2, r: .6, h: 7 }, { n: 'gifts', t: 'c', x: 5.6, z: 25.2, r: 1.7, h: 2.2 },
    B('wing', -7.35, 14.0, .42, .44, -1.03, 1.2), B('wingt', -7.35, 17.55, .42, .60, -2.23, .86), C('stable', -7.4, 15.65, .27, .58), B('logs', -10.42, 13.3, .36, .28, E, .55), C('irons', -10.45, 17.6, .13, .8), B('clock', -10.44, 19.24, .30, .24, E, 2.35),
    B('cons', -10.45, 26.3, .9, .24, E, .86, { lan: .86 }), B('htable', 4.15, 29.44, .8, .25, N, .84, { lan: .84 }), B('settle', -4.0, 29.42, .92, .27, N, 1.25), C('nut', 10.48, 20.25, .28, 1.95), C('nut', 10.48, 24.75, .28, 1.95), B('cons2', 10.45, 15.55, .8, .24, W, .86, { lan: .86 }),
    B('piano', 10.42, 27.3, .78, .3, W, 1.25), C('stool', 9.62, 27.3, .2, .5), B('trophy', 3.8, 6.52, 1.0, .22, 0, 2.1), B('nbench', -3.7, 6.54, 1.0, .24, 0, .5), B('sbench', -10.45, 11.8, .9, .22, E, .48), C('fir', 10.35, 9.2, .48, 2.3), C('fir', -10.3, 29.1, .48, 2.3),
    // dining hall
    { n: 'dtable', t: 'b', x: -19, z: 22.6, hx: 4.2, hz: .7, yaw: 0, h: .8 }, ...chairs, B('dhead', -14.52, 22.6, .27, .27, W, 1.2), B('dtip', -17.75, 27.05, .23, .50, 2.5, .45),
    B('sboard', -19.85, 27.42, 1.3, .27, N, .95, { lan: .95 }), B('china', -25.0, 17.62, .95, .26, 0, 2.3), B('trol', -12.5, 27.3, .5, .27, N, .85), C('gramo', -26.4, 19.9, .28, 1.1), C('cstand', -21.8, 17.72, .2, 1.6),
    // kitchen. The island is the cookie stand
    { n: 'island', t: 'b', x: -15.6, z: 11.65, hx: 3.1, hz: .42, yaw: 0, h: 1.1 },
    B('kcount', -16.5, 3.63, 1.85, .33, 0, .94), B('larder', -11.62, 4.72, .92, .33, W, 2.15), B('range', -11.71, 6.58, .84, .42, W, .95), B('kside', -11.64, 8.36, .84, .35, W, .94, { lan: .94 }), B('scount', -13.2, 16.4, 1.9, .35, N, .94, { lan: .94 }), B('brack', -22.42, 11.32, .6, .3, E, 1.95), B('hutch', -22.46, 4.95, .95, .27, E, 2.2), C('sacks', -20.9, 3.78, .36, .75),
    // library
    B('books', 18.0, 18.42, 3.85, .2, 0, 4), B('books', 11.45, 27.55, 1.75, .2, E, 4), B('books', 13.55, 29.52, 1.85, .2, N, 4), B('books', 19.7, 29.52, 2.0, .2, N, 4), B('ladder', 19.3, 19.0, .22, .30, 0, 2.6),
    B('desk', 16.2, 21.3, .9, .45, 0, .8), B('dkchair', 16.5, 22.2, .25, .25, 2.75, 1.0), C('sack', 14.95, 21.45, .34, .75), C('globe', 17.75, 21.3, .32, 1.1), B('chest', 15.6, 26.2, 1.1, .47, N, .8), C('night', 17.05, 26.25, .24, .55), C('chess', 12.14, 26.9, .36, .72), C('lstool', 12.2, 26.12, .19, .48), C('lstool', 12.24, 27.66, .19, .48), B('catal', 21.6, 23.5, .55, .24, W, 1.15, { lan: 1.15 }),
    // mud room. The sled bench by the back door is a machine
    B('cubby', 13.45, 17.55, 1.9, .27, N, 1.9), B('boots', 19.6, 17.54, 1.75, .27, N, .5), B('skis', 21.5, 16.3, .7, .2, W, 1.9), C('dogbed', 12.1, 16.15, .5, .2), B('mbench', 16.5, 13.3, 1.1, .22, 0, .46, { lan: .46 }), C('poles', 11.6, 8.65, .2, .65), B('sledst', 21.5, 10.75, .25, .20, W, 1.4),
  ];
})();
