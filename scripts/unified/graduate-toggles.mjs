// Public intervention table, held apart from decision making. Identify
// the effective bank by matching the archived, already accepted command.
// Walk from the opening using only actual clicked paths. A credited
// transition has no observable final set of lamps to impute.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {evidence,save,digest} from './harness.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {coupled} from '../../src/gsa/factors/products.mjs';
import {wiring} from '../../src/gsa/factors/signals.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
export async function survey(r,inverse=false){
 const h=dispatcher(r.seed),b=bench(h,r);
 try{
   const levels=[];
   for(const [i,t]of r.steps.entries()){
     if(i&&r.steps[i-1].level===t.level)continue;
     let s=await b.prefix(i);
     const origin=scan(s.frame);
     const banks=[...coupled(origin,256)].filter(m=>m.inputs.some(k=>contains(k,[t.point.x,t.point.y])));
     assert.equal(banks.length,1);
     const m=banks[0],g=wiring(origin,m);
     assert(g);
     const addresses=[...g.inputs,...g.feedback,...g.bits,...g.sources.map(t=>t.p)];
     const commands=addresses.map(click);
     const states=new Map([[0,{id:0,path:[],before:signature(s),frame:pixels(s)}]]);
     const restore=async(row,p)=>{
       p??=await b.prefix(i);
       for(const j of row.path){p=await b.call(commands[j]);b.costs.repeated++}
       assert.equal(signature(p),row.before);
       return p;
     };
     for(const row of states.values()){
       s=await restore(row,inverse?s:undefined);
       const tests=[];
       for(const [j,command]of commands.entries()){
         const v=await b.call(command),result=signature(v),credit=v.levelsCompleted>s.levelsCompleted;
         const sample={j,result,credit,film:digest(v.frames),length:v.frames.length};
         tests.push(sample);
         if(result===row.before)continue;
         if(j<g.inputs.length){
           const key=row.id^(1<<j);
           sample.next=key;
           if(!credit){
             if(!states.has(key))states.set(key,{id:key,path:row.path.concat(j),before:result,frame:pixels(v)});
             assert.equal(result,states.get(key).before,'two routes disagree');
             const back=await b.call(command);
             const same=signature(back)===row.before;
             if(same){sample.back='inverse';continue}
             sample.back='failed inverse';
           }
         }else sample.frame=pixels(v);
         if(!credit&&j>=g.inputs.length&&v.canUndo){
           const back=await b.call({action:'undo'});b.costs.attempted++;
           if(signature(back)===row.before){b.costs.undo++;sample.back='undo';continue}
         }
         b.costs.rebuild++;
         sample.back='prefix';
         s=await restore(row);
       }
       row.tests=tests;
       if(!inverse)continue;
       // Reuse the origin only after independently checking its entire signature.
       for(const j of row.path.slice().reverse()){
         s=await b.call(commands[j]);b.costs.repeated++;
       }
       assert.equal(signature(s),states.get(0).before);
     }
     levels.push({level:t.level,opening:i,w:origin.w,addresses,n:g.inputs.length,outputs:g.feedback.length,
       nodes:g.gates.length,states:[...states.values()]});
   }
   return {code:r.code,source:r.hash,levels,cost:b.costs,proof:digest(levels)};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [mode,path]=process.argv.slice(2);
 const inverse=mode==='--inverse';
 const r=await survey(sources.find(t=>t.code==='LOGI'),inverse);
 console.log(r.cost,r.levels.map(t=>[t.states.length,t.states.flatMap(v=>v.tests).filter(c=>c.credit).length]));
 save(inverse?(path??evidence+'U152a-inverse.json.gz'):(mode??evidence+'U152a-toggles.json.gz'),r);
}
