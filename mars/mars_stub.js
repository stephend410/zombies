// Things the shared code asks about that this place does not have, answered with "none".
const HALLD = [], GATES = [], SITE = { heads: [], badge: null }, makeGate = () => new Mesh();
const LGRAV = 9.6; // how hard you fall. On Earth's maps it is 14.5
for (const k in PARTS) delete PARTS[k]; // nothing to collect and build here
const Rain = { w: 0 }; // no weather
GUNS.needle.cost = 2000; // the sniper hangs by the flag: you need one to look at the sun
const JUMPS = []; // no planks to jump off
