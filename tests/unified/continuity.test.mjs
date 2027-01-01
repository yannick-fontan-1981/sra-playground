import test from 'node:test';
import assert from 'node:assert/strict';
import {scene} from '../../scripts/unified/continuity/arena.mjs';
import {isolate} from '../../scripts/unified/continuity/isolate.mjs';
import {source} from '../../scripts/unified/continuity/schedule.mjs';
import {run,stamp} from '../../scripts/unified/continuity/pipe.mjs';
import {mixed,bytes} from '../../scripts/unified/continuity/campaign.mjs';
import {audit,ledger,score,certificate,pairCheck} from '../../scripts/unified/continuity/review.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {blank,updateContinuity,interpretContinuity} from '../../src/gsa/knowledge/common/continuity-memory.mjs';

const budget=(capacity=32)=>measure({edges:300000,tests:12288},{direct:true},{capacity});
const options={expect:true,join:true};
const entries=source('motion',false,17);
const fixed=source('refusal',false,18).slice(0,8).map(v=>({...v,occluded:1,limit:2,view:1}));

test('Partial states and untried alternatives cannot become credited evidence',()=>{
  const s=blank(),facts={local:1,remote:0,opposed:0,repeated:0};
  assert.throws(()=>updateContinuity(s,facts,true,null,budget()),/Unobserved/);
  const change=updateContinuity(s,{...facts,local:undefined},true,false,budget());
  assert.equal(change.status,'uncertain-context');
  assert.equal(s.events,0);
  updateContinuity(s,facts,true,false,budget());
  updateContinuity(s,facts,true,false,budget());
  assert.deepEqual(s.receipts[0].counts,[0,0,2,0]);
  assert.equal(interpretContinuity(s.law,facts,budget()).direction,0);
  const old=structuredClone(s.law);
  assert.equal(updateContinuity(s,facts,false,true,budget(1)).status,'unrevised');
  assert.deepEqual(s.law,old);
});

test('The runtime closure excludes study data, examiner and source traces',()=>{
  const {manifest:a}=isolate(),{manifest:b}=isolate();
  assert.deepEqual(a,b);
  for(const [path]of a.listing)
    assert(path==='scripts/unified/continuity/worker.mjs'||path.startsWith('src/'));
});

test('Interruption, counts, raw public frames and full receipt interference',async()=>{
  const app=isolate();
  const learn=await run(app,entries,{options:{...options,active:true,learn:true}});
  const {memory}=learn.state;
  assert.deepEqual(memory.law.keys,['local','remote']);
  assert.deepEqual(Object.keys(memory),['version','revision','events','unbound','law']);
  assert.equal(memory.events,32);
  assert.equal(score(learn.rows),16);
  assert.equal(bytes(memory),bytes(mixed(memory)));
  assert.notDeepEqual(memory,mixed(memory));
  const observed=await run(app,fixed,{options,memory});
  const denied=await run(app,fixed,{options:{...options,noInfluence:true},memory});
  const cold=await run(app,fixed,{options});
  assert.equal(score(observed.rows),8);
  assert.equal(score(cold.rows),4);
  assert.equal(score(denied.rows),4);
  assert.deepEqual(observed.rows.map(r=>r.history[0].observation),denied.rows.map(r=>r.history[0].observation));
  assert.deepEqual(memory,observed.state.memory);
  observed.result=stamp([observed.rows,memory]);
  const stats=ledger(audit(fixed,observed,memory));
  assert(stats.ceiling<=32&&stats.calls===8&&stats.total.probes===8);
  const bad=structuredClone(observed);
  bad.rows[0].credit=false;
  bad.result=stamp([bad.rows,memory]);
  assert.throws(()=>audit(fixed,bad,memory));
});

test('Identical prefix and observation can lead to opposite or unavailable effects',async()=>{
  const a=fixed[0];
  const deck=Object.entries({visible:{limit:1,occluded:undefined},latent:{},inverse:{reverse:true},
    hazard:{danger:true},noEffect:{impossible:true},late:{limit:3,delay:2},short:{limit:1}})
    .map(([mode,q])=>({...a,mode,...q}));
  assert.deepEqual(certificate(deck),{copies:1,physical:6,unobservableReversals:1});
  const game=scene(deck[1],a.view);
  assert.deepEqual(Object.keys(game.input).sort(),['before','command','frame','menu','remaining']);
  const q=await run(isolate(),deck,{options:{...options,alwaysWait:true}});
  pairCheck(deck,q.rows);
  assert(!q.rows[3].credit&&!q.rows[4].credit);
  assert.equal(q.rows[5].history.length,3);
});
