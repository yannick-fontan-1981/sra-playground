// A fresh action in each available level. Hold out entire origins
// (including similar families), then freeze the test locations before
// asking even one question. No old fork, response or game label goes
// into the dispatcher of hypotheses.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {allCases} from './graduate-extensions.mjs';
import {decode} from './distill-records.mjs';
import {scan,key,contains} from '../../src/gsa/factors/scene.mjs';
import {domains,narrow,consensus,boundaries,contrast} from '../../src/gsa/factors/response-domains.mjs';
const xy=q=>[q.point.x,q.point.y];
const names=a=>a.map(h=>h.name);
const extended=(s,p)=>domains(s,p).concat(boundaries(s,p));
const fits=(bank,items)=>items.reduce((a,t)=>narrow(a,t.p,t.same),bank);
function fit(cases,a,b){
 assert.equal(a.proof,b.training);
 assert.equal(a.proof,digest(a.results));
 assert.equal(b.proof,digest(b.studies));
 return a.results.map(g=>{
   const item=cases.find(t=>t.code===g.code);
   const group=b.studies.find(t=>t.code===g.code);
   assert.equal(item.source.hash,g.source);
   assert.equal(group.source,g.source);
   const fields=g.records.map(r=>{
     const event=item.trace.events[r.i];
     const scene=scan(decode(event.frame,event.w));
     const e=group.records.find(t=>t.i===r.i);
     assert.equal(event.ref,r.after);
     const rows=[...e.seeds.map(p=>({p,same:true})),...r.probes.map(t=>({p:t.choice.p,same:t.result.same})),
       ...r.tests.map(t=>({p:t.p,same:t.result.same})),...e.tests];
     const bank=fits(extended(scene,r.point),rows);
     return {i:r.i,explanations:names(bank)};
   });
   return {code:g.code,source:g.source,fields};
 });
}
export function fromOthers(lessons,recipient,identities){
 const identitiesByCode=new Map(identities.map(g=>[g.code,g]));
 const b=identitiesByCode.get(recipient);
 const donors=lessons.filter(t=>{
   const a=identitiesByCode.get(t.code);
   return a.fold!==b.fold&&a.shape!==b.shape&&a.group!==b.group;
 });
 const weights={};
 for(const t of donors)for(const name of new Set(t.fields.flatMap(x=>x.explanations))){
   weights[name]=(weights[name]??0)+1;
 }
 return {origins:donors.map(t=>t.code),weights};
}
export function questions(s,p,seen){
 const tests=[],used=new Set([...seen,p].map(key));
 const add=(q,kind)=>{
   if(!s.label(q)||used.has(key(q)))return;
   used.add(key(q));tests.push({p:q,kind});
 };
 const items=s.objects.filter(o=>contains(o.bbox,p)).sort((a,b)=>b.a*b.b-a.a*a.b);
 // Two radial cuts through the outer contour, two through the
 // innermost object. Vary axes by orientation without sampling answers.
 for(const [axis,token]of [items[0],items.at(-1)].entries()){
   if(!token)continue;
   for(const sign of [-1,1])for(const extra of [0,1]){
     const q=[...p];
     q[axis]=token.bbox[axis+(sign>0?2:0)]+sign*extra;
     add(q,extra?'across':'at');
   }
 }
 add([s.w-1-p[0],s.h-1-p[1]],'opposite');
 for(const dx of [-1,1])for(const dy of [-1,1])add([p[0]+dx,p[1]+dy],'diagonal');
 return tests;
}
const gate=(bank,weights)=>{
 const max=Math.max(0,...bank.map(t=>weights[t.name]??0));
 return max?bank.filter(t=>weights[t.name]===max):bank;
};
export function predict(s,p,weights,probes,tests){
 const plain=domains(s,p);
 const bank=plain.concat(boundaries(s,p));
 const base=fits(plain,probes),after=fits(bank,probes);
 const proposed=gate(bank,weights),agreed=gate(after,weights);
 return tests.map(({p,kind})=>({p,kind,
   before:consensus(bank,p),borrowed:consensus(proposed,p),
   standard:consensus(base,p),after:consensus(after,p),combined:consensus(agreed,p)}));
}
export function schedule(r,prior){
 const seen=new Set(prior?.fields.map(t=>t.i));
 const targets=new Map();
 for(const [i,t]of r.steps.entries()){
   if(seen.has(i)||t.action!==6||!t.point||!t.changed||t.level!==r.steps[i+1]?.level||targets.has(t.level))continue;
   targets.set(t.level,i);
 }
 return Array.from(targets.values());
}
async function study(item,indices,prior){
 const r=item.source,h=dispatcher(r.seed),b=bench(h,r);
 const records=[];
 try{
   let next=0,current=await b.prefix(0);
   for(const i of indices){
     while(next<i)current=await b.advance(next++);
     const step=r.steps[i],before=signature(current),level=step.level;
     const row=item.audit.rows[i],s=scan(current.frame),p=xy(step);
     assert.equal(before,row.before.hash);
     assert.equal(pixels(current),item.trace.events[i].frame);
     assert.equal(step.after,row.after.hash);
     const old=row.forks.filter(t=>t.command.point).map(t=>xy(t.command));
     const tests=questions(s,p,old);
     const used=[p,...old,...tests.map(q=>q.p)];
     const observe=async q=>{
       const [x,y]=q,effect=await b.call({action:6,point:{x,y}});
       const hash=signature(effect),credit=effect.levelsCompleted>current.levelsCompleted;
       const {restoration,state}=await b.restore(i,effect,credit,!i||r.steps[i-1].level!==level);
       assert.equal(signature(state),before);
       return {hash,credit,method:restoration,same:hash===step.after,restored:before};
     };
     const probes=[];
     let bank=extended(s,p);
     while(probes.length<7){
       const choice=contrast(s,p,bank,used);
       if(!choice)break;
       used.push(choice.p);
       const result=await observe(choice.p);
       bank=narrow(bank,choice.p,result.same);
       probes.push({p:choice.p,...result});
     }
     const checks=predict(s,p,prior.weights,probes,tests);
     const sealed=digest(checks);
     const responses=[];
     for(const t of checks)responses.push(await observe(t.p));
     records.push({i,level,before,after:step.after,p,old,probes,checks,sealed,responses,
       remaining:names(bank)});
     current=await b.advance(next++);
   }
 }finally{h.close()}
 return {code:r.code,source:r.hash,prior,records,costs:b.costs};
}
export function summarize(samples){
 const records=samples.flatMap(t=>t.records);
 const table=records.flatMap(t=>t.checks.map((c,i)=>({...c,truth:t.responses[i].same?'same':'different'})));
 function score(k){
   const certain=table.filter(t=>['same','different'].includes(t[k]));
   const hit=certain.filter(t=>t[k]===t.truth).length;
   return {hit,wrong:certain.length-hit,abstain:table.length-certain.length};
 }
 return {cases:samples.length,positions:records.length,probes:sum(records,t=>t.probes.length),tests:table.length,
   exhausted:records.filter(r=>!r.remaining.length).length,
   ...Object.fromEntries(['before','borrowed','standard','after','combined'].map(k=>[k,score(k)])),
   costs:Object.fromEntries(Object.keys(samples[0].costs).map(k=>[k,sum(samples,t=>t.costs[k])]))};
}
export function setup(){
 const a=read(evidence+'U159a-domains.json.gz'),b=read(evidence+'U159b-edges.json.gz');
 const roster=read(evidence+'U157a-depth.json.gz').rows;
 const cases=allCases(loadRegister().filter(e=>roster.some(t=>t.code===e.code)));
 const lessons=fit(cases,a,b);
 const {identities}=read(evidence+'U28-bank.json.gz');
 const plans=cases.flatMap(item=>{
   const prior=fromOthers(lessons,item.code,identities);
   const indices=schedule(item.source,lessons.find(t=>t.code===item.code));
   return indices.length?[{item,prior,indices}]:[];
 });
 return {lessons,plans};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {plans,lessons}=setup();
 const samples=[];
 for(const {item,indices,prior}of plans){
   const group=await study(item,indices,prior);
   samples.push(group);
   console.log(item.code,indices.length,group.costs.paid,summarize([group]).after);
 }
 const summary=summarize(samples);
 save(evidence+'U159c-boundaries.json.gz',{lessons,samples,proof:digest({lessons,samples}),summary});
 console.log(summary);
}
