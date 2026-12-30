// Remove even the step index and previous command when compiling priors.
// Retain role menus and possible responses. Break ties in source order.
import assert from 'node:assert/strict';
import {digest,read,save,evidence} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {successes} from './admitted-games.mjs';

export function pack({survey,effects}){
  const {context,choices}=survey;
  const roles=choices.map(({channel,key,roles})=>({channel,key,roles}));
  assert(roles.every(t=>['address','signal','direction'].includes(t.channel)&&Number.isSafeInteger(t.key)&&
    (t.channel==='direction'?t.key>=1&&t.key<=4:t.key===0)&&t.roles.every(k=>typeof k==='string')));
  const changes=effects.map(({facts,count,active,pigments,pixels})=>({facts,active,pixels,pigments,count}));
  assert(changes.every(t=>[0,1].includes(t.active)&&t.facts.every(k=>typeof k==='string')&&
    t.pixels>=0&&t.pixels<=1&&Number.isSafeInteger(t.pigments)&&Number.isSafeInteger(t.count)));
  assert.equal(changes.length,roles.length);
  return {survey:{context,choices:roles},effects:changes};
}
export function compile(){
  const {cohorts,identities}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);
  const s=read(evidence+'U534b-available.json.gz');
  assert.equal(s.proof,digest(s.data));
  assert.deepEqual(s.data.map(t=>t.code).sort(),successes);
  const prior=read(evidence+'U534c-past.json.gz');
  assert.equal(prior.summary.proof,digest(prior.records));assert.equal(prior.summary.parent,s.proof);
  const checked=s.data.map(({code,items})=>({code,group:items.map(pack)}));
  const folds=cohorts.map(({test})=>{
    const scope=checked.filter(t=>test.every(c=>!sets.get(c).has(t.code)));
    const donors=scope.map(t=>t.code);
    for(const r of prior.records.filter(w=>test.includes(w.code)))assert.deepEqual(r.donors,donors);
    const models=scope.map(w=>w.group);
    console.log(test.length,donors.length,models.flat().length);
    return {test,donors,models,hash:digest(models)};
  });
  assert.equal(new Set(folds.flatMap(t=>t.test)).size,138);
  return {folds,parent:s.proof,protocol:digest(read(evidence+'U535a-protocol.json')),exclusions:digest(identities)};
}
if(import.meta.main){
  const result=compile();
  if(process.argv.includes('--save'))save(evidence+'U535b-lessons.json.gz',result);
}
