// A field can keep its objective even after the predicted mechanism has
// failed. Compare co-responses including unchanged addresses. A boundary
// censors a relation only where there was no address to observe.
import {distinct,encoded,sameSequence} from './collections.mjs';
import {partitionBy} from './opportunity.mjs';
import {firstGoal} from './search.mjs';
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
export function scopeFamilies(points,samples){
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
  return [...outcomes.values()];
}

const satisfies=(values,allowed)=>values.every((v,i)=>!allowed[i]||allowed[i].includes(v));
function evolve(values,scope,next){
  const z=values.slice();
  for(const i of scope)z[i]=next.get(z[i])??null;
  return z;
}
function moves(masks,values,allowed,next,binary,left,seen){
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

export function reviseIntervention({points,values,allowed,signals},history,left=Infinity){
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
  const worlds=scopeFamilies(points,samples);
  if(!worlds.length)return;
  const support=distinct(samples.map(t=>t.variable));
  const solutions=worlds.map(t=>moves(t.masks,values,allowed,next,binary,left,seen));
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
    const score=(completing.length+contrast.separation)*2+
      Number(!support.includes(i))+gain/values.length+Number(!!missing.length);
    if(best&&best.score>=score)continue;
    const answer=seeking?undefined:solutions[k];
    const path=answer?[i,...answer.path.toSpliced(answer.path.indexOf(i),1)]:[i];
    best={score,anticipated:{index:i,path,prediction,scope,masks,demand,domain,wrong:demand.wrong,
      alternatives:worlds.map(t=>t.masks[i]),op:courses(signals)[i],basis:answer?.basis,
      revision:{forms,support,open:worlds[k].unseen[i],unavoidable:censored[i],hypotheses:worlds.length,alternatives:contrast.groups,
        completing:completing.length,purpose:seeking?'investigate':'restore',unknown:missing}}};
  }
  return best?.anticipated;
}
