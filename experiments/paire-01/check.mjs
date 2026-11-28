import assert from 'node:assert/strict';
import { boards, makeBoard, initial, combine, advance } from '../../public/essais/paire-01/atelier.mjs';

for (const b of [...boards, ...Array.from({length:12},(_,k)=>makeBoard(3800+k))]) {
  const sets=b.masks.map(cells=>new Set(cells));
  const incidences=Array.from({length:25},(_,j)=>sets.flatMap((set,k)=>set.has(j)?[k]:[]));
  assert.deepEqual(incidences.flatMap((g,j)=>g.length>1?[j]:[]),b.holes);
  assert.deepEqual(b.holes.map(j=>incidences[j].join('')).sort(),['01','012','02','12']);
  const a=combine(b,b.order,0), other=combine(b,b.order,1);
  assert.deepEqual(a.flatMap((ink,j)=>ink!==other[j]?[j]:[]),b.holes);
}
assert.deepEqual(makeBoard(0x526118),boards[0]);
assert.equal(new Set(boards.map(b=>JSON.stringify(b.masks))).size,3);
for (const g of [0,1]) {
  const run=initial().results[g];run.page=1;
  for (const b of boards.slice(1)) {
    const p=run.page;
    advance(run,g);assert.equal(run.attempts[p-1],0);
    for(const j of b.holes)run.picks[j]=combine(b,b.order,1-g)[j];
    advance(run,g);assert.equal(run.page,p);
    for(const j of b.holes)run.picks[j]=combine(b,b.order,g)[j];
    advance(run,g);assert.equal(run.page,p+1);
  }
  assert.deepEqual(run.attempts,[2,2]);
}
console.log('15 plateaux, 2 parcours complets, erreurs et transferts vérifiés.');
