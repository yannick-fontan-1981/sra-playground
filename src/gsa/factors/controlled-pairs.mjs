// Controlled contrast on a common prefix. A and B are interventions,
// not necessarily different channels. A terminated or inadmissible
// prefix does not supply the missing counterfactual. Observables with
// unknown values cannot be counted as agreements.
import {sameEncoding,encoded} from './collections.mjs';
import {firstGoal} from './search.mjs';

export function contrastValues(base,a,b,both,reverse){
  const effects=[];
  for(const [j,x]of (base??[]).entries()){
    const u=a?.[j],v=b?.[j],y=both?.[j],z=reverse?.[j];
    if(![x,u,v,y].every(Number.isFinite))continue;
    const interaction=y-u-v+x;
    const balanced=x===y&&u!==x&&v!==x&&u+v===2*x;
    const prerequisite=x===u&&v!==y;
    const coRequired=x===u&&x===v&&x!==y;
    if(!interaction&&!balanced&&y===z&&x===u&&x===v)continue;
    effects.push({j,interaction,balanced,prerequisite,coRequired,
      ...Number.isFinite(z)&&{order:y!==z}});
  }
  return effects;
}
export function controlledPair(initial,a,b,{apply,view,identify,terminal=()=>false}){
  const move=(s,op)=>s==null||terminal(s)?undefined:apply(s,op);
  const left=move(initial,a),right=move(initial,b),ab=move(left,b),ba=move(right,a);
  const read=s=>s==null?null:view(s);
  const [base,x,y,joint,reverse]=[initial,left,right,ab,ba].map(read);
  const same=ab!=null&&ba!=null?sameEncoding(identify(ab),identify(ba)):undefined;
  const effects=contrastValues(base,x,y,joint,reverse);
  return {base,left:x,right:y,joint,reverse,effects,
    ...same!=null&&{commutes:same},blocked:[left,right,ab,ba].map(t=>t==null)};
}
export function informativePair(initial,a,others,options){
  let best;
  for(const b of others){
    const proof=controlledPair(initial,a,b,options);
    const effects=proof.effects;
    const both=effects.filter(t=>t.coRequired||t.balanced||t.order).length;
    const conditional=effects.filter(t=>t.prerequisite||t.interaction).length;
    const quality=[both,conditional,effects.length];
    if(!best||quality.some((v,i)=>v>best.quality[i]&&quality.slice(0,i).every((x,j)=>best.quality[j]===x)))
      best={b,quality,proof};
  }
  return best;
}

// Compare a common suffix in two possible states. Equality now need not
// persist after a further intervention. Only shared, supported actions
// count. A budget or computation cut never proves equivalence.
export function separatingWord(a,b,{options,step,identify,read,terminal=()=>false,
    limit=400,remaining=8}){
  const initial={a,b},code=s=>encoded([identify(s.a),identify(s.b)]);
  const gap=s=>{
    const x=read(s.a),y=read(s.b);
    if(Array.isArray(x)&&Array.isArray(y))
      return x.some((v,i)=>v!=null&&y[i]!=null&&!sameEncoding(v,y[i]));
    return x!=null&&y!=null&&!sameEncoding(x,y);
  };
  if(gap(initial))return {status:'distinct',commands:[],expanded:0};
  const actions=state=>{
    if(terminal(state.a)||terminal(state.b))return [];
    const right=new Map(options(state.b).map(t=>[encoded(t),t]));
    return options(state.a).filter(t=>right.has(encoded(t))).map(command=>({
      command,project:s=>{
        const x=step(s.a,command),y=step(s.b,right.get(encoded(command)));
        if(x==null||y==null)return;
        const after={a:x,b:y};
        return {state:after};
      }
    }));
  };
  const run=firstGoal(gap).search(initial,actions,{remaining,limit,identify:code});
  const steps=run.paths[0]?.path;
  if(!steps)return {status:run.cut?'limit':'no observed split within budget',expanded:run.expanded};
  const last=steps.at(-1).edge.state;
  return {status:'separated',commands:steps.map(t=>t.command),expanded:run.expanded,
    left:read(last.a),right:read(last.b)};
}

// Each entry is a named intervention from exactly the same start.
// Preserve unchanged witnesses alongside displacements and gains.
// Missing readings remain unknown, never a witness of invariance.
export function compareChannels(origin,{options,identify,step,read,coordinates,
    target=[],terminal=()=>false,remaining,limit=400}){
  if(terminal(origin)||remaining<1)return [];
  const before=coordinates(origin),base=read(origin),effects=[];
  const distinct=new Map(options(origin).map(c=>[encoded(c),c]));
  for(const command of distinct.values()){
    const state=step(origin,command);
    if(state==null)continue;
    const values=coordinates(state),projection=read(state);
    const changed=[],fixed=[],unknown=[];
    for(let i=0;i<Math.max(before.length,values.length);i++){
      if(before[i]==null||values[i]==null)unknown.push(i);
      else (sameEncoding(before[i],values[i])?fixed:changed).push(i);
    }
    const gains=target.map((x,i)=>[x,base?.[i],projection?.[i]].every(Number.isFinite)?
      Math.abs(x-base[i])-Math.abs(x-projection[i]):null);
    const equal=base!=null&&projection!=null&&sameEncoding(base,projection);
    const latent=!sameEncoding(identify(state),identify(origin));
    let probe;
    if(equal&&latent)probe=separatingWord(origin,state,{options,step,identify,read,terminal,
      remaining:remaining-1,limit});
    effects.push({command,values,projection,changed,fixed,unknown,gains,
      terminal:terminal(state),...probe&&{probe}});
  }
  return effects;
}

// Summarize one actually observed diamond. A word may be shorter
// after deleting a repetition. An unperformed move is not a negative.
// Equality applies only to the given observation key and shared suffix.
export function compareWords(reference,challenge,agree=Object.is){
  const length=Math.min(reference.length,challenge.length);
  let first=null,returned=null,after=null,matched=0;
  for(let i=0;i<length;i++){
    const a=reference[i],b=challenge[i];
    if(a==null||b==null)break;
    const equal=agree(a,b);
    if(equal==null)break;
    if(i===0)first=equal;
    else if(first&&!equal&&after===null)after=i;
    else if(!first&&equal&&returned===null)returned=i;
    matched++;
  }
  return {first,matched,after,returned};
}
export function orderEffects(base,a,b,ab,ba){
  const same=(x,y)=>x==null||y==null?null:Object.is(x,y);
  const changed=(x,y)=>x==null||y==null?null:!same(x,y);
  const gain=(x,u,v)=>x&&u!=null&&v!=null?!same(u,v):x===false?false:null;
  return {
    a:changed(base,a),b:changed(base,b),
    bGivenA:changed(a,ab),aGivenB:changed(b,ba),
    enables:gain(same(base,b),a,ab),unlocks:gain(same(base,a),b,ba),
    onlyJoint:base!=null&&a!=null&&b!=null&&ab!=null?same(base,a)&&same(base,b)&&changed(base,ab):null,
    commute:same(ab,ba),cancel:same(ab,base),skipFirst:same(ab,b),skipLast:same(ab,a)
  };
}
