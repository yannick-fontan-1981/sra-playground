import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {evaluate} from '../../scripts/unified/latent-commands.mjs';
import {arms} from '../../scripts/unified/command-domains.mjs';

const [b,c]=['b','c'].map(x=>JSON.parse(gunzipSync(readFileSync(new URL(
  '../../docs/unified/evidence/U685'+x+'-effects.json.gz',import.meta.url)))));
function both(data,left,right){
  const lost=data.rows.filter(t=>t.arms[left].credit&&!t.arms[right].credit).length;
  const gain=data.rows.filter(t=>!t.arms[left].credit&&t.arms[right].credit).length;
  return [gain,lost];
}
function all(k){
  let n=0;
  for(let i=0;i<c.rows.length;i+=4)if(c.rows.slice(i,i+4).every(t=>t.arms[k].credit))n++;
  return n;
}
test('U685: same source and direct cost accounting across all cases',()=>{
  for(const v of [b,c]){
    assert.equal(v.source,'c1f648128c82cd3086f5c8254a182a01bd45df03');
    assert.equal(v.high,12);
    for(const {arms} of v.rows)for(const k of ['trace','word','images','credit','budget'])
      assert.deepEqual(arms.adaptive[k],arms.direct[k]);
  }
  assert.equal(parseInt(c.source.slice(0,8),16),c.seed);
  assert.deepEqual([b,c].map(v=>Object.values(v.stats).reduce((n,r)=>n+r.gestures,0)),[10191,10876]);
});

test('U685b: saving a restricted law suffices after the first refusal and an instance does as well',()=>{
  assert.deepEqual(['previous','scope','rank','joint','adaptive','seen','noThreshold']
    .map(k=>b.stats[k].wins),[80,81,114,115,115,115,114]);
  const record=b.witness.evidence;
  assert.deepEqual(record[4].answer.restriction.condition.limits.map(t=>t.range),[[29,33],[35,39],[48,52]]);
  assert.deepEqual([record[5].proposal.command.p,record[6].proposal.command.p],[[48,25],[46,6]]);
  assert(b.witness.credit);
  for(const t of b.rows)assert.equal(t.arms.seen.word,t.arms.adaptive.word);
  assert.deepEqual(both(b,'previous','adaptive'),[35,0]);
});

test('U685c: changed cues preserve the hidden dynamics and optimal distances in each quadruplet',()=>{
  assert.equal(c.rows.length,192);
  for(let i=0;i<192;i+=4){
    const {contrast,...first}=c.rows[i].world;
    const quadrants=new Set();
    for(const row of c.rows.slice(i,i+4)){
      const {contrast,...other}=row.world;
      assert.deepEqual(other,first);
      quadrants.add([contrast.plain,contrast.small].join());
      assert.equal(row.arms.distributed.word,row.arms.noEstimate.word);
    }
    assert.equal(quadrants.size,4);
  }
  const keys=['previous','cut','large','joint','distributed','adaptive','simpleAdaptive','direct'];
  assert.deepEqual(keys.map(k=>c.stats[k].wins),[24,46,70,70,74,122,114,122]);
  assert.deepEqual(keys.map(all),[6,9,0,0,2,26,28,26]);
  assert.deepEqual(both(c,'previous','adaptive'),[100,2]);
  assert.deepEqual(both(c,'large','joint'),[35,35]);
  assert.deepEqual(both(c,'distributed','adaptive'),[48,0]);
  assert.deepEqual(both(c,'simpleAdaptive','adaptive'),[13,5]);
  assert(c.rows.filter(t=>t.arms.previous.credit&&!t.arms.adaptive.credit)
    .every(t=>t.world.optimum===8&&t.arms.adaptive.loss.ordinal===0));
});

test('A pre-decision change in the sampling priority, checked by control withdrawal',()=>{
  const source=c.rows[5],active=evaluate(source.world,arms.adaptive,true);
  assert.deepEqual(JSON.parse(JSON.stringify(active.trace)),source.arms.adaptive.trace);
  const first=active.evidence[0],second=active.evidence[1];
  assert.equal(first.answer.status,'silent');
  assert.deepEqual(first.proposal.command.p,[3,55]);
  assert.deepEqual(source.arms.noEstimate.trace[1].command.p,[12,55]);
  assert.deepEqual(second.proposal.command.p,[6,46]);
  assert.deepEqual(second.proposal.proof.displacement.posterior.map(t=>t.score),[1/3,1/2]);
  assert.equal(second.answer.status,'participant-effects');
  assert(!source.arms.noEstimate.credit);
  assert(active.credit);
});
