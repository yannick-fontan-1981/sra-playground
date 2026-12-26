// Compare the full affected set with a local edit. Reconstruct the
// controller and every branch using only the original public frames.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {save,digest,read,evidence} from './harness.mjs';
import {sources} from './graduate-bench.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {proposals,measured} from '../../src/gsa/factors/junctions.mjs';
import {reconcile,operate,feedback,correctionPath,delta,reading} from '../../src/gsa/factors/propagation.mjs';
const face=(frame,w)=>({w,h:frame.length/w,rows:decode(frame,w)});
const command=c=>({d:c.action,...c.point&&{p:[c.point.x,c.point.y]}});
const sum=a=>a.reduce((x,y)=>x+y,0);
export function origin(rows){
 const candidates=proposals(scan(rows),[6],256,{exactSides:true});
 // The opposite sense is also available to the autonomous pilot.
 // The test below is on the original unreflected orientation.
 return candidates.find(p=>p.process&&p.proof.sense!==-1);
}
function stats(entries){
 const count=f=>entries.filter(f).length;
 const edits=entries.filter(t=>t.effect.edit);
 return {trials:entries.length,chosen:count(t=>t.chosen),
   credit:count(t=>t.check.credit),won:count(t=>t.effect.complete),
   local:count(t=>t.check.local),affected:count(t=>t.check.active),focus:count(t=>t.check.focus),
   frames:count(t=>t.check.frames?.length),control:count(t=>t.d!==6),repeated:count(t=>t.repeated),
   different:count(t=>t.repeated&&!t.reset),
   edits:edits.length,remote:edits.filter(t=>t.effect.added.concat(t.effect.removed).some(j=>j!==t.effect.focus)).length,
   unchanged:edits.filter(t=>!t.effect.added.length&&!t.effect.removed.length).length,
   decrease:edits.filter(t=>t.effect.added.length<t.effect.removed.length).length,
   replan:count(t=>t.repair!=null),maxRepair:Math.max(...entries.map(t=>t.repair??0)),
   signs:sum(entries.map(t=>t.signs?.predicted??0)),agreement:sum(entries.map(t=>t.signs?.hits??0))};
}
export function assess(k){
 const r=read(evidence+'U153a-'+k+'-surface.json.gz');
 const ref=sources.find(t=>t.code===k);
 assert.equal(r.source,ref.hash);
 assert.equal(r.proof,digest({levels:r.levels,decisions:r.decisions}));
 const levels=[],trials=[];
 for(const {w,opening:i,level,commands,sites}of r.levels){
   const first=r.decisions[i];
   const {process:{cfg,route,goal},proof}=origin(decode(first.frame,w));
   const decisions=r.decisions.filter(t=>t.level===level);
   const start=trials.length;
   assert.equal(decisions.length,route.length);
   for(const d of decisions){
     const base=route[d.i-i].before;
     assert.equal(ref.steps[d.i].after,d.probes[d.chosen].result);
     assert.equal(d.probes.length,commands.length);
     const previous=reading(cfg,face(d.frame,w),measured);
     assert.deepEqual(previous.active,base.show.active);
     const labels=new Map(cfg.calibration);
     feedback(base.show.compare,previous.inks,labels,true);
     for(const t of d.probes){
       const cmd=command(commands[t.j]);
       let prior=base;
       const map=new Map(labels);
       for(const a of [t,t.repeat].filter(Boolean)){
         const next=operate(cfg,prior,cmd);
         const effect=delta(prior,next);
         const {actual,...check}=reconcile(cfg,next,face(a.frame,w),a.credit,a.closing?.map(f=>decode(f,w)),measured);
         const signs=feedback(next.show.compare,actual?.inks,map,true);
         const reset=!!(t!==a&&String(actual?.active)===String(previous.active)&&
           JSON.stringify(actual?.ports)===JSON.stringify(previous.ports));
         const suffix=a.credit?undefined:correctionPath(cfg,next,goal,256);
         const chosen=t===a&&t.j===d.chosen;
         if(chosen)feedback(next.show.compare,actual?.inks,cfg.calibration,true);
         trials.push({i:d.i,level,j:t.j,d:cmd.d,chosen,repeated:t!==a,reset,check,signs,effect,
           repair:suffix?.steps.length,alternative:!a.credit&&!suffix});
         prior=next;
       }
     }
   }
   const data=trials.slice(start);
   levels.push({level,sites,law:proof.law,root:cfg.root,tree:cfg.tree,paths:cfg.paths,
     targets:goal.extent??goal.ports,obligation:goal.show,opening:cfg.initial.show,
     proof,stats:stats(data),decisions:data.filter(t=>t.chosen).map(t=>({i:t.i,effect:t.effect}))});
 }
 return {code:k,source:r.source,surface:r.proof,cost:r.cost,levels,trials,stats:stats(trials)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const records=['THER','PIPE'].map(assess);
 for(const t of records)console.log(t.code,t.stats);
 save(process.argv[2]??evidence+'U153a-flow.json.gz',{records,proof:digest(records)});
}
