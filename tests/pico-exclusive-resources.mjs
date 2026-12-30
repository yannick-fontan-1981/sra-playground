import assert from 'node:assert/strict';
import test from 'node:test';
import { match, reserve } from '../src/gsa/exclusive-resources.ts';
import { match as transfer } from '../src/gsa/transport/distances.ts';
import { reserve as placement } from '../src/gsa/transport/plan-v2.ts';

test('one reservation kernel serves placement, deadlocks and non-spatial options', () => {
  assert.equal(transfer, match);
  assert.equal(placement, reserve);
  assert.equal(reserve([[0, 1], [1, 2]], 3).allowed(0, 1), true);
  assert.equal(reserve([[0, 1], [1]], 2).allowed(0, 1), false);
  assert.equal(reserve([], 0).exact, true);
  assert.throws(() => match([[2]], 2), RangeError);
  assert.throws(() => reserve([[0]], 1).allowed(1, 0), RangeError);
});

// Independent finite oracle. The chosen row need not already contain
// the hypothetical edge. Count every other obligation exactly once.
function covers(domains, used = []) {
  if (!domains.length) return true;
  return domains[0].some(j => !used.includes(j) && covers(domains.slice(1), used.concat(j)));
}
function checkCut(domains, cut, row, col) {
  const {rows, slots} = cut;
  assert.ok(!rows.includes(row) && !slots.includes(col));
  assert.equal(rows.length, new Set(rows).size);
  assert.deepEqual(new Set(slots), new Set(rows.flatMap(i => domains[i]).filter(j => j !== col)));
  assert.ok(slots.length < rows.length);
}
test('rectangular, deficient and surplus instances agree with direct enumeration and every cut checks out', () => {
  for (const [height,width] of [[1,0],[2,3],[3,2],[3,3],[3,4],[4,3]]) {
    for (let mask=0; mask<2**(height*width); mask++) {
      const rows = Array.from({length:height}, (_,i) =>
        Array.from({length:width}, (_,j)=>j).filter(j => mask & 1 << (i*width+j)));
      const table = reserve(rows,width);
      assert.equal(table.exact,covers(rows));
      if (!table.exact) checkCut(rows,table.witness());
      for (let i=0;i<height;i++) for(let j=0;j<width;j++) {
        const possible = covers(rows.filter((_,k)=>k!==i),[j]);
        assert.equal(table.allowed(i,j),possible);
        if (!possible) checkCut(rows,table.shortage(i,j),i,j);
        else assert.equal(table.shortage(i,j),undefined);
      }
    }
  }
});
