// Couple a goal to several possible ways of changing the world. A
// constraint remains a hypothesis even when every local prediction fits.
// Each projection is assembled at run time from actual public readings.
import {midpoint} from './scene.mjs';
import {sameSequence as same} from './collections.mjs';
import {granular,interpret,mural,remaining} from './insets.mjs';
import {inferPeerIssue,peerCounts} from './peer-purpose.mjs';
import {ordinary} from './cohort-purpose.mjs';
import {different,evidence,learnScope,proposeInterventions,courses,estimates} from './interventions.mjs';
import {reviseIntervention} from './response-patterns.mjs';
import {obligations} from './scope-study.mjs';
import {opKey} from './effects.mjs';
import {verifyContinuation} from '../verified-continuation.ts';

export const obligationFields='started examples inherited regular guarded passive agreed overruled acted paid proposed plans simulated checked begun reconsidered changed shared wrong correct span failures unknown verified early completed insufficient invalid capped cycles lost transferred renewed diverted learned constructed reviews attempts avoided transitions'.split(' ');
export const obligationCounts=()=>Object.fromEntries(obligationFields.map(k=>[k,0]));
const limit=32,rounds=64;
const options={capacityLaws:true};
const access=(g,i)=>({d:6,p:g.positions[i]});
const stateKey=(values,i)=>values.join(',')+'@'+i;
const total=(s,d)=>obligations(s,d)?.wrong.length;
const update=(v,mask,next)=>{
  const state=v.slice();
  for(const j of mask){
    if(!next.has(v[j]))return;
    state[j]=next.get(v[j]);
  }
  return state;
};

export function letters(values,allowed,history){
  const next=new Map(),actual=new Set();
  const symbols=new Set([...values,...allowed.flatMap(x=>x??[])]);
  for(const [a,list]of history.successors){
    symbols.add(a);
    for(const b of list)symbols.add(b);
    if(list.size===1){next.set(a,list.values().next().value);actual.add(a)}
  }
  // A binary inversion is an economical rival while all observed
  // replacements involve only two values. Keep its status tentative.
  if(symbols.size===2)for(const a of symbols){
    if(!next.has(a)&&!history.successors.has(a))next.set(a,[...symbols].find(t=>t!==a));
  }
  return {next,actual};
}

// Check that every step is still compatible with the commitments, even
// where a previous edit made a different requirement temporarily false.
export function continuation(g,proposal,left,counts){
  const {values,allowed,history}=g;
  const {masks,path}=proposal;
  if(!path?.length||!masks||path.length>limit)return;
  const {next,actual}=letters(values,allowed,history);
  const projected=[],used=new Set();
  let conjectures=0;
  const simulation=verifyContinuation(values,path,left,(state,index)=>{
    if(counts)counts.transitions++;
    const scope=masks[index],k=stateKey(state,index);
    if(!scope?.length||used.has(k)||g.visited?.has(k))return;
    used.add(k);
    const known=history.specific.get(index);
    if(known&&!same(known,scope))return;
    if(!known||!scope.every(t=>actual.has(state[t])))conjectures++;
    const after=update(state,scope,next);
    if(after)projected.push(after);
    return after;
  },state=>total(state,allowed)===0,{satisfied:state=>obligations(state,allowed).held.length});
  if(!simulation)return;
  return {path,masks,projected,conjectures,spent:simulation.spent,
    restored:simulation.recovered.length,pending:simulation.pending.length};
}

