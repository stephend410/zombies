// The second score (tools/make_music2.py makes the files). Two tracks that only play for their own guests, the gramophone's new place, and loops that close without a tick.
//   scoreCreep(on)  the thief's tiptoe tune          scoreElves(on)  the mad workshop, for elf rounds
// Call them as often as you like, from anywhere, before the sound is on or after the game is over: they only set a wish. Every screen calls its own. Mus.tick does the fading, on the beat of the round music.
{
  const EXTRA = { creep: .84, elves: .84 }, BAR = 1.5, N = ['creep', 'elves'], WISH = Mus.guest = { creep: 0, elves: 0 }; Object.assign(Mus.LEN, { creep: 18, elves: 18 });
  globalThis.scoreCreep = on => { WISH.creep = on ? 1 : 0; }; globalThis.scoreElves = on => { WISH.elves = on ? 1 : 0; };
  // ---- the last 25 ms of a loop melt into what stands just before its first note. That is the same music, squeezed a second time by the mp3, so no step is left where the ends meet
  const heal = (b, len) => { if (!b || b.healed || !b.getChannelData) return; const sr = b.sampleRate, i = Math.round(.55 * sr), m = Math.round((.55 + len) * sr), n = Math.min(Math.round(.025 * sr), i); if (m > b.length) return; b.healed = 1; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let k = 1; k <= n; k++) { const w = .5 + .5 * Math.cos(Math.PI * (k - 1) / n); d[m - k] += (d[i - k] - d[m - k]) * w; } } };
  // low and high go through one more fader (Mus.room): it makes way for the two guests and for the gramophone
  const l0 = Mus.loop, t0 = Mus.tick; Mus.loop = function (n, off = 0, when = 0) {
    heal(this.buf[n], this.LEN[n]); const r = l0.call(this, n, off, when);
    if (n === 'low' || n === 'high') { if (!this.room || this.roomAc !== this.ac) { this.room = this.ac.createGain(); this.roomAc = this.ac; this.room.connect(this.bed || this.out); } const g = this.gn[n]; if (g) { g.disconnect(); g.connect(this.room); } }
    return r;
  };
  // ---- the gramophone stands in the corner of the Dining Hall
  const GR = FURN_IN.find(o => o.n === 'gramo') || { x: -26.4, z: 19.9 }, BESIDE = new Set([AR.hall, AR.kitchen]);
  Mus.clubAt = function (P) {
    const dx = GR.x - P.x, dz = GR.z - P.z, d = hypot(dx, dz), a = World.areaAt(P.x, P.z, P.y || 0), here = a === AR.dining, wall = a === AR.cellar ? 0 : BESIDE.has(a) || a === AR.master ? .5 : .2;
    return { v: here ? .30 * (1 - .35 * smooth(6, 16, d)) + .10 * (1 - smooth(1, 4, d)) : d > 24 ? 0 : .17 * wall * (1 - smooth(6, 24, d)), f: here ? 7000 : 420 + 800 * wall * (1 - smooth(6, 18, d)), p: clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / Math.max(d, 3), -1, 1) * .6 };
  };
  // ----
  const L = Mus.guestV = { creep: 0, elves: 0 }; let room = 1, idle = 0;
  Mus.tick = function (dt) {
    t0.call(this, dt); const on = G.mode !== 'menu' && !G.over; if (!on) WISH.creep = WISH.elves = 0; if (!this.live) return;
    const pz = G.mode === 'pause' ? .45 : 1, dk = this.duck > 0 ? .45 : 1; let most = 0;
    for (const n of N) {
      const want = WISH[n] && !(n === 'creep' && WISH.elves) ? EXTRA[n] * pz * dk : 0; if (WISH[n]) this.need(n);
      if (want > 0 && this.buf[n] && !this.src[n]) { const now = this.ac.currentTime, s = this.src.low && this.low0 !== undefined ? this.low0 : now; let w = s + Math.ceil((now + .04 - s) / BAR) * BAR; if (!(w > now && w < now + BAR + .1)) w = now + .04; this.loop(n, 0, w); L[n] = 0; } // it comes in on the next bar
      L[n] = damp(L[n], want, want > L[n] ? 2.2 : on ? 1.3 : 3, dt); if (want < .001 && L[n] < .003) { L[n] = 0; if (this.src[n]) this.stop(n); }
      const g = this.gn[n], e = this.el && this.el[n]; if (this.src[n] && g) { g.gain.value = L[n]; most = Math.max(most, L[n] / EXTRA[n] / pz); } else if (e) { const v = e.volume = clamp(L[n] * Cfg.mvol, 0, 1); if (v > .01) { most = Math.max(most, L[n] / EXTRA[n] / pz); if (e.paused) { const q = e.play(); q && q.catch && q.catch(() => { }); } } else if (!e.paused) e.pause(); }
    }
    // what the round music leaves them. At the gramophone, early in the night, it stands back a little too
    const P = G.P, club = on && P && this.src.club && G.round < 12 && World.areaAt(P.x, P.z, P.y || 0) === AR.dining ? .45 * (1 - this.hot) * (1 - smooth(5, 15, hypot(GR.x - P.x, GR.z - P.z))) : 0;
    room = damp(room, (1 - .85 * Math.min(1, most)) * (1 - club), 2.5, dt); if (this.room) this.room.gain.value = room; if (this.bed && this.bdv !== undefined) this.bed.gain.value = Math.max(this.bdv, .8); // between rounds only the low layer is left, so it need not be turned down as well
    if (WISH.creep || WISH.elves || most > 0) idle = 0; else if (this.lazy.creep || this.lazy.elves) { if ((idle += dt) > 150 || !on) { idle = 0; for (const n of N) if (this.buf[n] && !this.src[n]) { this.buf[n] = null; this.lazy[n] = 0; } } } // six megabytes each: let go when nobody has come for a while
  };
  // ---- the sounds of the house still go by the room numbers of the first house (cabin_sound.js): the yard counted as a room with a fire in it. Told here which is which now
  if (typeof Amb !== 'undefined' && Amb.frame) {
    const OLD = []; for (const [k, v] of Object.entries({ yard: 11, porch: 16, hall: 1, dining: 3, kitchen: 4, library: 0, mud: 2, garage: 13, cellar: 5, gallery: 6, master: 7, gift: 8, play: 9, attic: 10, balcony: 17, roof: 14, deck: 12, woods: 12, side: 14, drive: 14 })) OLD[AR[k]] = v;
    const f0 = Amb.frame, o0 = Amb.one; let real = null; const old = function (x, z, y) { const a = real.call(World, x, z, y); return a < 0 ? a : OLD[a] ?? a; };
    Amb.frame = function (dt) { real = World.areaAt; World.areaAt = old; try { f0.call(this, dt); } finally { World.areaAt = real; } };
    const CK = FURN_IN.find(f => f.n === 'clock'); if (CK) Amb.one = function (k, x, z, ...r) { return k[0] === 't' && k[1] === 'i' ? o0.call(this, k, CK.x, CK.z, ...r) : o0.call(this, k, x, z, ...r); }; // and the clock ticks where it stands
  }
}
