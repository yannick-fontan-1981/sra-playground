// Cross-fit a relation hypothesis with anonymous conditionals. The
// eligibility and reference outcome remain on this side of the boundary.
import assert from 'node:assert/strict';
import {read,evidence,save,digest} from './harness.mjs';
import {teacherEvidence,outside} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {successes} from './admitted-games.mjs';
import {equivalentOpening,donorsFor} from './changed-use-audit.mjs';
import {decode} from './distill-records.mjs';
import {panel} from './preparation-controls.mjs';
import {prompt,assess,summarize} from './anticipate-preparations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {preparation,distinguish,estimate,infer} from '../../src/gsa/factors/contrast-credit.mjs';

export function options(initial,q){
  return q.contexts.flatMap(({b,next})=>{
    const read=preparation(initial,b,next);
    return q.actions.map(read);
  });
}
export function extract(){
  const data=read(evidence+'U240a-interactions.json.gz'),scored=read(evidence+'U445b-predictions.json.gz');
  assert.equal(digest(data.cases),data.proof);assert.equal(scored.summary.data,data.proof);
  assert.equal(digest(scored.records),scored.summary.proof);
  const foldOf=new Map(read(evidence+'U28-bank.json.gz').cohorts.flatMap((v,i)=>v.test.map(c=>[c,i])));
  const openings=new Map(teacherEvidence().concat(allCases(loadRegister().filter(t=>outside.includes(t.code))))
    .map(t=>[t.code,{event:t.trace.events[0],hash:t.source.hash}]));
  assert.deepEqual(data.cases.map(t=>t.code).sort(),successes);
  const table=Object.groupBy(scored.records,t=>t.code);
  return data.cases.map(g=>{
    const {code}=g,fold=foldOf.get(code);
    assert(Number.isInteger(fold));
    const {event,hash}=openings.get(code);assert.equal(hash,g.reference);
    const basis=equivalentOpening(decode(event.frame,event.w));
    const tasks=(table[code]??[]).map(t=>{
      const c=g.cases.find(z=>z.i===t.i);
      const z=panel(c);assert(z?.cd);
      const current=scan(decode(c.opening.frame,c.opening.w));
      const choices=options(current,prompt(z));
      assert(choices.flat().every(f=>!/\d/.test(f)),'Literal feature escaped the local game');
      return {t,choices,tags:distinguish(choices),outcome:t.level};
    });
    return {code,fold,basis,tasks};
  });
}
const names=['uniform','local','single','joint','scrambled'];
const avg=list=>list.length?list.reduce((x,y)=>x+y,0)/list.length:null;
const totals=rows=>{
  const result=summarize(rows,names);
  const affected=rows.filter(t=>t.level);
  const games=Object.values(Object.groupBy(affected,t=>t.code));
  result.signedTitles=games.length;
  for(const name of names){
    const f=t=>t.scores[name].signed;
    const scores=games.map(g=>avg(g.map(f)));
    result.metrics[name].macro=avg(scores);
    result.metrics[name].above=scores.filter(t=>t>.5+1e-8).length;
    result.metrics[name].below=scores.filter(t=>t<.5-1e-8).length;
  }
  return result;
};
export function learn(donors){
  const folds=donors.map(g=>g.tasks.map(({tags,outcome})=>({tags,outcome})));
  const control=folds.map((v,j)=>v.map((x,i)=>({...x,
    outcome:(parseInt(digest([i,j,'negative-control']).slice(-1),16)%2?1:-1)*x.outcome})));
  return {joint:infer(folds),single:infer(folds,{pairs:false}),scrambled:infer(control)};
}
export function evaluate(data){
  const models=[],records=[];
  const byInputs=new Map();
  for(const g of data){
    const donors=donorsFor(data,g);
    assert(donors.every(t=>t.fold!==g.fold&&t.code!==g.code&&t.basis!==g.basis));
    const id=digest(donors.map(q=>q.code));
    let fitted=byInputs.get(id);
    if(!fitted){
      const trained=learn(donors);
      const index=models.length;
      models.push({id,index,inputs:donors.map(q=>q.code),trained});
      fitted={index,trained};byInputs.set(id,fitted);
    }
    const {trained,index}=fitted;
    for(const {t,choices}of g.tasks){
      const proposals=choices.map((features,i)=>{
        const terms=new Set(features);
        const scores={uniform:0,local:t.proposals[i].scores.combined};
        for(const [k,model]of Object.entries(trained))scores[k]=estimate(model.rules,terms);
        return {scores};
      });
      const scores=assess(proposals,t.credit,names);
      records.push({...t,proposals,scores,index,fold:g.fold});
    }
  }
  const groups={all:()=>true,distinct:t=>t.distinct,strict:t=>t.strict,
    active:t=>t.strict&&t.activeAll&&t.visible,cold:t=>!t.lessons,warm:t=>!!t.lessons,
    newContrasts:t=>t.strict&&!t.known,mixed:t=>t.mixed,click:t=>t.click&&!t.mixed,other:t=>!t.click};
  return {models,records,summary:{protocol:read(evidence+'U446a-protocol.json'),
    proof:digest(records),modelProof:digest(models),models:models.map(({index,inputs,trained})=>({
      index,donors:inputs.length,training:trained.joint.cases,
      predicates:trained.joint.unique,supported:trained.joint.raw,rules:trained.joint.rules.length,single:trained.single.rules.length})),
    details:'Averages over games count only games with a measured change of interaction. Tied signs count half a hit. Interactions are insensitive to the ordering of alternatives.',
    groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,totals(records.filter(f))]))}};
}
if(import.meta.main){
  const report=evaluate(extract());
  save(evidence+'U446b-transfer.json.gz',report);
  save(evidence+'U446b-transfer.json',report.summary);
  for(const [k,g]of Object.entries(report.summary.groups))
    console.log(k,g.pairs,g.interaction,...Object.values(g.metrics).map(t=>t.hits+'/'+t.correctSign));
}
