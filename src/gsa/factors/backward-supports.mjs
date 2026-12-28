// Compile the reachable local interaction graph. Work back from
// absorption of all targets to the supports that must be occupied
// before each operation. No assumption of a reversible push.
import {closingGraph} from './closing-graph.mjs';
import {copy,issue,stamp,success} from './instructions.mjs';
export function displaced(field,state,next,token){
  if(field.symbols.get(token)?.role!=='repel')return [];
  return state.p.flatMap((p,i)=>{
    if(!i||p<0||next.p[i]===p)return [];
    const support=state.p[0],landing=field.radial[support][p];
    return [{i,support,p,landing,absorbed:next.p[i]<0}];
  });
}
export function backwardSupports(field,state,depth=field.capacity,limit=3000){
  const tokens=field.alphabet.filter(t=>['step','repel'].includes(field.symbols.get(t).role));
  if(!field.risks.size||!tokens.some(t=>field.symbols.get(t).role==='repel'))return;
  const graph=closingGraph({
    initial:{s:state,n:0},key:({s})=>stamp(s),accept:({s})=>success(s),
    *successors({s,n}){
      if(n>=depth)return;
      for(const command of tokens){
        const next=copy(s);
        issue(field,next,0,command);
        if(next.p[0]<0||stamp(s)===stamp(next))continue;
        yield {command,state:{s:next,n:n+1},moves:displaced(field,s,next,command)};
      }
    }
  },limit);
  if(!graph.complete)return;
  const steps=graph.route();
  if(!steps?.length||steps.length>depth)return;
  const contacts=steps.flatMap(({moves,state},index)=>moves.map(t=>({...t,index,
    left:graph.remaining.get(state)})));
  const word=steps.map(t=>t.command);
  return {word,contacts,states:graph.size,edges:graph.edges,depth};
}
