// Predict the next operation from generic relations and the consequences
// observed so far. Never pass the label, the previously chosen commands,
// the number of turns, the level, or a recording to a test subject.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,evidence,digest,save} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {context,update,consequence,family,concepts,vocabulary} from '../../src/gsa/factors/interaction.mjs';
import {ranking} from './teach-relations.mjs';

export const location=evidence+'U62-operations.json.gz';
const file=(dir,m)=>join(dir,'verbs',m.code+'.json.gz');
export function samples(events){
  const sight=e=>scan(decode(e.frame,e.w));
  let s=sight(events[0]),h=context();
  const trials=[];
  for(const [i,e] of events.entries()){
    const kind=family(e.d),next=events[i+1]&&sight(events[i+1]);
    if(kind){
      const options=concepts(h,s,e.menu);
      assert(options.some(t=>t.f===kind));
      if(options.length>1){
        const {yes,no}=Object.groupBy(options,t=>t.f===kind?'yes':'no');
        trials.push({phase:!h.last?'initial':h.last.kind===kind?'sustain':'switch',
          yes:yes.map(t=>t.mask),no:no.map(t=>t.mask)});
      }
      if(!e.credit&&next)update(h,consequence(s,next,{d:e.d,p:e.xy}));
    }
    if(!kind||e.credit)h=context();
    s=next;
  }
  return trials;
}
export function fit(dir){
  const compiled=new Map(),bank=read(evidence+'U28-bank.json.gz'),folds=[];
  for(const m of mentors){
    const {hash,items}=read(file(dir,m));
    assert.equal(hash,m.hash);
    compiled.set(m.code,items);
  }
  for(const {train,test} of bank.cohorts){
    const donors=train.filter(c=>compiled.get(c)?.length);
    assert(donors.every(c=>!test.includes(c)));
    const methods=checkTree(induce(donors.map(c=>balanced(compiled.get(c))),{depth:5,vocabulary}),vocabulary);
    const scores={};
    for(const c of test.filter(c=>compiled.get(c)?.length)){
      const cases=compiled.get(c),phases=Object.groupBy(cases,t=>t.phase);
      scores[c]={};
      for(const [name,tests] of Object.entries({all:cases,...phases})){
        const stats=tests.map(t=>ranking(methods,t,vocabulary)),n=tests.length;
        const mean=i=>stats.reduce((s,t)=>s+t[i],0)/n;
        scores[c][name]={n,top:mean(0),random:mean(1),auc:mean(2)};
      }
    }
    folds.push({test,donors,methods,hash:digest(methods),scores});
  }
  return {mentors:digest(mentors),partition:digest(bank.identities),folds};
}
let data;
export function operationsFor(code){
  data??=read(location);
  const [hit,...other]=data.folds.filter(t=>t.test.includes(code));
  assert(hit&&!other.length&&!hit.donors.includes(code)&&hit.hash===digest(hit.methods));
  return checkTree(hit.methods,vocabulary);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='fit',total='1']=process.argv.slice(2);
  if(offset==='fit'){
    const f=fit(dir);
    save(location,f);
    const group=f.folds.flatMap(x=>Object.values(x.scores));
    for(const phase of ['all','initial','sustain','switch']){
      const cases=group.map(t=>t[phase]).filter(Boolean);
      console.log(phase,cases.length,cases.reduce((s,t)=>s+t.n,0),['top','random','auc'].map(k=>
        Number((cases.reduce((s,x)=>s+x[k],0)/cases.length).toFixed(4))));
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(offset))continue;
    const trace=recordAt(dir,m);
    const items=samples(trace.events);
    save(file(dir,m),{hash:m.hash,items});
    console.log(m.code,items.length);
  }
}
