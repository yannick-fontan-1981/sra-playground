// A disappearing support may be essential during construction. Restrict
// the negative result to the nominated inventory and the admitted rules.
// "Same installed set" is a valid key only if its future is order-free.
import {closingGraph} from './closing-graph.mjs';
import {encoded,sameEncoding} from './collections.mjs';

export function supportOrders(sequence,{accept,options,limit=4000}){
  const entries=sequence.map((_,i)=>i);
  if(!entries.length||sequence.some((a,i)=>a.item!==i))return;
  const problem={initial:[],key:encoded,accept,
    *successors(placed){
      for(const item of entries)if(!placed.includes(item)){
        for(const support of options(placed,item)){
          const state=[...placed,item].sort((a,b)=>a-b);
          const uses=['item/'+item,'rank/'+placed.length+'/'+item,'link/'+support+'/'+item];
          yield {command:{item,support},state,uses};
        }
      }
    }};
  const graph=closingGraph(problem,limit);
  if(!graph.complete)return {complete:false,size:graph.size};
  const classes=[];
  for(const {item,support}of sequence){
    classes.push({role:{item,kind:'omit'},members:['item/'+item]},
      {role:{item,kind:'shift'},members:['rank/'+item+'/'+item]});
    if(support!=null)classes.push({role:{item,kind:'rebind'},members:['link/'+support+'/'+item]});
  }
  const contrasts=graph.exclude(sequence,classes,entries.length);
  if(contrasts.length!==classes.length)return;
  const omissions=[];
  for(const item of entries){
    let node=graph.root,blocked;
    for(const action of sequence){
      if(action.item===item)continue;
      if(node.goal)break;
      const edge=node.out.find(t=>sameEncoding(t.command,action));
      if(!edge){blocked=action.item;break}
      node=edge.state;
    }
    omissions.push({item,accepted:node.goal,...blocked!=null&&{blocked}});
  }
  return {complete:true,size:graph.size,transitions:graph.edges,contrasts,omissions};
}
