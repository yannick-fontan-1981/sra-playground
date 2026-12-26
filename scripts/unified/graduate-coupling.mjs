// Complete ordinary action alternatives around a public reference.
// Reuse exact, previously verified trials and rebuild every other fork.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,evidence,save,read} from './harness.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {trainingPacket} from './panel.mjs';
import {reviewCase} from './graduate-archive.mjs';
import {bundle} from './graduate-extensions.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {style} from '../../src/gsa/factors/joints.mjs';

export const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
export async function input(code){
 const e=loadRegister().find(t=>t.code===code);
 const [source]=verifiedSources([e]);
 const data=read(bundle(e.tag));
 assert.equal(digest(data.cases),data.proof);
 const {trace,audit}=data.cases.find(t=>t.code===code);
 reviewCase(source,trace,audit);
 const packets=await trainingPacket(source.policy,code);
 assert.equal(digest(packets),source.memoryDigest);
 return {source,trace,audit,lessons:packets[0].inferences};
}
// Recover command vocabulary from the public menu and projected actors.
// No use of a successful suffix to choose the alternatives.
export function actions(f,actors,menu){
 const result=menu.filter(a=>a>0&&a<6).map(action=>({action}));
 if(menu.includes(6))for(const i of actors){
   const site=f.g.m.cells[i].source;
   const [x,y]=f.basis?.point(site)??site;
   result.push({action:6,point:{x,y}});
 }
 return result;
}
export async function sweep({source:r,trace,audit,lessons}){
 const f=new Formation(lessons),h=dispatcher(r.seed),b=bench(h,r);
 const decisions=[];
 try{
   let s=await b.prefix(0);
   for(const [i,event]of trace.events.entries()){
     const row=audit.rows[i],opening=!i||trace.events[i-1].credit;
     assert.equal(signature(s),row.before.hash);
     if(opening){
       f.boundary();f.setup(scan(s.frame),s.availableActionIds);
       assert(f.g);
     }
     const {before}=r.intents[i].inference;
     const commands=actions(f,before,event.menu);
     const tests=[];
     assert(commands.some(x=>same(x,r.steps[i])));
     for(const command of commands){
       if(same(command,r.steps[i]))continue;
       if(row.forks.some(x=>same(command,x.command)))continue;
       const n=await b.call(command),credit=n.levelsCompleted>s.levelsCompleted;
       const back=await b.restore(i,n,credit,opening);
       assert.equal(signature(back.state),row.before.hash);
       tests.push({command,credit,hash:signature(n),frame:pixels(n),restored:back.restoration});
     }
     decisions.push({i,before:row.before.hash,tests});
     if(event.credit)f.known=style(f.g);
     s=await b.advance(i);
   }
   return {source:r.hash,code:r.code,decisions,proof:digest(decisions),cost:b.costs};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [code,out]=process.argv.slice(2);
 const result=await sweep(await input(code));
 console.log(code,result.decisions.flatMap(t=>t.tests).length,result.cost);
 save(out??evidence+'U151a-'+code+'-trials.json.gz',result);
}
