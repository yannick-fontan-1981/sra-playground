// Join after the forward replay. All data below stay with the examiner.
// No intervention result or policy metadata may be handed to a reader.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {digest} from '../../unified/harness.mjs';
import {historyAudit} from './public.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';

const development='e62722ec53e169929978090980c2504d3e57f409';
const interventions='78c9bcea4d780b63777cc846bd9c9153bab1042c';
function evidence(ref,file,hash){
  const bytes=execFileSync('git',['show',ref+':docs/unified/evidence/'+file+'.json.gz'],{maxBuffer:8*1024*1024});
  const parsed=JSON.parse(gunzipSync(bytes));
  assert.equal(digest(parsed),hash);
  return parsed;
}
function tally(rows,which){
  const n={credit:0,open:0,stopped:0,absent:0};
  for(const r of rows){
    const k=r[which]?.reason??'absent';
    assert(Object.hasOwn(n,k));n[k]++;
  }
  return n;
}

export function examine(records){
  const cases=evidence(development,'U601a-revision','a6411ad24df8d8986bb4c7af183486822e2d899b6d97988d27aa91ed5c3b7dee');
  const pairs=evidence(interventions,'U602a-pairs','1e6c3d16f9d2d7baa010db9659aef65bbc715661fe51d49922b9854995d6a54e');
  const continued=evidence(interventions,'U602d-continuation','c1bddd0e81668b71b23f1ccf311338a6a6e12cf11d61a49e0cfbbf1d00d86c19');
  assert.equal(cases.part,'development');assert.equal(pairs.part,'development');
  const selected=cases.proof.filter(r=>r.replayed);
  assert.deepEqual(records.map(r=>[r.code,r.hash,r.rows.length]),selected.map(r=>[r.code,r.hash,r.steps]));
  const raw=new Map(records.map(r=>[r.code,r.rows]));
  const outcomes=cases.data.map(r=>{
    const t=raw.get(r.code)[r.index];
    assert.equal(t.id,r.index);
    assert.equal(Boolean(t.changed),r.changed);
    assert.equal(t.commitment,'unknown');assert.equal(t.utility,'unknown');
    assert.equal(r.pledge.state,'refuted');
    assert.equal(r.omit.proof,r.original.proof);
    assert.equal(r.original.reason,'credit');
    assert.equal(r.original.first.changed,r.changed);
    if(r.substitute)assert.equal(r.substitute.proof,r.original.proof);
    return r;
  });
  const counts={};
  for(const changed of [false,true]){
    const t=outcomes.filter(r=>r.changed===changed);
    counts[changed?'visible':'silent']={n:t.length,omit:tally(t,'omit'),substitution:tally(t,'substitute')};
  }
  const work=[];
  for(const test of continued.data){
    const r=outcomes.find(r=>r.code===test.code&&r.index===test.index);
    const prior=pairs.data.find(q=>q.code===test.code);
    const item=prior.items.find(q=>q.index===test.index);
    const omit=test.results.find(t=>t.choice.policy==='omit');
    assert.equal(prior.hash,test.hash);
    assert.equal(test.opening,item.before);
    assert.equal(test.opening,r.original.proof);
    assert.equal(omit.hash,r.omit.sequence);
    assert.equal(omit.reason,'open');assert.equal(r.changed,false);
    const substitute=test.results.filter(t=>t.choice.policy==='substitute');
    assert.equal(new Set(substitute.map(q=>JSON.stringify(q.choice.steps))).size,substitute.length);
    const replacement=substitute[0];
    const counts={omit:0,substitute:0,undo:0,reset:0};
    for(const x of test.results){
      const policy=x.choice.policy;
      assert(Object.hasOwn(counts,policy));counts[policy]++;
      assert(x.aligned);assert.equal(x.tail,r.original.count-1);
      assert.equal(x.first.length,x.choice.steps.length);
      assert(x.first.every(y=>y===test.opening));
      if(policy==='substitute'){
        assert.equal(x.hash,replacement.hash);assert.equal(x.reason,'credit');
        assert(x.identified);
      }else{
        assert.equal(x.hash,omit.hash);assert.equal(x.reason,'open');
        assert(!x.identified);
      }
    }
    work.push({code:test.code,index:test.index,tail:omit.tail,counts,
      sameFirstView:true,restoredMatchesOmission:true,distinctSuccessfulPrefixes:substitute.length});
  }
  const repeat=records.flatMap(({code,rows})=>rows.flatMap(t=>t.plain?.status==='found'?
    [{code,index:t.id,priorSilent:t.n,predicted:t.plain.value,changed:t.changed,withContext:t.context.status}]:[]));
  return {refuted:outcomes.length,counts,repeat,work};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const replay=historyAudit(compileAtlas());
  console.log(JSON.stringify(examine(replay.records),null,2));
}
