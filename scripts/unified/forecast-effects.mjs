// Predict with preceding observations only. Anonymous neutral role
// weights force the same evidence threshold for every actor. A divergent
// counterfactual picture is revealed only after both forecasts.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,read,save,sum,evidence,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {decode,inspect} from './distill-records.mjs';
import {alternatives} from './reply-contrasts.mjs';
import {measure,summaryOf} from './teach-progress-signs.mjs';
import {episode,assimilate} from '../../src/gsa/factors/effects.mjs';
import {scan,move,taxicab} from '../../src/gsa/factors/scene.mjs';
import {readings} from '../../src/gsa/factors/induction.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {forecast} from '../../src/gsa/factors/displaced-image.mjs';
import {summarize,contrast} from '../../src/gsa/factors/scene-order.mjs';
import {ProgressSigns,orient} from '../../src/gsa/factors/progress-signs.mjs';

const learned=read(evidence+'U223b-directions.json.gz'),prior=read(evidence+'U223a-replies.json.gz');
const field=t=>readings(scan(decode(t.frame,t.w)),{});
function compare(a,b,orient){return orient([contrast(a,b),contrast(b,a)])}
export function grade(before,after,claim){
  let predicted=0,observed=0,matched=0;
  for(let y=0;y<before.length;y++)for(let x=0;x<before[y].length;x++){
    const v=before[y][x],p=claim.rows[y][x],a=after[y][x];
    predicted+=+(p!==v);observed+=+(a!==v);matched+=+(v!==p&&p===a);
  }
  return {predicted,observed,matched};
}
export function simulate({source,trace,audit},predictMenu){
  inspect(source,trace);
  const memory=new ProgressSigns(),cases=[],replies=[];
  let e=episode(),start,s,history=orient(memory),eligible=0,possible=0;
  for(const [i,t]of trace.events.entries()){
    s??=field(t);
    start??=s;
    const u=trace.events[i+1];
    // Make all directional forecasts before reading ANY consequences.
    const bodies=t.menu.some(move)?ground(e,s).bodies:[];
    const predict=forecast(e,s,bodies);
    const guessed=new Map(t.menu.filter(move).map(d=>[d,predict?.(d)]));
    if(predictMenu)predictMenu({i,e,s,bodies,history,guessed});
    const a=audit.rows[i];
    const tested=[{d:t.d,frame:u?.frame,credit:t.credit},
      ...a.forks.map(q=>({d:q.command.action,frame:q.frame,credit:q.result.won>a.before.won}))];
    for(const test of tested)if(move(test.d)){
      possible++;
      const image=guessed.get(test.d);
      if(!image)continue;
      const prior=bodies.map(t=>t.t.p),moved=image.next.filter((p,i)=>taxicab(prior[i],p)).length;
      replies.push({i,d:test.d,uncertain:image.uncertain,moved,credit:test.credit,
        ...!test.credit&&grade(s.rows,decode(test.frame,t.w),image)});
    }
    if(t.credit){
      memory.credit(summarize(start.rows),summarize(s.rows));
      history=orient(memory);start=undefined;s=undefined;e=episode();
      continue;
    }
    const next=field(u);
    if(move(t.d)&&memory.wins){
      const chosen=guessed.get(t.d);
      for(const q of alternatives(t,u,a))if(move(q.command.action)){
        eligible++;
        const other=guessed.get(q.command.action);
        if(!chosen||!other)continue;
        cases.push({i,channel:'move',late:!!u.credit,target:0,
          uncertain:chosen.uncertain||other.uncertain,
          terms:compare(chosen.features,other.features,history),
          actual:compare(summarize(next.rows),summarize(decode(q.frame,t.w)),history)});
      }
    }
    if(typeof t.d==='string')e=episode();
    else assimilate(e,s,{d:t.d,p:t.xy},next,t.ref);
    s=next;
  }
  return {code:source.code,hash:source.hash,cases,replies,eligible,possible};
}
const file=evidence+'U223d-simulation.json.gz';
function arm(g,actual){
  const votes=(bank,key)=>{
    const groups=bank.folds.filter(f=>f.test.includes(g.code));
    assert.equal(groups.length,1);
    assert(!groups[0].donors.includes(g.code));
    assert.equal(digest(groups[0].models),groups[0].hash);
    return groups[0].models[key];
  };
  const cases=actual?g.cases.map(t=>({...t,terms:t.actual})):g.cases;
  return measure({code:g.code,cases},votes(prior,'all'),votes(learned,'combined'));
}
export function stats(data=read(file)){
  matchSet(data,successes);
  const replies=data.flatMap(t=>t.replies).filter(r=>!r.credit);
  const summaries={};
  for(const key of ['all','unanimous']){
    const kept=t=>key==='all'||!t.uncertain;
    const rows=replies.filter(kept);
    const groups=data.map(t=>({...t,cases:t.cases.filter(kept)})).filter(t=>t.cases.length);
    const totals=Object.fromEntries(['predicted','observed','matched'].map(k=>[k,sum(rows,t=>t[k])]));
    summaries[key]={replies:rows.length,...totals,exact:rows.filter(t=>t.predicted===t.observed&&t.predicted===t.matched).length,
      predictedPairs:summaryOf(groups.map(t=>arm(t,false))).all,observedPairs:summaryOf(groups.map(t=>arm(t,true))).all};
  }
  return {potential:sum(data,t=>t.possible),eligible:sum(data,t=>t.eligible),summaries};
}
if(import.meta.main){
  const [mode,dir,root,offset,stride]=process.argv.slice(2);
  const dest=c=>join(dir,c+'.json.gz');
  if(mode==='--run'){
    for(const [i,c]of successes.entries())if(i%+stride===+offset){
      const v=root?read(join(root,c+'.json.gz')):reference(c);
      const record=simulate(v);
      console.log(c,record.cases.length,record.replies.length);
      save(dest(c),record);
    }
  }else{
    const data=mode==='--pack'?successes.map(c=>read(dest(c))):read(file);
    const result=stats(data);
    if(mode==='--pack')save(file,data);
    console.log(JSON.stringify(result));
  }
}
