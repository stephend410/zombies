// The two boss fights throw everybody out once, and whoever goes down loses their perks. Nobody was told: now it says so before it happens.
// With teammates when you are the last one standing; alone when nothing is left that gets you up again and he has hurt you badly.
const WARN = { f: 0, last: 0, said: 0,
  fight() { return typeof VLT !== 'undefined' && SD.s === 7 && VLT.t > 3 ? 1 : typeof EG !== 'undefined' && EG.s === 8 ? 2 : 0; },
  tick() { const P = G.P, f = G.over ? 0 : this.fight(); if (f !== this.f) { this.f = f; this.last = this.said = 0; } if (!f || !P || P.down || P.dead) return;
    const wp = f === 1 ? VLT.wp : EG.wp, rv = f === 1 ? VLT.rv : EG.rv, co = Net.count() > 0, up = co && Net.others().some(q => !q.down && !q.dead), hold = P.rain || P.soups.second;
    const now = co ? !up : !hold && (rv || 0) > 1 && P.hp < G.maxHp() * .55; if (!now) { if (co) this.last = 0; return; } if (this.last || this.said > 3) return; this.last = 1; this.said++;
    G.msg = wp ? { a: co ? 'You are the last one standing' : 'Careful now', b: 'If you go down, it\u2019s over', t: 4 } : { a: co ? 'You are the last one standing' : 'Careful now', b: 'If you go down, he throws ' + (co ? 'everyone' : 'you') + ' out and your perks are gone', t: 5 }; Snd.play('egwind'); } };
{ const t0 = G.tick; G.tick = function (...a) { const r = t0.apply(this, a); if (this.mode === 'play') WARN.tick(); return r; }; }
