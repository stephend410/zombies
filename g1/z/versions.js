// Every version you can play. The newest has dir '' and sits at the site's own address; the others sit in the folder dir names.
// When the next version comes:  1) bash web/freeze.sh   (copies today's website, 2.01, into public/old201 and turns its line below into dir 'old201')
//                               2) add one line on top of the list:  { n: '2.04', dir: '', name: '', t: 'The full game. The Macaw is back, and the hill plays fairer.' },
//                               3) set V in build.sh one up, then bash web/build.sh
globalThis.FAVELA = { dir: '', music: [], list: [
  { n: '2.17', dir: '', name: '', t: 'Hold your ground is a real fight now: every way out shuts, five minutes, and they come from everywhere. The Storm Reaper takes three steps: 50 kills with the White Reaper, a storm macaw in each cage, then protect the cage. Moedor hunts you and jumps over what stands in his way. Bows come out of the Mystery Box twice as often, and one you never had comes first. The early rounds come at you quicker. Pistols from the Forge blow up, a pair has a trigger for each hand, and the camo is blue, green, then purple. Choke Vine is gone. Something else moved in.' },
  { n: '1.4', dir: 'old14', name: 'the first Favela', t: 'The first night. Solo only.' },
  { n: '1.0', dir: 'old10', name: 'the original alpha', t: 'Where it started: a dried-up harbor town. Solo only.' },
] };
FAVELA.here = FAVELA.list.find(v => !v.dir).n;
