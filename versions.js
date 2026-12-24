// Every version you can play. The newest has dir '' and sits at the site's own address; the others sit in the folder dir names.
// When the next version comes:  1) bash web/freeze.sh   (copies today's website, 2.01, into public/old201 and turns its line below into dir 'old201')
//                               2) add one line on top of the list:  { n: '2.03', dir: '', name: '', t: 'The full game, now with a quiet surprise for whoever finishes the Easter egg.' },
//                               3) set V in build.sh one up, then bash web/build.sh
globalThis.FAVELA = { dir: '', music: [], list: [
  { n: '2.03', dir: '', name: '', t: 'The full game, now with a quiet surprise for whoever finishes the Easter egg.' },
  { n: '1.4', dir: 'old14', name: 'the first Favela', t: 'The first night on the hill. Solo only.' },
  { n: '1.0', dir: 'old10', name: 'the original alpha', t: 'Where it started: a dried-up harbor town. Solo only.' },
] };
FAVELA.here = FAVELA.list.find(v => !v.dir).n;
