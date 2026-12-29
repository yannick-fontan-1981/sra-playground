// Development-only contrast sets. A witness is a tentative role argument.
// The pilot receives only trees over public predicates from other groups.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet,game} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {successes} from './success-contrasts.mjs';
import {episodes,witness} from './site-hypotheses-audit.mjs';
import {describeSites,siteTerms} from '../../src/gsa/factors/site-descriptions.mjs';
export function collect(inputs){
  const data=[];
  for(const {source,trace}of inputs){
    const examples=[];
    for(const events of episodes(source,trace)){
      const w=witness(events);
      if(!w)continue;
      const marks=describeSites(w.m);
      const actor=marks.findIndex(t=>t.item===w.actor),finish=marks.findIndex(t=>t.item===w.finish);
      assert(actor>=0&&(!w.finish||finish>=0));
      const masks=marks.map(t=>[t.material,t.structure,t.neighborhood,t.item.mask]);
      examples.push({actor,finish,masks});
    }
    data.push({code:source.code,proof:trace.proof,examples});
  }
  return matchSet(data,successes);
}

import {channels,fitRoles,checkRoles,rankMasks} from '../../src/gsa/factors/site-contrasts.mjs';
import {observe,tally} from './site-hypotheses-audit.mjs';
const bank=read(evidence+'U28-bank.json.gz');
const sets=['actor','finish','givenActor','together'];
const modes=[...channels,'pooled','noStructure','noMaterial','noNeighborhood'];
const subset=k=>channels.filter(f=>k===f||k==='pooled'||k.startsWith('no')&&k.slice(2).toLowerCase()!==f);
export function train(data,options){
  matchSet(data,successes);
  const results=Object.fromEntries(modes.map(k=>[k,Object.fromEntries(sets.map(s=>[s,tally()]))]));
  const folds=bank.cohorts.map(({test,train})=>{
    const exclude=new Set(test.map(c=>game.get(c).group));
    const source=data.filter(t=>train.includes(t.code)&&t.examples.length);
    const donors=source.map(t=>t.code);
    assert(!donors.some(c=>test.includes(c)||exclude.has(game.get(c).group)));
    const models=checkRoles(fitRoles(source.map(t=>t.examples),options));
    for(const row of data.filter(t=>test.includes(t.code)))for(const {actor,finish,masks}of row.examples){
      const marks=masks.map(([material,structure,neighborhood])=>({item:{},material,structure,neighborhood}));
      const role={actor:marks[actor].item,finish:marks[finish]?.item};
      for(const mode of modes)observe(results[mode],rankMasks(marks,models,subset(mode)),role);
    }
    return {donors,test,models,hash:digest(models)};
  });
  const groups=data.filter(t=>t.examples.length).length;
  const actors=data.flatMap(t=>t.examples).length;
  assert.equal(results.pooled.actor.n,actors);
  return {scope:'Development only. Opening roles at a measured pitch, excluding the entire evaluation group. An arrival mark is a candidate, not a verified winning condition.',
    summary:{groups,actors,results},folds,inputs:digest(data)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=train(collect(approved()));
  const path=evidence+'U386b-sites.json.gz';
  if(process.argv.includes('--save'))save(path,r);else assert.deepEqual(r,read(path));
  console.log(r.inputs);
  for(const [mode,row]of Object.entries(r.summary.results))
    console.log(mode,...Object.values(row).map(s=>[s.correct,s.incorrect,s.tied,s.includes].join('/')));
}
