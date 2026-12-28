// Distinguish an effect of engagement from one of occupancy, passage
// or release. A starting state has no incoming action. It cannot show
// whether an earlier, unobserved change occurred.
import {separation} from './opportunity.mjs';
import {sameEncoding} from './collections.mjs';

export function activation({before,after,through=false}){
  if(typeof before!=='boolean'||typeof after!=='boolean')return;
  const entered=!before&&after,released=before&&!after;
  return {entry:entered,release:released,occupied:after,maintained:before&&after,
    passage:through,contact:entered||through,edge:entered||released,
    constant:true,inert:false};
}
export class Activations{
  #samples=new Map();
  hypotheses(){
    const names=Object.keys(activation({before:false,after:false}));
    return names.filter(k=>[...this.#samples.values()].every(t=>t.forecasts[k]===t.effect));
  }
  ask(relation){
    const values=activation(relation);
    if(!values)return;
    const live=this.hypotheses();
    return {positive:live.filter(k=>values[k]),negative:live.filter(k=>!values[k]),
      separation:separation(live.map(k=>values[k])),samples:this.#samples.size};
  }
  observe({before,after,through,effect,ref}){
    const forecasts=activation({before,after,through});
    if(!forecasts||ref==null||typeof effect!=='boolean')return;
    const entry={forecasts,effect,ref};
    const old=this.#samples.get(ref);
    if(old&&!sameEncoding(old,entry))throw Error('Incompatible transition at a single observation');
    const was=this.hypotheses();
    this.#samples.set(ref,entry);
    const live=this.hypotheses();
    return {live,removed:was.filter(t=>!live.includes(t)),contradiction:!live.length,
      samples:this.#samples.size};
  }
  // Compare the same support on either side of an intervention.
  // Missing or changed support cannot certify a persistent operation.
  cycle({start,arrival,end,initial,exposed}){
    if(initial==null||exposed==null||!sameEncoding(initial,exposed))return;
    const [u,a,b]=[start,arrival,end].map(ref=>this.#samples.get(ref));
    if(!u?.forecasts.release||!a?.forecasts.entry||!b?.forecasts.release)return;
    const order=[...this.#samples.keys()];
    if(order.indexOf(start)>=order.indexOf(arrival)||order.indexOf(arrival)>=order.indexOf(end))return;
    return {start,arrival,end,distinct:!u.effect&&a.effect&&!b.effect,
      live:this.hypotheses()};
  }
}
