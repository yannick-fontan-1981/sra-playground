import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const prior=JSON.parse(readFileSync(new URL('../campaign-2/validated.json',import.meta.url)));
const current=JSON.parse(readFileSync(process.argv[2]));
const games=current.archives.flatMap(a=>a.games);
assert.equal(new Set(games).size,games.length);
const retained=prior.archives.map(a=>({...a,games:a.games.filter(g=>
  (process.argv.includes('--all')||games.includes(g)) && prior.sources[g].artifact===a.artifact)})).filter(a=>a.games.length);
console.log(JSON.stringify({archives:[...retained,...current.archives],continuity:prior.continuity}));
