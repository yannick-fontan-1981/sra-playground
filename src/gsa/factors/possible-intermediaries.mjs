// Invent a question by linking a possible effect to another operation.
// The route finder receives anonymous provenance classes only. The
// subjects define roles, not a desired output or a preferred recipient.
import {derive} from './finite-relations.mjs';
import {convention} from './relation-signatures.mjs';
import {domainOf} from './relational-staging.mjs';
import {sameEncoding as same} from './collections.mjs';
import {distinguish,reconsider} from './contrast-experiments.mjs';

export function wire({from,to,formula,method},family){
  const {input,output}=convention(formula);
  return {input,output,from,to,formula,method,family};
}
export const connects=(u,v)=>u.to===v.from&&u.output===v.input;
export function* paths(nodes,max=2){
  if(!Number.isInteger(max)||max<0||max>3)throw Error('Invalid depth');
  const children=nodes.map(a=>nodes.flatMap((b,i)=>a.family!==b.family&&connects(a,b)?[i]:[]));
  function* grow(path,depth){
    const seen=new Set(path.map(i=>nodes[i].family));
    for(const j of children[path.at(-1)]){
      if(seen.has(nodes[j].family))continue;
      const next=[...path,j];
      if(depth===0)yield next;
      else yield* grow(next,depth-1);
    }
  }
  for(let n=0;n<=max;n++)for(let i=0;i<nodes.length;i++)yield* grow([i],n);
}
export function anchor(node,{rules,values}){
  const law=rules[0];
  const permits=domainOf(node.input,values);
  return {...node,values,law,permits,run:x=>derive(node.formula,x,law)};
}
// Trace every change past the same stages. A missing response is not a
// successful contrast. Keep the final equalities for the choice test.
export function transmit(chain,{unguarded=false,inputs=chain[0].values}={}){
  if(chain.length<2||chain.some((c,i)=>i&&!connects(chain[i-1],c)))throw Error('Disconnected route');
  const paths=inputs.map(x=>[x]),length=chain.length;
  let first;
  for(let k=0;k<length;k++){
    const h=chain[k];
    for(const [i,row]of paths.entries()){
      if(row.length!==k+1)continue;
      const v=row[k];
      if(!unguarded&&!h.permits(v))continue;
      const u=h.run(v);
      if(!u)continue;
      row.push(u);
      if(i&&same(u,paths[0][k+1])&&k+1<length)row.fixed=true;
    }
    if(paths[0].length!==k+2)return {choices:[],stop:k,reason:'outside'};
    const readable=paths.slice(1).filter(t=>t.length===k+2);
    if(readable.every(t=>t.fixed)&&k+1<length)
      first??={at:k,reason:readable.length?'same':'outside'};
  }
  const choices=[];
  for(let i=1;i<paths.length;i++){
    const p=paths[i];
    if(p.length!==length+1)continue;
    choices.push({i,cost:length,before:paths[0].at(-1),after:p.at(-1),path:[...p]});
  }
  const distinct=choices.filter(q=>!same(q.before,q.after));
  return {choices,initial:paths[0],first,stop:length-1,reason:distinct.length?'distinct':choices.length?'same':'outside'};
}
export function selectQuestion(chain,trial){
  if(trial.reason!=='distinct')return;
  const method=chain.at(-1).method;
  const cost=chain.length,limit=cost+Number(method==='restore');
  const test=left=>distinguish(method,trial.choices,{left});
  const q=test(limit);
  if(!q||same(q.before,q.after))return;
  if(!trial.choices.includes(q)||test(cost-1)||
    reconsider(q,q.before)!=='stationary'||reconsider(q,q.after)!=='changed'||
    reconsider(q,undefined)!=='unknown')throw Error('Invalid question');
  return {method,cost,limit,at:q.i,start:trial.initial,changed:q.path,
    alternatives:trial.choices.length};
}
