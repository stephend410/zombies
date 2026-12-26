// CORE, the same on every map: the words. The core speaks Favela's words, and a map that calls something else by name lists its own in map_core.js: words: { 'Mystery Box': 'Supply Box' }. A number is for a word that is used in two meanings
const WORD = (t, n) => { const w = globalThis.MAPSET && MAPSET.words; return (w ? w[n ? t + ' #' + n : t] : t) ?? t; };
