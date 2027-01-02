// ZOMBIES: what you have earned, kept on this device. Experience, gun levels, records. The front page and every map read and write the same record.
// It is yours alone: nothing here is sent anywhere or ranked against anybody. If accounts open again, the server's experience takes over (see Acc.xp) and this keeps the guns and the records.
const Prog = {
  KEY: 'zombies_prog', d: null, run: null, TOP: 20,
  // the guns that level. Bows, wonder guns, launchers and thrown things have their own upgrades and are not in here
  GUNS: { rivet: 'Hustler', viper: 'Viper', twins: 'Twin Vipers', gold50: 'O Chefe', sussurro: 'Sussurro', stitcher: 'Stitcher', wasp: 'Wasp', hummer: 'Hummingbird', drumline: 'Drumline', hush: 'Hush 45', propina: 'Propina', longshore: 'Executioner', switchback: 'Jaguar', skimmer: 'Skipshot', rattler: 'Rattler', kingfisher: 'Kingfisher', gaff: 'Loudmouth', barnacle: 'Thunderclap', backhand: 'Backhand', hail: 'Hailstorm', kettle: 'Sledgehammer', landslide: 'Landslide', needle: 'Widowlight', actgod: 'Act of God',
    court: 'Judgment .50', bolt: 'Deadbolt', flare: 'Go To Hell', four: 'Four Coffins', cgb: 'Cold Goodbye', spine: 'Spinebreaker', water: 'Hell & High Water', cain: 'Cain & Abel', bone: 'Bonesaw', rush: 'Bloodrush', hang: 'Hangman', deadeye: 'Deadeye', nail: 'Coffin Nail', skull: 'Skullcracker' },
  WEST: new Set(['court', 'bolt', 'flare', 'four', 'cgb', 'spine', 'water', 'cain', 'bone', 'rush', 'hang', 'deadeye', 'nail', 'skull']),
  // [level, key, its name on a modern gun, on a western one, what it does]
  PARTS: [[2, 'sight', 'Tuned sights', 'Brass sights', 'Shots land closer together'], [4, 'mag', 'Extended magazine', 'Extended magazine', 'A fifth more bullets in the gun'], [6, 'load', 'Quick reload', 'Quick reload', 'Reloads faster'], [8, 'grip', 'Rubber grip', 'Leather wrapped grip', 'Steadier from the hip'], [10, 'kick', 'Muzzle brake', 'Heavy barrel', 'A quarter less recoil'], [12, 'deep', 'Hard rounds', 'Hard rounds', 'Goes through one more zombie'], [15, 'hand', 'Light frame', 'Quick draw holster', 'Comes up and aims faster'], [20, 'gold', 'Mastered', 'Mastered', 'A quarter more spare ammo, and its name in gold']],
  blank: () => ({ v: 1, xp: 0, g: {}, off: {}, m: {}, t: { k: 0, h: 0, v: 0, b: 0, e: 0, s: 0, n: 0 } }),
  num: (v, top) => { v = +v; return Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), top) : 0; },
  load() { let o = null; try { o = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) { } const d = this.blank(), n = this.num; if (o && typeof o === 'object') { d.xp = n(o.xp, 1e8); for (const k in this.GUNS) { if (o.g && o.g[k]) d.g[k] = n(o.g[k], 1e7); if (o.off && Array.isArray(o.off[k])) d.off[k] = o.off[k].filter(q => this.PARTS.some(p => p[1] === q)); } for (const k in d.t) d.t[k] = n(o.t && o.t[k], 1e9); for (const m in o.m || {}) if (/^[a-z]{2,12}$/.test(m)) { const a = o.m[m] || {}, b = d.m[m] = {}; for (const k of ['r', 'rs', 'rc', 'k', 's', 'n', 'e', 'b']) b[k] = n(a[k], 1e7); } } this.d = d; return d; },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); } catch (e) { } },
  // ---- guns ----
  id(id) { const m = globalThis.MAPID; return m === 'train' ? { judge: 'court', bye: 'cgb' }[id] || id : id; },
  has(id) { id = this.id(id); return Object.prototype.hasOwnProperty.call(this.GUNS, id) && !(id === 'judge'); },
  need: n => n < 2 ? 0 : Math.round(6.5 * (n - 1) * (n + 1)), // kills with it, from nothing up to level n: 20 for the second, 228 for the sixth, 2,594 for the twentieth
  lvOf(k) { let n = 1; while (n < this.TOP && k >= this.need(n + 1)) n++; return n; }, lv(id) { return this.lvOf(this.d.g[this.id(id)] || 0); },
  at(id) { const k = this.d.g[this.id(id)] || 0, n = this.lvOf(k), a = this.need(n), b = this.need(n + 1); return { n, k, at: k - a, of: n < this.TOP ? b - a : 0 }; },
  name(p, id) { return this.WEST.has(this.id(id)) ? p[3] : p[2]; },
  // the parts that are on a gun: the ones its level has given you, without the ones you took off
  on(id) { id = this.id(id); if (!this.has(id)) return ''; const n = this.lv(id), off = this.d.off[id] || []; let s = ''; for (const p of this.PARTS) if (n >= p[0] && !off.includes(p[1])) s += p[1] + ' '; return s; },
  flip(id, key) { id = this.id(id); const L = this.d.off[id] || [], i = L.indexOf(key); this.d.off[id] = i < 0 ? [...L, key] : L.filter(q => q !== key); this.save(); },
  shot(id) { id = this.id(id); if (!this.has(id)) return 0; const a = this.lv(id); this.d.g[id] = (this.d.g[id] || 0) + 1; const b = this.lv(id), R = this.run; if (R && b > a) (R.g[id] ||= [a, b])[1] = b; this.dirty = 1; return b > a ? b : 0; },
  // ---- one game ----
  rec(m) { return this.d.m[m] ||= { r: 0, rs: 0, rc: 0, k: 0, s: 0, n: 0, e: 0, b: 0 }; },
  begin(map, best) { this.load(); const M = this.rec(map); M.r = Math.max(M.r, best | 0); this.run = { map, paid: 0, s: 0, l: { k: 0, h: 0, v: 0, b: 0, e: 0 }, g: {}, was: { ...M }, lv: LEVELS.levelOf(this.d.xp).n, n: 0, rd: 0, new: [] }; },
  // what the game has come to so far. Worth is worked out from the same limits the server would use, so a broken number can't make you level 50
  put(m, secs, round, co) { const R = this.run; if (!R) return; const f = LEVELS.fair(m, secs), w = Math.min(LEVELS.worth(f), LEVELS.CAP.match), D = this.d, M = this.rec(R.map); if (w > R.paid) { D.xp += w - R.paid; R.paid = w; }
    for (const k in R.l) { const q = Math.max(0, f[k] - R.l[k]); D.t[k] += q; if (k === 'e' || k === 'b') M[k] += q; R.l[k] = Math.max(R.l[k], f[k]); } const s = Math.floor(Math.max(0, secs - R.s)); D.t.s += s; R.s += s; if (!R.n && (R.s > 20 || f.k > 0)) { R.n = 1; D.t.n++; M.n++; }
    R.rd = round; const W = R.was; M.r = Math.max(M.r, round); const q = co ? 'rc' : 'rs'; M[q] = Math.max(M[q], round); M.k = Math.max(M.k, f.k); M.s = Math.max(M.s, R.s); R.f = f; R.new = W.n ? [round > W.r && 'Highest round', f.k > W.k && 'Most kills', R.s > W.s && 'Longest game'].filter(Boolean) : []; this.dirty = 0; this.save(); },
  time: s => { s = Math.floor(s); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? h + ' h ' + m + ' min' : m ? m + ' min ' + (s % 60) + ' s' : s + ' s'; },
};
Prog.load(); globalThis.Prog = Prog; if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === Prog.KEY && !Prog.run) Prog.load(); });
