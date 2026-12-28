// Rank the complete set of visible object representatives *before*
// comparing with the demonstration. Do not add the answer to the slate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,digest} from './harness.mjs';
import {experiment,verify,cohort} from './test-natural-actions.mjs';
import {scoreClasses,targetClasses,validateClasses} from '../../src/gsa/factors/target-classes.mjs';
const archive=evidence+'U216e-physical.json.gz';
const memory=read(evidence+'U216e-classes.json.gz');
const measures=['preference','match','changed','combined'];
export function bank(code){
  const [fold,...other]=memory.folds.filter(t=>t.test.includes(code));
  assert(fold&&!other.length&&!fold.donors.includes(code));
  assert.equal(digest(fold.models),fold.hash);
  for(const tree of Object.values(fold.models))validateClasses(tree);
  return fold.models;
}
export function propose(scene,previous,trees,i){
  const values=[];
  for(const [id,c]of targetClasses(scene,previous)){
    const preference=scoreClasses(c,trees.preference);
    const match=scoreClasses(c,trees.match);
    const changed=scoreClasses(c,trees.changed);
    values.push({id,preference,match,changed,combined:(preference+match+changed)/3});
  }
  const probes=new Map();
  for(const name of measures){
    if(!values.length)break;
    const high=Math.max(...values.map(t=>t[name]));
    const best=values.filter(t=>t[name]===high);
    const {id}=best[Math.floor(((i+1)*.6180339887498949%1)*best.length)];
    if(!probes.has(id))probes.set(id,{p:id.split(',').map(Number),names:[]});
    probes.get(id).names.push(name);
  }
  return {probes,size:values.length};
}
export function grade(data=read(archive)){
  for(const t of data)for(const q of t.events){
    if(q.size)assert.deepEqual(q.controls.flatMap(x=>x.names).sort(),measures.slice().sort());
    else assert.equal(q.controls.length,0);
  }
  return verify(data,{bank,measures});
}
if(import.meta.main){
  const [op,dir,offset='0',stride='1']=process.argv.slice(2);
  const file=c=>join(dir,c+'.json.gz');
  if(op==='--run'){
    for(const [i,c]of cohort.entries()){
      if(i%Number(stride)!==Number(offset))continue;
      const path=file(c);
      if(!existsSync(path))save(path,await experiment(c,process.argv.includes('--trace')?console.log:undefined,
        {bank,propose,coverage:false}));
      const run=read(path);
      assert.equal(run.student,digest(bank(c)));
      console.log(c,run.events.length,run.costs.paid);
    }
  }else{
    const raw=op==='--pack'?cohort.map(t=>read(file(t))):read(archive);
    const report=grade(raw);
    if(op==='--pack')save(archive,raw);
    console.log(report);
  }
}
