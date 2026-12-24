// Registered comparison on a second set of layouts. Each layout, including
// all its mechanical variants and controls, is one sampling unit.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { analysis } from './outside.mjs';
import { inspection } from './contact-audit.mjs';
import { laws,horizon } from './new-surfaces.mjs';
import { digest,evidence,read,save,sum } from './harness.mjs';
export const presets=['coupledtrace','durationstudy','groupstudy','reactionstudy','cautious','crosslearn'];
const arms=['nobanks','firsthand'];
const n=24;
function frequencies(xs){
  const positive=xs.filter(x=>x>0).length,negative=xs.filter(x=>x<0).length;
  const m=positive+negative;
  let weight=1,tail=1;
  for(let i=1;i<=Math.min(positive,negative);i++){weight*=((m-i+1)/i);tail+=weight}
  return {positive,negative,tied:xs.length-m,signTwoSided:Math.min(1,2*tail/2**m)};
}
const counts=rows=>Object.fromEntries(['won','optimal','length','cpuUs','ms','mistaken','forecasts','matched',
  'witness','refused','anticipated','changed','verified'].map(k=>[k,sum(rows,r=>r[k])]));
export function contrast(rows){
  const gain=[],loss=[],joint=[],interference=[],replace=[];
  const layout=new Map(),cells={};
  for(const {case:key,values}of rows){
    const [index]=key;
    const x=values.map(r=>r.won);
    const first=x[0],last=x.at(-1);
    if(last>first)gain.push(key);
    if(last<first)loss.push(key);
    if(values[0].path!==values.at(-1).path)replace.push(key);
    if(x.join('')==='0001')joint.push(key);
    if(x.join('')==='0110')interference.push(key);
    const code=x.join('');
    cells[code]=(cells[code]??0)+1;
    layout.set(index,(layout.get(index)??0)+last-first);
  }
  const totals=rows[0].values.map((_,i)=>counts(rows.map(t=>t.values[i])));
  const effects=totals.map(t=>t.won);
  const interaction=effects.length===4?effects[3]-effects[2]-effects[1]+effects[0]:null;
  return {size:rows.length,totals,interaction,cells,changed:replace.length,gain,loss,joint,interference,
    layout:frequencies([...layout.values()]),deltas:[...layout.values()]};
}
export function matrix(prefix='U59m'){
  const learned=read(evidence+'U59k-movement.json');
  const previous=read(evidence+'U59d-outside.json.gz').reg;
  const development=read(evidence+'U59k-devbase.json.gz').reg;
  const history=[...previous.set,...development.set];
  let shared;
  const signatures=[];
  const armsRows=presets.map((name,j)=>{
    const id=prefix+j;
    const archive=read(evidence+id+'.json.gz');
    const {reg,packets}=archive;
    const {preset,...invariant}=reg;
    assert.equal(preset,name);
    assert.equal(reg.anchor,reg.version.source);
    assert.equal(reg.horizon,horizon);
    assert.equal(reg.set.length,n);
    assert.equal(reg.memory,digest(learned));
    assert.equal(reg.assays.length,n*laws.length*arms.length);
    for(const t of reg.set)assert(!history.some(u=>u.layout===t.layout||u.shape===t.shape));
    shared??=invariant;
    assert.deepEqual(invariant,shared);
    const report=analysis(reg,packets);
    assert.deepEqual(read(evidence+id+'.json'),report);
    const study=inspection(id);
    assert.deepEqual(read(evidence+id+'-study.json'),study);
    signatures.push({id,preset,matched:report.matched,binding:report.binding,study:study.totals});
    const slots=new Map();
    for(const [i,q]of report.rows.entries()){
      const r=study.rows[i];
      assert.deepEqual([r.layout,r.law,r.arm,r.won,r.steps],[q.layout,q.law,q.arm,q.won,q.length]);
      assert(arms.includes(q.arm)&&laws.includes(q.law)&&Number.isInteger(q.layout)&&q.layout>=0&&q.layout<n);
      if(j<=3)assert(!r.revisited);
      if(j===0||j===4)assert(!r.active);
      const key=[q.layout,q.law,q.arm].join('/');
      assert(!slots.has(key));
      slots.set(key,{...q,forecasts:r.active,matched:r.matching,witness:r.witness,refused:r.refused,
        anticipated:+r.revisited,changed:+r.redirected,verified:+r.verified});
    }
    return slots;
  });
  const tests=[];
  function series(type,variants){
    const grid=shared.set.flatMap((_,layout)=>laws.map(law=>({case:[layout,law],
      values:variants.map(([j,arm])=>armsRows[j].get([layout,law,arm].join('/')))})));
    const byLaw=Object.fromEntries(laws.map(l=>[l,contrast(grid.filter(t=>t.case[1]===l))]));
    tests.push({type,variants,total:contrast(grid),byLaw});
  }
  for(const arm of arms){
    series('extent x propagation',[0,1,2,3].map(i=>[i,arm]));
    series('revision x anticipation',[0,3,4,5].map(i=>[i,arm]));
    for(const [a,b]of [[0,3],[0,4],[3,5],[4,5]])series('direct',[[a,arm],[b,arm]]);
  }
  for(const [i,j]of [[0,3],[0,4],[0,5],[3,5],[4,5]])
    series('ARC x method',[[i,arms[0]],[i,arms[1]],[j,arms[0]],[j,arms[1]]]);
  for(const [i]of presets.entries())series('ARC',arms.map(a=>[i,a]));
  return {version:shared.version,layouts:n,seed:shared.anchor,draw:digest(shared.set),
    tasks:n*laws.length,attempts:n*laws.length*arms.length*presets.length,signatures,tests};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const results=matrix();
  const file=evidence+'U59m-matrix.json';
  if(process.argv.includes('--write'))save(file,results);
  assert.deepEqual(read(file),results);
  for(const {type,variants,total:t}of results.tests)
    console.log(type,variants.map(v=>v[0]+v[1].slice(0,1)).join(' '),
      t.totals.map(x=>x.won).join(' '),t.gain.length,t.loss.length,t.interaction,t.joint.length);
}
