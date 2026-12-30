// Open TWO individually uninformative assumptions. Both orders must
// be legitimate in both candidate worlds, with the same two edits.
import {sharedContexts} from './shared-conditions.mjs';
import {encoded,sameEncoding as same} from './collections.mjs';
import {derive} from './finite-relations.mjs';

export function disjoint(a,b){
  return a.some((k,i)=>i<b.length&&k!==b[i]);
}
export function* squares(choices,generate){
  const after=new Map();
  const from=c=>{
    if(!after.has(c)){
      const next=sharedContexts(c.left,c.right,generate);
      after.set(c,new Map(next.map(t=>[encoded(t.delta),t])));
    }
    return after.get(c);
  };
  const names=choices.map(c=>encoded(c.delta));
  for(const [i,u]of choices.entries())for(let j=i+1;j<choices.length;j++){
    const v=choices[j];
    if(!disjoint(u.delta.path,v.delta.path))continue;
    const a=from(u).get(names[j]),b=from(v).get(names[i]);
    if(!a||!b||!same(a.left,b.left)||!same(a.right,b.right))continue;
    yield {u,v,both:a};
  }
}
const readable=pair=>pair.every(Array.isArray);
const split=p=>readable(p)&&!same(p[0],p[1]);
export function jointWitness(nodes,laws,{u,v,both},project){
  const pairs=[laws,[u.left,u.right],[v.left,v.right],[both.left,both.right]];
  let initial;
  for(const [index,t]of nodes.entries()){
    const x=t.values;
    const result=pairs[3].map(h=>project(x,h));
    if(!index)initial=result;
    if(!split(result))continue;
    const base=pairs.slice(0,3).map(hs=>hs.map(h=>project(x,h)));
    // A partial reading is not a witness of agreement.
    if(!base.every(p=>readable(p)&&!split(p)))continue;
    const triple=index>0&&readable(initial)&&!split(initial)&&
      pairs.slice(0,3).every(hs=>{
        const p=hs.map(h=>project(nodes[0].values,h));
        return readable(p)&&!split(p);
      });
    return {index,x,depth:t.depth,triple,initial,
      changes:[u.delta,v.delta],separate:u.delta.path[0]!==v.delta.path[0],
      controls:base.map(r=>r[0]),result,silent:same(result[0],base[0][0])||same(result[1],base[0][0])};
  }
}
export function simultaneous(formula,nodes,a,b,generate){
  const choices=sharedContexts(a,b,generate);
  const cache=new Map();
  let evaluations=0;
  const project=(x,h)=>{
    if(!cache.has(h))cache.set(h,new Map());
    const row=cache.get(h);
    if(!row.has(x)){row.set(x,derive(formula,x,h));evaluations++}
    return row.get(x);
  };
  const result={available:choices.length,pairs:0,contrasts:0};
  for(const square of squares(choices,generate)){
    result.pairs++;
    const witness=jointWitness(nodes,[a,b],square,project);
    if(!witness)continue;
    result.contrasts++;
    if(!result.best||witness.depth<result.best.depth)result.best=witness;
    if(witness.separate)result.separate??=witness;
    if(witness.triple)result.triple??=witness;
    if(witness.silent)result.silent??=witness;
  }
  return {...result,evaluations};
}
