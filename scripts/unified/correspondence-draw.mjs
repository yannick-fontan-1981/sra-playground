// Frozen C designs. No solver, action sequence or search involved in
// construction. The answer used to make the variation is not the judge.
import assert from 'node:assert/strict';
import {random,range} from './continuity-draw.mjs';

export const families=['wide','zip','swap','block'];
export const controls=['inverse','halt','lag','mixed','value','frozen'];
export const count=8;
export const rivals=4;

// Each type has two code words with distinct heads. The number of
// symbols may contract or expand twice. Shapes have no stable rank
// across bases. Control operations are defined on visible tokens.
export function composition(family,index,r){
  const editable=['swap','block'].includes(family);
  const wide=['wide','block'].includes(family);
  const length=family==='wide'||family==='zip'?3:2;
  const dictionary=range(length+1).map(k=>{
    const [a,b,c]=r.shuffle([0,1,2]);
    if(k===0)return [[a],[b]];
    if(k===length)return wide?[[a],[b,c]]:[[a],[b]];
    const first=(k+index)%2===0;
    if(!wide)return first?[[a,c],[b]]:[[a],[b,a]];
    return first?[[a,b],[b,c]]:[[a,c],[b,a]];
  });
  const edges=range(length).flatMap(k=>[0,1].map(j=>[k,dictionary[k][j],dictionary[k+1][j]]));
  const tokens=r.shuffle([0,1,...range(1+(index%2)).map(()=>r.draw(2))]);
  const input=tokens.flatMap(j=>dictionary[0][j]),output=tokens.flatMap(j=>dictionary[length][j]);
  // Keep the perturbation to one or two controllable units. Do not
  // use the difficulty, solvability or behavior of any tested player.
  const ordered=r.shuffle(edges.map(([type,a,b])=>[type,a.slice(),b.slice()]));
  const n=editable?2*ordered.length:output.length;
  // An edited entry at the first type removes one required head,
  // so a base never awards a free opening credit. The second change
  // cannot put it back. A coupled block is changed in every block base.
  const pick=r.shuffle(range(n));
  const entrance=i=>i%2===0&&ordered[i/2][0]===0;
  const altered=editable?[pick.find(entrance),
    ...(family==='block'||index%2?[pick.find(i=>!entrance(i)&&ordered[Math.floor(i/2)][1+i%2].length>1)]:[])]:
    pick.slice(0,1+index%2);
  for(const at of altered){
    const jump=1+r.draw(2);
    if(editable){
      const row=ordered[Math.floor(at/2)],side=1+at%2;
      row[side]=row[side].map(v=>(v+jump)%3);
    }else output[at]=(output[at]+jump)%3;
  }
  return {edges:ordered,input,output,active:r.draw(n),modifies:editable?'examples':'output',
    reverse:!!r.draw(2),shift:r.draw(3)-1};
}

// Two parses, two different conclusions of the proper length.
export function competitor(index,r){
  const [a,b,c]=r.shuffle([0,1,2]);
  return {edges:r.shuffle([[0,[a],[a]],[0,[a,b],[c,c]],[0,[b],[b]]]),
    input:[a,b,...range(index).map(()=>b)],output:range(index+2).map(()=>c),
    modifies:'output',active:r.draw(index+2),reverse:!!r.draw(2),shift:r.draw(3)-1};
}
export function bases(seed){
  assert(/^[0-9a-f]{64}$/.test(seed));
  return [...families.flatMap(family=>range(count).map(index=>({
    family,index,spec:composition(family,index,random('typed',seed,family,index))
  }))),...range(rivals).map(index=>({
    family:'rival',index,spec:competitor(index,random('competing',seed,index))
  }))];
}
export const conditions=family=>family==='rival'?['inverse']:controls;
