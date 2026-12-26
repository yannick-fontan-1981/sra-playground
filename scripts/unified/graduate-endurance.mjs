// Keep the public counter changes distinct from command count. One
// branch per distinct observation and direction. Recheck all repeated
// uses before claiming the same response on a shared observation.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {scan,key,at,unit} from '../../src/gsa/factors/scene.mjs';
import {field} from '../../src/gsa/factors/arena.mjs';
import {duration} from '../../src/gsa/factors/metered.mjs';
import {continueFrom,Survival} from '../../src/gsa/factors/survival.mjs';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {sources} from './graduate-bench.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {decode} from './distill-records.mjs';

function target(g,v,d){
 const p=at(v.self,unit[d]),t=v.layout.at(p);
 if(v.positions.has(key(p)))return 'peer';
 if(!t||p.some((u,j)=>u<g.hull[j][0]||u>g.hull[j][1]))return 'margin';
 if(t.flat)return t.center===g.ground?'free':'wall';
 return t.enclosed?'inset':'trace';
}
function outcome(g,v,d,next,film,after,credit){
 const action=duration(g,v,d,film);
 const n=next&&field(g,next);
 const delta=credit?v.time.left:n.time.used-v.time.used;
 const result=credit?'credit':action.spent?'depleted':delta>0?'progress':'unproductive';
 const support=target(g,v,d);
 return {d,after,support,hidden:g.hidden?.has(key(at(v.self,unit[d])))??false,result,delta,action,film:digest(film),length:film.length,
   terminal:credit,last:n?.mode,remaining:n?.time.left,stock:n?.stock?.left};
}
function options(g,v,agent){
 const speed=agent.motion.get(v.mode)??1;
 const recommend=(span,risk,flags={})=>{
   const c=continueFrom(g,v,span,new Set(),risk,flags).choices[0];
   return c?{d:c.d,span:c.trail.length,conjecture:c.p,depth:c.path.length,exits:c.options}:null;
 };
 return {
   current:recommend(speed,agent.risk),
   immediate:recommend(speed,agent.risk,{nearOnly:true}),
   noThreat:recommend(speed,agent.risk,{noHazard:true}),
   noLearning:recommend(1,new Map()),
   sameStride:recommend(1,agent.risk)
 };
}
export async function investigate(){
 const r=sources.find(t=>t.code==='FITE');
 const c=read(archive).cases.find(t=>t.code===r.code);
 reviewCase(r,c.trace,c.audit);
 const roll=read(evidence+'U149c-public-films.json.gz').cases.find(t=>t.code===r.code);
 assert.equal(roll.proof,digest(roll.rows));
 assert.equal(roll.source,r.hash);
 const h=dispatcher(r.seed),b=bench(h,r),agent=new Survival();
 const rows=[],questions=[],seen=new Map();
 try{
   let board=await b.prefix(0);
   for(const [i,t] of c.trace.events.entries()){
     const before=signature(board);
     assert.equal(before,b.expected(i));
     const s=scan(board.frame);
     const f=roll.rows[i],j=r.steps[i].level;
     const film=f.film.map(frame=>decode(frame,roll.w));
     if(r.steps[i].film)assert.equal(digest(film),r.steps[i].film);
     if(typeof t.d==='string'){
       rows.push({i,level:j,restore:t.d,before,after:r.steps[i].after});
       if(agent.g)agent.g.hidden=t.d==='undo'?agent.previousHidden:undefined;
       board=await b.advance(i);
       continue;
     }
     const proposal=agent.propose(s,t.menu,Infinity);
     const {g,v}=agent.active;
     if(!seen.has(before)){
       const q={i,level:j,before,position:v.self,mode:v.mode,remaining:v.time.left,
         reserve:v.stock.left,horizon:v.time.size,forecasts:options(g,v,agent),trials:[]};
       for(const d of g.directions){
         const n=await b.call({action:d});
         const credit=n.levelsCompleted>board.levelsCompleted;
         const result=outcome(g,v,d,credit?undefined:scan(n.frame),n.frames,signature(n),credit);
         const restored=await b.restore(i,n,credit,false);
         assert.equal(signature(restored.state),before);
         q.trials.push({...result,restore:restored.restoration});
       }
       questions.push(q);seen.set(before,q);
     }
     const trial=seen.get(before).trials.find(x=>x.d===t.d);
     const next=await b.advance(i);
     assert.equal(pixels(next),f.after);
     const receipt=agent.observe(s,t.credit?undefined:scan(next.frame),{d:t.d},t.credit,proposal,film);
     rows.push({i,level:j,before,after:signature(next),d:t.d,mode:v.mode,
       left:v.time.left,reserve:v.stock.left,risk:proposal?.proof.alternatives,
       result:trial.result,receipt,same:trial.after===signature(next)&&trial.film===digest(film)});
     board=next;
     if(t.credit)agent.boundary();
   }
   return {code:r.code,source:r.hash,rows,questions,costs:b.costs,proof:digest([rows,questions])};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const data=await investigate();
 console.log(data.questions.length,data.rows.length,data.costs);
 save(process.argv[2]??evidence+'U149d-endurance.json.gz',data);
}
