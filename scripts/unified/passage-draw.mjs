// C only. Structural parameters are examiner-side and cannot be passed
// to a controller. The two presentations of each base are correlated.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const strata=['displace','fill','hold','stationary','detour','pinned'];
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const range=n=>Array.from({length:n},(_,i)=>i);
export function fixture(kind,{j=4,r=2,gap=3,slot=1,pad=0,weight=2,cy=2,start=1,block=0}={}){
  assert(strata.includes(kind));
  const wall=new Set(),water=[],gates=[];
  const span=kind==='hold'?2:1,edge=j+span-1;
  const hinge=edge+2+r,bank=hinge+1,far=bank+gap;
  const w=far+1,h=far-hinge+1,b=h-1;
  assert(slot>0&&slot<b&&cy>0&&cy<b&&weight>0&&weight<j-1);
  const id=(x,y)=>x+y*w;
  for(const y of range(h)){
    for(let x=bank;x<far;x++)water.push(id(x,y));
    if(y<Math.max(0,b-pad))wall.add(id(far,y));
    for(let x=j;x<=edge;x++){
      if(y===slot){
        if(!['displace','stationary','pinned'].includes(kind))gates.push(id(x,y));
      }else if(kind!=='detour'||y!==b)wall.add(id(x,y));
    }
  }
  const mirror=id(kind==='stationary'?hinge:hinge-r,b);
  if(kind==='pinned')wall.add(mirror-1);
  if(block>0)wall.add(id(edge+1,block-1));
  // In one class the contact becomes reachable only after crossing.
  // No identity or order of prerequisite is signalled to the reader.
  const plate=!gates.length?null:kind==='fill'?id(far,0):id(j-1,cy);
  if(plate!==null)wall.delete(plate);
  const crate=plate==null?null:id(weight,cy);
  const actor=id(0,start);
  return {w,h,wall:[...wall].sort((a,b)=>a-b),water,
    plate,gates,actor,crate,mirror,dirs:[1,4],target:id(far,b-pad)};
}
function rotate(x){
  const at=p=>p==null?null:(x.h-1-Math.floor(p/x.w))+(p%x.w)*x.h;
  const site=k=>[k,x[k].map(at).sort((a,b)=>a-b)];
  const object=k=>[k,at(x[k])];
  return {w:x.h,h:x.w,...Object.fromEntries(['wall','water','gates'].map(site)),
    ...Object.fromEntries(['plate','actor','crate','mirror','target'].map(object)),
    dirs:x.dirs.map(d=>[0,4,3,1,2][d])};
}
export function view(x,t){
  assert(Number.isInteger(t)&&t>=0&&t<=3);
  for(let i=0;i<t;i++)x=rotate(x);
  return structuredClone(x);
}
// The conventional semantic layer is deliberately supplied. Only the
// inferred need and the project, not the perception, are under test.
export function surface(x){
  const {w,h,wall,water,gates,plate,actor,crate,mirror,dirs,target}=x;
  const record=i=>({i,dir:1,reversed:false,open:false,submerged:true,layered:false});
  return {relation:'mobility',places:range(w*h).map(i=>[i%w,Math.floor(i/w)]),
    pool:{w,walls:wall.slice(),water:water.slice(),gates:gates.map(record),
      conditions:plate===null?[]:[{plates:[plate],gates:gates.slice(),op:'all'}],
      encountered:[],reflectors:[{incline:dirs.includes(1)===dirs.includes(4)?1:-1,directions:dirs.slice()}],
      simultaneous:false,disproved:[]},
    marks:[{site:target,role:'agent',layer:null}],
    state:{turn:0,agents:[actor],crates:crate===null?[]:[crate],mirrors:[mirror],threats:[],bridges:[]},
    laws:[[{axial:true,from:[1,0],to:[2,0],translation:true,permute:false}]]};
}
export function observation(x,remaining){
  const pixels=Array(x.w*x.h).fill(0);
  for(const [i,sites]of [x.wall,x.water,x.gates,[x.plate],[x.crate],[x.mirror],[x.actor],[x.target]].entries())
    for(const p of sites)if(p!==null){assert.equal(pixels[p],0);pixels[p]=i+1}
  const frame=range(x.h).map(y=>pixels.slice(y*x.w,(y+1)*x.w));
  return {frame,facts:surface(x),remaining,menu:[1,2,3,4,5]};
}
export const canonical=x=>hash(surface(x));
export function draw(seed){
  assert(/^[a-f0-9]{40}$/.test(seed));
  // Exclude the designed fixtures. Older unit-test rectangles lack
  // the separating wall and have no such side chamber.
  const used=new Set(strata.map(kind=>canonical(fixture(kind))));
  const archive=[];
  for(const kind of strata){
    let counter=0;
    function int(bound){
      const value=Number.parseInt(hash([seed,kind,counter++]).slice(0,12),16);
      return Math.floor(value/2**48*bound);
    }
    for(let i=0;i<20;i++){
      for(let tries=0;;tries++){
        assert(tries<500);
        const j=3+int(4),gap=2+int(4);
        const form={j,gap,r:1+int(3),slot:1+int(gap),weight:1+int(j-2),
          cy:1+int(gap),start:int(gap+2),pad:int(3),block:int(3)};
        const base=fixture(kind,form),id=canonical(base);
        if(used.has(id))continue;
        used.add(id);
        archive.push({kind,i,base,id,rotations:[0,1+i%3]});
        break;
      }
    }
  }
  return archive;
}
