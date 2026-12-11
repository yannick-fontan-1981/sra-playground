import assert from 'node:assert/strict';
import { test } from 'node:test';
import { address, lot1CommandReviews, readFieldReviews } from '../scripts/sic-exact-field-catalogue.mjs';

const {records,sources,recoveryReviews} = readFieldReviews();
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

test('series 07 and 08 import command reviews, keeping the actual SS04 reset outside the registry', () => {
  const counts={SP80:[53,84,0],SS03:[130,193,0],SS04:[29,58,0],SWCH:[14,170,0],THER:[0,17,0],TU93:[0,23,0]};
  const channels=['reason','expectation','result'];
  for(const [game,expected] of Object.entries(counts)) {
    const rows=[...records.values()].flat().filter(r=>r.lot===1 && r.game===game);
    assert.deepEqual(channels.map(key=>rows.filter(r=>r.channel===key).length),expected,game);
    for(const row of rows) assert.equal(row.reviewId,[game,row.level,row.sequence,row.channel].join(':'));
  }
  assert.deepEqual(fields('SS04',130),[false,false,false]);
  assert.deepEqual(fields('SS04',131),[false,false,false]);
  assert.equal(recoveryReviews.size,3);
  for(const channel of channels) {
    const row=recoveryReviews.get('SS04:4:reset:130:1:'+channel);
    assert.equal(row.operationIndex,131);
    assert.equal(row.sequence,130);
    assert.equal(row.verdict,'approved');
  }
});

test('neither approval nor rejection of a recovery reaches the command update path', () => {
  const reset=recoveryReviews.get('SS04:4:reset:130:1:reason');
  const action=n=>({game:'SS04',level:4,sequence:n,channel:'reason',id:'SS04:4:'+n+':reason',verdict:'approved'});
  const before=action(130),after=action(131);
  for(const verdict of ['approved','rejected']) {
    const recovery={...reset,verdict};
    const separate=new Map();
    const commands=lot1CommandReviews([before,recovery,after],separate);
    assert.deepEqual(commands,[before,after]);
    assert.deepEqual([...separate],[[reset.id,recovery]]);
  }
});

test('incomplete or conflicting identities fail closed before changing any command', () => {
  const reset=recoveryReviews.get('SS04:4:reset:130:1:result');
  for(const edit of [{kind:'action'},{operation:undefined},{operation:'undo'},{occurrence:2},{sequence:131},
      {id:'SS04:4:130:result'},{proof:{...reset.proof,sequence:131}}]) {
    assert.throws(()=>lot1CommandReviews([{...reset,...edit}],new Map()),assert.AssertionError);
  }
  assert.throws(()=>lot1CommandReviews([reset,reset],new Map()),/Duplicate recovery field/);
});
