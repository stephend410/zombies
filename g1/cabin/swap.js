// Anything that takes the gun out of your hand asks for three things: stand close, look straight at it, and hold the button a moment. A tap of that button is a reload, nothing else.
// Before, a tap was enough on a bow podium, from any side, even with your back to it: a reload close by swapped the gun away.
const SWP = { hold: .30, slack: .11, wide: { crate: .85, wall: .55, pod: .34 } };
Object.assign(G, {
  // is the player looking straight at something this wide (half of it, in metres), from its foot to a bit over head height
  aims(x, z, half = .4, y0 = this.P.y, y1 = this.P.y + 2.4) { const P = this.P, dx = x - P.x, dz = z - P.z, d = Math.max(.3, hypot(dx, dz)), e = P.y + P.eye; if (Math.abs(angd(P.yaw, Math.atan2(-dx, -dz))) > Math.min(.62, Math.atan(half / d) + SWP.slack)) return false; return P.pitch > Math.atan((y0 - e) / d) - .15 && P.pitch < Math.atan((y1 - e) / d) + .15; },
  // does this prompt take a gun from you or put a new one in your hands? Returns a name for it, so a hold that began on something else starts again
  swaps(n) { if (!n || n.done) return ''; if (n.swap) return n.k + (n.i ?? '') + n.txt; if (n.k === 'crate' && n.take) return 'crate'; if (n.k === 'wall' && n.s && !this.P.guns.some(w => w.id === n.s.id)) return 'wall' + n.s.id; return ''; },
});
