// A remote condition may depend on a combination of causes. One
// investigation concerns the shared representation. Every uncertain
// observation still consumes its own probe, including a repeat.
import {traceFields,associate,readField,refine} from './relay-fields.mjs';
import {induce} from './conditional-rows.mjs';
import {propose,assessGiven} from './conditional-fields.mjs';
import {generation} from './generation.mjs';

const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const matches=(a,b)=>a.length===b.length&&a.every((t,i)=>t===null||t===b[i]);
const report=x=>({relation:'registration',readings:x.model.actual.slice(),
  requirements:x.model.actual.map(()=>x.target),maintain:true,witnesses:x.l.show.map(t=>t.center.slice())});

export function prepareInheritance(){
  let previous,draft;
  return {
    lookup:l=>previous?.off===l.off?previous.entries:undefined,
    boundary(revoke){previous=revoke?undefined:draft;draft=undefined},
    settle(x,cost){
      const {saved}=x.model,g=generation(cost,'remember-measured-rows');
      if(!saved.size||!g.spend('links',x.model.entries+saved.size))return;
      // Only rows derived before credit. No terminal state, no raster,
      // no wires, settings, gesture or ordering in this memory.
      draft={off:x.l.off,entries:saved};
      return {families:saved.size,measures:x.model.entries,work:g.stats};
    }
  };
}
export function perceive(s,menu,g,memory,options,allows){
  const policy={...options,orderedOnly:options.orderedOnly||allows('dependence','ordered'),
    keepFit:options.keepFit||allows('coupling','fixed')};
  const l=traceFields(s,menu,g);
  if(!l||!associate(l,g,options))return;
  const first=readField(l,s,g);
  if(!first)return;
  const records=[first],prior=memory?.lookup(l);
  const model=induce(l,records,prior,g,policy);
  if(!model)return;
  const target=+!model.actual.every(t=>t===1);
  const x={mode:'relays',policy,l,records,prior,model,states:[model.source],target,
    ruled:new Set(),features:['separated-banks','possible-mediators','repeated-addresses']};
  x.report=report(x);
  return x;
}
export function construct(x,r,{cost,remaining},allows,g,options,why){
  const {l,model:m}=x;
  if(!g.spend('inspected',l.emit.length+l.middle.length))return;
  const joint=!x.policy.keepFit,combine=!x.policy.orderedOnly;
  why.relay={links:l.parents.map(row=>row.slice()),ambiguous:l.contested,
    heldOut:m.uncertain,slot:m.readout,observations:x.records.length,
    recalled:m.recalled,revoked:m.revoked,rows:m.entries,target:x.target,
    source:m.source,display:m.actual,link:joint,combine};
  const trial=propose(l,m,x.states,x.target,cost,g,remaining,{
    lowFirst:options.lowFirst,noPropagation:options.noPropagation});
  if(!trial){why.stop='no-fresh-setting';return}
  const steps=trial.path.map(i=>({d:6,p:l.send[i].center.slice()}));
  const probe=trial.forecast.uncertain>0||l.contested>0||options.noPropagation||!x.verified;
  const inquiry=probe&&(!x.invested||options.independentQueries);
  if(probe&&(!cost.budget.probes||inquiry&&!cost.budget.investigations)){
    why.stop='measurement-limit';return;
  }
  x.projection={command:steps[0],probe,inquiry,trial,allowOther:!options.noOther};
  why.assessment={reason:trial.reason,possible:trial.compatible,definite:trial.certain,
    total:trial.states,arrival:trial.arrival,course:trial.path,considered:trial.considered};
  const basis={id:r.id,remaining:r.law.missing,operation:'coupled-effect',
    status:trial.reason,expected:trial.forecast};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[basis],
    done:[r.law.missing],earliest:steps.length,info:[{in:1,test:r.law.test}],
    exposure:probe?1:0,sideEffects:['shared-receiver','unexpected-coupling'],terminal:steps.length===1};
}
function location(x,command){
  if(command?.d!==6||!command.p)return -1;
  return x.l.send.findIndex(t=>{
    const [a,b]=x.l.at(t.u,t.v),[c,d]=x.l.at(t.r,t.s);
    const [u,v]=command.p;
    return u>=Math.min(a,c)&&u<=Math.max(a,c)&&v>=Math.min(b,d)&&v<=Math.max(b,d);
  });
}
// Wait only if *every* competing project supplies a new local input
// on a control that the observing model can already bind. History and
// predicted outcome remain distinct. An empty offer list gives no test.
export function canObserve(x,offers,g,record){
  if(!offers.length||!g.spend('comparisons',offers.length*x.l.send.length*(5+x.states.length)))return false;
  for(const t of offers){
    if(!t.uses?.operation)return false;
    const j=location(x,t.steps[0]);
    if(j<0)return false;
    const next=x.model.source.map((v,i)=>i===j?1-v:v);
    if(x.states.some(t=>same(t,next)))return false;
  }
  x.projection={supplied:true};
  record.jointTest={options:offers.length,observations:x.states.length};
  return true;
}

