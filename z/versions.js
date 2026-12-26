// Every version you can play. The newest has dir '' and sits at the site's own address; the others sit in the folder dir names.
// When the next version comes:  1) bash web/freeze.sh   (copies today's website, 2.01, into public/old201 and turns its line below into dir 'old201')
//                               2) add one line on top of the list:  { n: '2.04', dir: '', name: '', t: 'The full game. The Macaw is back, and the hill plays fairer.' },
//                               3) set V in build.sh one up, then bash web/build.sh
globalThis.FAVELA = { dir: '', music: [], list: [
  { n: '2.16', dir: '', name: '', t: 'Hit slide while you move and you slide, any way you go. Stand still and hold it to lie down. You can walk wherever it looks open, and the corner of O Ninho by the stairs is built new. Reflections on the ground keep up with you when you walk. O Ninho is tidied up: the front hall has plain walls where two small stairs were, the tree is off the terrace, and the front keeps its detail when you back away. The long row of rooms over the Rooftop Party is gone. Bullets leave holes in walls, a long drop costs you a little health, and only explosives make crawlers. Settings has 60 or 30 frames per second, and the iPad gets a lighter picture.' },
  { n: '1.4', dir: 'old14', name: 'the first Favela', t: 'The first night. Solo only.' },
  { n: '1.0', dir: 'old10', name: 'the original alpha', t: 'Where it started: a dried-up harbor town. Solo only.' },
] };
FAVELA.here = FAVELA.list.find(v => !v.dir).n;
