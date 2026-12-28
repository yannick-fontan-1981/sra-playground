// Compile competing visual descriptions into the same finite resource
// problem. Positions are variables. A goal is a relation to satisfy for
// every resource. Search has no access to the screen, layout or gestures.
import {Precedents} from './preceding-effects.mjs';
import {demands,recovery,obligations,rememberCosts,stagedCosts,stagedOrder} from './collective-goals.mjs';
import {costGoal,uniform,alternatives,reconsider} from './search.mjs';
import {relocate} from './relocation.mjs';
import {Alternatives,information,entailed,jointLaw} from './contexts.mjs';

export function complete(spec,places){
  return places.every((items,j)=>items.every(i=>spec.items[i].where.includes(j)));
}
export function eligible(spec,places,i,j){
  return !!transfer(spec,places,i,j);
}
export function station(spec,j){
  return {limit:spec.capacity[j],
    allowed:i=>!spec.items[i].admissible||spec.items[i].admissible.includes(j),
    top:(base,item)=>spec.precedence?.[base]?.includes(item)};
}
export function transfer(spec,places,i,j){
  return relocate(places,[[i,j]],k=>station(spec,k));
}
export const identity=p=>p.map(a=>a.join(',')).join('/');
// A member that is already well placed but covers a necessary
// departure must leave and return (or use another allowed home).
// Any other member above that departure must also be lifted once.
// Thus each unsettled state has a positive, admissible lower bound.
export function lifting(spec,places){
  let work=0;
  for(const [j,v] of places.entries()){
    let trapped=false;
    for(const i of v){
      const goal=spec.items[i].where;
      if(!goal.includes(j)){trapped=true;work++}
      else if(trapped)work+=goal.length===1?2:1;
    }
  }
  return work;
}
export function compose(spec,places,remaining,focus,blocked=new Set(),limit=2200,permit,bound){
  if(complete(spec,places))return {moves:[],cost:0,expanded:0,cut:false};
  const budget=Math.floor((remaining+Number(focus!=null))/2);
  const unsettled=places.reduce((n,x,k)=>n+x.filter(i=>!spec.items[i].where.includes(k)).length,0);
  if(unsettled>budget)return;
  const operations=[];
  for(let i=0;i<places.length;i++)for(let j=0;j<places.length;j++){
    if(i===j||!spec.capacity[j]||!places[i].length&&!spec.capacity[i])continue;
    if(!spec.items.some(t=>!t.admissible||t.admissible.includes(j)))continue;
    operations.push({command:[i,j],project:p=>{
      if(permit&&!permit())return;
      const state=transfer(spec,p,i,j);
      if(state)return {state,cost:1};
    }});
  }
  let done=false;
  const goal=costGoal(p=>complete(spec,p)&&(done=true),{worth:1});
  const trial=alternatives(places,operations,[goal],{
    identify:identity,remaining:budget,limit,
    ...(bound&&{estimate:s=>bound(spec,s),complete:()=>done}),
    avoid:op=>focus!=null&&op.command[0]!==focus||blocked.has(op.command.join('/'))
  });
  const first=trial.paths[0];
  if(!first)return;
  const moves=first.path.map(t=>t.command);
  return {moves,cost:2*moves.length-Number(focus!=null),expanded:trial.expanded,cut:trial.cut};
}
// Plan in the quotient induced by the objective. Occupants which are
// irrelevant to the current contract still constrain learned dynamics.
// Interchangeability is licensed only *within* a role.
export function positions(values,roles){
  return roles.map(r=>values.flatMap((x,i)=>x===r.value?[i]:[]));
}
export function permutePlaces(places,p){
  return places.map(list=>list.map(i=>p[i]).sort((a,b)=>a-b));
}
// A phase is part of the simulated state. Identical placements at two
// different phases need not have the same successors. A command may only
// use evidence from the phase in which the projection invokes it.
export function arrange(initial,operators,target,remaining,avoid,limit=18000,period=1,suffix,forecast){
  const goal=identity(target);
  if(identity(initial)===goal||!operators.length)return;
  if(forecast?.quote(initial)?.bound>remaining)return;
  const moves=operators.map(op=>({command:op,project:s=>{
    if(op.when!=null&&op.when!==s.phase)return;
    const places=permutePlaces(s.places,op.p);
    return {state:{places,phase:op.next??(s.phase+1)%period},risk:op.risk??0};
  }}));
  const holds=s=>identity(s.places)===goal;
  const contract=costGoal(holds,{worth:1,risk:1});
  const trial=alternatives({places:initial,phase:0},moves,[contract],{
    identify:s=>s.phase+'@'+identity(s.places),remaining,limit,
    avoid:t=>avoid?.(t.command),complete:holds,
    estimate:forecast?s=>forecast.quote(s.places,forecast.contexts?s.phase:0)?.bound??0:uniform});
  const check=suffix?.length?reconsider(trial,{places:initial,phase:0},moves,contract,suffix,
    {remaining,avoid:t=>avoid?.(t.command),key:op=>opKey(op.command)}):undefined;
  const path=trial.paths[0]?.path;
  if(path)for(const t of path)t.edge.state=t.edge.state.places;
  return path&&{path,expanded:trial.expanded,cut:trial.cut,...check&&{check}};
}
// The role bindings are separable from both the evidence for a
// permutation and the procedure used to plan a simultaneous placement.
import {cells,readSites,study,geometry,preferred,displace,inverse,same,shifts,partition,propose} from './permutation.mjs';
import {assemblies,preserves} from './alignment.mjs';
import {key,taxicab,locus} from './scene.mjs';
import {opKey} from './effects.mjs';

