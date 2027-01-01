// Couple a proposed assignment to its physical means. Resource disappearance
// and resupply are checked independently of correctness of the proposal.
import {infer,panel,receipt} from './parallel-fields.mjs';
import {allocation,continuation} from './local-constraints.mjs';
import {generation} from './generation.mjs';

export const perceive=infer;
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const click=(command,expected)=>command.d===expected.d&&
  (command.d!==6||same(command.p,expected.p));

export function reanchor(x,scene,menu,cost){
  const g=generation(cost,'reanchor-roles');
  const u=panel(scene,x,g);
  if(!u||!same(u.entered,x.entered)||!same(u.available,x.available)||
    x.locations&&!same(u.locations,x.locations)||x.previous&&!same(u.display,x.previous)||
    !menu.includes(6)||!menu.includes(x.submit))x.failed='unrecognized-cohort';
  return {continuing:true,work:g.stats,...x.failed&&{stop:x.failed}};
}
export function ground(x,proposal,g,options={}){
  const available=x.available.slice(),steps=[];
  let locations=x.locations?.slice()??available.map((_,i)=>i);
  const slots=proposal.slice(x.entered.length);
  if(!g.spend('links',slots.length*(2+x.symbols.length)))return;
  for(const v of slots){
    const a=options.fixedLocation?x.symbols:available;
    const i=a.indexOf(v);
    if(i<0)return;
    steps.push({d:6,p:x.source[options.fixedLocation?i:locations[i]].slice()});
    if(x.renewable===false){
      available.splice(i,1);
      if(x.reflow==='stationary')locations.splice(i,1);
      else if(x.reflow==='end')locations.shift();
      else locations.pop();
    }
    // The next menu must be observed before the second binding if
    // conservation of the resource is still undecided.
    if(x.renewable==null)return steps;
  }
  steps.push({d:x.submit});
  return steps;
}

export function construct(x,r,{cost,remaining},allows,g,options,why){
  if(!allows('allocation','localized')||!allows('availability','reanchor'))return;
  if(x.failed||remaining<=x.width-x.entered.length||cost.available<4){
    why.stop=x.failed??'limited-horizon';return;
  }
  if(!x.assignment){
    const plan=allocation(x,cost,g,options,remaining);
    why.search=plan;
    if(!plan.proposal){why.stop=plan.stop;return}
    x.assignment=plan;
  }else why.rechecked=true;
  const {proposal,forecast,unique,coupled,prefix}=x.assignment;
  // Pricing control only. Two consecutive probes at the same source
  // can share a question even if the second was not precommitted.
  // No choice is imported and each observation still costs a probe.
  const pooled=options.scopeOnly&&x.pendingScope;
  const shared=!!(prefix||pooled)&&!options.independentQueries;
  if(!unique&&(!cost.budget.probes||!shared&&!cost.budget.investigations)){why.stop='no-investigation-left';return}
  const steps=ground(x,proposal,g,options);
  if(!steps?.length||cost.available<3||!g.spend('formed',steps.length+x.entered.length+2,1))return;
  const k=x.entered.length,finish=k===x.width;
  const effect=finish?'check-correspondence':'attach-at-free-position';
  const forecastSource=x.available.filter(t=>t!==proposal[k]);
  const live=x.renewable===true?[x.available.slice()]:
    x.renewable===false?[forecastSource]:[x.available.slice(),forecastSource];
  const outcome=finish?{proposal,forecast:forecast??null,release:!!unique,...coupled&&{coupled}}:
    {entry:[...x.entered,proposal[k]],supplies:live};
  // With a unique completion a submission is a predicted terminal
  // action. If it fails we stop on the contradiction. No retry, no
  // information value and no new candidate can be claimed for free.
  const trial=(finish&&!unique)||x.renewable==null;
  const inquiry=trial&&!shared;
  const basis={id:r.id,operation:effect,remaining:r.law.missing,expected:outcome};
  x.projection={proposal,effect,finish,command:steps[0],outcome,trial,inquiry};
  why.planned={commands:steps.length,proposal,trial,inquiry,shared,...prefix&&{prefix},renewable:x.renewable??null,entry:k,expected:outcome};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[basis],
    done:[r.law.missing],earliest:steps.length,info:[{in:1,test:r.law.test}],
    ...trial&&{measurement:{after:1,before:2,signal:effect,affects:[],
      alternative:finish?'single-verdict':'consume-or-retain'}},
    exposure:trial?1:0,sideEffects:['consume','lose-trial'],terminal:finish,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||!click(command,p.command)||!cost.assess(0,2*x.width+x.symbols.length))return;
  return {owned:true,test:p.trial,inquiry:p.inquiry,command,view:{
    change:p.finish&&p.outcome.release?'credit':p.effect,expected:p.outcome,
    rival:p.finish?'no-local-evidence':'unchanged-entry'}};
}
export function reflect(x,before,after,t,cost,options={}){
  const g=generation(cost,'test-binding');
  const fail=(stop,actual)=>({work:g.stats,status:actual?'contradicted':'unmeasured',stop,...actual&&{actual}});
  const observed=panel(after,x,g),p=x.projection;
  if(!observed||!p)return fail('unmeasured-population');
  const {available,entered,display}=observed;
  if(!p.finish){
    const {entry,supplies}=t.view.expected;
    if(!g.spend('comparisons',x.width+supplies.length*x.symbols.length))return fail('comparison-limit');
    if(!same(entered,entry)||!supplies.some(v=>same(v,available)))
      return fail('unpredicted-binding',observed);
    const before=x.renewable??null;
    x.renewable=available.length===x.available.length;
    if(observed.reverse){
      x.slots=x.slots.toReversed();x.indicator=x.indicator.toReversed();
      x.report.witnesses=x.slots;
    }
    x.locations=observed.locations;
    x.reflow=x.locations.every((v,i)=>v===i)?'start':
      x.locations.every((v,i)=>v===x.source.length-x.locations.length+i)?'end':'stationary';
    x.available=available;x.entered=entered;
    return {work:g.stats,status:'confirmed',actual:observed,revision:{before,renewable:x.renewable}};
  }
  const proof=receipt(before,after,x,p.proposal,display,g);
  if(!proof||entered.length||!same(available,x.symbols))return fail('missing-recipient');
  const forecast=p.outcome.forecast;
  if(forecast&&!g.spend('comparisons',forecast.length*x.width))return fail('comparison-limit');
  const actual={...observed,...proof};
  const matched=!forecast||forecast.some(row=>{
    const marks=row.split('/');
    return proof.readings.every((v,i)=>v==null||marks[i]===v);
  });
  if(!matched||p.outcome.release)return fail('unexpected-assessment',actual);
  x.evidence.push({proposal:p.proposal.slice(),readings:proof.readings});
  x.report.readings=display.map(v=>Number(v!==x.unknown));
  x.pendingScope=!!(p.inquiry&&x.assignment.finalQuestion);
  const candidate=continuation(p.outcome.coupled,proof.readings,g);
  x.assignment=options.withdrawPair?undefined:candidate;
  x.entered=[];x.available=available;x.locations=observed.locations;
  x.previous=display.slice();
  return {work:g.stats,status:'confirmed',actual,revision:{received:x.evidence.length,
    ...candidate&&{continuation:structuredClone(candidate),withheld:!!options.withdrawPair}}};
}
