// Explore the public reachable graph, including histories that deplete
// the allowance. A credited state belongs to the next scene and is not
// expanded here. Undo is verified against the entire public signature.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {sources} from './graduate-bench.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {save,evidence,digest} from './harness.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

export async function explore(r){
 const h=dispatcher(r.seed),b=bench(h,r),levels=[];
 try{
   for(const [i,t]of r.steps.entries()){
     if(i&&r.steps[i-1].level===t.level)continue;
     let s=await b.prefix(i);
     const moves=s.availableActionIds.filter(move);
     const nodes=new Map(),w=s.frame[0].length;
     const record=(x,path)=>{
       const key=signature(x);
       if(!nodes.has(key))nodes.set(key,{key,path,frame:pixels(x),menu:x.availableActionIds});
     };
     record(s,[]);
     const restore=async row=>{
       let v=await b.prefix(i);
       for(const action of row.path){v=await b.call({action});b.costs.repeated++}
       assert.equal(signature(v),row.key);
       return v;
     };
     let reset;
     for(const u of nodes.values()){
       assert(nodes.size<8192,'large state space');
       s=await restore(u);
       u.steps=[];
       if(!reset&&u.path.length&&u.key!==b.expected(i)){
         const restored=await b.call({action:'reset'});
         b.costs.attempted++;
         reset={from:u.key,to:signature(restored),same:signature(restored)===b.expected(i)};
         if(reset.same)b.costs.reset++;
         s=await restore(u);
       }
       for(const action of moves){
         const v=await b.call({action});
         const credit=v.levelsCompleted>s.levelsCompleted,result=signature(v);
         const test={action,credit,result,images:v.frames.length,film:digest(v.frames)};
         if(!credit&&v.state==='NOT_FINISHED')record(v,u.path.concat(action));
         else{
           test.state=v.state;
           test.frame=pixels(v);
           test.closing=v.frames.map(frame=>pixels({frame}));
         }
         u.steps.push(test);
         if(!credit&&v.canUndo){
           const back=await b.call({action:'undo'});b.costs.attempted++;
           if(signature(back)===u.key){
             b.costs.undo++;test.via='undo';continue;
           }
         }
         b.costs.rebuild++;test.via='prefix';s=await restore(u);
       }
     }
     console.log(t.level,nodes.size,b.costs.paid);
     levels.push({level:t.level,i,w,moves,reset,nodes:[...nodes.values()]});
   }
   return {source:r.hash,code:r.code,levels,proof:digest(levels),cost:b.costs};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [k,out]=process.argv.slice(2),result=await explore(sources.find(r=>r.code===k));
 console.log(k,result.cost);
 save(out??evidence+'U154a-words.json.gz',result);
}
