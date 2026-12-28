// Separately compare inherited preferences, locally observed directions
// and a learned interpretation of those directions. The target's earlier
// levels enter only after credit. No local counterfactual outcome is
// used to fit the target's weights.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,evidence,digest,matchSet,sum} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {successes} from './success-contrasts.mjs';
import {decode,inspect} from './distill-records.mjs';
import {assemble} from './reply-contrasts.mjs';
import {fitChoices} from './fit-choices.mjs';
import {prediction} from './teach-scene-order.mjs';
import {summarize} from '../../src/gsa/factors/scene-order.mjs';
import {ProgressSigns,orient,progressFields as fields,evenVotes as equal} from '../../src/gsa/factors/progress-signs.mjs';
import {language} from '../../src/gsa/factors/priority-votes.mjs';

const file=evidence+'U223b-directions.json.gz';
const global=read(evidence+'U223a-replies.json.gz');
const dictionary=language(fields);
export function material(record,{source,trace}){
  inspect(source,trace);
  assert.equal(source.hash,record.hash);
  assert.equal(record.code,source.code);
  const data=new Map(record.cases.map(t=>[t.i,t]));
  const cases=[],memory=new ProgressSigns();
  const scene=t=>summarize(decode(t.frame,t.w));
  let initial=trace.events[0],index=0;
  for(const [i,t]of trace.events.entries()){
    if(t.credit){
      assert(!data.has(i));
      memory.credit(scene(initial),scene(t));
      initial=trace.events[i+1];index++;
      continue;
    }
    const a=data.get(i);
    if(!a)continue;
    assert.equal(a.level,index+1);
    if(!memory.wins)continue;
    const interpret=orient(memory);
    for(const q of a.choices){
      cases.push({i,level:index+1,late:a.creditNext,channel:a.channel,target:0,
        terms:interpret(q.terms)});
    }
  }
  assert.equal(memory.wins,source.levels);
  return {code:record.code,cases};
}
export function measure(g,transferred,combined){
  const models={inherited:transferred,last:equal('recent'),local:equal('usual'),
    consistent:equal('consistent'),combined};

  const results={};
  for(const [key,keep]of Object.entries({all:()=>true,late:t=>t.late,
      move:t=>t.channel==='move',point:t=>t.channel==='point'})){
    const selected=g.cases.filter(keep);
    if(!selected.length)continue;
    results[key]=Object.fromEntries(Object.entries(models).map(([k,m])=>[k,prediction(selected,m,dictionary)]));
  }
  return {code:g.code,results};
}
export function summaryOf(rows){
  const summary={};
  for(const k of ['all','late','move','point']){
    const eligible=rows.flatMap(t=>t.results[k]??[]);
    if(!eligible.length)continue;
    const report=summary[k]={};
    for(const arm of Object.keys(eligible[0])){
      const list=eligible.map(t=>t[arm]);
      report[arm]={n:sum(list,t=>t.count),games:list.length,
        better:list.filter(t=>t.rank>.5).length,worse:list.filter(t=>t.rank<.5).length,
        ...Object.fromEntries(['rank','tie','advantage'].map(t=>[t,sum(list,q=>q[t])/list.length]))};
    }
  }
  return summary;
}
export function testPrior(contrasts,get=reference){
  matchSet(contrasts,successes);
  assert.equal(global.source,digest(contrasts));
  const groups=contrasts.map(t=>material(t,get(t.code))).filter(t=>t.cases.length);
  const rows=[];
  const folds=global.folds.map(f=>{
    const training=groups.filter(t=>f.donors.includes(t.code));
    const donors=training.map(t=>t.code);
    assert(donors.every(t=>!f.test.includes(t)));
    const plan=fitChoices(training.map(t=>t.cases),fields,{steps:48,unit:global.unit});
    for(const g of groups.filter(t=>f.test.includes(t.code)))rows.push(measure(g,f.models.all,plan.votes));
    return {test:f.test,donors,models:{combined:plan.votes},hash:digest({combined:plan.votes}),path:plan.path};
  });
  matchSet(rows,groups.map(t=>t.code));
  const summary=summaryOf(rows);
  return {source:global.source,identity:global.identity,unit:global.unit,hash:digest(groups),folds,rows,summary};
}
if(import.meta.main){
  const [mode,cache,dir]=process.argv.slice(2);
  const table=testPrior(cache?read(cache):assemble(dir),dir?c=>read(join(dir,c+'.json.gz')):reference);
  if(mode==='--write')save(file,table);
  else if(mode!=='--preview')assert.deepEqual(table,read(file));
  console.log(table.summary.all);
}
