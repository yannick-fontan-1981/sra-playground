// Controlled contrast on a common prefix. A and B are interventions,
// not necessarily different channels. A terminated or inadmissible
// prefix does not supply the missing counterfactual. Observables with
// unknown values cannot be counted as agreements.
import {sameEncoding} from './collections.mjs';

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
