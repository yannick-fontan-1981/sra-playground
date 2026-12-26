// Public intervention results are compared after the projected consequence
// has been fixed. The pilot never imports the bench or its records.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {archive} from './graduate-archive.mjs';
import {decode} from './distill-records.mjs';
import {field,targets} from './graduate-sites.mjs';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {route} from '../../src/gsa/factors/visits.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
import {revisit,precedents,obligations} from '../../src/gsa/factors/continuations.mjs';
import {expectations,forecastVisit,checkVisit} from '../../src/gsa/factors/itinerary-feedback.mjs';

export function predict(m,path,points,command,j){
 const from=path.at(-1),choices=m.edges[from];
 const action=command.action;
 if(m.law==='product'){
   const control=j<points?j:action===6?-1:action-1;
   const step=choices.find(e=>e.factor===control);
   if(!step)return {kind:'inactive'};
   const next=revisit(path,step.to,false);
   const complete=new Set(next.path).size===m.required.length;
   return {kind:complete?'complete':next.first?'acquire':'duplicate',next:next.path,step,alias:control,complete};
 }
 if(m.law==='directed'){
   const step=j<points&&choices.find(z=>z.to===j);
   if(!step)return {kind:'spent'};
   const complete=step.to===m.goal;
   return {kind:complete?'arrival':choices[0]===step?'near':'far',next:path.concat(j),step,complete};
 }
 const to=j<points?j:action===5?path.at(-2):action===6?undefined:m.grid.neighbor(from,unit[action],1);
 const walk=choices.find(t=>t.to===to);
 if(to==null||to===from||j>=points&&action!==5&&!walk)return {kind:'still'};
 const next=revisit(path,to,true);
 if(!next.first)return {kind:'cut',next:next.path};
 if(!walk)return {kind:'still'};
 if(to===m.goal&&next.path.length!==m.required.length)return {kind:'early'};
 const complete=to===m.goal;
 return {kind:complete?'terminal':'extend',next:next.path,step:walk,alias:to,complete};
}
const count=(obj,k,n=1)=>obj[k]=(obj[k]??0)+n;
export function assessment(c,events){
 assert.equal(digest([c.levels,c.experiments]),c.proof);
 assert.equal(c.experiments.length,events.length);
 const results={code:c.code,decisions:events.length,cost:c.costs,totals:{},levels:[]};
 for(const level of c.levels){
   const {commands,sites}=level;
   const es=c.experiments.filter(t=>t.level===level.level),opening=events[es[0].i];
   const state=scan(decode(opening.frame,opening.w)),m=field(state);
   assert.deepEqual(targets(state,opening.menu),{commands,sites,law:m.law});
   const before=route(m,events.length,false),after=route(m,events.length,true);
   const data=expectations(state,m,es.length);
   let path=[m.start];
   const rec={level:level.level,sites,length:es.length,search:before.proof.expanded,
     revised:after.proof,actions:{},coincident:0,notShortest:0,checks:{},deviations:[]};
   if(m.law==='coverage'){
     rec.first=m.edges[m.start].map(({to})=>{
       const required=m.required.filter(i=>i!==m.start&&i!==to);
       const edges=m.edges.map(row=>row.filter(e=>e.to!==m.start));
       const test=obligations(edges,to,m.goal,new Set(required));
       // Use an independent search without the added constraint to
       // cross-check the surviving links on the small public grids.
       const path=tour({edges,start:to,goal:m.goal,required,limit:required.length});
       return {to,rejection:test?.impossible,found:!!path};
     });
   }
   const cost=m.law==='directed'?precedents(m.edges,m.goal):null;
   // Only a detached register that predicts a unit decrement on the
   // selected prefix can continue to support the expense hypothesis.
   for(const e of es){
     const event=events[e.i],s=scan(decode(event.frame,event.w));
     const selected=commands[e.selected];
     assert.equal(selected.action,event.d);
     assert.deepEqual([selected.point.x,selected.point.y],event.xy);
     const check=(k,value,j)=>{
       const stats=rec.checks[k]??={yes:0,no:0};
       if(value)stats.yes++;
       else{stats.no++;rec.deviations.push({i:e.i,j,k})}
     };
     let advance;
     assert.equal(e.trials.length,commands.length);
     for(const [j,command]of commands.entries()){
       const p=predict(m,path,sites,command,j);
       const forecast=p.step&&!p.complete?forecastVisit(s,data,p.step):undefined;
       const t=e.trials[j];
       assert.equal(t.j,j);
       count(rec.actions,p.kind);count(results.totals,p.kind);
       check('credit',!!p.complete===t.credit,j);
       if(t.result===e.trials[e.selected].result&&j!==e.selected)rec.coincident++;
       if(p.alias!=null&&p.alias!==j)check('sameTarget',e.trials[p.alias].result===t.result,j);
       if(p.kind==='cut')check('exactPrefix',es[p.next.length-1].before===t.result,j);
       if(['early','still','inactive'].includes(p.kind))check('unchanged',t.result===e.before,j);
       if(p.step&&cost&&cost.distance[p.step.to]>es.length-path.length)rec.notShortest++;
       if(p.kind==='spent'||forecast&&!t.credit){
         const n=scan(decode(t.frame,event.w));
         if(p.kind==='spent'){
           const [x,y]=data.mark.sites[path.at(-1)];
           check('stationary',n.kinds.get(data.mark.kind)?.some(t=>t.p[0]===x&&t.p[1]===y),j);
           check('expense',data.meters.some(reg=>reg.points.filter(([x,y])=>n.rows[y][x]===reg.base).length===reg.left-1),j);
         }else{
           const result=checkVisit(n,data,forecast,p.step);
           for(const [name,v]of Object.entries(result)){
             if(name==='reserves')check('expense',v.some(Boolean),j);
             else if(name!=='compatible')check(name,v,j);
           }
         }
         if(j===e.selected)advance=()=>checkVisit(n,data,forecast,p.step,true);
       }
       if(j===e.selected){
         assert(p.next);
         if(!p.complete)assert.equal(t.frame,events[e.i+1].frame);
       }
     }
     advance?.();
     path=predict(m,path,sites,selected,e.selected).next;
     assert.deepEqual(data.path.at(-1),event.credit?path.at(-2):path.at(-1));
   }
   rec.meters=data.meters.map(h=>h.points.length);
   results.levels.push(rec);
 }
 return results;
}
export function summarize(d){
 const counts={},checks={};
 for(const v of d){
   for(const [k,n]of Object.entries(v.totals))count(counts,k,n);
   for(const l of v.levels)for(const [k,x]of Object.entries(l.checks)){
     const row=checks[k]??={yes:0,no:0};
     row.yes+=x.yes;row.no+=x.no;
   }
 }
 return {counts,checks};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const branches=read(archive),panels=read(evidence+'U150a-sites.json.gz').cases;
 const rows=panels.map(c=>assessment(c,branches.cases.find(t=>t.code===c.code).trace.events));
 const total=summarize(rows);
 console.log(total);
 save(process.argv[2]??evidence+'U150a-assessment.json',{rows,total});
}
