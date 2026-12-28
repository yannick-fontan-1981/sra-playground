// A field can keep its objective even after the predicted mechanism has
// failed. Compare co-responses including unchanged addresses. A boundary
// censors a relation only where there was no address to observe.
import {distinct,encoded,sameSequence} from './collections.mjs';
import {partitionBy} from './opportunity.mjs';
import {phaseScopes} from './phase-classes.mjs';
import {firstGoal,costGoal,reconsider} from './search.mjs';
import {recurrence,trim} from './cyclic-controls.mjs';
import {obligations} from './scope-study.mjs';
import {courses,togglePlan} from './interventions.mjs';

const relations={
  incidence:(x,y)=>Number(x!==0)+Number(y!==0),
  axes:(x,y)=>[!x,!y],
  direction:(x,y)=>[Math.sign(x),Math.sign(y)],
  steps:(x,y)=>Math.abs(x)+Math.abs(y),
  box:(x,y)=>Math.max(Math.abs(x),Math.abs(y)),
  orbit:(x,y)=>[Math.min(Math.abs(x),Math.abs(y)),Math.max(Math.abs(x),Math.abs(y))],
  reflections:(x,y)=>[Math.abs(x),Math.abs(y)],
  offset:(x,y)=>[x,y]
};
function relative(points,classify){
  return (i,j)=>encoded(classify(points[j][0]-points[i][0],points[j][1]-points[i][1]));
}

// Collect positive and negative pairs for each equivalence relation.
// A previously unobserved offset is an open question, never a negative
// training example. Equal predictions count once, independent of how
// many descriptions generated them.
export function scopeFamilies(points,samples,options={}){
  if(!points?.length||!samples.length||new Set(points.map(encoded)).size!==points.length)return [];
  const outcomes=new Map();
  for(const [name,kind]of Object.entries(relations)){
    const label=relative(points,kind);
    const votes=new Map();
    let conflict=false;
    for(const {variable:i,changed}of samples){
      const hit=new Set(changed);
      for(const j of points.keys()){
        const key=label(i,j);
        if(votes.has(key)&&votes.get(key)!==hit.has(j)){conflict=true;break}
        votes.set(key,hit.has(j));
      }
      if(conflict)break;
    }
    if(conflict)continue;
    const censored=[];
    const masks=points.map((_,i)=>{
      let open=0;
      const selected=[];
      for(const j of points.keys()){
        const effect=votes.get(label(i,j));
        if(effect==null)open++;
        if(effect)selected.push(j);
      }
      censored.push(open);
      return selected;
    });
    const id=encoded(masks);
    const item=outcomes.get(id);
    if(item){
      item.forms.push(name);
      item.unseen=item.unseen.map((n,i)=>Math.max(n,censored[i]));
      item.censored=item.censored.map((n,i)=>Math.min(n,censored[i]));
    }else outcomes.set(id,{masks,censored,unseen:censored,forms:[name]});
  }
  if(options.phaseLaws){
    for(const {masks,operation} of phaseScopes(points,samples,options)){
      const key=encoded(masks),existing=outcomes.get(key);
      const form='phase-'+operation.drift.join('-')+'-'+operation.period;
      if(existing){
        existing.forms.push(form);
        existing.censored=points.map(()=>0);
      }else{
        const zeros=points.map(()=>0);
        outcomes.set(key,{masks,censored:zeros,unseen:zeros,forms:[form]});
      }
    }
  }
  return [...outcomes.values()];
}