// Both opening readers yield the same question for the action learner.
// Neither supplies a command nor a completion trace.
export function deriveIssue(s,prior,examples=true,metrics=obligationCounts()){
  if(examples){
    let count=0;
    for(const grid of granular(s)){
      if(!grid.miniatures.length||grid.miniatures.length>32||grid.carriers.size>128)continue;
      if(++count>8){metrics.capped++;break}
      const rule=interpret(grid,{},prior);
      if(!rule)continue;
      const projection=mural(s,grid,rule,options);
      if(!projection||!total(projection.values,projection.allowed))continue;
      const {allowed,values,sites,points,signals}=projection;
      const read=n=>remaining(n,sites);
      if(!same(read(s),values))continue;
      metrics.examples++;if(rule.transferred)metrics.inherited++;
      return {allowed,values,signals,points,positions:sites.map(midpoint),read,
        source:'examples',rule:rule.model,relation:{support:rule.rows.length,
          transferred:!!rule.transferred,direction:rule.model.direction}};
    }
  }
  const r=inferPeerIssue(s,peerCounts());
  if(!r)return;
  metrics.regular++;
  return {source:'peers',relation:r.operation,positions:r.sites,points:r.sites,
    values:r.values,allowed:r.desired.map(v=>[v]),read:n=>r.sites.map(p=>{
      const t=n.label(p);return t&&same(t.p,p)&&t.shape===r.shape?t.color:undefined;
    }),signals:r.sites.map((_,i)=>({variable:i,origin:i,linked:[],sign:'direct'}))};
}

const typical=(g,v)=>g.history.samples.some(t=>t.variable===v);
export function intervention(g,left,avoid,{revise=true,reuse=true,bypass=false}={},m=obligationCounts()){
  function feasible(i){return i!=null&&!avoid(access(g,i))&&!g.visited.has(stateKey(g.values,i))}
  let selected,proof;
  function inspect(plan){
    if(!plan||!feasible(plan.index))return;
    if(plan.path?.length>limit){m.capped++;return}
    if(!bypass){m.reviews++;m.attempts+=plan.path?.length??0}
    const predicted=bypass?undefined:continuation(g,plan,left,m);
    if(predicted){
      m.simulated+=predicted.spent;
      if(!proof||predicted.spent<proof.spent){
        selected=plan;proof=predicted;
      }
    }else if(!selected)selected=plan;
  }
  if(reuse&&!bypass&&g.suffix?.path.length){
    const t=g.suffix,i=t.path[0];
    m.checked++;
    inspect({...t,index:i,scope:t.masks[i],prediction:t.projected[0]});
    if(proof&&proof.projected.every((v,j)=>same(v,t.projected[j])))m.renewed++;
    else{selected=proof=undefined;m.lost++}
  }
  if(!proof){
    m.constructed++;
    const offered=proposeInterventions(g.values,g.allowed,g.signals,g.history,options);
    if(offered){
      if(!feasible(offered.index)&&offered.path.length>1){
        const j=offered.path.find(i=>feasible(i));
        if(j!=null)inspect({...offered,path:[j,...offered.path.filter(t=>t!==j)],
          index:j,scope:offered.masks[j],prediction:undefined});
      }else inspect(offered);
    }
    if(revise&&(g.conflict||!selected)&&g.values.length<=128){
      m.reconsidered++;
      const trial=reviseIntervention(g,g.history,Math.min(left,limit),true,options);
      if(trial&&feasible(trial.index)){
        if(!proof)selected=trial;
        inspect(trial);
      }
    }
  }
  if(proof&&g.suffix&&selected?.projected===g.suffix.projected)m.avoided++;
  if(!selected)return;
  const {index,scope}=selected;
  const prediction=proof?.projected[0]??selected.prediction??
    update(g.values,scope,letters(g.values,g.allowed,g.history).next);
  const revised=selected.revision;
  return {index,scope,op:courses(g.signals,options)[index],
    prediction,proof,command:access(g,index),revised:revised?.forms,
    tentative:!typical(g,index)||!prediction||prediction.some(x=>x==null)};
}

// Receiving an intervention by a different proposer is a second
// source of evidence. Do not give the original forecast credit for it.
export function observeAlternative(g,c,n){
  if(c.d!==6||!c.p||!n||g.history.samples.length>=rounds)return;
  const index=g.positions.findIndex(p=>same(p,c.p));
  if(index<0)return;
  const after=g.read(n);
  if(!after||after.some(x=>x==null)||after.length!==g.values.length)return;
  const before=g.values,op=courses(g.signals,options)[index];
  const observed=learnScope(g.history,op,index,before,after,g.history.samples.length);
  if(!observed)return;
  observed.context=before;
  g.visited.add(stateKey(before,index));
  g.suffix=undefined;
  if(!observed.kept.length)g.conflict=true;
  g.values=after;
  return {changed:observed.changed.length,remaining:total(after,g.allowed)};
}

