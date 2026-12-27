// An exact public branch graph lets identical observations be assigned
// different presentations. The pupil never receives the graph, its hash,
// the rendering key, the future screens or a referee's answer.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,digest,sum,evidence} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Reserves} from '../../src/gsa/factors/rates.mjs';
import {decode} from './distill-records.mjs';
import {parse} from './glyph-forks.mjs';
import {table,dye} from './glyph-dyes.mjs';
import {archive} from './glyph-variations.mjs';

import {LinkedReserves} from '../../src/gsa/factors/glyph-linking.mjs';
import {alternatives} from './glyph-factors.mjs';
import {joined} from './glyph-first-choice.mjs';

export function assay(a,setup,flags={},budget=116,make=options=>new Reserves(options),view=dye(setup)){
  const agent=make({enabled:true,morphology:true,experiments:true,grammar:true,unitCue:true,
    separate:true,covariation:true,discrimination:true,argumentOrder:true,...flags});
  const observed=new Map();
  function observe(id){
    if(!observed.has(id)){
      const packet=a.visible.get(id);
      const p=view.render(packet);
      if(a.next.has(id))assert.notEqual(p.frame,packet.frame,'a decision was not rendered');
      observed.set(id,{s:scan(p.frame),hash:digest(p.frame),menu:p.availableActionIds});
    }
    return observed.get(id);
  }
  let at=a.start;
  const history=[];
  for(let i=0;i<budget&&a.states[at].completed<a.levels;i++){
    const {s,menu,hash}=observe(at);
    const plan=agent.propose(s,menu,budget-i);
    if(!plan)break;
    const index=a.next.get(at).get(plan.command.d);
    assert(Number.isInteger(index));
    const row=a.rows[index],credit=a.states[row.after].completed>a.states[at].completed;
    const {s:next}=observe(row.after);
    const g=flags.stableOnly?undefined:parse(a.states[at]);
    const film=g&&row.film.map(p=>view.pixels(decode(p,a.states[at].width),g,a.visible.get(at)));
    const frozen=digest(plan.proof);
    const update=agent.observe(s,next,plan.command,credit,plan,film);
    assert.equal(digest(plan.proof),frozen);
    const {projection}=plan.proof;
    const actual=a.truth.get(index);
    const correct=projection&&actual?digest(projection)===digest(actual):undefined;
    const fact=update?.binding;
    if(fact?.links){
      const m=new Map(fact.links);
      const expected=view.answer?.(a.visible.get(at))??setup;
      fact.correct=expected.labels.every((k,j)=>m.get(k)===expected.actual[j]);
    }
    history.push({index,hash,action:plan.command.d,credit,forecast:projection,actual,
      correct,binding:fact,hypothesis:plan.proof.correspondence,phase:plan.proof.phase});
    if(credit)agent.boundary();
    at=row.after;
  }
  const levels=a.states[at].completed;
  const forecasts=history.filter(t=>t.forecast);
  const linked=history.filter(t=>t.binding?.links);
  return {levels,solved:levels===a.levels,steps:history.length,forecasts:forecasts.length,
    correct:forecasts.filter(t=>t.correct).length,wrong:forecasts.filter(t=>t.correct===false).length,
    discovered:linked.length?history.indexOf(linked[0])+1:null,
    valid:linked.length?linked.every(t=>t.binding.correct):null,history};
}

export function assess(results){
  const checks=results.flatMap(r=>r.history.flatMap(t=>t.binding?.checked??[]));
  const common=checks.flatMap(q=>q.common);
  return {
    n:results.length,completed:results.filter(r=>r.solved).length,
    levels:sum(results,r=>r.levels),steps:sum(results,r=>r.steps),
    forecasts:sum(results,r=>r.forecasts),correct:sum(results,r=>r.correct),wrong:sum(results,r=>r.wrong),
    correctLinks:results.filter(r=>r.valid).length,falseLinks:results.filter(r=>r.valid===false).length,
    learnedAt:results.map(r=>r.discovered),
    checked:checks.length,prior:checks.filter(q=>q.identity!=null).length,
    priorCorrect:checks.filter(q=>q.identity).length,unanimous:common.length,
    effects:common.filter(q=>q.effect).length,retentions:common.filter(q=>q.retained).length,
    refuted:common.filter(q=>q.effect===false||q.retained===false).length
  };
}
export function study(cross=false){
  const a=archive(),palettes=table(a.visible.get(a.start));
  const agent=o=>new LinkedReserves(o);
  const controls=[];
  const design={observations:digest(a.rows),palettes};
  if(cross){
    // A balanced sample of combinations, not the full Cartesian product.
    const alphabets=alternatives(a.forms);
    const matches=alphabets.map((_,i)=>(i+5)%palettes.length);
    design.alphabets=alphabets;
    design.assignment=matches;
    for(const links of [false,true]){
      const runs=alphabets.map((k,i)=>{
        const key=palettes[matches[i]],one=joined(k),two=dye(key);
        const view={render(packet){return two.render(one.render(packet))}};
        return assay(a,key,{stableOnly:true},116,links?agent:undefined,view);
      });
      controls.push({stableOnly:true,links,runs,summary:assess(runs)});
    }
  }else for(const stableOnly of [false,true])for(const links of [false,true]){
    const runs=palettes.map(t=>assay(a,t,{stableOnly},116,links?agent:undefined));
    controls.push({stableOnly,links,runs,summary:assess(runs)});
  }
  for(let i=0;i<controls.length;i+=2){
    const before=controls[i],after=controls[i+1];
    for(const [j,t]of before.runs.entries()){
      const f=after.runs[j];
      if(t.steps&&f.steps)assert.equal(t.history[0].hash,f.history[0].hash);
      for(const [k,v]of f.history.entries()){
        const measured=v.binding?.observations;
        if(measured)assert(measured.every(q=>q.source.turn===k+1));
        if(v.binding?.links)assert(v.binding.correct);
        for(const row of v.hypothesis?.options?.scenarios??[])assert(row.links.length);
      }
      if(t.solved)assert(f.solved);
    }
  }
  return {...design,controls};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,condition='palette']=process.argv.slice(2);
  assert(['palette','compound'].includes(condition));
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U191a-'+condition+'.json.gz';
  const data=study(condition==='compound');
  if(mode==='--write')save(file,data);
  else assert.equal(digest(read(file)),digest(data));
  for(const {stableOnly,links,summary:s}of data.controls){
    const {learnedAt,...rest}=s;
    console.log(condition,stableOnly,links,JSON.stringify(rest),[...new Set(learnedAt)]);
  }
}
