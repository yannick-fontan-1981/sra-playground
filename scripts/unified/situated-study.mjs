// Compare prequential forecasts, not the scores of alternative players.
// Three negative controls rotate the projected context while holding the
// movement law still. A new game always starts with a new learner.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,read,save,sum } from './harness.mjs';
import { checked } from './campaign.mjs';
import { inspect } from './panel.mjs';
import { snapshots } from './world-replay.mjs';
import { auditIndicators } from './coherence-profile.mjs';
import { trial,summary } from './invention-audit.mjs';

// These are the only six used to examine the new features in development.
// The other games are known from the wider ARC project. This split does
// not make them an independent test of previously unseen environments.
export const development=['SS10','SS12','GABA','CAVA','PORT','SWCH'];

export function* rotate(sequence,n){
  assert(Number.isInteger(n)&&n>=0&&n<=4);
  for(let {frame,left}of sequence){
    for(let i=0;i<n;i++){
      const height=frame.length;
      frame=frame[0].map((_,x)=>frame.map(row=>row[x]).reverse());
      left=new Map([...left].map(([id,[l,t,r,b]])=>[id,[height-1-b,l,height-1-t,r]]));
    }
    yield {frame,left};
  }
}

export function compareExams(r,cases){
  const rows=r.unified.decisions;
  const prior=new Map(),gestures=[],matched=new Set(),observations=new Set();
  const indexed=cases.map(g=>new Map(g.exams.map(t=>[t.at+'/'+t.coherence,t])));
  for(const [i,d]of rows.entries()){
    const votes=[];
    for(const [claim,id]of d.exchange.expectations.world.investigation?.programs??[]){
      const value=d.receipt.subscribers.world.investigation[id];
      if(value===null)continue;
      assert.equal(typeof value,'boolean');
      const record=prior.get(claim)??[0,0];
      const majority=record[0]>=record[1];
      const key=(i+1)+'/'+id;
      const signs=indexed.map(t=>{
        const exam=t.get(key);
        if(!exam)return;
        assert.equal(exam.value,value);
        assert.equal(exam.majority,majority);
        assert.equal(exam.application,claim);
        matched.add(key);
        return exam.expected;
      });
      votes.push({id,value,novel:!!indexed[0].get(key)?.novel,majority,signs});
      record[Number(!value)]++;
      prior.set(claim,record);
    }
    if(!votes.length)continue;
    const name=d.exchange.source.split(':frame:').at(-1)+'/'+d.exchange.command;
    const fresh=!observations.has(name);
    observations.add(name);
    gestures.push({at:i+1,fresh,votes});
  }
  assert.equal(matched.size,new Set(indexed.flatMap(t=>[...t.keys()])).size);
  return gestures;
}

// C11 and C15 have different premises but judge the very same event:
// a change without a terminal credit. Score this event once per gesture.
// Use the repetition history if available, agreement history otherwise.
// With no consensus use the same frequency estimate as the control.
export function changeEvents(gestures,n){
  const events=[];
  for(const t of gestures){
    const votes=t.votes.filter(v=>v.id==='C11'||v.id==='C15');
    if(!votes.length)continue;
    assert(votes.every(v=>v.value===votes[0].value));
    const prior=votes.find(v=>v.id==='C11')??votes[0];
    const signs=Array.from({length:n},(_,i)=>{
      const s=new Set(votes.map(v=>v.signs[i]).filter(v=>v!=null));
      if(s.size===1)return [...s][0];
    });
    events.push({...t,votes:[{...prior,signs}]});
  }
  return events;
}

export function estimates(records){
  const gestures=records.flatMap(t=>t.gestures.map(r=>({...r,code:t.code})));
  function grade(cases,j){
    const tests=cases.flatMap(g=>g.votes),issued=tests.filter(t=>t.signs[j]!=null);
    const corrected=t=>Number((t.signs[j]??t.majority)===t.value)-Number(t.majority===t.value);
    const movements=cases.filter(g=>g.votes.some(t=>t.signs[j]!=null)).map(g=>({
      code:g.code,at:g.at,delta:sum(g.votes,corrected),fresh:g.fresh,
    }));
    const entries=Object.entries(Object.groupBy(movements,t=>t.code));
    const gains=[],losses=[],ties=[];
    for(const [code,set]of entries){
      const n=sum(set,t=>t.delta);
      (n>0?gains:n<0?losses:ties).push(code);
    }
    return {all:tests.length,majority:tests.filter(t=>t.majority===t.value).length,
      withFallback:tests.filter(t=>(t.signs[j]??t.majority)===t.value).length,
      issued:issued.length,correct:issued.filter(t=>t.signs[j]===t.value).length,
      paired:issued.filter(t=>t.majority===t.value).length,
      gestures:movements.length,better:movements.filter(t=>t.delta>0).length,
      worse:movements.filter(t=>t.delta<0).length,
      fresh:movements.filter(t=>t.fresh).length,
      distinctDelta:sum(movements.filter(t=>t.fresh),t=>t.delta),
      gains,losses,ties};
  }
  return Array.from({length:records[0].cases.length},(_,i)=>grade(gestures,i));
}

export function study(id,root,live){
  const receipts=read(evidence+id+'-learning-receipts.json.gz'),campaign=checked(id+'-native');
  assert.equal(receipts.length,campaign.rows.length);
  const games=receipts.map((raw,i)=>{
    const row=inspect(raw),base=campaign.rows[i];
    for(const p of ['policy','view','code','hash','audit','receipt','source','fingerprint'])
      assert.equal(row[p],base[p]);
    const r=raw.receipt,code=r.code,packet=read(root+'/'+code+'.json.gz');
    assert.equal(packet.expected,row.receipt);
    const audited=auditIndicators(r);
    const sequence=Array.from(snapshots(packet.frames,r));
    const cases=[0,1,2,3].map(n=>trial(r,{live:live&&n===0,stimuli:rotate(sequence,n)}));
    assert(cases.every(g=>g.conflicts===sum(Object.values(audited.result),t=>t.conflicting)));
    const gestures=compareExams(r,cases);
    return {code,cases,gestures,frames:digest(packet.frames)};
  });
  const grades=Object.fromEntries(['development','others','all'].map(label=>{
    const set=games.filter(g=>label==='all'||development.includes(g.code)===(label==='development'));
    const score=estimates(set),report=summary(set.map(t=>t.cases[0]));
    assert.equal(report.assessed.n,score[0].issued);
    assert.equal(report.assessed.right,score[0].correct);
    const changes=estimates(set.map(t=>({...t,gestures:changeEvents(t.gestures,t.cases.length)})));
    return [label,{report,score,changes}];
  }));
  assert.equal(grades.development.report.games,development.length);
  const details=games.map(({code,frames,cases,gestures})=>({
    code,frames,run:cases[0],controls:cases.slice(1).map(t=>digest(t)),votes:digest(gestures),
  }));
  return {id,live,development,receipts:digest(receipts),grades,details};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,kind,op]=process.argv.slice(2);
  assert(['live','historical'].includes(kind));
  const data=study(id,root,kind==='live');
  const target=evidence+id+'-interventions.json';
  if(op==='--write')save(target,data);
  assert.deepEqual(read(target),data);
  for(const [label,t]of Object.entries(data.grades))
    console.log(label,t.report.created,t.score.map(s=>[s.issued,s.correct,s.paired,s.gestures,s.better,s.worse]));
}