// A protected decision rules out a nomination, not an observation.
// The auxiliary interpretation never receives the other plan, its
// intended effect or its result before making its own prediction.
export const witnessFields='windows opened watched received altered partial exact wrong lost closed exhausted available accepted used fromOther denied transferred'.split(' ');
export const witnessCounts=()=>Object.fromEntries(witnessFields.map(k=>[k,0]));
const initialize=g=>({...g,history:evidence(),visited:new Set()});
const validIssue=(g,s)=>{
  const values=g.read(s);
  return !!values&&same(values,g.values);
};
export class WitnessWindow{
  constructor(stats,carry){
    this.stats=stats;
    this.carry=carry;
  }
  inspect(s,prior,examples){
    if(this.examined)return;
    this.examined=true;
    this.stats.windows++;
    const reading=deriveIssue(s,prior,examples);
    if(!reading||reading.values.length>128)return;
    this.stats.opened++;
    this.issue=initialize(reading);
  }
  project(s,c){
    const g=this.issue,m=this.stats;
    this.pending=undefined;
    if(!g)return;
    if(g.history.samples.length>=rounds){m.exhausted++;this.issue=undefined;return}
    if(c.d!==6||!c.p||!validIssue(g,s))return;
    const i=g.positions.findIndex(p=>same(p,c.p));
    if(i<0)return;
    const op=courses(g.signals,options)[i];
    const choices=estimates(op,i,g.history,options);
    const forecast=choices.length===1?update(g.values,choices[0],letters(g.values,g.allowed,g.history).next):undefined;
    m.watched++;
    if(!forecast)m.partial++;
    this.pending={id:opKey(c),forecast};
  }
  observe(c,n,credit){
    const g=this.issue,p=this.pending,m=this.stats;
    this.pending=undefined;
    if(!g)return;
    if(credit){m.closed++;this.issue=undefined;return}
    if(!p||p.id!==opKey(c)||!n){m.lost++;this.issue=undefined;return}
    const participation=observeAlternative(g,c,n);
    if(!participation){m.lost++;this.issue=undefined;return}
    m.received++;
    if(p.forecast)m[same(g.values,p.forecast)?'exact':'wrong']++;
    if(participation.changed)m.altered++;
    if(!participation.remaining){m.closed++;this.issue=undefined}
  }
  take(s){
    const g=this.issue,m=this.stats;
    this.issue=this.pending=undefined;
    if(!g?.history.samples.length)return;
    if(!validIssue(g,s)){m.lost++;return}
    m.available++;
    if(!this.carry){m.denied++;return}
    m.accepted++;
    g.priorObservations=g.history.samples.length;
    m.transferred+=g.priorObservations;
    return g;
  }
}

// Diagnostic only. Execute the pre-existing nomination gate after a
// fixed number of non-host commands, irrespective of effects or success.
export function proposalWindow(settings,elapsed){
  if(!settings.withholdProposal||!settings.initialProposal)return settings;
  const allowance=settings.longerWindow?2:1;
  return elapsed<allowance?{...settings,withholdProposal:undefined}:settings;
}

