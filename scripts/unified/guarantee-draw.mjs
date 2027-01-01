// Examiner only. New C settings for common witnesses. No solver,
// scores, result tables or operator statistics participate in generation.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {draw} from './redistribution-draw.mjs';
import {canonicalBase} from './redistribution-results.mjs';
const numbers=n=>Array.from({length:n},(_,i)=>i);
const ordered=xs=>xs.slice().sort((a,b)=>a-b);
const prior='3095a8c1dddf19690eea002c785add0640cc12a4';
function source(seed){
  let tick=0;
  const int=m=>Math.floor(createHash('sha256').update(seed+'/'+tick++).digest().readUInt32LE(0)/4294967296*m);
  const mix=v=>{
    const x=v.slice();
    for(let i=x.length-1;i>0;i--){
      const j=int(i+1);
      [x[j],x[i]]=[x[i],x[j]];
    }
    return x;
  };
  return {int,mix};
}
const different=rows=>Array.from(new Map(rows.map(g=>[ordered(g).join(),ordered(g)])).values());
function passage({int,mix},i){
  const v=mix(numbers(6)),[h,j,a,b,c,d]=v,locks=ordered([h,j]);
  const start=mix(numbers(6)),blank=start.indexOf(0);
  [start[a],start[blank]]=[0,start[a]];
  const goal=start.slice();
  [goal[a],goal[b]]=[goal[b],goal[a]];
  const more=[[h,c],[j,d],[h,d],[j,c],[h,j],[c,d],[h,c,d],[j,c,d],[h,j,c],[h,j,d],[h,j,c,d]];
  const groups=different([[h,a],[j,a],[h,b],[j,b],...mix(more).slice(0,2+int(5))]);
  return {start,goal,locks,groups:mix(groups),limit:i%2?4:3};
}
function moves(rng,kind,index){
  const {int,mix}=rng,n=kind==='ring'?5+int(2):6;
  const sites=numbers(n),start=mix(sites);
  const locks=ordered(mix(sites.filter(i=>start[i])).slice(0,index%4?2:1));
  const bypass=sites.filter(i=>!locks.includes(i));
  const long=kind==='ring';
  const families=[mix(sites).slice(0,5)];
  if(!long)families.push(mix(bypass).slice(0,2),mix(sites).slice(0,3));
  const target=long?3+int(n===5?4:6):7+int(4);
  let groups=different(families);
  for(let k=0;k<160&&groups.length<target;k++){
    const size=long?4+int(n-3):2+int(n-1);
    groups=different([...groups,mix(sites).slice(0,size)]);
  }
  const goal=start.slice(),depth=2+int(6);
  for(let k=0;k<depth;k++){
    const g=groups[int(groups.length)];
    const old=goal.slice();
    for(let m=0;m<g.length;m++)goal[g[(m+1)%g.length]]=old[g[m]];
  }
  if(goal.join()===start.join()||locks.some(i=>!goal[i]))return;
  return {start,goal,locks,groups:mix(groups),limit:3+int(6)};
}
function skins({int,mix},world){
  return [false,true].map(k=>({across:!k,reversed:k,radius:k?3:2,along:4+int(5),
    base:4+int(3),pitch:9+int(2),colors:mix(numbers(16)).slice(0,world.start.length+1),
    order:mix(numbers(world.groups.length))}));
}
export function generate(sha){
  assert.match(sha,/^[0-9a-f]{40}$/);
  const known=new Set(draw(prior).map(z=>canonicalBase(z.world).full));
  const out=[];
  for(const kind of ['passage','ring','mixed'])for(const index of numbers(24)){
    for(let attempts=1;;attempts++){
      assert(attempts<=2048);
      const rng=source('common/1/'+sha+'/'+kind+'/'+index+'/'+attempts);
      const w=kind==='passage'?passage(rng,index):moves(rng,kind,index);
      if(!w)continue;
      const identity=canonicalBase(w).full;
      if(known.has(identity))continue;
      known.add(identity);
      out.push({kind,index,world:w,skins:skins(rng,w),attempts});
      break;
    }
  }
  return out;
}
