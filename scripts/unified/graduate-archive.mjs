// Frozen public contrasts, used for falsification outside the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {recordAt,decode,inspect} from './distill-records.mjs';
import {sources,file,questions,validate} from './graduate-bench.mjs';

export const archive=evidence+'U148a-branches.json.gz';
const material=(r,observed,frame)=>({
  level:observed.version,levelsCompleted:observed.won,state:observed.state,
  availableActionIds:observed.menu,frame:decode(frame,r.w)
});
const identity=t=>digest({frame:t.frame,level:t.level,levelsCompleted:t.levelsCompleted,
  state:t.state,availableActionIds:t.availableActionIds});
export function reviewCase(r,trace,audit){
  inspect(r,trace);validate(r,audit);
  assert.equal(trace.proof,audit.events);
  let previous;
  for(const [i,t] of audit.rows.entries()){
    const event=trace.events[i],step=r.steps[i],b=material(event,t.before,event.frame);
    assert.equal(identity(b),t.before.hash);
    assert.equal(event.credit,t.after.won>t.before.won);
    assert.equal(b.level,step.level);
    assert.deepEqual(event.menu,t.before.menu);
    assert.deepEqual(t.forks.map(({kind,command})=>({kind,command})),questions(b,step,previous,i));
    previous=event.credit?undefined:step;
    if(i+1<audit.rows.length)assert.deepEqual(t.after,audit.rows[i+1].before);
    for(const fork of t.forks){
      assert.equal(fork.frame.length,event.frame.length);
      assert.equal(identity(material(event,fork.result,fork.frame)),fork.result.hash);
    }
  }
  const forks=audit.rows.flatMap(t=>t.forks.map(a=>({...a,same:a.result.hash===t.after.hash})));
  return {code:r.code,levels:r.levels,steps:r.steps.length,unpaired:audit.rows.filter(t=>!t.forks.length).length,
    forks:forks.length,same:sum(forks,a=>+a.same),stopped:sum(forks,a=>+(a.result.state==='GAME_OVER')),
    ...audit.costs};
}
export function certify(cases){
  const list=matchSet(cases,sources.map(r=>r.code));
  const rows=list.map(({code,trace,audit})=>reviewCase(sources.find(r=>r.code===code),trace,audit));
  const total=Object.fromEntries(Object.keys(rows[0]).filter(t=>t!=='code').map(t=>[t,sum(rows,r=>r[t])]));
  return {rows,total};
}
export function open(){
  const {cases,proof,summary}=read(archive);
  assert.equal(proof,digest(cases));
  assert.deepEqual(certify(cases),summary);
  return cases;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [trials,publicTraces]=process.argv.slice(2);
  if(trials){
    const cases=sources.map(r=>({code:r.code,trace:recordAt(publicTraces,r),audit:read(file(trials,r.code))}));
    save(archive,{cases,proof:digest(cases),summary:certify(cases)});
  }
  console.log(open().length,read(archive).summary.total);
}
