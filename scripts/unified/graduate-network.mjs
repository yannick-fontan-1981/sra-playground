// Retrospective calibration. Admit only past images and earlier
// completed levels to the online model. A separate set of exhaustive
// interventions measures the missing tuples without training the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {coupled} from '../../src/gsa/factors/products.mjs';
import {network,explain,predict,checkNetwork} from '../../src/gsa/factors/network.mjs';
import {evidence as signals} from '../../src/gsa/factors/signals.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';

import {dispatcher} from '../hid/native.mjs';
import {signature,send} from './interventions.mjs';

function assess(projection,real,credit){
 const p=projection;
 const expected=p.impossible?false:p.complete?p.joint===1:null;
 const label=Number(p.joint>=.5);
 const joint=expected===null?null:expected===credit;
 if(credit)return {expected,credit,joint,label};
 const observed=[...real];
 const values=p.gates.map(t=>t.p).concat(p.outputs);
 const yes=p.gates.map(t=>t.explicit).concat(p.supported);
 assert.equal(observed.length,values.length);
 const misses=[],novel=[];
 for(const [i,v]of values.entries()){
   if(yes[i]&&v!==observed[i])misses.push(i);
   if(!yes[i])novel.push(i);
 }
 return {expected,credit,joint,label,observed,misses,novel};
}
function count(list){
 const cases=list.filter(t=>t.joint!=null);
 const visible=list.filter(t=>!t.credit);
 const signals=visible.reduce((n,t)=>n+t.observed.length,0);
 const unknown=visible.reduce((n,t)=>n+t.novel.length,0);
 const denied=visible.reduce((n,t)=>n+t.misses.length,0);
 return {forecasts:list.length,decided:cases.length,correct:cases.filter(t=>t.joint).length,
   visible:signals,explicit:signals-unknown,confirmed:signals-unknown-denied};
}
const plain=state=>({state:state.state,probability:state.joint,bits:state.gates.map(t=>t.p),
  outputs:state.outputs,invariant:state.invariant,observed:state.gates.map(t=>t.explicit),supported:state.supported});
const describe=m=>({roles:m.cable.parents,options:m.cable.options,ambiguous:m.cable.ambiguous,
  contested:m.contested,reused:m.reuse,conflicts:m.conflicts,relations:m.models.map(t=>({
    rows:[...t.direct.entries()],hypotheses:t.survivors.map(t=>t.names)
  }))});