export function anticipate(x,s,command,cost){
  const a=x.projection;
  if(!a||command.d!==6||!command.p)return;
  if(a.supplied){
    const g=generation(cost,'shared-intervention');
    if(!g.spend('inspected',x.l.send.length*5))return;
    const j=location(x,command);
    if(j<0)return;
    const expected=assessGiven(x.l,x.model,j,g);
    if(!expected)return;
    return {command,owned:false,test:false,inquiry:false,
      view:{change:'relay-response',expected,other:true,shared:g.stats,rival:'independent-effects'}};
  }
  const {trial}=a,owned=same(command.p,a.command.p);
  if(!owned&&!a.allowOther)return;
  if(!cost.assess(0,trial.path.length+x.l.emit.length+x.l.send.length*5))return;
  // Even an intervention selected by another project has implications.
  // Do not initiate an inquiry for it. Price a projection on the same
  // set of alternatives before any response is available.
  const index=location(x,command);
  if(index<0||!owned&&!cost.assess(1,x.l.send.length+x.l.middle.length+x.l.show.length))return;
  return {command,owned,test:owned&&a.probe,inquiry:owned&&a.inquiry,
    view:{change:'relay-response',expected:owned?trial.forecast:trial.projected(index),
      other:!owned,rival:'independent-effects'}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'refine-shared-causes');
  const out={work:g.stats};
  const stop=reason=>({...out,status:'unmeasured',stop:reason});
  const obs=readField(x.l,after,g);
  if(!obs)return stop('unreadable-label');
  const carried=x.policy.keepFit?{kept:true}:refine(x.l,obs,g,options);
  if(!carried)return stop('incompatible-links');
  x.records.push(obs);
  const next=induce(x.l,x.records,x.prior,g,x.policy);
  if(!next)return stop('no-compatible-relay');
  const actual={inputs:next.source,outputs:next.actual,relays:next.indicator};
  const expected=t.view.expected;
  if(!same(actual.inputs,expected.inputs))
    return {...out,actual,status:'contradicted',stop:'not-independent-control'};
  const checked=matches(expected.outputs,actual.outputs)&&matches(expected.relays,actual.relays);
  const revision={connections:carried,rows:next.entries,revoked:next.revoked,
    previouslyUncertain:expected.uncertain,complete:!expected.uncertain};
  revision.surviving=checked;
  revision.complete&&=!carried.changed&&!x.l.contested;
  x.invested||=t.inquiry;
  x.other=t.view.other;
  x.verified=true;
  x.states.push(next.source);
  x.model=next;
  if(next.actual.every(v=>v===x.target)){
    x.ruled.add(x.target);revision.refutedGoal=x.target;
    x.target=1-x.target;
    if(x.ruled.has(x.target))return {...out,actual,revision,status:'contradicted',stop:'uniformity-refuted'};
  }
  x.report=report(x);
  return {...out,status:checked?'confirmed':'contradicted',actual,revision};
}
