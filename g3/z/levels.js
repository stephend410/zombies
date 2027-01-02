// ZOMBIES: levels, experience and gum upgrades. One file, used three ways: by the front screen, by every map, and by the server,
// which does the sums itself and never takes a player's word for more than a match of that length can hold.
(function (R) {
  const START = ['bottom', 'taffy', 'decoy', 'coins', 'urchin']; // the five you carry before you pick your own
  const OWN = ['bottom', 'disco', 'decoy', 'ghost', 'taffy', 'chain', 'fist', 'urchin', 'rain', 'coins', 'party', 'tips', 'luck', 'soup', 'pack']; // everybody has these from the start
  // what each level gives. [boost, 1] is a new boost, [boost, 2] and [boost, 3] make one you have better
  const GIVES = [
    ['bottom', 2], ['coins', 2], ['taffy', 2], ['quick', 1], ['ghost', 2], ['decoy', 2], ['deep', 1], ['disco', 2], ['rain', 2],                // levels 2 to 10
    ['urchin', 2], ['quick', 2], ['soup', 2], ['fist', 2], ['roller', 1], ['chain', 2], ['deep', 2], ['tips', 2], ['party', 2], ['slot', 1],     // 11 to 20
    ['luck', 2], ['bottom', 3], ['roller', 2], ['coins', 3], ['over', 1], ['taffy', 3], ['quick', 3], ['decoy', 3], ['over', 2], ['wind', 1],    // 21 to 30
    ['disco', 3], ['ghost', 3], ['deep', 3], ['wind', 2], ['dbl', 1], ['rain', 3], ['roller', 3], ['urchin', 3], ['fist', 3], ['pocket', 1],     // 31 to 40
    ['chain', 3], ['over', 3], ['tips', 3], ['dbl', 2], ['party', 3], ['wind', 3], ['luck', 3], ['soup', 3], ['dbl', 3], ['after', 3, 1]];       // 41 to 50. Aftershock comes whole: the 1 says it is new, not better
  const MAX = GIVES.length + 1;
  // [name, what it does at I, II, III]. secs: how long it lasts at each
  const GUM = {
    bottom: { n: 'Bottomless', secs: [30, 45, 60], d: ['No reloading for 30 seconds', '45 seconds', 'A full minute'] },
    taffy: { n: 'Cold Blood', secs: [30, 45, 60], d: ['Zombies move at half speed for 30 seconds', '45 seconds', 'A full minute'] },
    decoy: { n: 'Lost Flare', secs: [14, 17, 20], d: ['Zombies chase a flare for 14 seconds', '17 seconds', '20 seconds, and it blows up at the end'] },
    coins: { n: 'Grave Robber', d: ['500 to 5,000 points', '1,500 to 7,500 points', '3,000 to 10,000 points'] },
    urchin: { n: 'Barbed', secs: [60, 90, 120], d: ['Anything that hits you gets blown back, 1 minute', 'A minute and a half', '2 minutes'] },
    rain: { n: 'Not Today', d: ['Go down and you get straight back up', 'And nothing can hurt you for 6 seconds after', 'Works twice'] },
    ghost: { n: 'Gone Ghost', secs: [12, 16, 20], d: ['Zombies can\u2019t see you for 12 seconds', '16 seconds', '20 seconds'] },
    disco: { n: 'Dance of the Dead', secs: [12, 15, 18], d: ['Every zombie stops to dance for 12 seconds', '15 seconds', '18 seconds'] },
    fist: { n: 'Sharp Edge', secs: [60, 90, 120], d: ['One hit knife that heals you, 1 minute', 'A minute and a half', '2 minutes'] },
    soup: { n: 'House Special', d: ['One free perk', 'Two free perks', 'Three free perks'] },
    chain: { n: 'Live Wire', secs: [40, 55, 70], d: ['Shots jump to nearby zombies for 40 seconds', '55 seconds', '70 seconds'] },
    tips: { n: 'Dirty Cash', secs: [45, 65, 90], d: ['Every hit pays extra for 45 seconds', '65 seconds', 'A minute and a half'] },
    party: { n: 'Lucky Coin', d: ['A random power-up, right here', 'Two power-ups', 'Three power-ups'] },
    luck: { n: 'Black Cat', d: ['Your next Lucky Crate has something special', 'And that spin is free', 'Your next two spins, both free'] },
    quick: { n: 'Quick Hands', secs: [45, 60, 90], d: ['You reload twice as fast for 45 seconds', 'A full minute', 'A minute and a half'] },
    deep: { n: 'Deep Pockets', d: ['Fills up the gun in your hands', 'Every gun you carry', 'Every gun, and your grenades too'] },
    roller: { n: 'High Roller', secs: [45, 60, 90], d: ['Every headshot kill pays 200 more for 45 seconds', 'A full minute', 'A minute and a half'] },
    over: { n: 'Overdrive', secs: [20, 30, 40], d: ['Your guns fire half again as fast for 20 seconds', '30 seconds', '40 seconds'] },
    wind: { n: 'Second Wind', secs: [45, 60, 90], d: ['You run faster for 45 seconds, and faster still when you\u2019re hurt', 'A full minute', 'A minute and a half'] },
    dbl: { n: 'Double Trouble', secs: [20, 30, 40], d: ['Your guns hit twice as hard for 20 seconds', '30 seconds', '40 seconds'] },
    pack: { n: 'Free Upgrade', one: 1, d: ['Puts one of your guns through the Weapon Upgrade, right where you stand', '', ''].fill('Puts one of your guns through the Weapon Upgrade, right where you stand') }, // one: it has no better versions
    after: { n: 'Aftershock', secs: [60, 60, 60], d: ['Every zombie you kill sends out a shockwave for 1 minute', 'The same', 'Every zombie you kill sends out a shockwave for 1 minute'] },
  };
  const EXTRA = { pocket: ['Head Start', 'Start every game with one of your Boosts in your pocket'], slot: ['Extra Pocket', 'You can carry 4 Boosts instead of 3'] };
  // how much experience takes you from level n to the next: 300, 500, 700 ... so the first ones come fast
  const step = n => 300 + 200 * (n - 1);
  const need = n => { let s = 0; for (let i = 1; i < n; i++) s += step(i); return s; }; // all of it, from nothing up to level n
  const levelOf = xp => { let n = 1, s = 0; while (n < MAX && xp >= s + step(n)) { s += step(n); n++; } return { n, at: Math.max(0, xp - s), of: n < MAX ? step(n) : 0 }; };
  const gives = n => { const g = GIVES[n - 2]; if (!g) return null; const [id, t, nw] = g, G = GUM[id], one = t === 1 || nw; return G ? { id, t, name: G.n, kind: one ? 'new' : 'up', title: one ? 'New Boost: ' + G.n : G.n + ' ' + 'I'.repeat(t), text: G.d[t - 1] } : { id, t: 1, name: EXTRA[id][0], kind: 'extra', title: EXTRA[id][0], text: EXTRA[id][1] }; };
  // which gums you have at level n, and how good each one is
  const tiers = n => { const o = {}; for (const id of OWN) o[id] = GUM[id].one ? 3 : 1; for (let i = 0; i < Math.min(n, MAX) - 1; i++) { const [id, t] = GIVES[i]; o[id] = t; } return o; };
  // ---- what earns it ----
  const PAY = { kill: 10, head: 5, round: 40, roundUp: 10, revive: 100, boss: 400, egg: 3000, out: 500 }; // round r pays 40 + 10 r
  const rounds = r => { r = Math.min(r, 200); return r * PAY.round + PAY.roundUp * r * (r + 1) / 2; };
  const worth = m => m.k * PAY.kill + m.h * PAY.head + rounds(m.r) + m.v * PAY.revive + m.b * PAY.boss + m.e * PAY.egg + (m.o ? PAY.out : 0);
  // the most a match can hold after s seconds. Anything over it is cut down to it
  const CAP = { match: 40000, day: 120000 };
  const int = (v, a, b) => { v = Math.floor(+v); return v >= a ? Math.min(v, b) : a; };
  const fair = (m, s) => { m = m || {}; s = Math.max(0, s); const r0 = int(m.r0, 1, 200), r = int(m.r, 0, Math.floor(s / 18) + 1), k = int(m.k, 0, Math.min(Math.floor(s * 2.5) + 20, 24 * (r + 1) + 5 * (r + r0) * (r + 1)));
    return { r, k, h: int(m.h, 0, k), v: int(m.v, 0, Math.floor(s / 20)), b: int(m.b, 0, Math.floor(s / 100)), e: int(m.e, 0, s < 600 ? 0 : 2), o: s > 240 && m.o ? 1 : 0 }; };
  const at = (id, t = 1) => { const i = GIVES.findIndex(g => g[0] === id && (g[1] === t || g[2])); return i < 0 ? 1 : i + 2; }; // the level that gives you something
  R.LEVELS = { at, START, OWN, GIVES, MAX, GUM, EXTRA, PAY, CAP, step, need, levelOf, gives, tiers, worth, fair };
})(typeof globalThis !== 'undefined' ? globalThis : self);
