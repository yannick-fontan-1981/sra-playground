// C only, causal model already supplied. No identification of the
// source family, achievement order or means accompanies the facts.
import assert from 'node:assert/strict';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {noteActivation} from '../../src/gsa/knowledge/common/contact-status.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {compare} from '../../src/gsa/knowledge/common/comparison.mjs';
import {geometry,advance,key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

const directions=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
export const caps=Object.freeze({search:8000,edges:56000,walks:2,remaining:160});
// Only public mechanisms, identical to the corresponding autonomous
// settings. Keep this synthetic entry point separate from native runners.
const prior={watch:true,parallel:true,retain:true,distinct:true,split:true,risk:true,
  services:true,defer:true,materials:true,substrates:true,interim:true,transport:true,
  arrays:true,covers:true,supplyAccess:true,provision:true,reverseNeeds:true,
  jointSupply:true,learnOrder:true,reconsider:true,activateCuts:true,marginal:true};
const indirect={...prior,indirect:true},model={...indirect,compound:true,remote:true};
export const methods=Object.freeze({
  prior,indirect,model,plaincause:{...model,plainCause:true},ignorebank:{...model,ignoreBank:true},
  ignorereuse:{...model,ignoreReuse:true},withoutcause:{...model,withoutCause:true},
  fallback:{...model,afterOrdinary:true},destination:{arrays:true}
});
export function domain({w,h,blocked,lamps,initial,goal}){
  const here=p=>initial.agent===p||initial.cargo.includes(p);
  const gates=lamps.map(t=>{
    const dir=directions.findIndex(d=>d.every((n,i)=>n===t.axis[i]));
    assert(dir>0);
    return {i:t.at,open:here(t.control)===t.opens,reversed:!t.opens,
      dir,layered:false,submerged:false};
  });
  const sites=[...new Set(lamps.map(t=>t.control))];
  const conditions=sites.map(i=>({op:'all',plates:[i],gates:lamps.filter(t=>t.control===i).map(t=>t.at)}));
  return {relation:'mobility',places:Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]),
    state:{turn:0,agents:[initial.agent],crates:initial.cargo.slice(),threats:[],bridges:[],mirrors:[]},
    laws:[[{from:[-1,0],to:[0,0],translation:true,permute:false,axial:true}]],
    pool:{w,walls:blocked.slice(),water:[],gates,conditions,reflectors:[],simultaneous:false,
      disproved:[],encountered:sites.filter(here)},marks:[{role:'agent',layer:null,site:goal}]};
}

// A plan-level comparison with identical symbols, no pixel or
// perceptual claim. One call, no remainder filled by a different arm.
export function project(x,options,limit=caps){
  const {remaining,...settings}=limit,menu=[1,2,3,4];
  const cost=measure({...initialEffort(),...settings},{direct:true});
  if(options.activateCuts)noteActivation({},x);
  const input={frame:[[0]],menu,remaining};
  const a=agenda(input,[x]);
  const requests=a.requests.map(r=>resolve(a.book,r));
  const {attempts,offers}=realize(requests,{menu,remaining,cost,memo:{}},options);
  for(const q of offers){
    q.ref=requests[0].ref;
    q.effect=requests[0].law.effect;
  }
  const result=compare({requests,offers,input,cost});
  const p=offers[result.chosen];
  const trace=[];
  const g=geometry(x);
  let state=x.state;
  if(p)for(const [i,command]of p.steps.entries()){
    const z=advance(g,state,command.d,[x.laws[0][0]]);
    assert(z&&key(z)===p.legs[i].after);
    trace.push({d:command.d,agent:z.agents[0],cargo:z.crates.slice()});
    state=z;
  }
  const bill=cost.report();
  const a0=attempts[0];
  return {needs:requests.map(t=>t.law.assumption),verified:result.rows.length,
    selected:p?.constraint??null,stop:result.lack??a0.cut??null,
    examined:a0.remote?'remote':a0.indirect?'indirect':null,
    uses:p&&a0.remote?.length?'remote':p&&a0.indirect?.length?'indirect':null,
    linked:a0.remote?.links.length??a0.indirect?.obligations.length??0,
    attempts:a0.expanded,arcs:a0.transitions,
    branches:bill.branches,spent:bill.spent,trace};
}