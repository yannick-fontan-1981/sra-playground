// Offline perturbations of authorized victories. A displayed credit
// terminates an observation. Never apply the suffix in the next level.
import assert from 'node:assert/strict';
import {read,save,evidence,check,sum} from './harness.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {perturbations,orderEvidence} from '../../src/gsa/factors/plan-tests.mjs';

const native=data=>data.filter(t=>t.row.view==='native'&&!t.row.policy.includes('without'));
export async function probe(data){
  const studies=[];
  for(const {row:r,proof}of native(data)){
    check(r);
    assert.equal(proof.hash,r.hash);
    const host=dispatcher(r.seed),b=bench(host,r);
    let start=0;
    try{
      const lessons=[];
      for(let level=1;level<=r.levels;level++){
        const steps=r.steps.filter(t=>t.level===level),n=steps.length;
        const replies=[];
        for(const seq of perturbations(n)){
          let o=await b.prefix(start);
          const initial=signature(o),frames=[];
          for(const i of seq){
            if(o.state!=='NOT_FINISHED'||o.levelsCompleted>=level)break;
            const step=steps[i];assert(o.availableActionIds.includes(step.action));
            o=await b.call(step);
            frames.push({visible:signature(o),credit:o.levelsCompleted>=level});
          }
          replies.push({seq,initial,frames});
        }
        lessons.push({level,start,replies});start+=steps.length;
      }
      studies.push({code:r.code,source:r.hash,lessons,costs:b.costs});
      console.log(r.code,b.costs.paid);
    }finally{host.close()}
  }
  return studies;
}
export function inspectPrograms(data,studies){
  assert.deepEqual(native(data).map(t=>t.row.hash),studies.map(t=>t.source));
  return studies.map(({lessons,code,costs},j)=>{
    const r=native(data)[j].row;
    check(r);assert.equal(r.code,code);assert.equal(lessons.length,r.levels);
    let previous=0;
    const results=lessons.map(({level,start,replies},k)=>{
      assert.equal(level,k+1);assert.equal(previous,start);
      const steps=r.steps.filter(t=>t.level===level);
      const n=steps.length;previous+=n;
      const expected=perturbations(n);
      assert.deepEqual(replies.map(t=>t.seq),expected);
      const reference=replies.find(t=>t.seq.every((v,i)=>v===i)&&t.seq.length===n);
      assert.deepEqual(reference.frames.map(t=>t.visible),steps.map(t=>t.after));
      const checked=new Map();
      const answers=replies.map(({initial,seq,frames})=>{
        assert.equal(initial,start?r.steps[start-1].after:r.opening);
        assert(frames.length<=seq.length);
        for(const [i,t]of frames.entries()){
          if(i)assert(!frames[i-1].credit);
          const prefix=seq.slice(0,i+1).join(',');
          if(checked.has(prefix))assert.deepEqual(checked.get(prefix),t);
          checked.set(prefix,t);
        }
        return {seq,value:frames.length===seq.length?(frames.at(-1)?.credit??false):null};
      });
      const proof=orderEvidence(n,answers);
      assert(proof.reference);
      return {level,n,orders:answers.length,proof};
    });
    assert.equal(previous,r.steps.length);
    return {code,source:r.hash,results,orders:sum(results,t=>t.orders),complete:results.filter(t=>t.proof.covered).length,
      success:sum(results,t=>t.proof.accepted),reversed:results.filter(t=>t.proof.reverse===true).length,
      losses:sum(results,t=>t.proof.removals.filter(v=>v===false).length),
      necessary:sum(results,t=>t.proof.necessary.length),costs};
  });
}
if(import.meta.main){
  const mode=process.argv[2]??'--check';
  const file=evidence+'U211r-programs.json.gz',data=read(evidence+'U211r-paired.json.gz');
  const studies=mode==='--write'?await probe(data):read(file);
  const results=inspectPrograms(data,studies);
  if(mode==='--write')save(file,studies);else assert.equal(mode,'--check');
  for(const {results:_,...row}of results)console.log(JSON.stringify(row));
}

// Only compare an existing, announced plan with the matching replay when
// the full extent was announced before any of its outcomes were seen.
export function forecasts(rows,results){
  const assembly=t=>{const q=t.modeling.question;return q.inference?.assembly??q.course?.assembly??q.course?.network?.assembly};
  const controls=rows.filter(t=>t.row.policy.includes('without'));
  assert(controls.length&&controls.every(t=>t.decisions.every(v=>!assembly(v))));
  return native(rows).map(({row:r,decisions})=>{
    const measures=results.find(t=>t.code===r.code);
    assert.equal(r.hash,measures.source);
    const plans=decisions.map(assembly);
    const evidence=[];
    for(const a of measures.results){
      const start=r.steps.findIndex(t=>t.level===a.level);
      const b=plans[start];
      if(!b||b.deferred||b.length!==a.n)continue;
      const q=decisions[start].modeling.question;
      // A plan may have been silently revised at equal cost. If a reference
      // frame is needed the pilot has to emit its dimensions too.
      if(q.referenceFrame||q.steps?.length!==b.length)continue;
      const actual=r.steps.slice(start,start+b.length).map(t=>t.point?[t.point.x,t.point.y]:t.action);
      if(!sameEncoding(q.steps,actual))continue;
      const tests=[];
      for(const name of ['reference','reverse','orderMatters']){
        if(b[name]!=null)tests.push(b[name]===a.proof[name]);
      }
      b.removals.forEach((v,i)=>{if(v!=null)tests.push(v===a.proof.removals[i])});
      evidence.push({at:start,proposed:b.length,checked:tests.length,errors:tests.filter(x=>!x).length});
    }
    return {code:r.code,plans:plans.filter(Boolean).length,certain:plans.filter(t=>t?.reference!=null).length,
      checked:sum(evidence,t=>t.checked),errors:sum(evidence,t=>t.errors),evidence};
  });
}