function assessTable(table,trace,r){
 const cache=new Map(),levels=[],decisions=[];
 for(const level of table.levels){
   const {w,opening:i,n}=level;
   const states=new Map(level.states.map(row=>[row.id,row]));
   const all=level.states.flatMap(row=>row.tests);
   const goal=[...new Set(all.filter(t=>t.credit).map(t=>t.next))];
   assert(!goal.some(t=>states.has(t)||t==null));
   assert.equal(states.size+goal.length,2**n);
   const start=scan(decode(states.get(0).frame,w));
   const model=[...coupled(start,256)].find(m=>m.inputs.length===n&&
     m.edges[0].every((a,j)=>String(a.command.p)===String(level.addresses[j])));
   const agent=network(start,model,cache);
   assert(agent);
   const {g}=agent;
   const history=level.states.map(t=>signals(g,{rows:decode(t.frame,w),w,h:start.h}));
   const oracleFree=explain(g,history);
   assert(oracleFree);
   const actual=new Map(oracleFree.read.rows.map((x,j)=>[level.states[j].id,x.slice(n)]));
   const negative=level.states.flatMap(row=>row.tests.slice(n).map(t=>t.result===row.before));
   const links=level.states.flatMap(row=>row.tests.slice(0,n).map((t,j)=>{
     assert.equal(t.next,row.id^(1<<j));
     assert(t.credit?goal.includes(t.next):states.get(t.next)?.before===t.result);
     return t;
   }));
   const mask=links.filter(t=>!t.credit);
   let unchangedOutputs=0,innerChanges=0;
   const noOutput=[];
   for(const {id,tests}of level.states){
     for(const t of tests.slice(0,n)){
       if(t.credit)continue;
       const x=actual.get(id),y=actual.get(t.next);
       if(String(x.slice(-level.outputs))===String(y.slice(-level.outputs))){
         unchangedOutputs++;
         if(String(x)!==String(y)){innerChanges++;noOutput.push([id,t.next])}
       }
     }
   }
   let whenCertain;
   const disposition=agent.plan(256).proof;
   const roll=[];
   for(let j=i;r.steps[j]?.level===level.level;j++){
     const e=trace.events[j];
     if(j!==i)assert(agent.learn({w,h:start.h,rows:decode(e.frame,w)}));
     const m=agent.model,r0=states.get(m.current);
     assert.equal(r0.frame,e.frame);
     if(!m.cable.ambiguous)whenCertain??=j-i;
     const k=g.inputs.findIndex(p=>String(p)===String(e.xy));
     assert(k>=0);
     const step=r0.tests[k];
     assert.equal(step.credit,e.credit);
     const predicted=predict(m,step.next);
     const test=assess(predicted,actual.get(step.next),step.credit);
     roll.push(test);
     decisions.push({i:j,level:level.level,source:k,current:r0.id,truth:m.observed,
       model:describe(m),prediction:plain(predicted),test,proposal:agent.plan(256).proof});
     if(step.credit)agent.finish();
   }
   const withheld=[],complete=[];
   for(let id=0;id<2**n;id++){
     const check=m=>{const p=predict(m,id);return {...assess(p,actual.get(id),goal.includes(id)),projection:plain(p)}};
     complete.push(check(oracleFree));
     if(!agent.visited.has(id))withheld.push(check(agent.model));
   }
   levels.push({level:level.level,n,goal,first:disposition,controls:links.length,restored:mask.filter(t=>t.back==='inverse').length,
     inactive:[negative.filter(Boolean).length,negative.length],unchangedOutputs,innerChanges,noOutput,
     whenCertain,rich:describe(oracleFree),last:describe(agent.model),online:count(roll),
     withheld:{score:count(withheld),cases:withheld},complete:{score:count(complete),cases:complete}});
 }
 return {levels,decisions,online:count(decisions.map(t=>t.test)),withheld:count(levels.flatMap(t=>t.withheld.cases)),
   full:count(levels.flatMap(t=>t.complete.cases))};
}
// Reproduce a second, much shorter exposure. Replaying public frames
// makes it possible to remove the final animation independently of the
// chosen path. The labels and the remaining images are for scoring only.
const robust=p=>p.gates.map(t=>t.robust).concat(p.invariant);
function remaining(agent,n,actual){
 const cases=[];
 for(let id=0;id<2**n;id++){
   if(agent.visited.has(id)||!actual.has(id))continue;
   const p=predict(agent.model,id);
   const claim=assess(p,actual.get(id),false);
   const fixed=robust(p);
   cases.push({id,...claim,fixed,wrong:claim.misses.filter(i=>fixed[i]),projection:plain(p)});
 }
 return cases;
}
function rating(rows){
 const settled=rows.reduce((sum,r)=>sum+r.fixed.filter(Boolean).length,0);
 return {...count(rows),settled,accurate:settled-rows.reduce((n,t)=>n+t.wrong.length,0),
   all:rows.filter(r=>r.fixed.every(Boolean)&&r.wrong.length===0).length};
}
function ask(m,visited){
 // No outcome, target, other controls or price obtained from a probe.
 // Query one novel assignment at a time. The table is a lab instrument,
 // not an API available during a game.
 const pool=[];
 for(let id=0;id<2**m.g.inputs.length;id++){
   if(visited.has(id))continue;
   const f=robust(predict(m,id));
   const missing=f.filter(t=>!t).length;
   if(missing)pool.push({id,missing});
 }
 return pool.sort((a,b)=>b.missing-a.missing||a.id-b.id)[0];
}
function controls(agent,initial,n,actual,scene,selected,cases){
 // Equal budgets. Keep only unseen compounds common to both arms.
 // A deterministic permutation is used for reproducible random controls.
 const results=[];
 const target=new Set(cases.map(t=>t.id));
 for(let seed=0;seed<=32;seed++){
   let x=(seed*2654435761)>>>0;
   const random=()=>{
     x^=x<<13;x^=x>>>17;x^=x<<5;
     return (x>>>0)/2**32;
   };
   const ids=Array.from({length:2**n},(_,id)=>id).filter(id=>!initial.visited.has(id));
   const queue=ids.map(id=>({id,rank:seed?random():id.toString(2).split('1').length-1}))
     .sort((a,b)=>a.rank-b.rank||a.id-b.id).slice(0,selected.length);
   const alternative=Object.assign(Object.create(Object.getPrototypeOf(agent)),agent,{
     history:initial.history.slice(),model:initial.model,visited:new Set(initial.visited),
   });
   for(const {id}of queue)assert.equal(alternative.learn(scene(id)).current,id);
   const shared=remaining(alternative,n,actual).filter(t=>target.has(t.id));
   const same=cases.filter(t=>!alternative.visited.has(t.id));
   assert.deepEqual(shared.map(t=>t.id),same.map(t=>t.id));
   results.push({seed,queries:queue.map(t=>t.id),baseline:rating(shared),active:rating(same)});
 }
 return results;
}
async function compare(table,r,source,film){
 const cache=new Map(),levels=[];
 const h=dispatcher(r.seed);
 try{
   let view=await h.send({type:'load',code:r.code,level:1});
   for(const level of table.levels){
     const {n,w}=level;
     const states=new Map(level.states.map(row=>[row.id,row]));
     const start=scan(view.frame);
     assert.equal(signature(view),states.get(0).before);
     const model=[...coupled(start,256)].find(m=>m.inputs.length===n&&
       m.edges[0].every((a,j)=>String(a.command.p)===String(level.addresses[j])));
     const earlier=new Map(cache);
     const agent=network(start,model,new Map(earlier));
     const {g}=agent;
     const past=[];
     for(const a of source.path.filter(t=>t.level===level.level)){
       const k=g.inputs.findIndex(p=>String(p)===String([a.point.x,a.point.y]));
       assert(k>=0);
       const step=states.get(agent.model.current).tests[k];
       const p=predict(agent.model,step.next);
       assert.equal(step.result,a.after);assert.equal(step.film,a.film);
       assert.equal(step.credit,a.credit);
       const forecast={state:p.state,outputs:p.outputs,supported:p.supported,invariant:p.invariant,
         gates:p.gates.map(t=>t.p),explicit:p.gates.map(t=>t.explicit)};
       if(film)assert.deepEqual(forecast,a.model.next);
       view=await send(h,{action:6,point:a.point});
       assert.equal(signature(view),a.after);
       assert.equal(digest(view.frames),a.film);
       const control=checkNetwork(agent,forecast,a.credit?undefined:scan(view.frame),a.credit,true,film?view.frames:[]);
       if(film){
         assert.deepEqual(JSON.parse(JSON.stringify(control)),a.control);
         assert.equal(agent.model.current,step.next);
       }
       past.push({i:a.i,forecast,control});
     }
     cache.clear();
     for(const [k,v]of agent.memory)cache.set(k,v);
     const scene=id=>({w,h:start.h,rows:decode(states.get(id).frame,w)});
     const labels=explain(g,level.states.map(t=>signals(g,scene(t.id)))).read.rows;
     const actual=new Map(level.states.map((t,i)=>[t.id,labels[i].slice(n)]));
     const cases=remaining(agent,n,actual);
     const report={level:level.level,observed:[...agent.visited],past,model:describe(agent.model),
       score:rating(cases),cases};
     levels.push(report);
     if(!film)continue;
     // Keep any results isolated from the next level, including the
     // final update to the memory of this one.
     agent.memory=earlier;
     const initial={history:agent.history.slice(),model:agent.model,visited:new Set(agent.visited)};
     const selected=[];
     for(let query;(query=ask(agent.model,agent.visited));){
       const {id}=query;
       const info=states.get(id);
       assert(info);
       const m=agent.learn(scene(id));
       assert.equal(m.current,id);
       selected.push({...query,via:info.path,ambiguous:m.cable.ambiguous});
     }
     const rest=remaining(agent,n,actual);
     report.inquiry={selected,score:rating(rest),cases:rest,
       controls:controls(agent,initial,n,actual,scene,selected,rest)};
   }
 }finally{h.close()}
 return {source:source.source,film,levels,score:rating(levels.flatMap(t=>t.cases)),
   ...film&&{after:rating(levels.flatMap(t=>t.inquiry.cases)),extra:levels.flatMap(t=>t.inquiry.selected).length}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const table=read(evidence+'U152a-toggles.json.gz');
 const r=sources.find(t=>t.code===table.code),c=read(archive).cases.find(t=>t.code===r.code);
 assert.equal(digest(table.levels),table.proof);
 assert.equal(r.hash,table.source);
 reviewCase(r,c.trace,c.audit);
 const study=assessTable(table,c.trace,r);
 const source=read(evidence+'U152c-signals.json.gz').tests.find(t=>t.policy==='counted-factoredrelative');
 study.comparisons=[];
 for(const film of [true,false]){
   const x=await compare(table,r,source,film);
   console.log(film,x.score,x.extra,x.after);
   study.comparisons.push(x);
 }
 const out={source:r.hash,proof:digest(study),table:table.proof,...study};
 console.log(study.online,study.withheld,study.full);
 save(process.argv[2]??evidence+'U152a-network.json.gz',out);
}