const satisfies=(values,allowed)=>values.every((v,i)=>!allowed[i]||allowed[i].includes(v));
function evolve(values,scope,next){
  const z=values.slice();
  for(const i of scope)z[i]=next.get(z[i])??null;
  return z;
}
// A value only evolves on commands whose support contains its site.
// Under this hypothesis the effects commute. Every successful suffix
// must include some command addressing each unsatisfied position, even
// when it must break an already established condition in the process.
export function valueDistance(value,targets,next){
  if(targets==null)return 0;
  const visited=new Set();
  while(!targets.includes(value)){
    if(visited.has(value))return Infinity;
    if(!next.has(value))return;
    visited.add(value);
    value=next.get(value);
  }
  return visited.size;
}
export function shortenCycles(path,masks,values,next,seen=new Set()){
  // Only applicable to commuting, unconditional powers of the same
  // transition. Retain transients and use a common return for all sites.
  const cycles=new Map();
  const project=v=>{
    if(!cycles.has(v))cycles.set(v,recurrence(v,x=>next.has(x)?{next:next.get(x)}:undefined));
    return cycles.get(v);
  };
  let answer=path;
  for(const i of distinct(path)){
    const n=answer.filter(k=>k===i).length;
    if(n<2)continue;
    const cut=trim(masks[i].map(j=>project(values[j])),n);
    if(!cut?.removed)continue;
    let count=cut.removed;
    const alt=answer.filter(j=>j!==i||count--<=0);
    if(alt.length&&!seen.has(alt[0]))answer=alt;
  }
  return answer;
}
export function coupledPath(masks,values,allowed,next,left,seen=new Set(),continuation){
  const addresses=values.map(()=>[]);
  const actions=[];
  const unique=new Set();
  let width=0;
  for(const [i,mask]of masks.entries()){
    if(!mask.length)continue;
    const id=encoded(mask);
    if(unique.has(id)&&!seen.size)continue;
    unique.add(id);
    width=Math.max(width,mask.length);
    const op={command:i,project(state){
      const after=evolve(state,mask,next);
      if(!after.includes(null))return {state:after};
    }};
    actions.push(op);
    for(const j of mask)addresses[j].push(op);
  }
  if(!width)return;
  const costs=new WeakMap();
  function bounds(state){
    if(costs.has(state))return costs.get(state);
    let sum=0,largest=0,focus;
    for(const [i,v]of state.entries()){
      const d=valueDistance(v,allowed[i],next);
      if(d===0)continue;
      if(!Number.isFinite(d)||!addresses[i].length){largest=Infinity;break}
      sum+=d;
      largest=Math.max(largest,d);
      if(!focus||focus.length>addresses[i].length)focus=addresses[i];
    }
    const data={sum,lower:Math.max(largest,Math.ceil(sum/width)),focus};
    costs.set(state,data);
    return data;
  }
  if(!Number.isFinite(bounds(values).lower)||bounds(values).lower>left)return;
  const target=firstGoal(v=>satisfies(v,allowed));
  const expand=(state,remaining,root)=>{
    const {lower,focus}=bounds(state);
    if(!Number.isFinite(lower)||lower>remaining)return [];
    if(root&&seen.size&&focus?.every(op=>seen.has(op.command)))return actions;
    return focus??[];
  };
  const result=target.search(values,expand,{identify:encoded,remaining:left,
    limit:Math.max(64,Math.floor(12000/masks.length)),avoid:t=>seen.has(t.command),
    estimate:[v=>bounds(v).lower,v=>bounds(v).sum]});
  const goal=result.paths[0]?.goal??costGoal(v=>satisfies(v,allowed));
  const review=reconsider(result,values,actions,goal,continuation,
    {remaining:left,avoid:op=>seen.has(op.command)});
  if(!result.paths.length)return;
  const raw=result.paths[0].path.map(t=>t.command);
  const path=shortenCycles(raw,masks,values,next,seen);
  return {path,order:[path[0]],basis:{expanded:result.expanded,lower:bounds(values).lower,
    removed:raw.length-path.length,continued:review.selected}};
}
function moves(masks,values,allowed,next,binary,left,seen,focus,continuation){
  if(binary){
    const targets=allowed.map((a,i)=>a?.length===1?Number(!a.includes(values[i])):null);
    // Equivalent interventions have identical parity. Keep one real
    // address per column, preferring the one not tried in this state.
    const byMask=new Map();
    for(const [i,mask]of masks.entries())if(mask.length){
      const k=encoded(mask),prior=byMask.get(k);
      if(prior==null||seen.has(prior)&&!seen.has(i))byMask.set(k,i);
    }
    const indices=[...byMask.values()];
    const answer=togglePlan(indices.map(i=>masks[i]),targets);
    if(!answer?.path.length||answer.path.length>left)return;
    const {path:compact,other,...basis}=answer;
    const path=compact.map(k=>indices[k]);
    const order=path.filter(i=>!seen.has(i));
    if(!order.length)return;
    return {path,order,basis:{...basis,distinctEffects:indices.length}};
  }
  if(focus)return coupledPath(masks,values,allowed,next,left,seen,continuation);
  // Forward search cannot pass through an unobserved successor.
  const actions=masks.flatMap((mask,i)=>mask.length?[{command:i,project(state){
    const after=evolve(state,mask,next);
    if(!after.includes(null))return {state:after};
  }}]:[]);
  const target=firstGoal(v=>satisfies(v,allowed));
  const result=target.search(values,actions,{identify:encoded,remaining:left,
    limit:Math.max(24,Math.floor(5000/masks.length)),avoid:t=>seen.has(t.command),
    estimate:v=>obligations(v,allowed).wrong.length});
  if(!result.paths.length)return;
  const path=result.paths[0].path.map(t=>t.command);
  return {path,order:[path[0]],basis:{expanded:result.expanded}};
}

