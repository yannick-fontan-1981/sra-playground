// Only this evaluation parent can associate sources with games. Transitive
// exclusion is computed on metadata and the public opening before fitting.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest, evidence, panel, read, save, sum } from './harness.mjs';
import { inspectSources, file as sourceFile } from './sources.mjs';

const eq=(a,b)=>a.every((x,i)=>x===b[i]);
const collapse=A=>A.filter((row,i)=>!i||!eq(row,A[i-1]));
const transpose=A=>A[0].map((_,i)=>A.map(row=>row[i]));
export function openingShape(frame) {
  // Collapse repeated adjacent lines on both axes. This deliberately also
  // excludes some merely similar scenes. Even the action menus may differ.
  const a=collapse(transpose(collapse(frame)));
  const forms=[];
  for(const grid of [a,transpose(a)])for(const rx of [false,true])for(const ry of [false,true]){
    const alpha=new Map();
    const key=[grid.length,grid[0].length];
    for(const row of ry?grid.slice().reverse():grid)for(const v of rx?row.slice().reverse():row) {
      if(!alpha.has(v))alpha.set(v,alpha.size);
      key.push(alpha.get(v));
    }
    forms.push(key.join(','));
  }
  return digest(forms.sort()[0]);
}

export function exclusions(identities){
  const sets=new Map(),keys=new Map(),collisions=[];
  for(const {code,group,fold,shape} of identities){
    assert(code&&group&&Number.isInteger(fold)&&shape);
    assert(!sets.has(code));
    sets.set(code,new Set([code]));
    for(const key of ['family/'+fold,'origin/'+group,'shape/'+shape]){
      const other=keys.get(key);
      if(!other) {keys.set(key,code);continue;}
      if(key.startsWith('shape/'))collisions.push([other,code]);
      const union=new Set([...sets.get(other),...sets.get(code)]);
      for(const c of union)sets.set(c,union);
    }
  }
  return {sets,collisions};
}

const order=(a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en');
export function compile(rows,metadata) {
  const source=new Map(rows.map(r=>[r.code,r]));
  assert.equal(source.size,metadata.length);
  const identities=metadata.map(({code,fold,group})=>({code,fold,group,shape:openingShape(source.get(code).first.frame)}));
  const {sets,collisions}=exclusions(identities);
  const cohorts=[];
  for(const excluded of new Set(sets.values())){
    const test=[...excluded].sort();
    const train=identities.map(g=>g.code).filter(c=>!excluded.has(c)).sort();
    assert(train.length>0&&train.every(c=>!test.includes(c)));
    // One basket per universe, with neither temporal order nor a source ID.
    // Remove labels AFTER separating training and evaluation, before learning.
    const baskets=train.map(c=>source.get(c).examples.slice().sort(order)).filter(a=>a.length).sort(order);
    cohorts.push({test,train,hash:digest(baskets),baskets});
  }
  return {identities,collisions,cohorts};
}
export const file=evidence+'U28-bank.json.gz';
export function build(){
  const source=read(sourceFile);
  return {sources:source.hash,...compile(inspectSources(source),panel)};
}
let cache;
export function outside(code) {
  if(!cache){
    cache=read(file);
    assert.deepEqual(cache,build());
  }
  const matching=cache.cohorts.filter(c=>c.test.includes(code));
  assert.equal(matching.length,1);
  const {baskets,hash,train}=matching[0];
  assert(!train.includes(code)&&digest(baskets)===hash);
  return structuredClone(baskets);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const data=build();
  if(process.argv.includes('--write'))save(file,data);
  assert.deepEqual(data,read(file));
  console.log(data.collisions);
  for (const {test,train,baskets,hash} of data.cohorts)console.log(test.length,'held out',train.length,
    'allowed',baskets.length,'sources',sum(baskets,x=>x.length),'samples',hash.slice(0,12));
}
