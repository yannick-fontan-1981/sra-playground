import {operations,verifyOperation} from './response-operations.mjs';
import {projectAssembly} from './continuity-window.mjs';
import {at,unit,move,sameCommand,contains} from '../../factors/scene.mjs';
import {coincide} from './effect-observation.mjs';
import {layeredOffers} from './transfer-review.mjs';
import {approach} from './effect-itinerary.mjs';
import {generation} from './generation.mjs';

// An offer pursues an effect of its own. A first use in a new context
// still owes a probe. Exploration never acquires a second account.
export function useEffect(requests,{menu,remaining,cost},state){
  const x=state.available.get('response'),h=x.law;
  const offers=[],refusals=[],g=generation(cost,'apply-observed-effect');
  const trace={expanded:0,resumed:0,formation:g.stats};
  const result={offers,refusals,eligible:requests.length,attempts:[trace]};
  x.projections=[];
  if(!remaining||!requests.length)return result;
  if(h.matrix)return operations(x,requests[0],menu,remaining,cost,result,g,trace);
  if(h.layers)return layeredOffers(x,requests[0],menu,remaining,cost);
  const touch=h.mode==='touch';
  let contacts;
  if(touch){
    contacts=menu.includes(6)?[{destination:h.focus.at,commands:[6],priority:0}]:[];
  }else contacts=approach(state.scene,h,menu,remaining,g,cost,trace,x.options);
  const distinct=new Set();
  for(const v of contacts){
    const d=v.commands[0];
    if(distinct.has(d))continue;
    distinct.add(d);
    const r=requests[0];
    const operation=touch?{d,p:x.options.repeatOrigin?h.origin:
      x.options.reticle?h.focus.at:at(h.focus.at,h.offset)}:{d};
    const expected=touch?null:at(h.focus.at,unit[d],h.pitch);
    if(!touch&&x.options.keepDirection&&v.commands.length>1&&h.directions.at(-1)!==d)continue;
    const test=!!v.renewal||!!x.options.overprobe||touch||h.observations<2||!h.directions.includes(d)||v.commands.length===1;
    const open=test&&(!!v.renewal||!!x.options.overprobe||h.observations<2||h.borrowed&&h.transmission?.uses===1);
    if(test&&(!cost.budget.probes||open&&!cost.budget.investigations)){
      refusals.push({reason:'measurement-limit'});continue;
    }
    if(cost.available<2){g.cut('reserve-comparison');break}
    if(!g.spend('formed',v.commands.length,1))break;
    const steps=touch?[operation]:v.commands.map(d=>({d}));
    const members=projectAssembly(h,expected,g);
    if(h.coherence?.length&&!members)break;
    const {renewal,...itinerary}=v;
    const a={mode:h.mode,destination:v.destination,expected,probe:test,inquiry:open,
      ...renewal&&{renewal},...members&&{members},
      rest:touch?null:{...itinerary,commands:v.commands.slice(1)},relative:!x.options.repeatOrigin,
      from:h.focus.at,after:1,alternative:['silent','linked','identity-lost','other-displacement']};
    const signal=touch?h.borrowed?'relocation-of-linked-content':'relocation-of-addressed-mark':'arrival-of-same-mark';
    const basis={id:r.id,signal,from:h.focus.at,to:v.destination,observed:h.observations,
      suppliedBy:'public-displacement'};
    offers.push({ref:r.ref,scope:[r.id],effect:r.law.effect,steps,
      basis:[basis],done:[[]],earliest:1,exposure:v.priority,
      sideEffects:['role-unverified','contact-may-be-irreversible'],info:[],
      uses:a,revalidated:!!trace.resumed});
    x.projections.push({command:operation,prediction:a,signal});
    g.held(contacts.length+x.projections.length+offers.length);
  }
  g.stats.frontier=offers.length;
  if(!offers.length&&!refusals.length)refusals.push({reason:'no-reachable-difference'});
  return result;
}
export function validUse(p,x,r){
  const w=x.witness,a=p.uses,c=p.steps[0];
  if(!a||!w||w.mode!==a.mode||
     p.effect!=='apply-change'||r.law.effect!==p.effect||!p.basis[0]||
     p.basis[0].observed!==w.observations)return false;
  if(a.mode==='operation')return verifyOperation(p,w);
  if(!coincide(a.from,x.location))return false;
  if(a.mode==='touch')return c.d===6&&p.steps.length===1&&
    (!a.relative||contains(w.frame,c.p))&&coincide(a.destination,x.location);
  if(a.coupled)return w.other&&coincide(w.other,a.coupled.original[1])&&
    coincide(x.location,a.coupled.original[0])&&coincide(a.expected,a.coupled.predicted[0])&&
    (c.d===7?a.observation==='recover-state'&&p.steps.length>1:
      move(c.d)&&coincide(at(a.from,unit[c.d],w.scale),a.expected))&&
    p.steps.slice(1).every(t=>move(t.d));
  if(!p.steps.every(t=>move(t.d))||!a.expected||!w.scale)return false;
  return coincide(at(a.from,unit[c.d],w.scale),a.expected)&&
    p.steps.length===a.rest.commands.length+1&&p.steps.slice(1).every((t,i)=>t.d===a.rest.commands[i])&&
    coincide(p.steps.reduce((v,t)=>at(v,unit[t.d],w.scale),
      [(w.frame[0]+w.frame[2])>>1,(w.frame[1]+w.frame[3])>>1]),a.destination);
}
export function predictUse(x,scene,command,cost){
  if(!cost.assess(0,x.projections?.length??0))return;
  const r=x.projections?.find(t=>sameCommand(command,t.command));
  if(!r)return;
  const a=r.prediction;
  if(a.operation)return {command,prediction:a,test:a.probe,application:true,inquiry:a.inquiry,
    view:{change:r.signal,from:a.from,at:a.destination,operated:a.operation.index,
      input:a.operation.input,readouts:a.operation.output,provisional:a.operation.intended,
      ...a.repair&&{restore:a.repair},...a.contrast&&{challenge:a.contrast},...a.continuation&&{continuation:a.continuation},
      within:1,alternative:a.alternative,probe:a.probe,inquiry:a.inquiry,
      ifRejected:'withdraw-context-independence'}};
  return {command,prediction:a,test:a.probe,application:true,inquiry:a.inquiry,
    view:{change:r.signal,...a.members&&{members:a.members},...a.renewal&&{renewal:a.renewal},
      ...a.coupled&&{other:a.coupled.predicted[1]},from:a.from,at:a.expected,within:1,alternative:a.alternative,
      target:a.destination,probe:a.probe,inquiry:a.inquiry,ifRejected:'mark-edge-or-revoke-continuity'}};
}
