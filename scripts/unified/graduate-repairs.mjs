// The suffix cannot consult the archive of winning gestures. Build it
// from the first board and the public state reached after the branch.
// Cost includes rebuilding each public prefix and the intervention.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {save,digest,read,evidence} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {origin} from './graduate-flow.mjs';
import {measured} from '../../src/gsa/factors/junctions.mjs';
import {operate,reconcile,correctionPath,resume} from '../../src/gsa/factors/propagation.mjs';

function plain(s){return {w:s.frame[0].length,h:s.frame.length,rows:s.frame}}
const point=({p:[x,y]})=>({action:6,point:{x,y}});
async function run(k,openingOnly=false){
 const r=read(evidence+'U153a-'+k+'-surface.json.gz');
 const ref=sources.find(t=>t.code===k);
 assert.equal(ref.hash,r.source);
 const h=dispatcher(ref.seed),b=bench(h,ref),cases=[];
 try{
   for(const level of r.levels){
     const first=await b.prefix(level.opening);
     const plan=origin(first.frame);
     const {cfg,route,goal}=plan.process;
     for(const row of r.decisions.filter(t=>t.level===level.level)){
       if(openingOnly&&row.i!==level.opening)continue;
       const offset=row.i-level.opening;
       const current=route[offset].before;
       for(const t of row.probes){
         const c=level.commands[t.j];
         const cmd={d:c.action,...c.point&&{p:[c.point.x,c.point.y]}};
         let state=current,scene=await b.prefix(row.i);
         assert.equal(signature(scene),row.before);
         for(const a of [t,t.repeat].filter(Boolean)){
           if(a!==t){
             scene=await b.prefix(row.i);
             scene=await b.call(c);
             assert.equal(signature(scene),t.result);
           }
           scene=await b.call(c);assert.equal(signature(scene),a.result);
           const provisional={process:{cfg,route:[{before:state}],goal}};
           state=operate(cfg,state,cmd);
           if(a.credit)continue;
           const path=resume(provisional,cmd,plain(scene),256,measured);
           if(!path){
             cases.push({i:row.i,j:t.j,repeat:t!==a,reason:'unrecognized'});continue;
           }
           const order=path.steps.map(step=>step.to);
           const check=correctionPath(cfg,state,goal,256);
           assert.deepEqual(order,check.steps.map(t=>t.to));
           const proof=[];
           let won=false,valid=true;
           for(const [j,step]of path.steps.entries()){
             const expected=path.route[j].after;
             const n=await b.call(point(step.command));
             won=n.levelsCompleted>scene.levelsCompleted;
             const outcome=reconcile(cfg,expected,plain(n),won,n.frames,measured);
             valid=!!(outcome.credit&&outcome.active&&outcome.local&&outcome.focus);
             proof.push({hash:signature(n),valid,won});
             if(won||!valid)break;
             scene=n;
           }
           cases.push({i:row.i,j:t.j,repeat:t!==a,selected:row.chosen===t.j&&a===t,
             order,won,valid,executed:proof.length,proof:digest(proof)});
         }
       }
     }
     console.log(k,level.level,b.costs.paid,cases.length,cases.filter(t=>!t.won||!t.valid).length);
   }
 }finally{h.close()}
 return {code:k,surface:r.proof,source:r.source,openingOnly,cases,cost:b.costs,proof:digest(cases)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [name,out,mode]=process.argv.slice(2);
 const study=await run(name,mode==='opening');
 save(out??evidence+'U153b-'+name+'-repairs.json.gz',study);
}
