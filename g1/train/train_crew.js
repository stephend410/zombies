// The four thieves: which bodies to fetch (crew/west-*), and what you see of yourself: gloves and sleeves.
globalThis.CRW_SET = 'west';
{ const w0 = View.hn.wear, G = {
  mags: { back: [.115, .055, .030], hide: [.130, .066, .036], pad: [.050, .026, .016] },
  desmond: { back: [.085, .038, .018], hide: [.100, .048, .024], pad: [.036, .018, .010] },
  ottoline: { back: [.250, .125, .055], hide: [.280, .150, .070], pad: [.120, .058, .024] },
  tavi: { back: [.022, .019, .019], hide: [.030, .025, .023], pad: [.012, .010, .010] },
}; View.hn.wear = id => { const g = G[id] || G.mags; return { ...w0(id), ...g, trim: g.pad.map(v => v * 1.35), knk: g.back.map(v => v * .86) }; }; }
{ const PA = Rig, l0 = PA.look, n3 = (z, t) => noise3(z * 60 + 9, Math.cos(t) * 3 + 9, Math.sin(t) * 3 + 9), W = {
  mags: { hem: .034, fold: 1, thick: 1.45, top: [.205, .108, .046], pat: (z, t) => { const s = Math.abs(z - .088) < .0022 || Math.abs(t - 3.0) < .05 ? .55 : 1, d = .72 + .55 * n3(z * .5, t); return [.205 * s * d, .108 * s * d, .046 * s * d]; } },
  desmond: { hem: .175, fold: 1, thick: 1.1, top: [.60, .54, .42], pat: (z, t, a) => z < .188 ? [.42, .37, .28] : Math.abs(z - .335) < .012 ? [.02, .016, .016] : a % 4 === 1 ? [.13, .022, .016] : [.60, .54, .42] },
  ottoline: { hem: .040, fold: 1, thick: .8, top: [.010, .040, .044], pat: z => z > .062 && z < .070 ? [.66, .40, .09] : [.010, .040, .044] },
  tavi: { hem: .050, fold: 1, thick: .95, top: [.044, .062, .038], pat: z => z < .062 ? [.60, .56, .47] : z < .105 ? [.014, .012, .012] : [.044, .062, .038] },
}; PA.look = function (id) { return { ...l0.call(this, id), extra: null, puff: 0, ...(W[id] || W.mags) }; }; }
