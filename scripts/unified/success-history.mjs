// Chronology of first full receipts. A release is not a causal claim.
// Never open a partial trajectory here, even to explain a zero-gain wave.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {read,evidence,digest} from './harness.mjs';

export function timeline(entries,coverage,waves=[]){
  const index=new Map(coverage.map(t=>[t.code,t]));
  const first=new Map();
  const groups=new Map();
  const ordered=entries.slice().sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt)||a.code.localeCompare(b.code));
  const enrolled=ordered.map(t=>{
    assert(!first.has(t.code));
    const q=index.get(t.code);
    if(q)assert(!q.previousTeachers&&q.levels===t.levels);
    const w=waves.find(v=>v.tag===t.tag);
    if(w){
      assert.equal(w.policy,t.policy);assert.equal(w.source,t.source);
      assert(w.enrolled.includes(t.code));
      assert(w.recovered.includes(t.code)!==w.candidates.includes(t.code));
    }
    const info={code:t.code,tag:t.tag,recordedAt:t.recordedAt,source:t.source,hash:t.hash,
      origin:!w?'historical':w.recovered.includes(t.code)?'previous-solution':'pending-review',
      actions:t.steps,levels:t.levels,specific:q?.specific??null,common:q?.common??null,
      complete:q?.history?.decisions===t.steps&&q?.actions===t.steps,
      pooled:!!q?.units&&q.models+q.principles===q.units};
    first.set(t.code,info);
    if(!groups.has(t.tag))groups.set(t.tag,{tag:t.tag,date:t.recordedAt,source:t.source,added:[]});
    const group=groups.get(t.tag);
    assert.equal(group.source,t.source);group.added.push(t.code);
    return info;
  });
  const tested=[];
  for(const w of waves.slice().sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt))){
    assert.equal(w.examined,w.totals.games);
    assert.equal(w.examined,138);
    assert(w.replay.length&&w.code.files);
    const registered=groups.get(w.tag)?.added??[];
    assert.deepEqual(registered.slice().sort(),w.enrolled.slice().sort());
    assert.equal(new Set(registered).size,registered.length);
    assert(w.candidates.every(c=>registered.includes(c)));
    if(!groups.has(w.tag))groups.set(w.tag,{tag:w.tag,date:w.recordedAt,source:w.source,added:[]});
    tested.push({tag:w.tag,source:w.source,eligible:w.candidates,recovered:w.recovered,added:registered,
      at:w.recordedAt,policy:w.policy,review:w.independentGeneralization,checked:w.examined,proof:digest(w)});
  }
  let count=0;
  const history=[...groups.values()].sort((a,b)=>a.date.localeCompare(b.date)).map(t=>{
    count+=t.added.length;return {...t,count};
  });
  return {history,tested,enrolled,registered:count,complete:enrolled.filter(t=>t.complete).length,
    pooled:enrolled.filter(t=>t.pooled).length,both:enrolled.filter(t=>t.complete&&t.pooled).length,
    pending:enrolled.filter(t=>!t.complete||!t.pooled).map(t=>t.code)};
}
export function assess({verify=false}={}){
  const records=loadRegister();
  if(verify)verifiedSources(records);
  const waves=[];
  for(const key of readdirSync(evidence)){
    const tag=/^(U\d+[a-z]+)-verdict\.json$/.exec(key)?.[1];
    if(!tag)continue;
    const t=read(evidence+key);
    if(t.scope==='previously open panel, only completed trajectories returned')
      waves.push({...t,tag});
  }
  return timeline(records,read(evidence+'U211-progress.json').rows,waves);
}
if(import.meta.main){
  const result=assess({verify:process.argv.includes('--verify')});
  if(process.argv.includes('--json'))console.log(JSON.stringify(result));
  else{
    for(const w of result.history)console.log(w.date.slice(0,10),w.tag,w.source.slice(0,9),
      '+'+w.added.length,'=',w.count,w.added.join(' '));
    const {registered,complete,pooled,both,tested}=result;
    console.log(JSON.stringify({registered,complete,pooled,both,examinedWaves:tested.length}));
    for(const v of tested)console.log(v.tag,v.review,v.eligible);
  }
}
