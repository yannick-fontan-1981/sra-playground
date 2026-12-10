import assert from 'node:assert/strict';
import { test } from 'node:test';
import { address, readFieldReviews } from '../scripts/sic-exact-field-catalogue.mjs';

const {records,sources} = readFieldReviews();
const at = (game,n,field) => records.get(address(game,n,field));
const fields = (game,n) => ['reason','expectation','result'].map(field=>!!at(game,n,field));

test('only individually approved fields on a given action survive the five imports', () => {
  for(const [game,n,lot,expected] of [
    ['KLOT',1,1,[true,true,false]],
    ['R11L',42,2,[false,true,true]], ['R11L',43,2,[true,true,true]], ['R11L',44,2,[false,true,true]],
    ['UPST',28,2,[true,true,true]], ['CATR',111,2,[true,true,true]],
    ['PRTL',2,3,[false,true,false]], ['KA59',288,3,[true,false,false]],
    ['PIPE',1,4,[true,true,false]], ['GARE',1,4,[false,false,false]],
    ['CASC',2,5,[true,true,false]], ['CASC',3,5,[true,true,true]],
  ]) {
    assert.deepEqual(fields(game,n),expected,game+' A'+n);
    for(const key of ['reason','expectation','result'])for(const row of at(game,n,key)??[]) {
      assert.equal(row.lot,lot);
      assert.match(sources[row.file],/^[0-9a-f]{64}$/);
      assert.notEqual(row.legacyHash,row.composedHash);
    }
  }
});

test('the immediate physical findings carry both references and do not license deferred results', () => {
  let observations=0;
  for(const reviews of records.values())for(const r of reviews) {
    if(!r.file.endsWith('/observed-comparisons.json'))continue;
    assert.equal(r.channel,'result');
    assert.ok(r.before && r.after && r.before!==r.after);
    observations++;
  }
  assert.equal(observations,110);
  assert.equal(at('CASC',2,'result'),undefined);
  assert.equal(at('SNAR',105,'result'),undefined);
});

test('the chronology correction and three restatement reservations in G are retained', () => {
  const counts={FT09:0,ESCT:0,SPOR:0};
  for(const [first] of records.values())if(first.lot===0)counts[first.game]++;
  assert.deepEqual(counts,{FT09:225,ESCT:229,SPOR:304});
  for(const n of [23,70,83])assert.equal(at('SPOR',n,'reason'),undefined);
  assert.deepEqual(fields('ESCT',85),[false,true,true]);
});
