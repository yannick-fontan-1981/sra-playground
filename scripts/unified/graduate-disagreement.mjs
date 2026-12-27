// Address experiments are run after the fact. No withheld result may
// influence a question, even for a different point of the same control.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {allCases} from './graduate-extensions.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {domains,withheld,contrast,reduce,verdict} from './graduate-domains.mjs';
const xy=k=>[k.point.x,k.point.y];
const command=([x,y])=>({action:6,point:{x,y}});
const labels=bank=>bank.map(t=>t.name);
export function initial(s,action,row){
 const point=xy(action),prior=domains(s,point);
 let bank=prior;
 const used=[point];
 for(const {command:c,result}of row.forks)if(c.point&&c.action===action.action){
   const q=xy(c);used.push(q);
   bank=reduce(bank,q,result.hash===row.after.hash);
 }
 const tests=withheld(s,point,used);
 used.push(...tests.map(q=>q.p));
 return {point,prior,bank,used,tests};
}
async function investigate(item,targets){
 const {source:r,audit,trace}=item;
 const h=dispatcher(r.seed),b=bench(h,r);
 const records=[];
 try{
   for(const {i,level}of targets){
     const row=audit.rows[i],event=trace.events[i],step=r.steps[i];
     const current=await b.prefix(i);
     assert.equal(pixels(current),event.frame);
     const before=signature(current);
     assert.equal(row.before.hash,before);
     assert.equal(row.after.hash,step.after);
     assert.equal(step.level,level);
     const scene=scan(decode(event.frame,event.w));
     const {point,prior,bank:start,used,tests}=initial(scene,step,row);
     const trial=async p=>{
       const effect=await b.call(command(p));
       const hash=signature(effect);
       const opening=i===0||r.steps[i-1].level!==level;
       const credit=effect.levelsCompleted>row.before.won;
       const {restoration,state}=await b.restore(i,effect,credit,opening);
       assert.equal(signature(state),before);
       return {hash,credit,state:effect.state,same:hash===step.after,changed:hash!==before,
         frame:pixels(effect),method:restoration,restored:signature(state)};
     };
     let bank=start;
     const probes=[];
     for(let j=0;j<6;j++){
       const choice=contrast(scene,point,bank,used);
       if(!choice)break;
       used.push(choice.p);
       const result=await trial(choice.p);
       bank=reduce(bank,choice.p,result.same);
       probes.push({choice,result,remaining:labels(bank)});
     }
     const predicted=tests.map(t=>({...t,prior:verdict(prior,t.p),initial:verdict(start,t.p),after:verdict(bank,t.p)}));
     for(const t of predicted)t.result=await trial(t.p);
     await b.advance(i);
     records.push({level,i,before,after:step.after,point,prior:labels(prior),initial:labels(start),final:labels(bank),probes,tests:predicted});
   }
 }finally{h.close()}
 return {code:r.code,source:r.hash,costs:b.costs,records};
}
export function summarize(list){
 const rows=list.flatMap(t=>t.records),probes=rows.flatMap(r=>r.probes),tests=rows.flatMap(r=>r.tests);
 const differs=t=>!t.result.same;
 const score=k=>{
   const eligible=tests.filter(t=>['same','different'].includes(t[k]));
   return {committed:eligible.length,correct:eligible.filter(t=>t[k]===(t.result.same?'same':'different')).length,
     unresolved:tests.length-eligible.length};
 };
 return {cases:list.length,anchors:rows.length,probes:probes.length,tests:tests.length,
   resolved:rows.filter(t=>t.probes.concat(t.tests).some(differs)).length,
   active:rows.filter(t=>t.probes.concat(t.tests).some(v=>differs(v)&&v.result.changed)).length,
   exhausted:rows.filter(r=>!r.final.length).length,
   prior:score('prior'),initial:score('initial'),after:score('after'),
   costs:Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]))};
}
export async function investigateGaps(d){
 const {cohort}=d;
 const items=allCases(loadRegister().filter(t=>cohort.includes(t.tag)));
 const results=[];
 for(const row of d.rows){
   const targets=row.anchor.filter(a=>!a.different&&a.action.action===6);
   if(!targets.length)continue;
   const item=items.find(t=>t.code===row.code);
   assert.equal(item.source.hash,row.source);
   const study=await investigate(item,targets);
   results.push(study);
   console.log(row.code,study.records.length,study.costs.paid);
 }
 return {depth:d.proof,results,proof:digest(results),summary:summarize(results)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [tag,out]=process.argv.slice(2);
 const study=await investigateGaps(read(evidence+tag+'-depth.json.gz'));
 save(out,study);
 console.log(study.summary);
}
