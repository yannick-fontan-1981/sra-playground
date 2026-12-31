// Legacy control. In this branch only, collapse compatible readings
// before making a proposal. Raw domains remain available independently.
import {opposite,emphasis,sequences,observeExpressions} from './correspondence-facts.mjs';
import {reconcile} from './reading-order.mjs';
export {project} from './correspondence-facts.mjs';

function solve(scene,e,cost,options,d){
  const p=e.problem;
  if(!cost.assess(0,scene.objects.length*p.groups.length*4))return;
  const anchor=options.noEmphasis?undefined:emphasis(scene,e);
  if(anchor!=null)p.roots=[anchor];
  const linked=p.supply.some(t=>t.reference!=null)||p.groups.some(g=>g.body.some(t=>t.reference!=null));
  if(options.literalsOnly&&linked)return false;
  if(options.ignoreLabels||options.simpleAlignment){
    const free=new Set(p.supply.map((_,i)=>i));
    const bindings=e.members.map((t,i)=>{
      // Directly read the sample as a sequence of available slots.
      if(!options.simpleAlignment)return i;
      const j=[...free].find(v=>t.color===p.expected[v])??free.values().next().value;
      free.delete(j);
      return j;
    });
    return {e,solutions:[{bindings,root:anchor??p.groups[0].name}],anchor,expanded:0,baseline:true};
  }
  const backward=options.compareOrder&&opposite(e,d);
  const forward=sequences(p,cost,linked,options);
  if(!forward)return;
  if(!backward){
    if(!forward.solutions.length)return false;
    return {e,anchor,...forward};
  }
  const reverse=sequences(backward,cost,linked,options);
  if(!reverse)return;
  if(!forward.solutions.length&&!reverse.solutions.length)return false;
  const order=reconcile(scene,e,d,forward.solutions,reverse.solutions,backward,cost);
  if(!order)return;
  return {e,anchor,...order,expanded:forward.expanded+reverse.expanded};
}

export function interpretations(scene,cost,options={}){
  return observeExpressions(scene,cost,options,solve);
}
