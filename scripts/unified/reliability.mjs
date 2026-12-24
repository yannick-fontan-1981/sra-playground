// Evaluate whether contextual spatial preferences survive withdrawal
// of any single donor family. This is a provenance check, not a vote
// about a target's identity or its score.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { read,save,digest,evidence,game } from './harness.mjs';
import { refitted,admissible } from './refit.mjs';
import { sourceFile } from './self-training.mjs';
import { guarded,bankKeys as keys } from './restrict.mjs';

const file=evidence+'U59h-register.json';
const groups=read(evidence+'U56-separation.json').summaries;
const cache=new Map();

export function evidenceForSites(records){
  const situations=new Map();
  for(const {sites,family}of records){
    assert(Number.isInteger(family));
    for(const [context,row]of Object.entries(sites)){
      const n=row.observations;
      assert(Number.isSafeInteger(n)&&n>0);
      const stats=situations.get(context)??{families:new Set(),gestures:0};
      stats.families.add(family);
      stats.gestures+=n;
      situations.set(context,stats);
    }
  }
  return Object.fromEntries([...situations].map(([k,t])=>[k,{groups:t.families.size,gestures:t.gestures}]));
}
export function projectSites(bank,counts,mode){
  assert(guarded.includes(mode));
  const prior=bank[keys.effects];
  const guard=['reliable','prudent'].includes(mode);
  const contrast=['contrasting','prudent'].includes(mode);
  const sites=Object.fromEntries(Object.entries(prior.sites).filter(([k])=>{
    assert(counts[k]?.groups>0);
    if(mode==='nositesprior')return false;
    if(mode==='pooledsites')return k==='*';
    return !guard||counts[k].groups>=2;
  }));
  return {...bank,[keys.effects]:{...prior,sites,...(contrast?{contrastWhenStill:true}:{})}};
}
function cohort(i){
  if(cache.has(i))return cache.get(i);
  const {test}=groups[i];
  const captured=read(sourceFile);
  const {origins,products}=admissible(groups[i],captured.rows);
  const counts=evidenceForSites(products.map(({sites},j)=>({sites,family:game.get(origins[j]).fold})));
  const base=refitted('selftaught',test[0]);
  const arms=Object.fromEntries(guarded.map(mode=>[mode,projectSites(base,counts,mode)]));
  const entry={arms,counts,origins,base:digest(base)};
  cache.set(i,entry);
  return entry;
}
export function reliable(mode,code){
  assert(guarded.includes(mode));
  const index=groups.findIndex(g=>g.test.includes(code));
  assert(index>=0);
  return cohort(index).arms[mode];
}
export function registrations(){
  return groups.map(({test},i)=>{
    const {counts,arms:tables,origins,base}=cohort(i);
    const arms=Object.fromEntries(guarded.map(k=>[k,{digest:digest(tables[k]),
      contexts:Object.keys(tables[k][keys.effects].sites)}]));
    return {test,origins,counts,base,arms};
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const all=registrations();
  if(process.argv.includes('--write'))save(file,all);
  assert.deepEqual(all,read(file));
  for(const {test,counts,arms}of all)console.log(test.length,Object.keys(counts).length,
    arms.reliable.contexts.length,counts['axes/switch/pointer/move/still']);
}
