// Expand each public decision prefix to the available point targets.
// Discard no-op gestures only after actual intervention and restoration.
// The evaluation uses the archived observation, never a private snapshot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {evidence,read,save,digest} from './harness.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {sources} from './graduate-bench.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {meshes} from '../../src/gsa/factors/mesh.mjs';
import {products} from '../../src/gsa/factors/products.mjs';
import {describeField} from '../../src/gsa/factors/visits.mjs';

export function field(s){
 for(const grid of meshes(s)){
   const candidate=describeField(s,grid);
   if(candidate)return {...candidate,grid};
 }
 return [...products(s)][0];
}
const point=([x,y])=>({action:6,point:{x,y}});
export function targets(s,menu){
 const model=field(s);
 const sites=model.grid?model.grid.cells.map(t=>t.p):model.edges[model.start].map(t=>t.command.p);
 const commands=sites.map(point);
 // Look for equivalent commands even when independently projected
 // relations disagree about what a move does to the history.
 for(const d of menu)if(d>0&&d<6)commands.push({action:d});
 const outside=s.all.find(t=>t.margin===0&&!t.bounded&&t.mask.some(([x,y])=>x+t.x===0||y+t.y===0));
 if(outside){
   const [x,y]=outside.mask.find(([x,y])=>x+outside.x===0||y+outside.y===0);
   commands.push(point([x+outside.x,y+outside.y]));
 }
 return {law:model.law,sites:sites.length,commands};
}
async function visit(r,c){
 reviewCase(r,c.trace,c.audit);
 const h=dispatcher(r.seed),b=bench(h,r);
 try{
   let s=await b.prefix(0);
   const experiments=[],levels=[];
   for(const [i,t]of r.steps.entries()){
     const opening=!i||t.level!==r.steps[i-1].level;
     if(opening){
       const plan=targets(scan(s.frame),s.availableActionIds);
       levels.push({level:t.level,opening:signature(s),...plan});
     }
     const {commands}=levels.at(-1);
     const before=signature(s);
     assert.equal(before,b.expected(i));
     const trials=[];
     for(const [j,command]of commands.entries()){
       const n=await b.call(command);
       const credit=n.levelsCompleted>s.levelsCompleted;
       const result=signature(n);
       const back=await b.restore(i,n,credit,opening);
       assert.equal(signature(back.state),before);
       trials.push({j,result,credit,frame:pixels(n),film:digest(n.frames),images:n.frames.length,method:back.restoration});
     }
     const selected=commands.findIndex(k=>k.action===t.action&&k.point?.x===t.point?.x&&k.point?.y===t.point?.y);
     assert(selected>=0);
     assert.equal(trials[selected].result,t.after);
     s=await b.advance(i);
     experiments.push({i,level:t.level,before,selected,trials});
   }
   return {code:r.code,source:r.hash,levels,experiments,costs:b.costs,proof:digest([levels,experiments])};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const samples=read(archive),cases=[];
 for(const k of ['AMZE','ZIPP','COMB']){
   const r=sources.find(t=>t.code===k);
   const a=await visit(r,samples.cases.find(t=>t.code===k));
   console.log(k,a.experiments.length,a.experiments.flatMap(t=>t.trials).length,a.costs);
   cases.push(a);
 }
 save(process.argv[2]??evidence+'U150a-sites.json.gz',{cases});
}
