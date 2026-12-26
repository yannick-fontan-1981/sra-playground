// Intervention study for a field with contacts. Actions are tried
// from public prefixes. A second click may change direction, extent,
// focus, or nothing. Do not use repeated clicks as an undo shortcut.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {sources} from './graduate-bench.mjs';
import {evidence,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {meshes} from '../../src/gsa/factors/mesh.mjs';
import {network,branches,rotations} from '../../src/gsa/factors/junctions.mjs';

export function fields(s){
 const result=[];
 for(const g of meshes(s)){
   const net=network(g,true);
   if(!net)continue;
   const plan=branches(s,g,net,256)??rotations(g,net,256);
   if(plan)result.push({g,net,plan});
 }
 return result;
}
const tap=([x,y])=>({action:6,point:{x,y}});
export async function collect(r){
 const h=dispatcher(r.seed),b=bench(h,r);
 const levels=[],decisions=[];
 try{
   let w,commands,s=await b.prefix(0);
   for(const [i,step]of r.steps.entries()){
     const fresh=!i||r.steps[i-1].level!==step.level;
     if(fresh){
       const fs=fields(scan(s.frame));
       assert.equal(fs.length,1);
       const {g,plan}=fs[0];
       w=s.frame[0].length;
       commands=g.cells.map(t=>tap(t.p));
       for(const action of s.availableActionIds)if(action>0&&action<6)commands.push({action});
       const background=s.frame.findIndex(a=>a.some((_,x)=>x<g.box[0]||x>g.box[2]));
       if(background>=0){
         const x=g.box[0]>0?0:w-1;
         commands.push(tap([x,background]));
       }
       console.log(r.code,step.level,commands.length,b.costs.paid);
       levels.push({level:step.level,w,opening:i,law:plan.proof.law,sites:g.cells.length,commands});
     }
     const level=levels.at(-1),before=signature(s),probes=[];
     assert.equal(before,b.expected(i));
     for(const [j,c]of commands.entries()){
       const first=await b.call(c),credit=first.levelsCompleted>s.levelsCompleted;
       const record=v=>({result:signature(v),frame:pixels(v),credit:v.levelsCompleted>s.levelsCompleted,
         film:digest(v.frames),images:v.frames.length,...v.levelsCompleted>s.levelsCompleted&&{
           closing:v.frames.map(frame=>pixels({frame}))}});
       const entry={j,...record(first)};
       let last=first,steps=1;
       if(fresh&&j<level.sites&&!credit){
         last=await b.call(c);entry.repeat=record(last);steps++;
       }
       if(steps>1&&last.levelsCompleted===s.levelsCompleted&&last.canUndo){
         const u=await b.call({action:'undo'});b.costs.attempted++;
         if(signature(u)===entry.result){last=u;b.costs.undo++;entry.restoredFirst=true}
         else last=u;
       }
       const back=await b.restore(i,last,last.levelsCompleted>s.levelsCompleted,fresh);
       assert.equal(signature(back.state),before);
       entry.restore=back.restoration;
       probes.push(entry);
     }
     const chosen=commands.findIndex(c=>c.point&&c.point.x===step.point.x&&c.point.y===step.point.y);
     assert(chosen>=0);
     assert.equal(probes[chosen].result,step.after);
     if(step.film)assert.equal(probes[chosen].film,step.film);
     decisions.push({i,level:step.level,before,frame:pixels(s),chosen,probes});
     s=await b.advance(i);
   }
   return {code:r.code,source:r.hash,levels,decisions,proof:digest({levels,decisions}),cost:b.costs};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [code,out]=process.argv.slice(2);
 const v=await collect(sources.find(r=>r.code===code));
 console.log(code,v.decisions.flatMap(t=>t.probes).length,v.cost);
 save(out??evidence+'U153a-'+code+'-surface.json.gz',v);
}
