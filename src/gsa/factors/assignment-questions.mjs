// Glue between public measurements and a joint assignment. Keep
// internal nominations, proposed routes and outcome information out.
import {midpoint} from './scene.mjs';
import {opKey} from './effects.mjs';
import {ordinary} from './cohort-purpose.mjs';
import {chooseAssignment,assignmentCounts} from './meaning-assignment.mjs';

export function visibleDemand(q,s,left,tried,log){
  const stop=reason=>{if(log)log.reason=reason};
  if(!q.sources)return stop('sources');
  if(q.reusable?.size)return stop('reusable');
  if(q.controls.length!==q.first.active.length)return stop('inactive-at-start');
  const {active,values}=q.state(s);
  if(!values)return stop('unreadable');
  if(!active.length)return stop('empty');
  const samples=q.seen??[];
  const budget=Math.min(left,q.bound==null?Infinity:q.bound-q.first.active.length+active.length);
  if(budget<1)return stop('budget');
  const address=i=>({d:6,p:midpoint(q.controls[i].box)});
  return {problem:{active,values,samples,capacity:q.capacity,allowed:q.capacity.map(v=>[v]),left:budget,
    models:q.sources.map(({law,amounts})=>({law,amounts})),avoid:i=>tried(address(i))},address};
}

// Distinct ideas may advise the same gesture. When two projected goals
// disagree, neither takes authority solely because it was asked first.
export function concur(a,b){
  if(!a||!b)return a??b;
  if(opKey(a)!==opKey(b))return;
  return {...a,proof:{...a.proof,assignment:b.proof.assignment}};
}

export class MeaningAssignment{
  constructor(stats=assignmentCounts(),options={}){
    this.stats=stats;this.options=options;
  }
  interrupt(){this.pending=undefined}
  consider(views,s,menu,main,tried,actual,guarded,exhausted,left){
    const reason=!views?.length?'no-view':guarded?'guarded':!menu.includes(6)?'menu':
      !exhausted&&!ordinary(main)?'non-ordinary':views.length>4?'capacity':null;
    const audit=this.options.inspect&&(this.gate={
      entrance:reason??'open',views:views?.length??0,guarded:!!guarded,
      disjoint:views?.filter(q=>q.disjoint).length??0,probes:[],calls:0
    });
    if(reason&&reason!=='capacity')return;
    const m=this.stats;
    let candidate;
    // Respect incompatible parsings of the same surface.
    if(views.length>4){m.capacity++;return}
    for(const q of views){
      const record=audit&&{disjoint:!!q.disjoint};
      if(audit)audit.probes.push(record);
      const bindings=visibleDemand(q,s,left,tried,record);
      if(!bindings)continue;
      const {problem,address}=bindings;
      // Diagnostic relabelling is upstream of induction. Do not tell
      // the matcher what permutation was applied to the source alphabet.
      if(this.options.unbound&&this.options.reverse)
        problem.models=problem.models.map(h=>({...h,amounts:h.amounts.map(row=>row.toReversed())}));
      const {identity,joint,unbound}=this.options;
      const t=chooseAssignment(problem,{identity,joint,unbound:unbound||q.disjoint},m);
      if(audit){audit.calls++;record.reason=t?'candidate':'no-candidate'}
      if(!t)continue;
      const command=address(t.index),id=opKey(command);
      if(candidate&&candidate.id!==id){m.suspended++;return}
      candidate={t,command,id,q,problem};
    }
    if(!candidate)return;
    const {command,id,t,q,problem}=candidate;
    const prior=main&&opKey(actual(main.command,main));
    this.pending={id,q,t};
    if(!this.options.active||!exhausted&&id===prior)return;
    this.pending.issued=true;
    const assignment={goal:'satisfy all remaining conditions in one binding',
      rival:'a different reading, or conditions that need not all hold',
      ...q.disjoint&&{disjoint:true,priorExamples:problem.samples.length},
      prior,proposal:id,sites:problem.capacity.length,before:problem.values,allowed:problem.allowed,
      active:problem.active,cost:t.shortest,remaining:problem.left,conditional:t.conditional,
      supported:t.worlds-t.noCourse,worlds:t.worlds,contrast:t.contrast,
      choices:t.alternatives,forecast:t.forecasts,route:t.selected.commands};
    return {...command,proof:{assignment,alternatives:prior?[prior]:[],actions:[6]}};
  }
  observe(c,n,credit){
    const attempt=this.pending;
    this.pending=undefined;
    if(!attempt)return;
    const m=this.stats,{q,t,id,issued}=attempt;
    if(opKey(c)!==id){m.suspended++;return}
    if(issued)m.active++;
    if(credit){if(t.shortest===1)m.verified++;return}
    const after=n&&q.read(n);
    if(!after)return;
    if(q.disjoint){
      const got=t.predict(after);
      if(got!=null)this.options.signs[got?'predicted':'mismatched']++;
      if(got)m.learned++;
    }else if(t.forecasts.some(k=>k===after.join('/')))m.learned++;
  }
}