export class RelationalPurpose{
  constructor(stats=obligationCounts(),options={}){
    this.stats=stats;this.options=options;
    this.interrupt();
  }
  interrupt(){
    this.considered=false;
    this.issue=this.pending=undefined;
    if(this.options.witness)this.window=new WitnessWindow(this.options.witness,this.options.carry);
  }
  consider(s,menu,main,tried,actual,guarded,exhausted,left){
    const m=this.stats;
    if(!menu.includes(6)||left<1)return;
    if(guarded||!exhausted&&!ordinary(main)){
      m.guarded++;
      if(!this.considered)this.window?.inspect(s,this.prior,this.options.examples);
      return;
    }
    if(!this.considered){
      this.considered=true;
      const prior=this.window?.take(s);
      const g=prior??deriveIssue(s,this.prior,this.options.examples,m);
      if(!g)return;
      this.issue=prior??initialize(g);
      m.started++;
    }
    const g=this.issue;
    if(!g)return;
    if(g.history.samples.length>=rounds){m.capped++;this.issue=undefined;return}
    const act=intervention(g,left,tried,this.options,m);
    if(!act){m.cycles++;this.issue=undefined;return}
    const {index,command,proof,prediction,scope}=act;
    const id=opKey(command),prior=main&&opKey(actual(main.command,main));
    const record={goal:'satisfy the joint conditions',source:g.source,relation:g.relation,
      prior,focus:command.p,remaining:total(g.values,g.allowed),expected:scope.map(i=>prediction?.[i]??null),
      competitor:'a different set of changes or an unnecessary goal',
      scope,uncertain:act.tentative,earlier:g.history.samples.length,revised:act.revised,
      ...g.priorObservations&&{priorObservations:g.priorObservations},
      ...proof&&{cost:proof.spent,forecast:proof.path,conjectures:proof.conjectures,
        restored:proof.restored,pending:proof.pending}};
    m.proposed++;
    if(proof)m.plans++;
    this.pending={id,act};
    if(id===prior&&!exhausted){m.agreed++;return}
    if(!this.options.active){m.passive++;return}
    this.pending.issued=true;
    return {...command,proof:{cohort:record,alternatives:prior?[prior]:[],actions:[6]}};
  }
  observe(s,c,n,credit){
    this.window?.observe(c,n,credit);
    const p=this.pending,g=this.issue,m=this.stats;
    this.pending=undefined;
    if(!p||opKey(c)!==p.id){
      if(p?.issued)m.overruled++;
      if(g&&n&&!credit&&this.options.listen){
        m.diverted++;
        const other=observeAlternative(g,c,n);
        if(other){
          m.learned++;
          if(!other.remaining){m.insufficient++;this.issue=undefined}
          return;
        }
      }
      if(g){m.lost++;this.issue=undefined}
      if(credit||!n)this.interrupt();
      return;
    }
    const {index,scope,prediction,op,proof,tentative}=p.act;
    if(p.issued){
      m.acted++;
      if(g.priorObservations){
        this.options.witness.fromOther++;
        if(!g.counted){g.counted=true;this.options.witness.used++}
      }
    }
    m.paid++;
    if(tentative)m.unknown++;
    if(!g.history.samples.length)m.begun++;
    if(credit){
      const closing=proof?.spent===1||prediction&&total(prediction,g.allowed)===0;
      if(closing)m.completed++;else m.early++;
      // A credit is evidence for testing the same abstract reading on
      // the next occasion, not a label on its hidden terminal pixels.
      if(g.rule&&g.history.samples.length&&total(g.values,g.allowed)<=scope.length){
        const {program,direction,domain}=g.rule;
        this.prior={program,direction,domain};
        m.transferred++;
      }
      this.interrupt();return;
    }
    const after=n&&g.read(n);
    if(!after||after.some(x=>x==null)){
      m.invalid++;this.issue=undefined;return;
    }
    const before=g.values,changed=different(before,after);
    g.visited.add(stateKey(before,index));
    if(changed.length)m.changed++;else m.failures++;
    if(changed.length>1)m.shared++;
    const exact=same(changed,scope);
    if(exact)m.span++;
    else g.conflict=true;
    const check=prediction&&!prediction.some(x=>x==null);
    if(check){
      if(same(after,prediction))m.correct++;
      else m.wrong++;
    }
    const result=learnScope(g.history,op,index,before,after,g.history.samples.length);
    if(result)result.context=before;
    g.values=after;
    g.suffix=undefined;
    if(total(after,g.allowed)===0){
      m.insufficient++;
      if(g.rule)this.prior=undefined;
      this.issue=undefined;return;
    }
    if(!this.options.revise&&!exact){this.issue=undefined;return}
    if(proof&&this.options.reuse&&proof.spent>1){
      if(same(after,proof.projected[0])){
        g.suffix={path:proof.path.slice(1),masks:proof.masks,projected:proof.projected.slice(1)};
        m.verified++;
      }else m.lost++;
    }
  }
}
