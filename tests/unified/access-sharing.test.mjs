import assert from 'node:assert/strict';
import test from 'node:test';
import {sight,address,relate,disagreement} from '../../src/gsa/factors/access-facts.mjs';
import {SharedAccess,distinguish} from '../../src/gsa/factors/access-beliefs.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

const record=read('docs/unified/evidence/C4a-access.json.gz');
const conflicts=record.rows.flatMap(r=>r.notices.filter(x=>x.assessment.probe));
const cert=x=>({at:x.at-1,holder:x.assessment.fact.actor,position:x.request.origin,
  open:true,supports:x.request.supports});
test('The two readings are joined by public addresses with an independently located participant',()=>{
  const s={agents:[0,3],crates:[],mirrors:[],threats:[],bridges:[]};
  const g={cells:Array.from({length:4},(_,i)=>({source:[i,2]})),water:[],floor:0,
    barrier:[,{i:1,reversed:false,condition:{op:'all',plates:[3]}}]};
  const map={cells:[,{center:0}]};
  const x={id:'w',actor:99,origin:[0,2],via:[1,2],beyond:[2,2],
    supports:[{kind:'contact',at:[3,2],present:true}],open:true,modeled:true};
  const witness=sight({g,state:s},map,[address(x)]);
  const [a]=witness.rows;
  assert.equal(a.actor,0);assert.equal(relate(x,a),'confirmed');
  assert.equal(relate({...x,open:null},a),'supplemented');
  assert.equal(relate({...x,origin:[0,1]},a),'unbound');
  assert.equal(relate(x,{...a,open:null}),'unmeasured');
  assert.equal(relate(x,{...a,open:false}),'disputed-law');
  assert.equal(relate(x,{...a,supports:[{...a.supports[0],present:false}]}),'disputed-support');
  assert.equal(sight({g,state:s},map,[address(x)],undefined,1).rows.length,0);
  assert.equal(sight({g,state:{...s,agents:[0,0]}},map,[address(x)]).rows.length,0);
});
test('A changed mark alone never licenses a projection or a change of command',()=>{
  assert.equal(conflicts.length,3);
  for(const t of conflicts){
    const {request:x,assessment:{fact},at}=t;
    const prior=cert(t);
    const ask=(f=fact,o=prior,options={})=>distinguish(x,f,o,at,options);
    assert.deepEqual(ask().probe,t.assessment.probe);
    assert.equal(t.result.test,'entered');
    for(const alt of [{shadow:null},{shadow:{...fact.shadow,participant:false}},
      {predictions:[]},{predictions:fact.predictions.map(p=>({...p,coverage:'partial'}))},
      {predictions:fact.predictions.map(p=>({...p,position:[0,0]}))}]){
      assert(!ask({...fact,...alt}).probe);
    }
    assert(!ask(fact,{...prior,at:at-2}).probe);
    assert(!ask(fact,{...prior,supports:[]}).probe);
    assert(!ask(fact,{...prior,holder:-1}).probe);
    assert(!ask(fact,prior,{noRevision:true}).probe);
    assert(!ask(fact,prior,{noObligation:true}).probe);
    assert.equal(disagreement(x.predictions,fact.predictions),false);
    assert.equal(disagreement([],fact.predictions),undefined);
  }
});
test('The common observer works without information about the future or the originating world',()=>{
  const s=new SharedAccess({noFacts:true}),a={command:{d:1},proof:{}};
  assert.throws(()=>s.commit(a.command));
  assert(!s.before({ordinary:a,candidate:a,menu:[1]},()=>assert.fail()).prefer);
  assert.throws(()=>s.before({ordinary:a,menu:[1]}));
  s.commit(a.command);s.receive(undefined,true);
  assert.equal(s.at,0);
  assert(s.before({candidate:a,menu:[1]},()=>assert.fail()).prefer);
  s.boundary();assert.equal(s.at,0);
});
test('A comparison with compatible facts is still an observation of the ordinary relay',()=>{
  const baseline=read('docs/unified/evidence/C2a-access.json.gz').rows.filter(r=>r.mode==='vacant');
  assert.equal(record.levels,40);assert.equal(record.replay,1845);
  assert.equal(record.totals.changes,0);
  for(const [i,r]of record.rows.entries()){
    const {code,mode,hid,counters,elapsedMs,cpuUs,...old}=baseline[i];
    assert.equal(code,r.code);
    assert.equal(digest(old),r.clean);assert.equal(r.hash,old.hash);
    assert(r.access.maxBranches<=32);
    for(const x of r.notices)if(x.assessment.probe){
      assert.equal(x.assessment.probe.until,x.at);
      assert(x.assessment.fact.shadow);
    }
  }
});

test('Ablation loses the explicit experiment, while all full native trajectories are preserved',()=>{
  const book=read('docs/unified/evidence/C4b-access.json.gz');
  for(const k of ['noFacts','noObligation','noRevision']){
    const comparison=book[k];
    assert.equal(comparison.totals.gaps,k==='noFacts'?0:3);
    assert.equal(comparison.totals.probes,0);
    assert.equal(comparison.replay,1845);
    for(const [i,r]of comparison.rows.entries()){
      assert.equal(r.code,record.rows[i].code);
      assert.equal(r.hash,record.rows[i].hash);
      assert.equal(r.clean,record.rows[i].clean);
    }
  }
  assert.equal(record.totals.probes,3);assert.equal(record.totals.entered,3);
  assert.equal(record.totals.overlays,15);
});
