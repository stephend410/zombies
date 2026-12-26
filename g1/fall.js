// A little fall damage. It goes by how far down you landed from the last floor you stood on, never by speed, so steps, stairs, a jump on the flat, a vault and a slide jump cost nothing. It never knocks you down by itself.
// The same file fits every map: load it after everything that wraps G.playerTick, right before main.js. A map can set its own numbers: Object.assign(FALL, { free: 4 })
const FALL = {
  per: 15, // THE number: health lost for every meter past the free ones. 0 switches fall damage off
  free: 3, most: 45, g: 14.5, // meters that cost nothing, never more health than this, and the pull of the map
  y: null, x: 0, z: 0, v: 0, n: 0, last: 0,
  cost(d) { return d <= this.free ? 0 : Math.min(this.most, Math.round((d - this.free) * this.per)); },
  before(P) { this.v = P.gnd ? 0 : Math.min(0, P.vy || 0); this.air = !P.gnd; },
  after(G, P, dt) {
    const held = typeof ENF !== 'undefined' && ENF.held && ENF.mine && ENF.mine(), far = Math.abs(P.x - this.x) + Math.abs(P.z - this.z) > 1.6; this.x = P.x; this.z = P.z;
    if (P.down || P.dead || held || far || G.over || this.y === null) { this.y = P.y; return; } // carried, put somewhere else, or on the floor: start again from here
    if (P.gnd && this.air) { // however slowly you float down, a soft landing is a soft landing
      const d = Math.min(this.y - P.y, this.v * this.v / (2 * this.g) + .4), c = G.has('hop') ? 0 : this.cost(d); this.last = d; this.y = P.y;
      if (c > 0 && !(P.inv > 0) && P.hp > 1) { P.hp = Math.max(1, P.hp - c); P.hurtT = 0; this.n++; G.shake = Math.min(1, G.shake + .10 + c * .006); Snd.play('hurt'); }
    } else if (P.gnd) this.y = P.y;
  } };
{ const t0 = G.playerTick, s0 = G.start; G.playerTick = function (dt, ...a) { const P = this.P; if (!P) return t0.call(this, dt, ...a); FALL.before(P); const r = t0.call(this, dt, ...a); FALL.after(this, this.P, dt); return r; }; G.start = function (...a) { FALL.y = null; return s0.apply(this, a); }; }
