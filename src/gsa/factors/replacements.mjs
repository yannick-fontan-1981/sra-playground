// Infer the footprint of a transaction on persistent sites. Keep
// operator arguments separate from its effects: a changed site may
// have been acted on, or may have been affected indirectly.
import {key,at,vector} from './scene.mjs';
import {alternatives} from './search.mjs';

const same=(a,b)=>a.length===b.length&&a.every((t,i)=>b[i]===t);
const count=(words,term)=>words.reduce((n,k)=>n+Number(k===term),0);
export function turns(){
  const list=[];
  for(const swap of [false,true])for(const i of [1,-1])for(const j of [1,-1])
    list.push(p=>[p[+swap]*i,p[+!swap]*j]);
  return list;
}
const symmetries=turns();

// Supply is strictly reduced while at least one output of that kind
// remains. The minimum observable output is a candidate stopping point.
// Reject a destruction without a survivor, a permutation or mere novelty.
export function shrinking(effects){
  const inputs=effects.map(e=>e.from),outputs=effects.map(e=>e.to),roles=[];
  for(const symbol of new Set(inputs)){
    const consumed=count(inputs,symbol),produced=count(outputs,symbol);
    if(consumed>produced&&produced)roles.push({symbol,consumed,produced,progress:consumed-produced});
  }
  return roles;
}

export function lift(space,addresses,old,now){
  if(!addresses.length||old.length!==now.length||old.length!==space.items.length)return;
  if(addresses.some(x=>!space.items[x])||new Set(addresses).size!==addresses.length)return;
  const focus=space.items[addresses[0]].p;
  const edits=old.flatMap((v,i)=>v===now[i]?[]:[i]);
  if(!edits.length||edits.length*2>=old.length||!addresses.every(x=>edits.includes(x)))return;
  const watch=i=>vector(focus,space.items[i].p);
  const changes=edits.map(i=>({offset:watch(i),from:old[i],to:now[i]}));
  const roles=shrinking(changes);
  const variants=new Map(),values=[];
  const ref=x=>{if(!values.includes(x))values.push(x);return values.indexOf(x)};
  for(const turn of symmetries){
    const terms=addresses.map(i=>turn(watch(i))),tests=changes.map(t=>({...t,offset:turn(t.offset)}));
    tests.sort((a,b)=>a.offset[1]-b.offset[1]||a.offset[0]-b.offset[0]);
    const body=[terms,tests.map(e=>[e.offset,ref(e.from),ref(e.to)])];
    variants.set(JSON.stringify(body),{terms,tests});
  }
  const form=[...variants.keys()].sort()[0];
  return {form,roles,values,variants:[...variants.values()]};
}

export function instantiate(space,schema,options={}){
  const positions=new Map(space.items.map(t=>[key(t.p),t.id]));
  const instances=[],signatures=new Set();
  for(const base of space.items){
    const lookup=d=>positions.get(key(at(base.p,d)));
    for(const {tests,terms} of schema.variants){
      const input=terms.map(lookup);
      if(input.some(i=>i===undefined))continue;
      const changes=tests.map(t=>({id:lookup(t.offset),from:t.from,to:t.to}));
      if(changes.some(e=>e.id===undefined))continue;
      const signature=JSON.stringify([input,changes.map(e=>[e.id,e.from,e.to])]);
      if(signatures.has(signature))continue;
      signatures.add(signature);
      instances.push({signature,input,changes,command:input.map(i=>space.items[i].source),
        project(words){
          for(const t of changes)if(words[t.id]!==t.from)return;
          const state=words.slice();
          for(const t of changes)state[t.id]=t.to;
          return {state,cost:input.length};
        }});
    }
    if(instances.length>(options.cap??1600))return [];
  }
  return instances;
}
export function reduceSupply(space,schema,content,left,options={}){
  const vocabulary=new Map([...new Set([...schema.values,...content])].map((v,i)=>[v,String.fromCharCode(65+i)]));
  const instances=instantiate(space,schema,options);
  if(!instances.length||!schema.roles.length)return;
  const span=instances[0].input.length;
  const goals=[];
  for(const role of schema.roles){
    const amount=count(content,role.symbol),distance=(amount-role.produced)/role.progress;
    if(distance<=0||distance>left/span||!Number.isInteger(distance))continue;
    goals.push({role,amount,holds:state=>count(state,role.symbol)===role.produced,
      worth:()=>1,charge:cost=>cost/left});
  }
  if(!goals.length)return;
  const identity=words=>words.map(v=>vocabulary.get(v)).join('');
  const plan=alternatives(content,instances,goals,{remaining:left,identify:identity,
    limit:Math.max(1,Math.min(3000,Math.floor(240000/instances.length))),
    avoid:op=>options.rejected?.has(op.signature)});
  if(!plan.paths.length)return;
  const best=plan.paths[0];
  const first=best.path[0].edge;
  const steps=best.path.map(node=>node.command),route=steps.flat();
  return {route,steps,expected:first.state,role:best.goal.role,amount:best.goal.amount,expanded:plan.expanded,
    cut:plan.cut,instances:instances.length,initial:content,origin:schema.form};
}
export function matches(q,n){return same(q,n)}
