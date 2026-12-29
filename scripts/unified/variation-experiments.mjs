// Challenge the earlier priority hypotheses with separate physical processes.
// The world used for the fourth measurement is called only after the prediction.
// No native results, project identifiers or candidate IDs are given to the predictor.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {systems,trial} from '../../src/gsa/factors/variations/compound.mjs';
import {library,elementary,rankMeasurements,transfer} from '../../src/gsa/factors/variations/analogy.mjs';
import {priorities} from './variation-compositions.mjs';
import {signature} from './variation-screen.mjs';

const ids=JSON.parse(readFileSync('docs/unified/distillation/variations/experiments.json','utf8'));
const scales=[3,2,5,8,4,6,7];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cells=[0,1,2,3];
const omit=(f,skip)=>cells.map(i=>i===skip?null:f(i));
const stats=()=>({tested:0,different:0,covered:0,predicted:0,correct:0,baseline:0,additive:0,
  novel:0,novelCorrect:0,novelCovered:0,novelSimple:0,novelAdditive:0,gained:0,lost:0,firstUnsupported:0});
const signed={minimum:-Infinity};
export function forecast(table,values,skip,exclude){
  const {simple,additive}=elementary(values,skip);
  const answers=transfer(table,values,skip,signed).map(t=>{
    const groups=t.groups.map(g=>({...g,sources:g.sources.filter(s=>!exclude.has(s.id.slice(0,3)))}))
      .filter(g=>g.sources.length);
    return {value:t.value,groups};
  }).filter(t=>t.groups.length);
  const ranked=rankMeasurements(answers,values,skip,signed);
  return {simple,additive,ranked:ranked[0]?.value??null,possible:answers.map(t=>t.value)};
}
function tally(c,r){
  c.tested++;
  c.different+=Number(r.distinct);
  c.covered+=Number(r.possible.includes(r.actual));
  c.predicted+=Number(r.possible.length>0);
  const correct=r.ranked===r.actual,baseline=r.simple===r.actual,add=r.additive===r.actual;
  c.correct+=Number(correct);c.baseline+=Number(baseline);c.additive+=Number(add);
  c.novel+=Number(r.novel);c.novelCorrect+=Number(r.novel&&correct);
  c.novelSimple+=Number(r.novel&&baseline);c.novelAdditive+=Number(r.novel&&add);
  c.novelCovered+=Number(r.novel&&r.possible.includes(r.actual));
  c.gained+=Number(correct&&!baseline);c.lost+=Number(!correct&&baseline);
  c.firstUnsupported+=Number(!r.possible.includes(r.ranked));
}
export function challenge(q,n,except,table=library(n)){
  const forecasts=cells.map(skip=>{
    const values=omit(i=>trial(q,i,n).actual,skip);
    const a=forecast(table,values,skip,except);
    const actual=trial(q,skip,n).actual;
    return {actual,novel:!values.includes(actual),distinct:new Set(values).size===4,...a};
  });
  const rows=cells.map(i=>trial(q,i,n)),readings=rows.map(t=>t.actual);
  assert.deepEqual(readings,forecasts.map(t=>t.actual));
  for(const i of cells){
    assert.deepEqual(rows[i],JSON.parse(JSON.stringify(rows[i])));
    assert.equal(trial(q,i,n,{unread:true}),undefined);
    assert.equal(trial(q,i,n,{clamp:null}),undefined);
    const inverted=trial(q,i,n,{clamp:structuredClone(rows[i^1].message)});
    assert.deepEqual(inverted,rows[i^1]);
  }
  const fixed=cells.map(i=>trial(q,i,n,{clamp:structuredClone(rows[i&2].message)}).actual);
  assert.deepEqual(fixed,[readings[0],readings[0],readings[2],readings[2]]);
  const effects=[0,2].map(i=>readings[i+1]-readings[i]);
  const between=[0,1].map(i=>readings[i+2]-readings[i]);
  const interaction=effects[1]-effects[0];
  const sensitive=effects.some(x=>x!==0);
  const response=!sensitive?'invariant':!interaction?'same':effects.includes(0)?'conditional':
    Math.sign(effects[0])!==Math.sign(effects[1])?'reversal':'variable';
  return {n,rows,fixed,effects,between,interaction,response,forecasts};
}
export function study(list=priorities()){
  assert.equal(list.length,Object.keys(ids).length);
  const counts=stats(),families={},used=new Set();
  const rows=list.map(t=>{
    const {system,reference}=ids[t.id];
    const process=systems[t.group][system];
    assert.equal(signature(t),reference);assert(process);assert(!used.has(process));used.add(process);
    const {a,b,via,quantity}=process;
    const removed=[...new Set(t.pair.match(/Q\d\d/g))];
    assert(removed.length>=1);
    const results=scales.map(n=>challenge(process,n,new Set(removed)));
    if(!families[t.group])families[t.group]=stats();
    for(const r of results)for(const x of r.forecasts){
      tally(counts,x);tally(families[t.group],x);
    }
    const stable=results.every(x=>x.response===results[0].response);
    const scaled=results.some(x=>!equal(x.rows.map(t=>t.actual),results[0].rows.map(t=>t.actual)));
    return {id:t.id,system,removed,a,b,via,quantity,stable,scaled,results};
  });
  assert.equal(used.size,Object.values(systems).flatMap(t=>Object.values(t)).length);
  const byType=Object.fromEntries([...Map.groupBy(rows,t=>t.results[0].response)].map(([k,v])=>[k,v.length]));
  const all=rows.flatMap(t=>t.results);
  const totals={cases:rows.length,worlds:all.length,interventions:all.length*4,
    effects:all.filter(x=>x.effects.some(y=>y!==0)).length,
    interactions:all.filter(x=>x.interaction!==0).length,
    stable:rows.filter(x=>x.stable).length,scaled:rows.filter(x=>x.scaled).length,byType};
  return {limits:'Preselected, constructed challenges. Not native transfer. A different setting may invalidate the mechanism.',
    scales,totals,counts,families,rows};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-experiments.json.gz';
  const report=study();
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(report)),{flag:'wx'});
  else if(mode==='--check')assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),report);
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({totals:report.totals,comparison:report.counts,hash:signature(report)}));
}
