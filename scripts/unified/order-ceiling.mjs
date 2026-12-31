// Exact layout enumeration, solely for scoring public identifiability.
// Assign symbolic jump sites first. Each other site is then forced by
// the first character it emits. All literals are distinct by design.
import assert from 'node:assert/strict';
import {accepted,certificate} from './order-world.mjs';

export function layouts(m,rule){
  const {control,sign}=rule;
  const count=m.parts.length,word=sign>0?m.values:m.values.toReversed();
  const target=m.loop?[...word,...word]:word;
  const names=m.groups.map(t=>t.name);
  const next=m.groups.map(g=>sign>0?g.slots:g.slots.toReversed());
  const letters=new Map(),links=[];
  m.parts.forEach((p,i)=>p.jump==null?letters.set(p.value,i):links.push(i));
  const result=new Set();
  const roles=Array(count).fill(null);
  function complete(){
    const layout=roles.slice();
    let todo=next[0],i=0,guard=2*(count+1)*(target.length+1);
    while(todo.length&&i<target.length&&guard--){
      const [pos,...rest]=todo;
      const jump=m.parts[roles[pos]]?.jump;
      if(jump!=null){
        const to=next[names.indexOf(jump)];
        todo=control==='call'?to.concat(rest):to;
        continue;
      }
      const letter=letters.get(target[i++]);
      if(layout[pos]==null){
        if(layout.includes(letter))return;
        layout[pos]=letter;
      }else if(layout[pos]!==letter)return;
      todo=rest;
    }
    if(i!==target.length||layout.includes(null))return;
    assert(accepted(m,layout,rule));
    result.add(layout.join(','));
  }
  function visit(k){
    if(k===links.length)return complete();
    for(let i=0;i<count;i++)if(roles[i]==null){
      roles[i]=links[k];visit(k+1);roles[i]=null;
    }
  }
  visit(0);
  const physical=roles.slice();
  for(const {from,to}of certificate(m,sign))physical[to]=from;
  assert(result.has(physical.join(',')));
  return result;
}

export function ceiling(m){
  const byLaw=[];
  for(const control of ['call','jump'])for(const sign of [1,-1]){
    const all=layouts(m,{sign,control});
    byLaw.push({control,sign,all});
  }
  const joint=new Map();
  for(const {all}of byLaw)for(const k of all)joint.set(k,1+(joint.get(k)??0));
  const best=Math.max(...joint.values());
  // No early test when the budget is tight. With one spare command
  // test first: silent leaves four possible truths, a visible response
  // distinguishes the two signs while preserving both control laws.
  // For either sign a tail-only certificate is valid under both.
  const overlap=control=>{
    const [a,b]=byLaw.filter(t=>t.control===control).map(t=>t.all);
    return [...a].filter(k=>b.has(k)).length;
  };
  return {best,counts:byLaw.map(t=>t.all.size),
    call:overlap('call'),jump:overlap('jump'),universal:[...joint.values()].filter(n=>n===4).length,
    attainable:3*(3*best+4)};
}
