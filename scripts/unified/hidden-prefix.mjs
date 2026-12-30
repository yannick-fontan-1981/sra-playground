// Two identical public states need not admit the same consequences.
// Development examiner. The recorded successor is one experimental probe,
// never a nomination given to the pilot. Rebuild every intervention.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {signature,bench} from './interventions.mjs';
import {read,digest,save} from './harness.mjs';
import {subset} from './condition-admissions.mjs';

const stamp=t=>[t.action,t.point?.x,t.point?.y].join('/');
const input=({action,point})=>({action,...point&&{point}});
export function alternatives(row,index,ex){
  const original=row.steps[index];
  assert.equal(typeof original.action,'number');
  const seen=new Set(),actions=[];
  const add=t=>{
    if(!t||!ex.availableActionIds.includes(t.action)||seen.has(stamp(t)))return;
    seen.add(stamp(t));actions.push(input(t));
  };
  add(original);
  assert.equal(actions.length,1);
  // A second public input chosen in the same level is a diagnostic
  // counterpart. Restrict it to the same modality when possible.
  for(let j=index+1;j<row.steps.length&&actions.length<2;j++){
    const t=row.steps[j];
    if(t.level!==original.level||typeof t.action!=='number')break;
    if(!!original.point===!!t.point)add(t);
  }
  const mid={x:Math.floor(ex.frame[0].length/2),y:Math.floor(ex.frame.length/2)};
  if(original.point){
    for(const point of [mid,{x:0,y:0},{x:mid.x,y:0}]){
      add({action:original.action,point});
      if(actions.length===3)break;
    }
  }
  for(const action of [...ex.availableActionIds].sort((a,b)=>a-b)){
    if(actions.length>=3)break;
    add({action,...action===6&&{point:mid}});
  }
  return actions;
}

export function infer(singles,pairs,opening){
  assert(singles.length>0&&singles.length<=3);
  assert(singles[0]===opening);
  assert.equal(pairs.length,singles.length);
  assert(pairs.every(x=>x.length===singles.length));
  const silent=singles.flatMap((x,i)=>x===opening?[i]:[]);
  const consequences=singles.map((one,j)=>{
    const after=silent.map(i=>pairs[i][j]);
    assert(after.every(x=>typeof x==='string'&&x.length));
    const different=after.some(x=>x!==one);
    const depends=new Set(after).size>1;
    return {probe:j,different,afterOriginal:after[0]!==one,depends,
      shared:silent.length>1&&different&&!depends};
  });
  return {silent,consequences,
    repeated:pairs[0][0]!==opening,
    transfers:consequences.slice(1).some(t=>t.afterOriginal),
    identity:consequences.some(t=>t.depends),
    altered:consequences.some(t=>t.afterOriginal),
    comparable:silent.length>1,
    shared:consequences.some(t=>t.shared)&&!consequences.some(t=>t.depends)};
}

async function matrix(row,b,index){
  const initial=await b.prefix(index),before=b.expected(index);
  assert.equal(signature(initial),before);
  const actions=alternatives(row,index,initial),singles=[],pairs=[];
  for(const [i,a] of actions.entries()){
    const prior=i?await b.prefix(index):initial;
    assert.equal(signature(prior),before);
    const after=signature(await b.call(a));
    if(!i)assert.equal(after,before);
    singles.push(after);
  }
  for(const [i,a] of actions.entries()){
    const outputs=[];
    // Compare the effect of the *same* subsequent probe only after
    // equally silent interventions. A changed screen is confounded.
    if(singles[i]===before){
      for(const t of actions){
        assert.equal(signature(await b.prefix(index)),before);
        const s=await b.call(a);
        assert.equal(signature(s),before);
        assert(s.availableActionIds.includes(t.action));
        const x=await b.call(t);
        outputs.push(signature(x));
      }
    }else for(const t of actions)outputs.push(null);
    pairs.push(outputs);
  }
  const next=row.steps[index+1];
  if(next&&next.level===row.steps[index].level){
    const j=actions.findIndex(t=>stamp(t)===stamp(next));
    if(j>=0)assert.equal(pairs[0][j],next.after);
  }
  return {index,level:row.steps[index].level,before,actions,singles,pairs,
    evidence:infer(singles,pairs,before)};
}

export function count(rows){
  const out={contexts:0,sites:0,prefixes:0,commands:0,altered:0,repeated:0,transfers:0,
    comparable:0,identity:0,shared:0};
  for(const r of rows){
    out.contexts+=r.items.length;out.sites+=+!!r.items.length;
    out.prefixes+=r.costs.repeated;out.commands+=r.costs.paid;
    for(const t of r.items){
      assert.deepEqual(infer(t.singles,t.pairs,t.before),t.evidence);
      for(const k of ['altered','repeated','transfers','comparable','identity','shared'])
        out[k]+=+t.evidence[k];
    }
  }
  return out;
}

export async function run(folder,part){
  const ref=read('docs/unified/evidence/U596e-admissions.json.gz');
  const {manifest,rows}=admitted(folder);
  assert.equal(manifest.source,ref.manifest.source);
  const data=[];
  for(const code of subset(part)){
    const r=rows.find(t=>t.code===code);
    assert.equal(r.hash,ref.data.find(t=>t.code===code).hash);
    const tests=r.steps.flatMap((t,i)=>typeof t.action==='number'&&
      t.after===(i?r.steps[i-1].after:r.opening)?[i]:[]);
    const items=[],costs={paid:0,repeated:0};
    if(tests.length){
      const h=dispatcher(r.seed),b=bench(h,r);
      try{
        for(const i of tests)items.push(await matrix(r,b,i));
        costs.paid=b.costs.paid;costs.repeated=b.costs.repeated;
      }finally{h.close()}
    }
    data.push({code,hash:r.hash,items,costs});
  }
  return {part,source:manifest.source,records:digest(data),summary:count(data),data};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,part,target]=process.argv.slice(2);
  const v=await run(folder,part);
  if(target)save(target,v);
  console.log(JSON.stringify(v.summary));
}
