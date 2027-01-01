// Held-out synthetic C. No solver access or rejection based on difficulty.
// A distinct generator for deeper, wider and non-injective relations.
import assert from 'node:assert/strict';
import {random,range} from './continuity-draw.mjs';

export const strata=['fan','relay','bundle','merge','terminal'];
export const main=['inverse','lag','opposed','compound','same'];
export const stress=['halt','tide','long'];
export const laws=family=>family==='rival'?['inverse']:[...main,...stress,'frozen'];
export const size=8;
export const negative=4;

function chain(family,index,r){
  const depth=family==='relay'?3:2;
  const count=family==='relay'||family==='bundle'?2:3;
  const cycle=3+index%2;
  const editable=family!=='terminal';
  const tables=range(depth+1).map(k=>{
    const symbols=r.shuffle(range(cycle));
    const table=range(count).map(j=>{
      const a=symbols[j],b=symbols[(j+1)%cycle],c=symbols[(j+2)%cycle];
      if(!k)return family==='bundle'?[a,b]:family==='terminal'&&j===1?[a,c]:[a];
      if(k===depth)return j===0||family==='terminal'&&j===2?[a,c]:[a];
      if(family==='relay')return j===(k%2)?[a,b,c]:[a,b];
      if(family==='bundle')return j?[a,b]:[a,b,c];
      return j===1?[a]:[a,b];
    });
    // Distinct tokens can have a common consequence. The resulting
    // observation does not imply a unique converse mapping.
    if(family==='merge'&&k===depth)table[1]=table[0].slice();
    return table;
  });
  const ordered=r.shuffle(range(depth).flatMap(k=>range(count).map(j=>
    [k,tables[k][j].slice(),tables[k+1][j].slice()])));
  const tokens=r.shuffle(count===2?[0,1,r.draw(2)]:[0,1,2]);
  const input=tokens.flatMap(j=>tables[0][j]);
  const output=tokens.flatMap(j=>tables[depth][j]);
  const n=editable?ordered.length*2:output.length;
  const perm=r.shuffle(range(n));
  const entrance=i=>i%2===0&&ordered[i/2][0]===0;
  // All initial heads are needed; changing exactly one removes it.
  // For bundles they are equal-length words, so another cut cannot
  // supply the missing head. The second change is internal or final.
  const altered=editable?[perm.find(entrance),perm.find(i=>!entrance(i)&&
    ordered[Math.floor(i/2)][1+i%2].length>1)]:perm.slice(0,2);
  for(const i of altered){
    assert(Number.isInteger(i));
    const by=1+r.draw(cycle-1);
    const item=editable?ordered[Math.floor(i/2)][1+i%2]:output;
    for(let j=0;j<item.length;j++)if(editable||j===i)item[j]=(item[j]+by)%cycle;
  }
  return {edges:ordered,input,output,cycle,modifies:editable?'examples':'output',
    active:r.draw(n),reverse:!!r.draw(2),shift:r.draw(3)-1,size:family==='bundle'&&index%2?7:5};
}

function unresolved(index,r){
  const [a,b,c,d]=r.shuffle(range(4)),[u,v,w]=r.shuffle(range(3));
  const entries=[[0,[a],[u]],[0,[b],[v]],[0,[a,b],[w,w]],
    [1,[u],[a]],[1,[v],[b]],[1,[w],[c]]];
  const suffix=range(index+1).map(()=>b);
  return {edges:r.shuffle(entries),input:[a,b,...suffix],output:suffix.map(()=>d).concat(d,d),
    cycle:4,modifies:'output',active:r.draw(2+suffix.length),reverse:!!r.draw(2),shift:r.draw(3)-1};
}
export function population(seed){
  assert(/^[0-9a-f]{64}$/.test(seed));
  return [...strata,'rival'].flatMap(family=>range(family==='rival'?negative:size).map(index=>{
    const r=random('structural',seed,family,index);
    return {family,index,spec:family==='rival'?unresolved(index,r):chain(family,index,r)};
  }));
}