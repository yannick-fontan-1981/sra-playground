// Predict which edit changes an output in the second context. Neither
// transformation is disclosed. Every question concerns the first only.
// Each case can be run both ways. A restored input costs another step.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {signature} from '../../src/gsa/factors/role-neighbors.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';
import {council} from '../../src/gsa/factors/effect-council.mjs';
import {deliberate} from '../../src/gsa/factors/effect-families.mjs';
import {sources} from './role-neighbors.mjs';
import {save,digest} from './harness.mjs';

export function changes(xs){
  const unused=Math.max(0,...xs)+1;
  const first=xs[0],last=xs.at(-1);
  return {
    left:[unused,...xs.slice(1)],right:[...xs.slice(0,-1),unused],
    zero:xs.map(()=>0),raise:xs.map(v=>v+1),
    copyFirst:xs.map(()=>first),copyLast:xs.map(()=>last),
    mirror:xs.slice().reverse(),rotate:xs.slice(1).concat(xs.slice(0,1)),
    removeFirst:xs.slice(1),removeLast:xs.slice(0,-1),clear:[],
    append:xs.concat(unused),prefix:[0,...xs],repeat:xs.concat(xs)
  };
}
export function effects(t,k){
  const spec=t.samples[k],fn=v=>derive(t.contract.formula,v,spec.law);
  const before=fn(spec.values),response={};
  assert(before);
  const seen=new Set([encoded(spec.values)]);
  const menu=[];
  for(const [key,values]of Object.entries(changes(spec.values))){
    const id=encoded(values);
    if(!seen.has(id)){menu.push(key);seen.add(id)}
    const after=fn(values);
    if(after==null)continue;
    response[key]=encoded(before)===encoded(after)?'same':
      before.length>after.length?'less':before.length<after.length?'more':'different';
  }
  return {menu,response};
}
const changed=(f,k)=>f[k]==null?undefined:f[k]!=='same';
export function questions(items){
  const targets=[];
  for(const [i,a]of items.entries())for(const b of items.slice(i+1))targets.push([a,b]);
  return targets;
}
const makeRow=(a,b)=>({survey:a.response,task:b.response});
function arm(family,prompt,truth,strategy,limit,near,order){
  const ask=q=>truth.survey[q];
  const result=order?council(family,near,prompt,ask,{strategy,limit,order}):
    deliberate(family,prompt,ask,{strategy,limit});
  const s={queries:result.queries,paid:result.paid,missing:result.record.filter(x=>x.observed==null).length,
    unseen:+!result.classes,classes:result.initial,remaining:result.classes,
    all:0,eligible:0,right:0,wrong:0,undecided:0};
  const verdicts=[];
  for(const [i,options]of prompt.targets.entries()){
    const answers=options.map(k=>changed(truth.task,k));
    if(answers.some(a=>a==null))continue;
    s.all++;
    if(answers[0]===answers[1])continue;
    s.eligible++;
    const chosen=result.choices[i];
    const score=chosen.length!==1?0:answers[chosen[0]]?1:-1;
    if(!score)s.undecided++;
    else if(score>0)s.right++;
    else s.wrong++;
    verdicts.push(score);
  }
  return {s,verdicts};
}
export const arms={prior:[false,'none',0],scoped:[true,'none',0],first:[false,'first',2],
  active:[false,'value',2],joint:[true,'value',2],nearFirst:[true,'first',2]};
const add=(a,b)=>Object.fromEntries(Object.keys(b).map(k=>[k,(a[k]??0)+b[k]]));
const dimensions=(x,y)=>x.input===y.input&&x.output===y.output;
export function evaluate(cases,cohorts,policies=arms){
  const tasks=cases.map(t=>({id:t.id,code:t.source.code,role:signature(t.contract),
    examples:[effects(t,0),effects(t,1)]}));
  const rows=[],byArm={},comparisons={};
  for(const t of tasks){
    const {train,test}=cohorts.find(c=>c.test.includes(t.code));
    assert(test.every(c=>!train.includes(c)));
    const pool=tasks.filter(x=>train.includes(x.code)&&dimensions(t.role,x.role));
    const closer=pool.filter(x=>x.role.from===t.role.from||x.role.to===t.role.to);
    for(const direction of [0,1]){
      const a=t.examples[direction],b=t.examples[1-direction],answer=makeRow(a,b);
      const prompt={probes:a.menu.map(input=>({input,cost:1,restore:1})),
        targets:questions(b.menu),remaining:5,reserve:1,achieves:v=>v!=='same'};
      // No training signal tells the agent which direction will apply.
      const parents=rows=>rows.flatMap(x=>[makeRow(...x.examples),makeRow(...x.examples.slice().reverse())]);
      const all=parents(pool),near=closer.length?parents(closer):all;
      const record={id:t.id,direction,parents:all.length,near:near.length,arms:{}};
      for(const [key,[scope,strategy,limit,order]]of Object.entries(policies)){
        const {s,verdicts}=arm(scope?near:all,prompt,answer,strategy,limit,near,order);
        record.arms[key]={...s,verdicts:verdicts.map(v=>'-.+'[1+v]).join('')};
        byArm[key]=add(byArm[key]??{},s);
      }
      rows.push(record);
    }
  }
  for(const k of Object.keys(policies)){
    const v=byArm[k];
    v.balance=v.right-v.wrong;
    assert.equal(v.right+v.wrong+v.undecided,v.eligible);
    for(const j of Object.keys(policies)){
      if(j===k)continue;
      const diffs=rows.map(r=>{
        const score=s=>s.right-s.wrong;
        return score(r.arms[j])-score(r.arms[k]);
      });
      comparisons[k+'-'+j]={better:diffs.filter(n=>n>0).length,worse:diffs.filter(n=>n<0).length};
    }
  }
  return {measure:'Hidden transformations, public edit and measurement conventions. All candidate pairs submitted before revealing which pairs separate. Score +1 success, 0 tie, -1 error. Two directions per contract, correlated choices.',
    cases:cases.length,readings:rows.length,relevant:rows.filter(r=>Object.values(r.arms)[0].eligible).length,
    policies,byArm,comparisons,rows,digest:digest(rows)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {cases,cohorts}=sources(),r=evaluate(cases,cohorts);
  save(process.argv[2],r);
  console.log(JSON.stringify({relevant:r.relevant,byArm:r.byArm}));
}
