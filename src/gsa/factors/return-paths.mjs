import {encoded as id} from './collections.mjs';
// Directed experience, separate from a proposed symmetry. A short return
// is certified in this graph only if an observed command leads to a single
// outcome in the same context. Reservoir, mode, scope and phase may all be
// part of the caller's context. A positional return is not a guarantee of
// recovering an earlier world state.
export class ReturnPaths{
  #graph=new Map();
  record(context,origin,action,destination,proof,cost=1){
    if([context,origin,action,destination,proof].some(v=>v==null))return;
    if(cost<0||!Number.isFinite(cost))throw Error('Invalid cost');
    const start=id([context,origin]);
    if(!this.#graph.has(start))this.#graph.set(start,new Map());
    const edges=this.#graph.get(start),k=id(action);
    if(!edges.has(k))edges.set(k,new Map());
    const outcomes=edges.get(k),to=id(destination),prior=outcomes.get(to);
    outcomes.set(to,{action,destination,proof,cost:Math.max(cost,prior?.cost??cost)});
  }
  plan(context,origin,goals,limit=Infinity,supplement){
    if(!goals?.length||origin==null||context==null||limit<0)return;
    const end=new Set(goals.map(id)),best=new Map([[id(origin),0]]);
    const open=[{at:origin,cost:0,edges:[]}];
    while(open.length){
      open.sort((a,b)=>b.cost-a.cost);
      const {at,cost,edges}=open.pop();
      if(best.get(id(at))<cost)continue;
      if(end.has(id(at)))return {at,cost,commands:edges.map(t=>t.action),sources:edges.map(t=>t.proof),
        ...supplement&&{assumed:edges.map(t=>!!t.assumed)}};
      // A geometric suggestion can fill a gap, never override a measured
      // effect or resolve a direct contradiction. It cannot write history.
      const locus=id([context,at]),facts=this.#graph.get(locus);
      const fallback=supplement?.#graph.get(locus);
      const links=fallback?new Map([...fallback,...facts??[]]):facts;
      for(const [action,choices] of links??[]){
        if(choices.size!==1)continue;
        const next=choices.values().next().value;
        const step=fallback&&!facts?.has(action)?{...next,assumed:true}:next;
        const value=cost+step.cost,key=id(step.destination);
        if(value>limit||value>=(best.get(key)??Infinity))continue;
        best.set(key,value);
        open.push({at:step.destination,cost:value,edges:edges.concat(step)});
      }
    }
  }
}
