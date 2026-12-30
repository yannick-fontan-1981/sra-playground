// Development only. Never accept the rows of the masked panel here.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {admitted} from './observed-repertoire.mjs';
import {successes} from './admitted-games.mjs';
import {digest,read,save} from './harness.mjs';

export const historical=[
  ['U578d','returnproof'],
  ['U591n','relationalhandover'],
  ['U592s','bindinghandover'],
];
const markers=['jointPurpose','meaningAssignment','distantSigns','guardedLearning'];
const common=q=>({seed:q.seed,memory:q.memoryDigest,opening:q.opening,limits:q.budgets});
export function compareAdmissions(root,variants=historical){
  const cases=new Map(),trials=[];
  for(const [tag,name]of variants){
    const policy='counted-factored'+name;
    const dir=join(root,tag+'-development','native',policy);
    const {manifest,rows,summary}=admitted(dir);
    assert.equal(manifest.policy,policy);
    const results=[],counts={};
    for(const code of successes){
      const row=rows.find(t=>t.code===code);
      const {receipt:q,sha256}=read(join(dir,code+'.json.gz'));
      assert.equal(q.code,code);assert.equal(q.policy,policy);
      assert.equal(row.receipt,sha256);assert.equal(sha256,digest(q));
      assert.equal(row.source,manifest.source);assert.equal(q.source,row.source);
      assert.equal(row.fingerprint,manifest.fingerprint);assert.equal(q.fingerprint,row.fingerprint);
      assert.equal(digest(q.steps),row.hash);
      assert.equal(row.audit,digest(q.unified.decisions));
      assert.equal(row.steps.length,q.unified.decisions.length);
      assert.equal(row.opening,q.opening);assert.equal(q.summary.authority,0);
      assert.equal(q.summary.code,'anonymous');assert.equal(q.summary.mode,'gsa-only');
      if(!cases.has(code))cases.set(code,common(q));
      assert.deepEqual(common(q),cases.get(code));
      const measured=q.unified.knowledge.factored;
      const uses={};
      for(const k of markers){
        const stats=measured[k];if(!stats)continue;
        const sums=counts[k]??={};
        for(const [key,n]of Object.entries(stats)){
          assert(Number.isSafeInteger(n)&&n>=0);
          sums[key]=(sums[key]??0)+n;
        }
        if(k==='distantSigns'){uses[k]=stats.parsed;continue}
        if(k==='guardedLearning'){
          uses[k]=q.unified.decisions.filter(t=>t.modeling?.question?.access?.cohort?.priorObservations>0).length;
          assert.equal(uses[k],stats.fromOther);
          continue;
        }
        const field=k==='jointPurpose'?'cohort':'assignment';
        const recorded=q.unified.decisions.filter(t=>t.modeling?.question?.access?.[field]).length;
        assert.equal(recorded,stats[k==='jointPurpose'?'acted':'active']);
        uses[k]=recorded;
      }
      const actions=row.steps.map(s=>s.action);
      results.push({code,hash:row.hash,checks:row.audit,input:digest(common(q)),paid:actions.length,
        undo:actions.filter(a=>a==='undo').length,reset:actions.filter(a=>a==='reset').length,
        won:row.won,uses});
    }
    assert.equal(results.reduce((n,t)=>n+t.paid,0),summary.gestures);
    trials.push({tag,manifest,summary,counts,results});
  }
  const comparisons=[];
  for(let i=0;i<trials.length;i++)for(let j=i+1;j<trials.length;j++){
    const changes=[];
    for(const [index,a]of trials[i].results.entries()){
      const b=trials[j].results[index];
      assert.equal(a.code,b.code);assert.equal(a.input,b.input);
      if(a.hash!==b.hash)changes.push({code:a.code,paid:b.paid-a.paid,undo:b.undo-a.undo,reset:b.reset-a.reset});
    }
    comparisons.push({earlier:trials[i].tag,later:trials[j].tag,changes});
  }
  return {scope:'Native 60 admitted successes only. Prior checkpoints can differ in more than one mechanism. No attribution across revisions.',trials,comparisons};
}
export function review(result){
  for(const t of result.trials){
    assert.deepEqual(t.results.map(x=>x.code),successes);
    assert.equal(t.summary.finished,successes.length);
    assert.equal(t.summary.won,t.results.reduce((s,v)=>s+v.won,0));
    assert.equal(t.summary.gestures,t.results.reduce((s,v)=>s+v.paid,0));
    for(const [k,stat] of [['jointPurpose','acted'],['meaningAssignment','active'],['distantSigns','parsed'],['guardedLearning','fromOther']]){
      if(!t.counts[k])continue;
      assert.equal(t.counts[k][stat],t.results.reduce((s,v)=>s+v.uses[k],0),k);
    }
  }
  let index=0;
  for(const [i,a] of result.trials.entries())for(const b of result.trials.slice(i+1)){
    const c=result.comparisons[index++];
    assert.equal(c.earlier,a.tag);assert.equal(c.later,b.tag);
    const changes=[];
    for(const [j,p]of a.results.entries()){
      const q=b.results[j];assert.equal(p.input,q.input);
      if(p.hash!==q.hash)changes.push({code:p.code,paid:q.paid-p.paid,undo:q.undo-p.undo,reset:q.reset-p.reset});
    }
    assert.deepEqual(c.changes,changes);
  }
  assert.equal(result.comparisons.length,index);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const f='docs/unified/evidence/U592t-admitted.json.gz';
  const value=process.argv[2]?compareAdmissions(process.argv[2]):read(f);
  review(value);
  if(process.argv[2])save(f,value);
  for(const {tag,summary,counts}of value.trials)console.log(tag,summary.finished,summary.won,summary.gestures,
    counts.jointPurpose?.started,counts.jointPurpose?.proposed,counts.jointPurpose?.acted,
    counts.meaningAssignment?.calls,counts.meaningAssignment?.active);
  for(const q of value.comparisons)console.log(q.earlier,q.later,q.changes.length,q.changes.map(t=>t.code));
}
