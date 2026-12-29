import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,digest,evidence} from './harness.mjs';
import {approved,stream,compare,measures} from './semantic-choice-audit.mjs';
import {features,assess,nextContext} from '../../src/gsa/factors/response-learning.mjs';
import {SuccessGrammar,describeEvent} from '../../src/gsa/factors/success-grammar.mjs';
const archive=read(evidence+'U350a-learning.json.gz');
export function fixed(code){
  const folds=archive.folds.filter(f=>f.test.includes(code));
  assert.equal(folds.length,1);
  const f=folds[0];
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return f.models;
}
export function forecasts(events,prior){
  const tie=values=>values.map((x,i)=>prior[i]===Math.max(...prior)?x:-Infinity);
  const columns=Object.fromEntries(['form','role','relation','context','appearance','conditional','value','ending']
    .map(k=>[k,events.map(t=>t[k])]));
  const relative=events.map(t=>t.role+t.relation+t.context+t.form);
  const combined=events.map(t=>t.role+t.relation+t.context+t.form+t.appearance);
  const mix=a=>a.map((v,i)=>prior[i]+v/4);
  const terminal=events.map((t,i)=>combined[i]/5+t.ending);
  const phase=events.map((t,i)=>relative[i]/4+t.ending+t.conditional);
  const sequencing=events.map((t,i)=>t.conditional+t.ending+combined[i]/5);
  return {prior,...columns,relative,combined,tieRole:tie(relative),tieContext:tie(columns.context),
    tieBoth:tie(combined),tieLocal:tie(columns.appearance),tieEnding:tie(columns.ending),
    adjusted:mix(combined),ordered:mix(columns.conditional),tieTerminal:tie(terminal),
    tiePhase:tie(phase),tieSequence:tie(sequencing),addSequence:mix(sequencing),addPhase:mix(phase)};
}
export function measure(items){
  const summary={},all={},examples=[],scope={};
  const enter=(scores,values,group)=>{
    for(const [k,rows]of Object.entries(scores))compare(group[k]??=measures(),rows,values);
  };
  for(const item of items){
    const grammar=new SuccessGrammar(undefined,{appearance:true}),lesson=fixed(item.source.code);
    const perWorld={};
    let previous;
    stream(item,true,({v,options,n,credit})=>{
      if(!v.previous){previous=undefined;grammar.boundary()}
      const labels=options.map(t=>t.value),words=options.map(t=>describeEvent(v,t.c,t.claims));
      const contexts=options.map(t=>features(v.scene,t.c,previous));
      if(Math.max(...labels)>Math.min(...labels)){
        const inherited=contexts.map(x=>assess(lesson,undefined,x).fixed);
        const fs=forecasts(words.map(t=>grammar.forecast(t)),inherited);
        enter(fs,labels,all);
        if(grammar.witnesses){
          enter(fs,labels,summary);
          enter(fs,labels,perWorld);
        }
      }
      const a=options[0];
      grammar.observe(v,a.c,a.claims,n,credit,a.value===-1);
      previous=nextContext(contexts[0],a.value>0,previous);
    });
    for(const [k,v]of Object.entries(grammar.counts))scope[k]=(scope[k]??0)+v;
    if(perWorld.prior)examples.push(perWorld);
  }
  const report=(table,worlds)=>Object.fromEntries(Object.entries(table).map(([k,t])=>{
    const {comparisons,uniquelyRanked,top,offeredTerminal,bestTerminal,ties}=t;
    const deltas=worlds?.map(w=>w[k].top-w.prior.top);
    return [k,{comparisons,uniquelyRanked,top,offeredTerminal,bestTerminal,ties,
      ...deltas&&{better:deltas.filter(x=>x>1e-8).length,worse:deltas.filter(x=>x< -1e-8).length,
        equal:deltas.filter(x=>Math.abs(x)<=1e-8).length}}];
  }));
  return {lessons:archive.inputs,exposure:scope,worlds:items.length,subsequent:examples.length,
    all:report(all),afterCredit:report(summary,examples)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=measure(approved()),file=evidence+'U360a-grammar.json';
  for(const [k,t]of Object.entries(result.afterCredit))
    console.log(k,t.comparisons,(100*t.top/t.comparisons).toFixed(2),
      (100*t.bestTerminal/t.offeredTerminal).toFixed(2),t.better,t.worse);
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
