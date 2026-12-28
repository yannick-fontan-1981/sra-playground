// Physical tests of every permutation of each drawing in the archived
// run. Observations include the first tutorial display, which is not
// interchangeable with an actual prefix of the drawing.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {ordersOf} from '../../src/gsa/factors/reassignments.mjs';
import {orderEvidence} from '../../src/gsa/factors/plan-tests.mjs';
import {read,save,digest,evidence} from './harness.mjs';
const path=evidence+'U212m-inscriptions.json.gz';
export function drawings({source:r,decisions}){
  const chunks=[];
  let first;
  for(const [i,step]of r.steps.entries()){
    if(step.action!==6)continue;
    first??=i;
    const {evidence:v,forecast:f}=decisions[i].choice;
    if(f.pencil!==0)continue;
    chunks.push({first,last:i,level:step.level,role:f.meaning,recipe:v.recipe});
    first=undefined;
  }
  assert.equal(first,undefined);
  return chunks;
}
export async function compareOrders(w){
  const {source:r}=w,h=dispatcher(r.seed),b=bench(h,r);
  try{
    const trials=[];
    for(const q of drawings(w)){
      const {first,last}=q;
      const n=last-first+1,all=ordersOf(n);
      assert(!all.cut);
      let s=await b.prefix(first);
      const target=r.steps[last].after;
      const answers=[];
      for(const seq of [...all.orders,...all.orders[0].map(t=>all.orders[0].filter(i=>i!==t))]){
        assert.equal(signature(s),b.expected(first));
        const results=[];
        let count=0;
        for(const j of seq){
          s=await b.call(r.steps[first+j]);count++;
          results.push(signature(s));
        }
        const value=signature(s)===target;
        while(count&&s.canUndo){
          s=await b.call({action:'undo'});count--;b.costs.undo++;
        }
        answers.push({seq,value,results});
        if(signature(s)!==b.expected(first)){s=await b.prefix(first);b.costs.rebuild++}
      }
      const proof=orderEvidence(n,answers);
      trials.push({...q,target,answers,proof});
      console.log(first,last,n,q.role,proof.accepted,proof.rejected,proof.shortcuts.length,b.costs.rebuild);
    }
    return {origin:r.hash,trials,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--orders'){
  const t=await compareOrders(reference('SC25'));save(path,t);console.log(t.costs);
}
import {scan} from '../../src/gsa/factors/scene.mjs';
import {strips,readStrip} from '../../src/gsa/factors/allowance.mjs';
import {perception} from '../../src/gsa/factors/diagram-effects.mjs';
import {decode} from './distill-records.mjs';
const fuelPath=evidence+'U212m-fuel.json.gz';
export async function fuel({source:r,trace}){
  const h=dispatcher(r.seed),b=bench(h,r);
  const start=r.steps.findIndex(t=>t.level===6);
  const s=j=>scan(decode(trace.events[j].frame,trace.events[j].w));
  const [g]=strips(s(start),s(start+2),perception(s(start)).regions);
  const anchor=100;
  try{
    const rows=[];
    for(const delay of [0,12,16,20,24,28]){
      for(const take of [false,true]){
        let x=await b.prefix(anchor);
        const events=[];
        const command=async(step,tag)=>{
          x=await b.call(step);
          const active=x.state==='NOT_FINISHED'&&x.levelsCompleted<6;
          const view=active&&perception(scan(x.frame));
          const spent=active?readStrip(g,x.frame):null;
          events.push({tag,step,hash:signature(x),state:x.state,credit:x.levelsCompleted>=6,
            available:spent==null?null:g.length-spent,actor:view?.actor,links:view?.links?.length});
          return active;
        };
        for(let i=0;i<delay;i++)if(!await command({action:3},'wait'))break;
        for(let j=anchor;j<r.steps.length&&(!events.length||events.at(-1).state==='NOT_FINISHED');j++){
          if(j===108&&!await command({action:3},'orient'))break;
          const t=r.steps[j];
          if(!await command(j===anchor&&take?{action:1}:t.point?{action:t.action,point:t.point}:{action:t.action},j))break;
        }
        const end=events.at(-1);
        console.log(delay,take,end.state,end.tag,end.credit,events.filter(t=>[100,104,108,119].includes(t.tag)).map(t=>t.available).join('/'));
        rows.push({delay,take,events});
      }
    }
    return {origin:r.hash,costs:b.costs,anchor,rows};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--fuel')save(fuelPath,await fuel(reference('SC25')));
export function drawingEvidence(t=read(path),f=read(fuelPath)){
  assert.equal(t.origin,f.origin);
  let full=0,missing=0;
  for(const trial of t.trials){
    const n=trial.last-trial.first+1;
    for(const a of trial.answers){
      assert.equal(a.value,a.results.at(-1)===trial.target);
      assert.equal(a.results.length,a.seq.length);
    }
    const p=orderEvidence(n,trial.answers);
    assert.deepEqual(p,trial.proof);
    assert(p.covered&&p.orderMatters===false&&!p.shortcuts.length);
    assert(p.removals.every(t=>t===false));
    full+=p.accepted;missing+=p.removals.length;
  }
  const pairs=[];
  for(const x of f.rows.filter(t=>!t.take)){
    const y=f.rows.find(t=>t.take&&t.delay===x.delay);
    assert(y);
    assert.deepEqual(x.events.slice(0,x.delay),y.events.slice(0,x.delay));
    assert.equal(x.events[x.delay].available,y.events[y.delay].available);
    for(const [i,p]of x.events.entries()){
      const q=y.events[i];assert.equal(p.tag,q.tag);
      if(i!==x.delay)assert.deepEqual(p.step,q.step);
      if((p.tag==='orient'||p.tag>=108)&&!p.credit&&p.state==='NOT_FINISHED')
        assert.deepEqual(p.actor,q.actor);
    }
    const a=x.events.find(t=>t.tag===104),b=y.events.find(t=>t.tag===104);
    assert(a.available<b.available);
    pairs.push([x.delay,a.available,b.available,x.events.at(-1).credit,y.events.at(-1).credit]);
  }
  const summaries=[];
  for(const [kind,key]of [['U212m','ordering'],['U212n','finance']]){
    const cases=read(evidence+kind+'-paired.json.gz');
    for(const {row,decisions}of cases){
      const d=decisions.map(t=>t.modeling.question.inference);
      const use=d.filter(t=>t[key]);
      const captured=d.filter(t=>t.last?.funds?.gained>0);
      summaries.push({kind,view:row.view,off:row.policy.includes('without'),won:row.won,length:row.steps.length,
        use:use.length,contrast:d.filter(t=>t.phase==='apply'&&t.ordering?.contrast).length,
        forecasts:d.filter(t=>t.finance?.first.receipts.length).length,
        funded:d.filter(t=>t.finance?.preferred).length,
        gains:captured.map(t=>[t.last.funds.seen.length,t.last.funds.gained]),
        generated:d.filter(t=>t.finance?.offers.some(t=>t.released)).length});
    }
  }
  return {source:t.origin,proof:digest([t,f]),drawings:t.trials.length,full,missing,pairs,summaries};
}
