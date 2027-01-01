// A curriculum and an application use different process closures. Only
// validated declarations cross the boundary, never a log of examples.
import assert from 'node:assert/strict';
import {digest,sum} from '../harness.mjs';
import {room,leased} from './sealed-room.mjs';
import {school,disclose} from './observation-carriers.mjs';
import {emptyMemory,validateMemory} from '../../../src/gsa/knowledge/common/readable-effect.mjs';
export const schoolroom=()=>room('acquire-condition',['bounded-enquiry','readable-effect','retain-readability']);
export const targets=()=>room('use-condition',['bounded-enquiry','readable-effect','apply-readability',
  'deliberate-comparison','prepared-contrast','comparison-methods','descriptive-classes']);
export const classes=[
  ['X','S0','point','first'],['Y','S0','band','second'],
  ['XY','X','band','second'],['YX','Y','point','first'],
  ['corrected','XY','point','negative','opposite'],
  ['recovered','corrected','point','again'],
  ['ordinary','S0','point','first','plain',true]
];
export const series=(seed,mode,key,change)=>school(seed+'/'+key,mode,change);
const sums=rows=>Object.fromEntries(Object.keys(rows[0]).map(k=>[k,sum(rows,t=>t[k])]));
function charge(samples,validation,state){
  const paid=samples.map(t=>t.reply.cost.spent);
  paid[47]=validation.charge.spent;
  paid[63]=state.charge.spent;
  return {spent:sums(paid),peak:Math.max(...samples.map(t=>t.reply.cost.peak),
    validation.charge.peak,state.charge.peak)};
}
async function fit(bundle,examples,memory,control){
  const {result,performance}=await leased(bundle,{memory,control},async r=>{
    const samples=[];
    let validation;
    for(const item of examples){
      if(item.hold&&!validation)validation=(await r.send({complete:true})).result;
      const {result:choice}=await r.send({offer:item.info});
      const signal=disclose(item.info.mode,item.info.offers[choice.choice],item.payload,item.change);
      const {result:reply}=await r.send({signal});
      samples.push({choice,reply});
    }
    return {samples,validation};
  });
  const {state,...time}=performance;
  return {...result,state,time,cost:charge(result.samples,result.validation,state)};
}
export function trainingAudit(seed,history){
  assert.deepEqual(history.S0,emptyMemory());
  const output={S0:history.S0};
  for(const [name,from,mode,key,change='plain',ordinary=false]of classes){
    const examples=series(seed,mode,key,change);
    const {state,validation,samples,cost}=history[name];
    const memory=validateMemory(state.memory);
    assert.equal(validation.paid,48);
    assert.equal(state.checks,16);
    assert.equal(samples.length,64);
    assert.deepEqual(cost,charge(samples,validation,state));
    assert(cost.peak<=32);
    let positive=0,checks=0,correct=0;
    for(const [i,t]of samples.entries()){
      const {choice,reply}=t,{info,payload,hold}=examples[i];
      assert.equal(choice.choice,hold||ordinary?0:choice.proposed);
      const v=info.offers[choice.choice];
      const delivered=disclose(mode,v,payload,change)!==null;
      assert.equal(reply.visible,delivered);
      assert.equal(reply.cost.spent.probes,1);
      assert.equal(reply.matched,choice.prediction===null?null:choice.prediction===delivered);
      if(hold){
        const law=validation.candidate;
        const p=law?law.terms.every(([a,b,s])=>s?v[b]>v[a]:v[b]>=v[a])===law.expected:null;
        assert.equal(choice.prediction,p);
        positive+=Number(delivered);checks++;correct+=Number(p===delivered);
      }
    }
    assert.equal(state.good,correct);
    assert.equal(state.verified,!!validation.candidate&&correct===checks&&positive>0&&positive<checks);
    if(!state.verified)assert.deepEqual(memory,output[from]);
    else{
      assert.equal(memory.epochs,output[from].epochs+1);
      const learned=memory.scopes.find(t=>t.scheme===mode);
      assert.deepEqual(learned.law,{...validation.candidate,checks,correct});
      for(const p of output[from].scopes.filter(t=>t.scheme!==mode))
        assert.deepEqual(memory.scopes.find(t=>t.scheme===p.scheme),p);
    }
    output[name]=memory;
  }
  assert.equal(digest(output),history.seal);
  return output;
}
export async function train(seed){
  const bundle=schoolroom();
  const history={S0:emptyMemory(),manifest:bundle.manifest},states={S0:history.S0};
  for(const [name,from,mode,key,change='plain',ordinary=false]of classes){
    const seriesNow=series(seed,mode,key,change);
    history[name]=await fit(bundle,seriesNow,structuredClone(states[from]),{ordinary});
    states[name]=validateMemory(history[name].state.memory);
  }
  history.seal=digest(states);
  trainingAudit(seed,history);
  return history;
}
