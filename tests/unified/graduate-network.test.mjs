import assert from 'node:assert/strict';
import test from 'node:test';
import {evidence,read,digest} from '../../scripts/unified/harness.mjs';
const table=read(evidence+'U152a-toggles.json.gz');
const {source,proof,table:parent,...study}=read(evidence+'U152a-network.json.gz');

test('a connected binary domain distinguishes passive samples and successful terminations',()=>{
 assert.equal(parent,digest(table.levels));
 assert.equal(parent,table.proof);
 assert.equal(source,table.source);
 assert.equal(proof,digest(study));
 assert.equal(study.levels.length,6);
 let flips=0,passive=0,endings=0;
 for(const l of table.levels){
   const {goal}=study.levels.find(t=>t.level===l.level);
   const states=new Map(l.states.map(t=>[t.id,t]));
   assert.equal(states.size+goal.length,2**l.n);
   assert.equal(goal.length,1);
   assert(!states.has(goal[0]));
   for(const r of states.values()){
     assert.equal(r.tests.length,l.addresses.length);
     let current=0;
     for(const j of r.path)current=states.get(current).tests[j].next;
     assert.equal(current,r.id);
     for(const t of r.tests){
       if(t.j>=l.n){assert.equal(t.result,r.before);passive++;continue}
       flips++;
       assert.equal(t.next,r.id^(1<<t.j));
       if(t.credit){assert.equal(t.next,goal[0]);endings++}
       else{
         assert.equal(t.back,'inverse');
         assert.equal(states.get(t.next).before,t.result);
       }
     }
   }
 }
 assert.deepEqual([flips,passive,endings],[1147,4715,29]);
 assert.equal(study.withheld.forecasts,102);
 assert.equal(study.levels.flatMap(t=>t.withheld.cases.filter(q=>!q.credit)).length,96);
});
test('the short path leaves open questions, adaptive measurements stay separate from every scored compound',()=>{
 const [active,blind]=study.comparisons;
 assert.equal(active.source,blind.source);
 assert.equal(active.levels.flatMap(t=>t.past).length,16);
 assert.equal(active.score.all,12);
 assert.equal(blind.score.all,3);
 assert.equal(active.extra,24);
 assert.equal(active.score.forecasts,active.extra+active.after.all);
 assert.equal(active.after.accurate,1284);
 let baseline=0,pairs=0;
 for(const l of active.levels){
   const {inquiry:q}=l;
   const ids=new Set(l.cases.map(t=>t.id));
   assert(l.observed.every(i=>!ids.has(i)));
   for(const t of q.selected){
     assert(t.missing>0&&ids.delete(t.id));
     assert.equal(t.via.reduce((id,j)=>id^(1<<j),0),t.id);
   }
   assert.deepEqual([...ids],q.cases.map(t=>t.id));
   for(const row of q.cases){
     assert(row.fixed.every(Boolean));
     assert.deepEqual(row.projection.bits.concat(row.projection.outputs),row.observed);
   }
   assert.equal(q.controls.length,33);
   for(const c of q.controls){
     assert.equal(q.selected.length,new Set(c.queries).size);
     assert(c.queries.every(i=>!l.observed.includes(i)));
     const common=[...ids].filter(i=>!c.queries.includes(i)).length;
     assert.equal(c.baseline.forecasts,common);
     assert.equal(c.active.all,common);
     if(c.seed){baseline+=c.baseline.all;pairs+=common}
   }
 }
 assert.deepEqual([baseline,pairs],[2862,4802]);
});

test('reversing an observed route recovers the same public intervention table at lower cost',()=>{
 const quick=read(evidence+'U152a-inverse.json.gz');
 assert.deepEqual({...quick,cost:table.cost},table);
 assert.equal(quick.cost.rebuild,table.cost.rebuild);
 assert.equal(quick.cost.paid-quick.cost.repeated,table.cost.paid-table.cost.repeated);
 assert(quick.cost.paid<table.cost.paid);
});
