// Looking stays in your hands. Shared by every map; load it after game.js. The stick's own part of the fix is calm() in input.js.
{
  // aiming down the sights still leans the view towards a zombie you are nearly on, but over a tenth of a second and half as far, never as a jump
  G.snap = function () { if (!Cfg.assist || In.mode === 'keys') return; const a = this.aimAt(.16); if (a) this.P.snp = [clamp(a.dyaw, -.10, .10), clamp(a.dpit, -.07, .07)]; };
  const lk = G.look; G.look = function (dt, ...r) { const P = this.P, s = P && P.snp; if (s) { const k = 1 - Math.exp(-dt * 26); P.yaw += s[0] * k; P.pitch += s[1] * k; s[0] *= 1 - k; s[1] *= 1 - k; if (Math.abs(s[0]) + Math.abs(s[1]) < .002) P.snp = null; } return lk.call(this, dt, ...r); };
  // several hits at once shake the view like one, not like all of them added up
  const h0 = G.hurt; G.hurt = function (...a) { const s = this.shake; h0.apply(this, a); if (this.shake > s) this.shake = Math.min(this.shake, Math.max(s, .42)); };
}
