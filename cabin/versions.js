// Every version you can play. The newest has dir '' and sits at the site's own address; the others sit in the folder dir names.
// When the next version comes:  1) bash web/freeze.sh   (copies today's website, 2.01, into public/old201 and turns its line below into dir 'old201')
//                               2) add one line on top of the list:  { n: '2.04', dir: '', name: '', t: 'The full game. The Macaw is back, and the hill plays fairer.' },
//                               3) set V in build.sh one up, then bash web/build.sh
globalThis.FAVELA = { dir: '', music: [], list: [
  { n: '2.04d', dir: '', name: '', t: 'The full game, two maps. The dead hit back, and the bows sound like bows.' },
  { n: '1.4', dir: 'old14', name: 'the first Favela', t: 'The first night on the hill. Solo only.' },
  { n: '1.0', dir: 'old10', name: 'the original alpha', t: 'Where it started: a dried-up harbor town. Solo only.' },
] };
FAVELA.here = FAVELA.list.find(v => !v.dir).n;
// Silent Night, in its folder beside Favela. music: files it plays from Favela's folder. mv: Favela's build, for the things both maps share in the browser's memory
FAVELA.music = ['fx', 'fx2']; FAVELA.mv = '24';
