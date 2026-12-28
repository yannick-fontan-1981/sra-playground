import {sample,pattern} from './method-memory.mjs';
import {at,unit} from './factors/scene.mjs';
import {vocabulary} from './principle-lab.mjs';

// Relative to the observed transport and to the proposed transverse probe.
// Indices denote positions on this stencil, never raw colours or board cells.
export const stencil=[];
for(const radius of [1,2])for(const [along,across] of [[0,1],[0,-1],[1,0],[-1,0],
  [1,1],[1,-1],[-1,1],[-1,-1]])stencil.push([along*radius,across*radius]);
export const fields=['flat','distinctCentre','sharesBody','sameAsOrigin','commonCentre','changed'];
export function sense({h,side,rows,before}){
  const counts=new Map();
  for(const row of rows)for(const value of row)counts.set(value,(counts.get(value)??0)+1);
  const max=Math.max(...counts.values());
  const base=pattern(sample(rows,h.centre,h.d,h.command));
  return stencil.map(([along,across])=>{
    const p=at(at(h.dest,unit[+h.command.at(-1)],along*h.d),unit[+side.at(-1)],across*h.d);
    const now=sample(rows,p,h.d,h.command);
    const prev=before&&sample(before,p,h.d,h.command);
    if(now.includes(undefined))return null;
    return [new Set(now).size===1,!now.slice(1).includes(now[0]),now.some(x=>h.carried.includes(x)),
      pattern(now)===base,counts.get(now[0])===max,
      prev&&!prev.includes(undefined)?now.some((x,i)=>x!==prev[i]):null];
  });
}
export function read(lens,view){
  const [along,across]=lens.offset;
  const index=stencil.findIndex(([x,y])=>along===x&&across===y);
  return view[index]?.[fields.indexOf(lens.field)]??null;
}
export const predicts=(rule,view)=>rule.some(lens=>read(lens,view)===lens.value);
const signature=f=>vocabulary.map(k=>Number(f[k])).join('');
export const verified=trace=>['local-response-supported','follow-supported'].includes(trace.at(-1).status);
export const benefit=e=>!verified(e.usual)&&verified(e.alternative);
const different=(a,b)=>verified(a.usual)!==verified(b.usual);
export function collisions(events){
  const pairs=[];
  for(const [i,a] of events.entries())for(const b of events.slice(0,i)){
    if(different(a,b)&&signature(a.facts)===signature(b.facts))
      pairs.push({signature:signature(a.facts),sources:[a.source,b.source]});
  }
  return pairs;
}

// The new predicates are not evaluated as training hypotheses until a
// collision in the old description has actually been observed.
export function search(events){
  const pairs=collisions(events);
  if(!pairs.length)return {pairs,candidates:[],tested:0,unresolved:[]};
  const descriptions=new Map(events.map(e=>[e.source,JSON.stringify(e.view)]));
  const unresolved=pairs.filter(p=>descriptions.get(p.sources[0])===descriptions.get(p.sources[1]));
  const gains=events.filter(benefit),atoms=[];
  let tested=0;
  for(const offset of stencil)for(const field of fields)for(const value of [true,false]){
    tested++;
    const lens={offset,field,value};
    if(!gains.some(e=>predicts([lens],e.view)))continue;
    if(events.some(e=>verified(e.usual)&&predicts([lens],e.view)))continue;
    atoms.push(lens);
  }
  const candidates=[];
  function consider(rule){
    const covered=gains.filter(e=>predicts(rule,e.view)).map(e=>e.source);
    const separated=pairs.filter(p=>p.sources.some(s=>covered.includes(s)));
    if(!separated.length)return;
    candidates.push({rule,covered,separated:separated.length});
  }
  for(const [i,lens] of atoms.entries()){
    consider([lens]);
    for(const other of atoms.slice(0,i)){
      tested++;
      if(!gains.some(e=>predicts([lens],e.view)&&!predicts([other],e.view))||
         !gains.some(e=>predicts([other],e.view)&&!predicts([lens],e.view)))continue;
      consider([other,lens]);
    }
  }
  candidates.sort((a,b)=>b.covered.length-a.covered.length||a.rule.length-b.rule.length||
    b.separated-a.separated);
  return {pairs,candidates,tested,unresolved};
}
