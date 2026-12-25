// Held-out interventions for the domain, click priority and contact radius.
// Reset to each public opening for a separate, non-autonomous experiment.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save} from './harness.mjs';
import {centroidField,centreOf,terminal,body,colourAt} from '../../src/gsa/centroid-field.mjs';
const [code,file]=process.argv.slice(2);
const spec=baseline.find(t=>t.code===code),host=dispatcher(spec.seed);
const go=([x,y])=>host.send({type:'action',actionId:6,data:{x,y}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const add=([x,y],[u,v])=>[x+u,y+v];
const anchor=[[0,0],...terminal];
function line([x,y],[u,v]){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
  return Array.from({length:n+1},(_,i)=>[Math.round(x+i*(u-x)/n),Math.round(y+i*(v-y)/n)]);
}
const out={code,autonomous:false,trials:[],radii:[],restored:0};
let prior={};
try{
  for(let l=1;l<=spec.levels;l++){
    const r=await host.send({type:'load',code,level:l});
    const m=centroidField(r.frame,prior);
    prior={basis:m.basis,wall:m.wall,floor:m.floor};
    const s=m.s,i=s.focus,k=m.groups.find(t=>t.ports.includes(i)),from=centreOf(s,k);
    const touches=([x,y],mask,solid)=>mask.some(([a,b])=>solid.has(r.frame[y+b]?.[x+a]));
    const wall=new Set([m.wall]);
    async function restore(hash){
      const z=await host.send({type:'undo'});
      assert.equal(digest(z.frame),hash);
      out.restored++;
    }
    const clicks=[];
    for(let y=2;y<m.h-2;y+=8)for(let x=3;x<m.w-2;x+=8)clicks.push([x,y]);
    for(let i=4;i<m.w-4;i+=10)clicks.push([0,i],[1,i],[i,0],[m.w-1,i],[i,m.h-1]);
    for(const p of clicks){
      const [x,y]=p,derived=centreOf({...s,loc:s.loc.with(i,p)},k);
      const j=s.loc.findIndex(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y))<=2);
      const kind=j>=0?'select':touches(p,anchor,wall)?'anchor':
        touches(derived,body,m.solids)?'centre':'legal';
      const expected=[kind==='legal'||j>=0&&j!==i,kind==='centre'?23:kind==='legal'?3:1];
      const z=await go(p);
      const changed=z.frame.some((row,v)=>row.some((c,u)=>u&&c!==r.frame[v][u]));
      const actual=[changed,z.frames.length];
      const crosses=line(from,derived).some(q=>touches(q,body,m.solids));
      out.trials.push({l,p,clipped:x<3||y<2||x>=m.w-2||y>=m.h-2,derived,kind,expected,actual,ok:same(actual,expected),crosses,
        before:digest(r.frame),after:digest(z.frame)});
      await restore(digest(r.frame));
    }
    const fresh=!out.radii.some(t=>t.kind===(m.paints.length?'ink':'goal'));
    if(!fresh||k.ports.length!==2)continue;
    const station=(m.paints[0]??m.targets[0]),kind=m.paints.length?'ink':'goal';
    const j=k.ports.find(t=>t!==i);
    const left=add(station.p,[12,0]);
    await go(left);
    const start=await go(s.loc[j]),before=digest(start.frame);
    const first=centreOf({...s,loc:s.loc.with(i,left)},k);
    for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){
      const d=add(station.p,[u,v]),p=d.map((a,b)=>2*a-left[b]);
      if(p[0]<3||p[1]<2||p[0]>=m.w-2||p[1]>=m.h-2)continue;
      if(touches(p,anchor,wall))continue;
      const z=await go(p);
      if(z.frames.length>1){
        const arrived=z.levelsCompleted>=l;
        const mask=arrived?null:colourAt(z.frame,d);
        out.radii.push({kind,l,left,first,p,d,u,v,arrived,mask,source:station.mask,
          match:kind==='goal'?arrived:same(mask,station.mask),images:z.frames.length,before,after:digest(z.frame)});
      }
      await restore(before);
    }
  }
}finally{host.close()}
if(file)save(file,out);
console.log(out.trials.length,out.trials.filter(t=>!t.ok).length,out.restored);
for(const [k,ts] of Object.entries(Object.groupBy(out.radii,t=>t.kind))){
  console.log(k,ts.length);
  for(let y=-6;y<=6;y++)console.log(Array.from({length:13},(_,i)=>{
    const p=ts.find(t=>t.v===y&&t.u===i-6);
    return !p?' ':p.match?'#':'.';
  }).join(''));
}
