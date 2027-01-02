// What the newer parts of the map want kept by "Save and exit": one line each (see save.js).
{
  Save.add('goals', () => BALL.n || undefined, v => { BALL.n = Save.int(v, 0, 9999); if (BALL.n) BALL.sung = 1; });
  Save.add('forge2', () => FRG.st ? 1 : undefined, v => { if (v) { FRG.st = 2; FRG.t = 9; } });
  Save.add('cats', () => JAG.cur === G.round ? G.round : JAG.next, v => { v = Save.int(v, 0, 9999, 0); if (v >= G.round) JAG.next = v; });
  Save.add('storm2', () => [SM.on ? 1 : 0, SM.b.filter((b, i) => b.s === 3 && !(SM.gd && SM.gd.b === i)).map(b => b.c), SM.kl], v => { v = Save.list(v); const c = Save.list(v[1]).filter((k, i, a) => k >= 0 && k < 3 && Number.isInteger(k) && a.indexOf(k) === i).slice(0, 3); c.forEach((k, i) => Object.assign(SM.b[i], { s: 3, c: k, x: SMK.cage[k][0], z: SMK.cage[k][1], y: World.H(SMK.cage[k][0], SMK.cage[k][1]) + 1.1, by: '' })); SM.on = v[0] && c.length === 3 ? 1 : 0; SM.sh = null; SM.gd = null; SM.kl = c.length || SM.on ? SMK.kills : Save.int(v[2], 0, SMK.kills, 0); });
  // the Motor core that fell out of the Enforcer's motorcycle and still lies there, and how many hits the blue macaw has left in her
  Save.add('core', () => G.mp4 && !G.have.wp4 ? G.mp4 : undefined, v => { v = Save.list(v); if (v.length === 3 && v.every(Number.isFinite) && World.ci(v[0], v[1]) >= 0) G.mp4 = v; });
  Save.add('mcout', () => G.mcOut ? 1 : undefined, v => { G.mcOut = v ? 1 : 0; }); // the one Macaw is gone from the bench
  Save.add('skyhp', () => G.built.free && !G.built.storm ? G.skyHp : undefined, v => { G.skyHp = Save.int(v, 1, SKYHP, SKYHP); });
  // your own: the egg on its way (a teammate takes theirs again from the last head, the heads stay fed), and which machines paid you for lying down
  Save.add('egg2', () => { const o = SM.own[SM.me()]; return o && o[0] > 0 && o[0] < 4 ? [o[0], o[1]] : undefined; }, v => { v = Save.list(v); const n = Save.int(v[0], 0, 3, 0); if (n && G.host) SM.own[SM.me()] = [n, Save.int(v[1], 0, 9999, G.round)]; }, 1);
  Save.add('lying', () => { const L = Object.keys(G.P.prP || {}).filter(k => G.P.prP[k]); return L.length ? L : undefined; }, v => { G.P.prP = {}; for (const k of Save.list(v)) if (Save.has(SOUPS, k)) G.P.prP[k] = 1; }, 1);
}
