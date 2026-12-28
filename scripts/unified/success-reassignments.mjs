// Offline test of alternatives to the successful teaching trace.
// Present every intervention to the real edition controls in the native
// environment. No edited state, injected setting or hidden occupancy.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {SettingStudy} from '../../src/gsa/factors/setting-study.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {transition,chosen,rulesOf,stateOf} from '../../src/gsa/factors/setting-pairs.mjs';
import {ordersOf} from '../../src/gsa/factors/reassignments.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {decode} from './distill-records.mjs';
import {read,save,digest,evidence} from './harness.mjs';
const path=evidence+'U212l-substitutions.json.gz';
const command=({d:action,p})=>p?{action,point:{x:p[0],y:p[1]}}:{action};
const settings={aliases:true,contexts:true};
function preparation({source,trace}){
  let memory;
  const z=trace.events.map((v,i)=>{
    if(i&&trace.events[i-1].credit)memory={...memory,live:false};
    const view=ground(scan(decode(v.frame,v.w)),memory,settings);
    memory=view.memory;return view;
  });
  const commits=source.steps.flatMap((t,i)=>t.action===5?[i]:[]);
  const experiments=[];
  for(const i of commits){
    const indexes=commits.filter(j=>j>=i&&source.steps[j].level===source.steps[i].level);
    const ref=indexes.map(j=>chosen(z[j]));
    const from=commits.filter(j=>j<i).at(-1)??-1;
    const opening=stateOf(z[i]),model=rulesOf(z[i]);
    for(const seq of ordersOf(opening.places.length).orders){
      const full=ref.map(batch=>seq.map(j=>batch[j]));
      if(same(full[0],ref[0]))continue;
      const once=[full[0],...ref.slice(1)];
      const valid=p=>{
        let state=opening;
        for(const [k,batch]of p.entries()){
          const next=transition(model,state,batch);
          if(!next)return k;
          state=next.state;
        }
        return p.length;
      };
      const a=valid(once),b=valid(full);
      if(!b)continue;
      experiments.push({i,from:from+1,seq,full,once:a,renamed:b});
    }
  }
  return {z,experiments};
}
export async function compare(w){
  const {source:r}=w,{z,experiments}=preparation(w);
  const h=dispatcher(r.seed),b=bench(h,r);
  try{
    const toggles=[];
    const active=z[0].controls.find(c=>c.mark!=null);
    const [x,y]=active.marks.find(k=>k.row===active.mark).p;
    const flip={action:6,point:{x,y}};
    for(const n of [0,1,2]){
      let s=await b.prefix(0);
      const states=[];
      for(const t of [r.steps[0],...Array(n).fill(flip),r.steps[1],r.steps[2]]){
        s=await b.call(t);states.push({hash:signature(s),credit:s.levelsCompleted>0});
      }
      toggles.push({n,flip,states});
    }
    const runs=[];
    for(const exp of experiments){
      const {from,full,i}=exp;
      let root=await b.prefix(from);
      const m=new SettingStudy(settings);
      m.memory=z[from].memory;
      const log=[];
      let status='limit',cursor=0;
      const remaining=full.slice();m.plan={path:remaining,delay:0};
      for(let j=0;j<120;j++){
        const s=scan(root.frame);
        const q=m.propose(s,root.availableActionIds,120-j);
        if(!q||!same(q.proof.commands,full[cursor])){status='unavailable';break}
        const step=command(q.command);
        root=await b.call(step);
        const credit=root.levelsCompleted>=r.steps[i].level;
        const report=m.observe(s,scan(root.frame),q.command,credit,q);
        log.push({step,hash:signature(root),credit,commit:q.proof.commit,ok:report.ok,
          predicted:q.proof.predicted,actual:report.actual});
        if(q.proof.commit)cursor++;
        if(credit){status='won';break}
        if(!report.ok){status='contradiction';break}
        if(cursor===full.length){status='no-credit';break}
      }
      runs.push({exp,log,status});
      console.log(i,exp.seq.join(''),exp.once,exp.renamed,status,log.length);
    }
    return {origin:r.hash,toggles,runs,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main){
  if(process.argv[2]==='--capture')save(path,await compare(reference('RSWP')));
  const t=read(path);
  console.log(t.toggles.map(u=>[u.n,u.states.at(-1).credit]),t.costs);
}
const directPath=evidence+'U212l-unadjusted.json.gz';
export async function unadjusted({source:r},v=read(path)){
  const h=dispatcher(r.seed),b=bench(h,r);
  try{
    assert.equal(v.origin,r.hash);
    const rows=[];
    for(const run of v.runs){
      const {i,from,seq,once,renamed}=run.exp;
      if(once===renamed)continue;
      let s=await b.prefix(from);
      const samePrefix=run.log.slice(0,run.log.findIndex(t=>t.commit)+1);
      for(const t of samePrefix){
        s=await b.call(t.step);
        assert.equal(signature(s),t.hash);
      }
      const k=r.steps[i].level;
      const tail=[];
      for(const step of r.steps.slice(i+1)){
        if(step.level!==k)break;
        s=await b.call(step);
        tail.push({hash:signature(s),credit:s.levelsCompleted>=k});
        if(s.levelsCompleted>=k)break;
      }
      rows.push({i,seq,source:samePrefix.at(-1).hash,tail});
    }
    return {origin:r.hash,rows,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--unadjusted'){
  const trials=await unadjusted(reference('RSWP'));
  save(directPath,trials);
  for(const p of trials.rows)console.log(p.i,p.tail.length,p.tail.at(-1).credit);
}
export function substitutionEvidence(v=read(path),control=read(directPath)){
  assert.equal(v.origin,control.origin);
  const [skip,flip,twice]=v.toggles.map(x=>x.states);
  assert.deepEqual([skip,flip,twice].map(t=>t.at(-1).credit),[true,false,true]);
  assert.deepEqual(skip,twice.slice(2));
  assert.deepEqual(flip.slice(0,2),twice.slice(0,2));
  const tests=[];
  for(const {exp,log,status}of v.runs){
    assert.equal(status,'won');assert(log.every(t=>t.ok));
    assert.equal(log.filter(t=>t.commit).length,exp.full.length);
    assert(log.at(-1).credit);
    for(const t of log)if(t.commit&&!t.credit)assert.deepEqual(t.predicted,t.actual);
    if(exp.once===exp.renamed)continue;
    const q=control.rows.find(t=>exp.i===t.i&&same(t.seq,exp.seq));
    const at=log.findIndex(t=>t.commit);
    assert.equal(log[at].hash,q.source);
    const equivalent=same(log.slice(at+1).map(t=>t.hash),q.tail.map(t=>t.hash));
    tests.push({start:exp.i+1,seq:exp.seq,credit:q.tail.at(-1).credit,equivalent});
  }
  assert.equal(tests.length,control.rows.length);
  const paired=read(evidence+'U212l-paired.json.gz');
  const measures=paired.map(({row,decisions})=>{
    const sets=decisions.flatMap(d=>{
      const w=d.modeling?.question?.inference;
      if(!w?.commit||!w.substitution)return [];
      const p=w.substitution;
      assert(!p.cut&&p.trials[p.choice].renamed||!p.cut&&p.trials[p.choice].once);
      return [p];
    });
    return {view:row.view,won:row.won,gestures:row.steps.length,compared:sets.length,
      cheaper:sets.filter(t=>t.choice).length,
      continued:sets.flatMap(t=>t.trials.filter(p=>!p.once&&p.renamed)).length};
  });
  return {source:v.origin,proof:digest([v,control]),measures,runs:v.runs.length,tests};
}
