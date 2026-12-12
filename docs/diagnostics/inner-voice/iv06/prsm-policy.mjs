// Only the sample seen by inferScope varies between the active arms.
// The native record, the review and both physical episodes remain intact.
import assert from 'node:assert/strict';
import {inferScope as fit} from '../iv05/control.mjs';
import {compareExpectations} from '../../../../src/sic/expected-coherence.ts';
import {locateDisplays,observeLinks} from '../../../../src/sic/linked-displays.ts';
export {revise} from '../iv05/control.mjs';
export const training=[];
export const arm=process.argv[2];

export function inferScope(records) {
  const sample=structuredClone(records);
  const positive=sample.findIndex(r=>r.effect===true);
  const negative=sample.findIndex(r=>r.effect===false);
  let restored=false;
  if(positive>=0 && ['proofRemoved','restore'].includes(arm)) {
    sample[positive].effect=null;
    if(arm==='restore'){
      if(sample.every(r=>r.effect!==true))assert.equal(fit(sample),null);
      sample[positive].effect=records[positive].effect;
      restored=true;
    }
  }
  if(arm==='positiveRemoved' && positive>=0)sample.splice(positive,1);
  if(arm==='negativeRemoved' && negative>=0)sample.splice(negative,1);
  const learned=fit(sample);
  training.push({sample,learned,restored});
  return learned;
}

// Prospective horizon: through the first proposed resumption, never a promise
// about the rest of a level. No terminal command is transmitted to the solver.
function branch(keep,obligation,first,remaining,condition) {
  const resume=Number(!!first);
  return {keep,obligation,first,condition,withinBudget:remaining>=1+resume,
    cost:{prepare:0,test:1,resume,restore:0,total:1+resume}};
}
const key=(scene,facts)=>JSON.stringify([scene.links,scene.requests,facts.map(f=>f.source)]);
const nextTrial=p=>p?{kind:p.kind,source:p.source,control:p.control}:null;

// For each eligible reader, factor value acquisition from the successor wiring.
// Use only current scene, known facts and local exclusions before owner.propose.
export function predict(state,observation,rows,remaining) {
  const local=state.local?.epoch===observation.level_epoch?state.local:undefined;
  const layout=local?.layout??locateDisplays(rows);
  const s=layout&&observeLinks(rows,layout);
  if(!s || local?.halted || remaining<1)return null;
  const facts=local?.facts??[],tried=local?.tried??{};
  const before={bound:observation.observation_ref,budget:remaining};
  if(s.choices.length) {
    return {...before,reply:{
      next_request:branch('individual values','match new request',{kind:'reply'},remaining,'unique next request and match'),
      credit:branch('official credit','stop this level',null,remaining,'confirmed boundary'),
      contradicted:branch('failed reply','suspend',null,remaining,'no accepted request')}};
  }
  if(s.links.length!==2 || new Set(s.links.map(l=>l.control)).size!==2 || s.sources.length!==2)return null;
  const tests=[];
  for(const link of s.links) {
    if(tried[key(s,facts)]?.includes(link.control) || facts.some(f=>f.source===link.source))continue;
    const paths={};
    for(const reading of [true,false]){
      const known=reading?[...facts,{source:link.source}]:facts;
      const status=reading?'confirmed':'contradicted';
      if(known.length===s.sources.length) {
        paths[status]=branch('individual values','match request',{kind:'reply'},remaining,'response bank opens with one match');
        continue;
      }
      for(const left of s.sources)for(const right of s.sources){
        const links=s.links.map((l,i)=>({...l,source:i?right:left}));
        const after={...s,links};
        const context=key(after,known), excluded=new Set(tried[context]??[]);
        if(context===key(s,facts))excluded.add(link.control);
        const first=nextTrial(compareExpectations(after,known,excluded));
        const keep=[reading?'source value':'failed reading',left===right?'coupled':'separate'];
        paths[status+'/'+JSON.stringify(links)]=branch(keep,
          first?.kind==='measure'?'read missing source':first?'test access':'suspend',
          first,remaining,'same controls, unique links and source identities, ordinary order, no fatal guard');
      }
    }
    tests.push({...link,paths});
  }
  return {...before,tests};
}
export function resolve(forecast,p,second,status) {
  assert.equal(forecast.bound,p.binding.observation_ref);
  if(forecast.reply)return forecast.reply[status]??null;
  const {control,source}=p.trial;
  const test=forecast.tests.find(t=>t.control===control&&t.source===source);
  if(!test)return null;
  return test.paths[status]??test.paths[status+'/'+JSON.stringify(observeLinks(second,p.layout)?.links)]??null;
}
