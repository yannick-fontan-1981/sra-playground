// Fresh C, separate geometry. All panels have three independent sources.
// Keep hard, impossible and ambiguous instances. No pilot imports.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ring,same} from './referential-world.mjs';
import {ceiling} from './referential-limits.mjs';

export const families=['fork','loop','geometry','distractor','sparse','delayed'];
const indices=n=>Array.from({length:n},(_,i)=>i);
const invert=(bits,where)=>bits.map((b,i)=>where.includes(i)?1-b:b);
function rotate([x,y],turn){
  if(turn>=4)x=-x;
  for(let j=0;j<turn%4;j++)[x,y]=[-y,x];
  return [x,y];
}
const index=p=>ring.findIndex(q=>same(q,p));
const to=(j,[u,v])=>index([ring[j][0]+u,ring[j][1]+v]);

function random(key){
  let serial=0;
  const n=count=>{
    assert(Number.isSafeInteger(count)&&count>0);
    return createHash('sha256').update(key+'/'+serial++).digest().readUInt32LE()%count;
  };
  const permute=arr=>{
    arr=arr.slice();
    for(let m=arr.length;m>1;m--){
      const i=n(m);
      [arr[i],arr[m-1]]=[arr[m-1],arr[i]];
    }
    return arr;
  };
  return {n,permute,pick:a=>a[n(a.length)]};
}
function feature(j,mode){
  const [u,v]=ring[j];
  return mode===1?Math.abs(u*v):mode===2?Math.abs(u):Math.abs(v);
}
function sample(kind,i,key){
  const {n,permute,pick}=random(key),bits=indices(8);
  const phase=n(2),turn=n(8),mode=1+i%3,w=i%2===0;
  const compact=kind==='sparse',competing=kind==='delayed',decoy=kind==='distractor';
  const references=permute(compact?[0,0,0]:[0,0,1]);
  const x=5+n(2),y=5+n(2);
  const positions=permute([[1,1],[x,1],[1,y],[x,y]]).slice(0,3);
  const panels=positions.map(([x,y],k)=>{
    let weight=2+n(5);
    if(compact)weight=k===2?4+2*(i%2):0;
    let tokens=permute(bits.map(j=>Number(j<weight)));
    if(decoy||competing){
      // Equal reference frames, distinct meanings. An apparently
      // predictive sign disagrees with a coordinate on two or four sites.
      const dissent=competing?(k===0?4:k===1?2:0):(k===2?2:0);
      const mapping=permute(bits).slice(0,dissent);
      tokens=Array(8);
      for(const j of bits){
        const bit=feature(j,mode);
        tokens[index(rotate(ring[j],turn))]=mapping.includes(j)?1-bit:bit;
      }
    }
    return {x,y,base:references[k],tokens};
  });
  const ref=j=>w?references[Math.floor(j/8)]:0;
  const value=(b,j)=>b^phase^ref(j);
  const ids=indices(24);
  const bySign=ids.map(j=>value(panels[Math.floor(j/8)].tokens[index(rotate(ring[j%8],turn))],j));
  const byGeometry=ids.map(j=>value(feature(j%8,mode),j));
  const goal=decoy||competing||kind==='geometry'?byGeometry:bySign;
  const marks=ids.map(()=>[]);
  const axis=pick(ring.filter(([u,v])=>!u||!v));
  const adjacent=bits.filter(j=>to(j,axis)>=0),unconnected=bits.filter(j=>to(j,axis)<0);
  const linked=[];
  if(kind==='fork'||kind==='loop'){
    for(let k=0;k<3;k++){
      const site=pick(adjacent),target=to(site,axis);
      linked.push(8*k+site);
      if(kind==='loop'){
        marks[8*k+site]=[axis];
        // A zero component stays +0 across the JSON worker/replay boundary.
        marks[8*k+target]=[axis.map(t=>t===0?0:-t)];
      }else{
        const second=pick(ring.filter(d=>!same(d,axis)&&to(site,d)>=0));
        marks[8*k+site]=[axis,second];
        marks[8*k+pick(unconnected)]=[axis,second];
      }
    }
  }
  let rules,limit,start;
  if(compact||competing){
    const other=compact?ids.map(()=>phase):bySign;
    const diff=permute(ids.filter(j=>goal[j]!==other[j]));
    assert([4,6].includes(diff.length));
    const count=[1,2,3][i%3];
    const fixed=Math.min(count,diff.length-1);
    const unrelated=pick(ids.filter(j=>!diff.includes(j)));
    start=invert(goal,[...diff.slice(0,fixed),unrelated]);
    limit=1+Math.max(fixed,diff.length-fixed)+(i%4>=2?diff.length:0);
    rules=[{scope:'contact',goal},{scope:'contact',goal:other}];
  }else{
    const errors=linked.length?[pick(linked),...permute(ids.filter(j=>!marks[j].length)).slice(0,1+i%3)]:
      permute(ids).slice(0,2+i%3);
    start=invert(goal,errors);
    const fan=kind==='fork'||kind==='loop';
    if(!fan){
      // Include a variation without a direct witness of the second
      // effect, plus variation with one uncertain propagation per panel.
      for(let k=0;k<3;k++)marks[8*k+pick(i%4===0?unconnected:adjacent)]=[axis];
    }
    limit=errors.length+(i%4);
    rules=[{scope:fan&&i%3===1?'remote':'contact',goal},{scope:'both',goal}];
  }
  const world={panels,marks,limit,start};
  const skins=[1,2].map(zoom=>{
    const pad=1+n(2),coordinate=j=>n(65-(j+1)*(3*zoom+pad)-3*zoom);
    return {zoom,pad,z:permute(indices(16)).slice(0,6),origin:[coordinate(x),coordinate(y)]};
  });
  return {kind,world,skins,rules,bound:ceiling(world,rules),design:{phase,turn,mode,relative:w}};
}
export function generate(sha){
  assert(/^[0-9a-f]{40}$/.test(sha));
  const items=families.flatMap(k=>indices(20).map(i=>sample(k,i,'trios/v1/'+sha+'/'+k+'/'+i)));
  // Exact duplicates, and prototypes differing only by panel order
  // or coordinates, are not independent. Stop before a measurement.
  const fingerprint=({world:w})=>JSON.stringify(w.panels.map(({base,tokens},k)=>
    JSON.stringify([base,tokens,w.start.slice(8*k,8*k+8),w.marks.slice(8*k,8*k+8)])).sort());
  assert(items.every(t=>t.world.panels.length===3));
  assert.equal(new Set(items.map(fingerprint)).size,items.length);
  return items;
}
