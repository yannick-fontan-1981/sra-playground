// Harder held-out addresses. Freeze predictions, then test unseen
// points at and across estimated edges. Do not update on the test set.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {domains,verdict} from './graduate-domains.mjs';

export function edges(scene,row){
 const hypotheses=domains(scene,row.point).filter(h=>row.final.includes(h.name));
 assert.deepEqual(hypotheses.map(q=>q.name),row.final);
 if(!hypotheses.length)return [];
 const avoid=new Set([row.point,...row.tests.map(t=>t.p),...row.probes.map(q=>q.choice.p),...row.seeds].map(key));
 const out=[];
 const offer=(ray,r,kind)=>{
   if(r<1)return;
   const p=row.point.map((n,j)=>n+ray[j]*r);
   if(!scene.label(p)||avoid.has(key(p)))return;
   avoid.add(key(p));
   out.push({p,kind,prediction:verdict(hypotheses,p)});
 };
 for(const d of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]]){
   let r=1;
   for(;r<=Math.max(scene.w,scene.h);r++){
     const p=row.point.map((n,j)=>n+d[j]*r);
     if(!scene.label(p)||verdict(hypotheses,p)!=='same')break;
   }
   offer(d,r-1,'inside');
   offer(d,r,'outside');
   offer(d,r+1,'beyond');
 }
 return out;
}
export function results(studies){
 const flat=studies.flatMap(t=>t.records.flatMap(t=>t.tests));
 const score=rows=>({n:rows.length,same:sum(rows,t=>+t.same),
   correct:rows.filter(t=>t.prediction===(t.same?'same':'different')).length,
   uncertain:rows.filter(t=>t.prediction==='uncertain').length});
 return {all:score(flat),regions:Object.fromEntries(Object.entries(Object.groupBy(flat,t=>t.kind)).map(([k,a])=>[k,score(a)])),
   challenged:studies.flatMap(t=>t.records.filter(r=>r.tests.some(q=>q.prediction==='same'&&!q.same||
      q.prediction==='different'&&q.same)).map(r=>[t.code,r.level])),
   costs:Object.fromEntries(Object.keys(studies[0].costs).map(k=>[k,sum(studies,t=>t.costs[k])]))};
}
async function measure(r,group,original){
 assert.equal(group.source,r.hash);
 const h=dispatcher(r.seed),b=bench(h,r);
 const records=[];
 try{
   for(const row of group.records){
     const {i,level,point,after,before}=row;
     const current=await b.prefix(i);
     assert.equal(signature(current),before);
     const seeds=original.audit.rows[i].forks.filter(t=>t.command.point)
       .map(({command:{point:{x,y}}})=>[x,y]);
     const tests=edges(scan(current.frame),{...row,seeds});
     for(const t of tests){
       const [x,y]=t.p;
       const actual=await b.call({action:6,point:{x,y}});
       const hash=signature(actual);
       const credit=actual.levelsCompleted>current.levelsCompleted;
       const {restoration,state}=await b.restore(i,actual,credit,!i||r.steps[i-1].level!==level);
       assert.equal(signature(state),before);
       Object.assign(t,{hash,frame:pixels(actual),same:hash===after,method:restoration,restored:before,credit});
     }
     await b.advance(i);
     records.push({i,level,point,tests,seeds});
   }
 }finally{h.close()}
 return {code:r.code,source:r.hash,costs:b.costs,records};
}
export async function evaluate(){
 const {results:training,proof}=read(evidence+'U159a-domains.json.gz');
 assert.equal(proof,digest(training));
 const entries=loadRegister().filter(e=>training.some(t=>t.code===e.code));
 const sources=verifiedSources(entries);
 const history=read(evidence+'U148a-branches.json.gz').cases;
 const studies=[];
 for(const r of sources){
   const group=training.find(t=>t.code===r.code);
   const entry=entries.find(e=>e.code===r.code);
   const original=history.find(t=>t.code===r.code)??read(evidence+entry.tag+'-graduates.json.gz').cases.find(t=>t.code===r.code);
   const study=await measure(r,group,original);
   studies.push(study);
   console.log(r.code,results([study]).all);
 }
 return {training:proof,studies,summary:results(studies),proof:digest(studies)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const t=await evaluate();
 save(evidence+'U159b-edges.json.gz',t);
 console.log(t.summary);
}