function objectives(s,g,options){
  if(!options.orientGoals||options.noConsilience||options.noRings)return [];
  const where=new Map(g.points.map((p,i)=>[key(p),i])),roles=[];
  for(const group of assemblies(s,options)){
    if(!group.measured||group.stock[0].shape!==g.shape)continue;
    const goal=group.marks.map(m=>where.get(key(m.center)));
    if(goal.some(i=>i==null)||group.stock.length!==g.members.filter(t=>t.color===group.color).length)continue;
    roles.push({value:group.color,target:goal.sort((a,b)=>a-b),supports:group.marks});
  }
  if(!roles.length||roles.some(t=>roles.filter(z=>z.value===t.value).length>1))return [];
  return roles;
}
function mirrored(t,u){
  if(!u||t===u||t.a!==u.a||t.b!==u.b||t.area!==u.area)return false;
  const along=[t.y===u.y,t.x===u.x];
  if(!along.some(Boolean))return false;
  const cells=new Set(u.mask.map(key));
  return t.mask.every(([x,y])=>cells.has(key([along[0]?t.a-1-x:x,along[1]?t.b-1-y:y])));
}
function pair(t,choices){
  const eligible=choices.filter(z=>mirrored(t,z));
  const best=Math.min(...eligible.map(z=>taxicab(z.p,t.p)));
  const near=eligible.filter(z=>taxicab(z.p,t.p)===best);
  if(near.length===1)return near[0];
}
const input=t=>t.action??{d:6,p:t.point};
function tools(s,g,roles,options){
  if(!roles.length)return [];
  const evidence=new Set(roles.flatMap(r=>r.supports.flatMap(t=>t.parts)));
  const foreign=s.objects.filter(t=>t.margin>0&&!evidence.has(t)&&t.shape!==g.shape&&
    t.area>g.members[0].area&&s.label(t.point)===t&&
    (!options.enclosures||!roles.some(r=>r.supports.some(m=>m.reflection&&key(m.center)===key([t.x+t.r,t.y+t.s])))))
    .map(t=>({...t}));
  for(const t of foreign){
    const other=pair(t,foreign);
    if(other&&pair(other,foreign)===t)t.otherControl=other;
  }
  return foreign;
}
function bestFor(t,r,board,options={}){
  let history=r.history,models=r.models;
  if(!options.noPooling&&models.length&&history.length){
    const related=board.controls.filter(u=>t.signature!==u.signature&&(u.kind===t.kind||
      !options.noOpposite&&t.otherControl===u));
    const proposals=[];
    for(const u of related){
      const other=board.table.get(opKey(input(u)));
      if(!other?.models.length)continue;
      const observations=t.otherControl===u?other.history.map(a=>({before:a.after,after:a.before})):other.history;
      proposals.push(...observations);
    }
    if(proposals.length&&partition(history.concat(proposals))){
      history=history.concat(proposals);
      models=propose(board.geo,history);
    }
  }
  const id=opKey(input(t)),combined=board.links?.histories.get(id);
  let link;
  if(combined&&combined.length>history.length){
    history=combined;
    models=propose(board.geo,history);
    link=board.links.records.get(id);
  }
  const explain=list=>link?list.map(m=>({...m,link})):list;
  if(!options.noShift&&models.length){
    const solutions=shifts(board.geo,history);
    if(solutions.length===1)return explain(solutions);
  }
  // The preference was learned under a stationary hypothesis. A local
  // contradiction removes its authority to break ties, not the examples.
  if(options.suspendRanking&&board.context?.dispute)return explain(models);
  return explain(preferred(models,board.prior,options.poolReasons));
}
function argumentsFor(register,options){
  const known=[];
  for(const t of register.controls){
    const command=input(t),k=opKey(command),r=register.table.get(k);
    if(r){
      const list=bestFor(t,r,register,options);
      if(list.length===1)known.push({command,p:list[0].p,risk:.15/r.history.length,method:list[0].because,link:list[0].link});
    }else if(t.otherControl&&!options.noOpposite){
      const q=register.table.get(opKey(input(t.otherControl)));
      if(!q)continue;
      const list=bestFor(t.otherControl,q,register,options);
      if(list.length===1)known.push({command,p:inverse(list[0].p),risk:.25,guessed:true,method:list[0].because,link:list[0].link});
    }
  }
  return known;
}
function conditional(register,before,options){
  const clock=register.context,model=clock?.conditional;
  if(!model||options.noContextPlan)return;
  const {period}=model,candidates=[],tested=new Set();
  const seen=new Set();
  for(const t of register.controls){
    const command=input(t),id=opKey(command);
    if(seen.has(id))continue;
    seen.add(id);
    for(let step=0;step<period;step++){
      const state=(clock.at+step)%period;
      const samples=model.tables[state].get(id);
      if(!samples?.length)continue;
      if(!step)tested.add(id);
      if(!samples.some(h=>!same(h.before,h.after)))continue;
      const witnesses=propose(register.geo,samples);
      const list=options.suspendRanking?witnesses:preferred(witnesses,register.prior,options.poolReasons);
      if(list.length!==1)continue;
      candidates.push({command,p:list[0].p,when:step,risk:.15/samples.length,
        method:['conditioned',...list[0].because],support:samples.length,state,
        determined:!step&&entailed(samples,before)});
    }
  }
  return {period,candidates,tested};
}
export class Permutations{
  constructor(s,prior,options={},continuity={}){
    this.options=options;
    this.archive=continuity;
    this.familiar=options.demonstratedChange&&!options.noFamiliarity&&
      (continuity.support??0)>(continuity.against??0);
    this.fields=cells(s).map(g=>{
      const roles=objectives(s,g,options);
      const initial=roles.length&&options.jointTests?readSites(g,s):undefined;
      return {g,roles,prior,controls:tools(s,g,roles,options),table:new Map(),
        ...initial&&{opening:{host:'reset',ref:s.observation,state:positions(initial,roles)}},
        ...options.eventLaws&&roles.length&&!options.noContexts&&{precedents:new Precedents()},
        context:options.conditionalEffects?new Alternatives(options):undefined};
    });
  }
  restore(kind,exact,reconsider){
    this.reconsider=exact?reconsider:undefined;
    for(const f of this.fields){
      f.context?.restore(kind,exact);f.precedents?.restore(kind,exact);f.suffix=undefined;f.probe=undefined}
  }
  observe(c,s,n,plan,ref,counts){
    if(plan?.movement?.depth&&counts)counts.selected++;
    if(!n)return;
    // Evaluate only predictions that could actually have been announced
    // before the new image. No post-hoc choice among compatible models.
    const announced=this.options.demonstratedChange&&!this.options.noFamiliarity?
      predictions(this,s,c,plan):[];
    for(const f of this.fields){
      f.probe=undefined;
      const before=readSites(f.g,s),after=readSites(f.g,n);
      if(counts&&plan?.movement?.depth&&plan.movement.f===f&&after&&before){
        if(!same(after,plan.movement.projected))counts.unexpected++;
        else counts[same(after,before)?'stable':'changed']++;
      }
      if(this.options.resimulate){
        const move=plan?.movement;
        f.suffix=move?.f===f&&move.path?.length>1&&after&&same(after,move.projected)?
          move.path.slice(1).map(t=>({command:t.command.command})):undefined;
      }
      if(this.options.noDistributionSharing&&plan?.movement?.f!==f)continue;
      const name=opKey(c);
      if(f.context){
        const active=!f.roles.length||!c.p||f.controls.some(t=>name===opKey(input(t)))||
          (before&&after&&!same(before,after));
        f.context.tick(name,before,after,active);
        f.precedents?.record(name,before,after,active);
      }
      if(!before||!after)continue;
      if(this.options.noIntersection)f.table.delete(name);
      const result=study(f.table,name,f.geo??=geometry(f.g.points),before,after);
      if(result.change&&f.roles.length&&f.roles.some(t=>before.some((v,i)=>
        v!==after[i]&&(v===t.value||after[i]===t.value)))){
        if(this.options.jointTests&&(!plan?.movement?.op||plan.movement.f!==f))
          f.probe={host:'undo',ref:ref??s.observation,state:positions(before,f.roles)};
        const prior=announced.find(t=>t.g===f.g);
        if(prior){
          const field=same(prior.proof.value,after)?'support':'against';
          this.archive[field]=(this.archive[field]??0)+1;
        }
      }
    }
  }
  offer(e,s,menu,left,plans){
    const resume=this.reconsider;
    this.reconsider=undefined;
    if(!menu.includes(6)&&!this.options.generalChannels||this.options.noArrange)return;
    for(const f of this.fields){
      if(this.options.generalChannels&&f.roles.length){
        for(const d of menu)if(d!==6&&!f.controls.some(t=>t.action?.d===d)){
          const k=opKey({d});
          f.controls.push({action:{d},signature:k,kind:k});
        }
      }
      if(!f.roles.length||!f.controls.length||f.roles.some(r=>r.supports.some(m=>!preserves(m,s))))continue;
      const before=readSites(f.g,s);
      if(!before)continue;
      const current=positions(before,f.roles),target=f.roles.map(r=>r.target);
      if(current.some((v,i)=>v.length!==target[i].length)||identity(current)===identity(target))continue;
      const periodic=conditional(f,before,this.options);
      const byEvent=!periodic&&f.precedents&&f.context?.dispute&&!this.options.noContextPlan?
        f.precedents.predict(new Map(f.controls.map(t=>[opKey(input(t)),input(t)]))):undefined;
      const schedule=periodic??byEvent;
      if(e.precursors&&f.precedents){
        e.precursors.evaluated++;
        if(byEvent)e.precursors.inferred++;
      }
      f.links=!schedule&&this.options.referenceSharing?
        jointLaw(f.table,f.controls.map(t=>opKey(input(t))),f.context,this.options):undefined;
      const candidates=schedule?.candidates??argumentsFor(f,this.options);
      const ready=t=>t?.action?menu.includes(t.action.d):t&&menu.includes(6)&&s.label(t.point)?.signature===t.signature;
      const controls=this.options.generalChannels?f.controls.filter(ready).length:f.controls.length;
      const legal=candidates.filter(t=>ready(f.controls.find(a=>opKey(input(a))===opKey(t.command))));
      // An exploratory command can become the first step of a newly
      // justified plan. Grant just that one exception after exact
      // restoration, only if its learned permutation is still usable.
      const retry=resume&&identity(resume.state)===identity(current)&&
        legal.find(t=>!t.guessed&&opKey(t.command)===opKey(resume.commands[0]));
      const tried=op=>op!==retry&&e.tried.has(opKey(op.command));
      const costs=this.options.pairCosts?
        (byEvent?stagedCosts(legal,target,byEvent.states.length):
          this.options.reuseCosts?rememberCosts(f,legal,target):obligations(legal,target)):undefined;
      const answer=arrange(current,legal,target,left,tried,18000,schedule?.period,f.suffix,costs);
      const comparison=this.options.jointTests&&!schedule&&f.probe&&legal.length&&left>=2?
        recovery(current,target,legal,answer,[f.probe,f.opening],left,arrange):undefined;
      const idle=f.controls.filter(t=>!(schedule?.tested??f.table).has(opKey(input(t)))&&!e.tried.has(opKey(input(t)))&&ready(t));
      const fresh=idle.filter(t=>schedule||!t.otherControl||!f.table.has(opKey(input(t.otherControl))));
      let uncovered=fresh.length?fresh:idle;
      const estimates=new Map();
      if(!answer&&!uncovered.length&&this.options.informative&&f.context){
        const model=f.context.conditional,cap=information([],before);
        const table=model?.tables[f.context.at%model.period];
        for(const t of f.controls){
          if(!ready(t)||e.tried.has(opKey(input(t))))continue;
          const k=opKey(input(t));
          const history=table?table.get(k):f.links?.histories.get(k)??f.table.get(k)?.history;
          if(!history?.length||!history.some(a=>!same(a.before,a.after)))continue;
          const gain=information(history,before);
          if(gain>0)estimates.set(t,gain/cap);
        }
        uncovered=[...estimates.keys()];
      }
      const prior=this.options.probeByRole&&!f.table.size&&uncovered.length&&
        uncovered.every(t=>!t.action&&t.ranks?.addressed>.5);
      if(answer){
        const {path}=answer,op=path[0].command;
        const action=op.command;
        const contract=this.options.jointTests?demands(current,target,path.map(t=>t.command),legal):undefined;
        if(this.options.jointTests&&!contract)continue;
        if(byEvent){
          const order=stagedOrder(current,target,path.map(t=>t.command),legal);
          if(!order)continue;
          if(contract){
            // The old exchange check swaps fixed permutations. In this
            // context a swapped control can express another permutation.
            delete contract.exchanges;
            contract.order=order;
            const bound=costs?.quote(current);
            if(bound?.dual&&path.length>1){
              const together=stagedCosts(legal,target,byEvent.states.length,{locked:true})?.quote(current);
              if(together)contract.locked={possible:together.bound!==Infinity,
                minimum:together.bound===Infinity?null:together.bound};
            }
          }
          if(e.precursors)e.precursors.plans++;
        }
        if(costs&&contract){
          const {quote,...scale}=costs;
          contract.estimate={...scale,...quote(current)};
        }
        const evidence=path.reduce((n,t)=>n+1-t.command.risk,0)/path.length;
        const joint=Math.min(1,target.flat().length/2);
        plans.push({command:action,terms:action.p?[locus(s,action.p)]:[],relation:'redistribution',utility:1+joint+evidence,
          route:path.map(t=>t.command.command.p??t.command.command.d),
          movement:{f,path,op,controls,contract,comparison,check:answer.check,depth:byEvent?.depth,period:schedule?.period,projected:displace(before,op.p),before,current,target,expanded:answer.expanded}});
      }else if(!this.options.noDiscovery&&(!this.options.demonstratedChange||prior||this.familiar||
        [...f.table.values()].some(record=>record.models.length)))for(const t of uncovered){
        const p=plans.find(a=>opKey(a.command)===opKey(input(t))&&
          (t.action?['response','activation'].includes(a.relation):a.relation==='responseTo'));
        if(!p)continue;
        p.utility+=estimates.has(t)?1.5*estimates.get(t):1.5;
        p.movement={f,before,current,target,controls,comparison,testing:true,...estimates.has(t)&&{information:estimates.get(t)},
          ...this.options.demonstratedChange&&{evidence:prior?'role':this.familiar?'prior':'local'}};
      }
    }
  }
}
// Forecast the distribution even when another reason selected the input.
// An erased site is not a successful permutation. A level change only
// bears on sufficiency of the stated preconditions.
export function predictions(memory,s,c,plan){
  const readings=[];
  for(const [id,f]of memory.fields.entries()){
    if(memory.options.noDistributionSharing&&plan?.movement?.f!==f)continue;
    const chosen=plan?.movement?.f===f?plan.movement.op:undefined;
    const law=f.table.get(opKey(c));
    if(!chosen&&!law?.models.length&&!f.context)continue;
    const before=readSites(f.g,s);
    if(!before)continue;
    const contextual=!chosen&&f.context&&f.geo&&f.context.transform(f.geo,opKey(c),before,f.prior);
    const programs=chosen?[chosen]:contextual?.result?[contextual.result]:
      preferred(law?.models??[],f.prior,memory.options.poolReasons);
    const images=programs.map(t=>displace(before,t.p));
    if(!images.length||!images.every(t=>same(t,images[0])))continue;
    const common={id,value:images[0],guessed:!!chosen?.guessed,
      ...contextual?.period&&{period:contextual.period,phase:contextual.state},
      ...contextual?.result?.role&&{relative:contextual.result.role},
      ...chosen?.state!=null&&{period:plan.movement.period,phase:chosen.state,determined:chosen.determined},
      ...chosen?.link&&{link:chosen.link},
      ...chosen?.history&&{previous:chosen.history},
      support:chosen?.link?.support??chosen?.support??contextual?.support??law?.history.length??0,refutations:law?.failures??0,
      methods:programs.flatMap(t=>t.because??t.method),options:law?.models.length??0};
    readings.push({g:f.g,proof:common});
  }
  return readings;
}
export function distributionProof(z){
  if(!z)return;
  const {f,path,testing,before,current,target,expanded}=z;
  const base={places:f.g.points,values:before,stock:current,target,
    ...z.contract&&{contract:z.contract},...z.comparison&&{recovery:z.comparison},
    marks:f.roles.map(r=>r.supports.map(m=>m.center)),controls:z.controls??f.controls.length};
  if(testing)return {...base,trial:true,...z.evidence&&{evidence:z.evidence},
    ...z.information&&{information:z.information}};
  return {...base,expanded,trial:false,...z.check&&{check:z.check},...z.period&&{period:z.period,phases:path.map(t=>t.command.state)},arrivals:path.map(t=>t.edge.state),
    ...z.depth&&{history:{depth:z.depth,previous:path.map(t=>t.command.history),
      unchanged:path.map(t=>t.command.still)}},
    ...path.some(t=>t.command.link)&&{links:path.map(t=>t.command.link??null)},
    inputs:path.map(t=>t.command.command),assumed:path.map(t=>!!t.command.guessed),
    final:path.length===1};
}
export function bindDistribution(memory,s,plan,ask,facts,projection=ask){
  const readings=predictions(memory,s,plan.command,plan);
  for(const {g,proof}of readings){
    const request=plan.movement?.f?.g===g?projection:ask;
    request('redistributed',null,true,
      'the next visible allocation will contradict the projected permutation',
      n=>{const v=readSites(g,n.raw??n);return !!v&&same(v,proof.value)},undefined,proof);
  }
  const z=plan.movement;
  if(z?.path?.length===1){
    ask('jointPlacement',null,true,'the simultaneous alignment is insufficient or the transition differs',()=>false);
    facts.at(-1).credit=true;
  }
  return distributionProof(z);
}
