// Longer tests distinguish a mode of the actor, a single command
// effect and a property of an individual link between two bodies.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,save,evidence,read} from './harness.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {style,reverse} from '../../src/gsa/factors/joints.mjs';
import {moveGroup,goal,name,uncouple} from '../../src/gsa/factors/formation.mjs';
import {decode} from './distill-records.mjs';
import {actions,input} from './graduate-coupling.mjs';

export const command=(f,s,u)=>u<0?actions(f,s.a,[6])[-u-1]:
 {action:f.basis?.command({d:u}).d??u};
const motion=v=>[v.turn,...v.a,...v.b].join();
export function matches(f,state,frame,previous){
 const g=f.g;
 function site(i,color){
   const {bbox:b,source}=g.m.cells[i];
   const at=(p)=>{
     const [x,y]=f.basis?.point(p)??p;
     return frame[y]?.[x];
   };
   let n=0;
   for(let y=b[1];y<=b[3];y++)for(let x=b[0];x<=b[2];x++)if(at([x,y])===color)n++;
   return {ratio:n/g.m.stride**2,center:at(source)};
 }
 if(previous)for(const [j,i]of previous.b.entries()){
   if(!state.b.includes(i)&&!state.a.includes(i)&&site(i,g.hues[j]).ratio===1)return false;
 }
 for(const [k,i]of state.a.entries()){
   const {center,ratio}=site(i,g.actor);
   if(ratio<.16)return false;
   // A station can itself have a bright central mark.
   if(k===state.turn?center!==g.mark:center===g.mark&&!g.ports.has(i)&&!g.plates.has(i))return false;
 }
 for(const [k,i]of state.b.entries()){
   const {center,ratio}=site(i,g.hues[k]);
   if(ratio<.24||center===g.floor)return false;
 }
 return true;
}
export function casesFor(g,s){
 const free=uncouple(g,s);
 if(!free)return [];
 const result=[];
 for(const d of [1,2,3,4]){
   const t=moveGroup(g,free,d);
   if(!t||goal(g,t))continue;
   const back=moveGroup(g,t,reverse[d]);
   if(back&&name(back)===name(s)){
     result.push({type:'rejoin',steps:[d,reverse[d]],expected:s,rival:free});
     break;
   }
 }
 for(const [j]of s.a.entries()){
   if(j===s.turn)continue;
   const a=moveGroup(g,free,-j-1),b=moveGroup(g,s,-j-1);
   for(let d=1;d<=5;d++){
     const expected=moveGroup(g,a,d)??a,rival=moveGroup(g,b,d)??b;
     if(motion(expected)===motion(rival))continue;
     result.push({type:'control',steps:[-j-1,d],expected,rival});
     break;
   }
 }
 return result;
}
export function follow(f,t,opening,menu,frame){
 if(opening){
   f.boundary();f.setup(scan(frame),menu);
   assert(f.g);
 }
 const s=f.state,g=f.g;
 const u=t.action===6?-1-actions(f,s.a,[6]).findIndex(p=>p.point.x===t.point.x&&p.point.y===t.point.y):
   f.basis?.command({d:t.action},true).d??t.action;
 assert(u);
 const next=moveGroup(g,s,u);
 assert(next);
 f.known=style(g);
 f.state=next;
 return {s,g,u,next};
}
async function replayTests({source:r,trace,lessons}){
 const {branches,proof}=read(evidence+'U151b-'+r.code+'-links.json.gz');
 assert.equal(proof,digest(branches));
 const h=dispatcher(r.seed),b=bench(h,r),f=new Formation(lessons);
 const rows=[];
 try{
   for(const [i,t]of trace.events.entries()){
     const start=!i||trace.events[i-1].credit;
     const {s,g}=follow(f,r.steps[i],start,t.menu,start&&decode(t.frame,t.w));
     const row=branches[i];
     if(!row.changed)continue;
     for(const trial of casesFor(g,s)){
       const {steps,type,expected:a,rival:q}=trial;
       const before=await b.prefix(i);
       assert.equal(signature(before),row.before);
       const switched=await b.call(row.click);
       assert.equal(signature(switched),row.toggled);
       const c1=command(f,s,steps[0]),c2=command(f,s,steps[1]);
       const middle=await b.call(c1);
       assert.equal(signature(middle),row.cases.find(t=>t.c.action===c1.action&&t.c.point?.x===c1.point?.x&&t.c.point?.y===c1.point?.y).hash);
       const n=await b.call(c2);
       const credit=n.levelsCompleted>before.levelsCompleted;
       const score=v=>goal(g,v)===credit&&(credit||matches(f,v,n.frame,s));
       const hash=signature(n);
       const support=type==='rejoin'?hash===row.before:score(a);
       const rival=type==='rejoin'?hash===row.toggled:score(q);
       rows.push({i,type,steps,hash,frame:pixels(n),support,rival,credit});
     }
   }
   return {source:r.hash,code:r.code,rows,cost:b.costs,proof:digest(rows)};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [k,out]=process.argv.slice(2);
 const result=await replayTests(await input(k));
 const counts=Object.entries(Object.groupBy(result.rows,t=>[t.type,t.support,t.rival].join())).map(([k,v])=>[k,v.length]);
 console.log(k,counts,result.cost);
 save(out??evidence+'U151c-'+k+'-after.json.gz',result);
}