export function reviseIntervention({points,values,allowed,signals,continuation},history,left=Infinity,focus=false,options={}){
  const demand=obligations(values,allowed);
  if(!demand?.wrong.length||left<1||values.length!==points?.length||values.length>128)return;
  const {samples,successors}=history;
  if(!samples.length||!samples.some(t=>t.changed.length))return;
  const next=new Map();
  for(const [from,to]of successors){
    if(to.size!==1)return;
    next.set(from,[...to][0]);
  }
  const domain=distinct([...values,...allowed.flatMap(a=>a??[]),...next.keys(),...next.values()]);
  const binary=domain.length===2;
  if(binary)for(const v of domain)next.set(v,domain.find(k=>k!==v));
  const seen=new Set(samples.flatMap(t=>t.context&&sameSequence(t.context,values)?[t.variable]:[]));
  const worlds=scopeFamilies(points,samples,options);
  if(!worlds.length)return;
  const support=distinct(samples.map(t=>t.variable));
  const solutions=worlds.map(t=>moves(t.masks,values,allowed,next,binary,left,seen,focus,continuation));
  const candidates=distinct(solutions.flatMap(t=>t?.order??[]));
  const seeking=!candidates.length;
  if(seeking)for(const i of points.keys()){
    if(seen.has(i))continue;
    const informative=worlds.some(t=>t.masks[i].some(j=>!next.has(values[j]))||t.censored[i]);
    if(informative||worlds.length>1)candidates.push(i);
  }
  let best;
  for(const i of candidates){
    const contrast=partitionBy(worlds,t=>encoded(t.masks[i]));
    const completing=solutions.flatMap((t,k)=>t?.order.includes(i)?[k]:[]);
    const k=completing.sort((a,b)=>solutions[a].path.length-solutions[b].path.length)[0]??
      worlds.findIndex(t=>t.masks[i].length);
    if(k<0)continue;
    const {masks,censored,forms}=worlds[k],scope=masks[i];
    const prediction=evolve(values,scope,next);
    const missing=scope.filter(j=>prediction[j]==null);
    if(seeking&&!missing.length&&!contrast.separated&&!censored[i])continue;
    const gain=demand.wrong.length-obligations(prediction,allowed).wrong.length;
    const useful=focus&&seeking&&missing.some(j=>demand.wrong.includes(j));
    const score=(completing.length+contrast.separation+Number(useful))*2+
      Number(!support.includes(i))+gain/values.length+Number(!!missing.length);
    if(best&&best.score>=score)continue;
    const answer=seeking?undefined:solutions[k];
    const path=answer?[i,...answer.path.toSpliced(answer.path.indexOf(i),1)]:[i];
    best={score,anticipated:{index:i,path,prediction,scope,masks,demand,domain,wrong:demand.wrong,
      alternatives:worlds.map(t=>t.masks[i]),op:courses(signals,options)[i],basis:answer?.basis,
      revision:{forms,support,open:worlds[k].unseen[i],unavoidable:censored[i],hypotheses:worlds.length,alternatives:contrast.groups,
        completing:completing.length,purpose:seeking?'investigate':'restore',unknown:missing}}};
  }
  return best?.anticipated;
}
