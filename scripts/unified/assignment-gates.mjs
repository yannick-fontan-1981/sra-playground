// Development reproduction, no authority granted to the observer. Compare
// every archived choice, not just the commands or the scores after replay.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest,game} from './harness.mjs';
import {environment,inputs,trainingPacket,inspect} from './panel.mjs';
import {replay} from './replay.mjs';
import {surface} from '../hid/public-variant.mjs';
import {splitView} from './split-view.mjs';
import {treatment} from './restrict.mjs';
import {forPilot} from './registry.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {verify} from './public-questions.mjs';

const branch=wait=>wait?'counted-factoredwaitingreview':'counted-factoredaccessreview';
const publicSet=wait=>read('docs/unified/evidence/'+(wait?'U595e':'U595c')+'-public.json.gz');
export function review(v){
  const data=publicSet(v.wait);verify(data);
  const policy=branch(v.wait);
  assert.equal(v.public,digest(data));
  assert.equal(v.policy,policy);assert.equal(v.records.length,data.samples.length);
  const counts={events:0,commands:0,activated:0,calls:0,disjoint:0,nominal:0};
  const reasons={};
  for(const [j,r]of v.records.entries()){
    const {audit}=data.samples[j];
    assert.deepEqual(r.audit,audit);
    assert.equal(r.gates.length,audit.count);
    assert.equal(r.original,r.stripped);
    for(const [id,g]of r.gates.entries()){
      assert.equal(g.id,id);
      counts.events++;
      const a=data.samples[j].events[3*id+1].command;
      assert.equal(!!g.authorized,audit.assignments.includes(id));
      reasons[g.entrance]=(reasons[g.entrance]??0)+1;
      if(a.host){assert.equal(g.entrance,'host');continue}
      counts.commands++;counts.activated+=+g.authorized;counts.calls+=g.calls;
      counts.disjoint+=+(g.disjoint>0);counts.nominal+=+(g.inventory>0);
      if(g.inventory){assert.equal(g.inventory,g.views);assert.equal(g.disjoint,0)}
      if(g.entrance!=='open')assert.equal(g.probes.length,0);
      assert.equal(g.calls,g.probes.filter(x=>['candidate','no-candidate'].includes(x.reason)).length);
      if(g.authorized)assert(g.offered&&g.calls>0);
    }
  }
  return {counts,reasons};
}
export async function audit(root,wait=false){
  const data=publicSet(wait),policy=branch(wait);verify(data);
  const stamp=inputs(),records=[];
  environment();
  process.env.GSA_COMPOSE='all';process.env.GSA_UNIFIED=studentPolicy(policy);
  const {play}=await import('../hid/transfer-run.mjs');
  const {dispatcher}=await import('../hid/native.mjs');
  for(const {audit}of data.samples){
    const {code,salt}=audit;
    const native=salt==='native';
    const base=native?join(root,'U593i-development','native','counted-factoredrenewedsigns'):join(root,'U593g',salt,data.arm??'retained');
    const archived=read(join(base,code+'.json.gz'));
    const reference=inspect(archived);
    assert.equal(reference.source,audit.source);assert.equal(reference.hash,audit.hash);
    const {levels,group,fold,budgets}=game.get(code);
    const items=await trainingPacket(policy,code);
    assert.equal(digest(items),archived.receipt.memoryDigest);
    assert.deepEqual(budgets,archived.receipt.budgets);
    const priors=await forPilot(treatment(studentPolicy(policy)),code);
    const lens=native?surface('native'):splitView(salt),seed=reference.seed;
    const result=await play({code,levels,group},fold,budgets,lens,items,priors,dispatcher(seed),seed);
    const manifest={...stamp,view:'native',policy};
    const receipt=JSON.parse(JSON.stringify({...manifest,...result,memoryDigest:digest(items),donors:items.length}));
    const row=inspect({receipt,sha256:digest(receipt)},manifest);
    assert.equal(row.hash,audit.hash);assert.equal(row.opening,reference.opening);
    if(!native)assert.equal(digest(lens.seen),audit.images);
    const replayed=await replay(row);assert.equal(audit.physical,replayed.physical);
    const decisions=structuredClone(receipt.unified.decisions);
    const gates=decisions.map(({modeling},id)=>{
      const g=modeling?.question?.assignmentGate;
      if(!g){assert.equal(typeof row.steps[id].action,'string');return {id,entrance:'host'}}
      delete modeling.question.assignmentGate;
      return {id,...g};
    });
    const original=digest(archived.receipt.unified.decisions),stripped=digest(decisions);
    assert.equal(stripped,original);
    records.push({audit,gates,original,stripped});
  }
  assert.deepEqual(inputs(),stamp);
  const result={...stamp,policy,wait,public:digest(data),records};
  return {...result,...review(result)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,out,arm]=process.argv.slice(2);
  assert(arm===undefined||arm==='retainedWait');
  const result=await audit(root,arm==='retainedWait');
  console.log(result.counts,result.reasons);
  if(out)save(out,result);
}
