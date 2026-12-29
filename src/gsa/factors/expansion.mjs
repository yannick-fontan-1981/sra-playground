// A sign can name a value or the contents of another collection.
// Solve substitutions against an expected observation, retaining
// ambiguity. The grammar knows nothing about gestures or geometry.
import {ResourcePool} from './material-flow.mjs';
const reference=x=>x?.reference!==undefined;
const variable=x=>x?.hole!==undefined;
const identity=t=>JSON.stringify(reference(t)?[1,t.reference]:[0,t.value]);
export function period(word){
  for(let n=1;2*n<=word.length;n++){
    if(word.length%n===0&&word.every((v,i)=>word[i%n]===v))return n;
  }
}
export function infer({groups,supply,expected,roots,prefixDemand=false},limit=18000){
  const dictionary=new Map(groups.map(g=>[g.name,g.body]));
  const holes=groups.flatMap(g=>g.body.filter(variable).map(t=>t.hole));
  if(dictionary.size!==groups.length||supply.length!==holes.length||
    new Set(holes).size!==holes.length||!expected.length)return {solutions:[],expanded:0,cut:false};
  const assigned=new Map(),slots=supply.map((_,i)=>i),unused=new ResourcePool(slots);
  const solutions=new Map();
  const cap=prefixDemand||period(expected);
  let expanded=0,cut=false;
  function solve(todo,index,root,active,visits){
    if(cut)return;
    if(++expanded>limit){cut=true;return}
    if(!todo.length||index===expected.length){
      if(unused.remaining||index!==expected.length)return;
      // A cycle can only project a finite, repeated observation. Do not
      // silently drop a suffix from an acyclic, overlong expression.
      const cycle=visits.some(t=>t.recurrent);
      if(todo.some(t=>t.leave===undefined)&&!(cap&&cycle))return;
      const bindings=supply.map(()=>undefined);
      for(const [slot,i]of assigned)bindings[i]=slot;
      const code=JSON.stringify(holes.map(h=>identity(supply[assigned.get(h)])));
      if(!solutions.has(code))solutions.set(code,{bindings,root,visits,cycle});
      return;
    }
    const [first,...tail]=todo;
    if(first.leave!==undefined){
      const next=active.slice(0,-1);
      solve(tail,index,root,next,visits);
      return;
    }
    if(variable(first)){
      if(assigned.has(first.hole)){
        solve([supply[assigned.get(first.hole)],...tail],index,root,active,visits);
        return;
      }
      for(const i of unused.reservable(slots,undefined,i=>identity(supply[i]))){
        const term=supply[i];
        if(!reference(term)&&term.value!==expected[index])continue;
        assigned.set(first.hole,i);
        solve([term,...tail],index,root,active,visits);
        assigned.delete(first.hole);
        if(cut)break;
      }
      return;
    }
    if(reference(first)){
      const id=first.reference,body=dictionary.get(id);
      if(!body?.length)return;
      const earlier=active.findLast(t=>t.name===id);
      if(earlier&&(!cap||earlier.at===index))return;
      const next={name:id,at:index,recurrent:!!earlier};
      solve([...body,{leave:id},...tail],index,root,active.concat(next),visits.concat(next));
      return;
    }
    if(first.value===expected[index])solve(tail,index+1,root,active,visits);
  }
  for(const root of roots??dictionary.keys())solve([{reference:root}],0,root,[],[]);
  return {solutions:[...solutions.values()],expanded,cut};
}
