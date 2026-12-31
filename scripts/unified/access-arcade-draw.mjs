// C only. Commit after drawing is never reused as a source of new samples.
import assert from 'node:assert/strict';
import {sha,random} from './continuing-draw.mjs';
import {laws,example} from './access-arcade.mjs';

export const families=['cross','bypass','stagger','decoy'];
const indices=n=>Array.from({length:n},(_,i)=>i);
const points=(s)=>indices(s.rows*s.cols).map(k=>[k%s.cols,Math.floor(k/s.cols)]);
function occupied(s,p){
  const all=[s.from,s.goal,...s.screens,...s.bridges,...s.contacts,...s.decoys];
  return all.some(q=>p[0]===q[0]&&p[1]===q[1]);
}
// Ignore appearance, pose and the law variant when checking that different
// bases really have different labelled geometries.
export function shape(s){
  const labels=new Map();
  for(const [k,sites]of Object.entries({o:[s.from],g:[s.goal],d:s.holes,b:s.bridges,
    a:s.screens,c:s.contacts,m:s.decoys??[]}))for(const p of sites){
      assert(p[0]>=0&&p[0]<s.cols&&p[1]>=0&&p[1]<s.rows&&!labels.has(p.join()));
      labels.set(p.join(),k);
    }
  return indices(8).map(i=>points(s).map(([x,y])=>{
    const p=[i&1?s.cols-1-x:x,i&2?s.rows-1-y:y];
    return [...(i&4?p.reverse():p),labels.get([x,y].join())??'.'].join('/');
  }).sort().join(',')).sort()[0];
}
function layout(family,r){
  const rows=r.pick([5,6,7]),cols=7,start=1+r.take(rows-2);
  const from=[1,start],goal=[6,r.take(rows)],all=indices(rows);
  const gap=r.pick(all.filter(y=>y!==start));
  const screens=all.filter(y=>family!=='bypass'||y!==gap).map(y=>
    [family==='stagger'&&y<gap?2:3,y]);
  const bridges=(family==='bypass'?all.filter(y=>y!==rows-1-gap):all).map(y=>[5,y]);
  const left=r.pick(all.filter(y=>y!==start));
  const contacts=[[r.take(2),left],[4,r.take(rows)]];
  const decoys=family==='decoy'?[[2,start],[4,r.pick(all.filter(y=>y!==contacts[1][1]))]]:[];
  const s={rows,cols,from,goal,screens,bridges,contacts,decoys};
  const choices=points(s).filter(p=>!occupied(s,p)&&p[0]!==5&&p[0]!==3&&
    Math.abs(p[0]-1)+Math.abs(p[1]-start)>1);
  const holes=r.shuffle(choices).slice(0,1+r.take(3));
  return {...s,holes,budget:r.pick([11,15,19]),merge:r.bit()};
}
function drawings(r){
  const pose=r.take(8);
  const style=r.take(2);
  return [0,1].map(i=>({motion:i?(pose+1+r.take(7))%8:pose,style:style^i,
    x:7+r.take(3),y:7+r.take(3),inks:r.shuffle(indices(15)).slice(0,9)}));
}
export function draw(seed,n=10){
  assert(/^[0-9a-f]{40}$/.test(seed)&&n===10);
  const known=new Set([shape(example())]),out=[];
  for(const family of families)for(const i of indices(n)){
    const r=random(['windows',seed,family,i]);
    let body,signature,tries=0;
    do{
      assert(++tries<=100);
      body=layout(family,r);
      signature=shape(body);
    }while(known.has(signature));
    known.add(signature);
    out.push({index:out.length,body,signature:sha(signature),family,tries,drawings:drawings(r)});
  }
  return out;
}
export function tasks(bases){
  return bases.flatMap(({index,body,drawings,family})=>laws.flatMap(law=>
    drawings.map((d,view)=>({index,family,law,view,spec:{...body,...d,law}}))));
}
export const demo=()=>[0,1].map((i)=>({index:i,family:'example',body:{...example(),merge:!!i},
  drawings:[{motion:0},{motion:5,style:1}]}));
