// Independent public interventions. Build ALL forecasts for a prefix before
// running any branch. Only the original factual observation is learned.
// Neither the names of the games nor the solutions are used to predict.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {game,digest,save} from './harness.mjs';
import {trainingPacket} from './panel.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {References} from '../../src/gsa/factors/referents.mjs';
import {Diagnosis,spreadEvidence} from '../../src/gsa/factors/diagnosis.mjs';
import {OrderedExchange} from '../../src/gsa/factors/ordered-exchange.mjs';
import {reduceFront} from '../../src/gsa/factors/ordered-resources.mjs';

const physical=({d,p})=>p?{action:d,point:{x:p[0],y:p[1]}}:{action:d};
const equal=(a,b)=>a.d===b.d&&String(a.p)===String(b.p);
const score=(expected,actual)=>expected==null?'uncertain':actual==null?'unreadable':
  digest(expected)===digest(actual)?'match':'error';
const click=p=>({d:6,p});
export function scopePredictions(index,{partition,candidates}){
 const commands=[];
 for(const [i,query]of partition.entries()){
   const c=index.q.colors[i],k=query.filter(v=>candidates.includes(v)).length;
   // A leaf can award immediate credit. Do not substitute the future
   // winning address when both signs are compatible with the prefix.
   const expected=k===0?'local':k<candidates.length?null:query.length===1?'credit':'global';
   commands.push({command:click(index.q.line[i].point),kind:'test',query,expected});
   const mark=index.other.line.find(t=>t.color===c);
   commands.push({command:click(mark.point),kind:'scope',query,expected:query.length>1?'restricted':null});
 }
 return commands;
}
function readScope(agent,prediction,s,n,data,credit){
 const {kind,query,expected}=prediction;
 let actual,detail;
 if(credit)actual='credit';
 else if(kind==='scope'){
   actual=agent.effect(n,{proof:{phase:'refine',query}})?'restricted':'other';
 }else{
   detail=spreadEvidence(agent.index.points,query,s.rows,data.frames);
   actual=!detail?null:detail.spread?'global':'local';
 }
 return {...prediction,detail,actual,verdict:score(expected,actual)};
}
const sameStock=(u,v)=>String(u.left)===String(v.left)&&String(u.right)===String(v.right);
// Change only the first item, then keep the original planned continuation.
// In particular do not improve the suffix after seeing the new outcome.
export function suffix(route,model,replacement){
 const {stages}=model.display;
 const {rel,controls}=model.legend;
 const future=[];
 let queue=route.path[0].before.left.slice();
 for(const [j,t]of route.path.entries()){
   const command=j===0?replacement:t.command;
   let expected;
   if(t.phase==='supply'){
     const k=controls.findIndex(v=>equal(click(v.point),command));
     assert(k>=0);
     queue=queue.concat(k);
     expected={left:queue,right:t.next===t.i?[]:stages[t.next].right};
   }else{
     const result=reduceFront(queue,stages[t.i].right,rel,route.mode);
     if(!result)return;
     queue=result.left;
     expected=!queue.length?'depleted':t.terminal?'credit':result;
   }
   future.push({command,next:t.next,expected});
   if(typeof expected==='string')break;
 }
 return future;
}
function exchangePredictions(agent,menu){
 const {route,model}=agent,first=route.path[0];
 const commands=[{d:5},...model.legend.controls.map(t=>click(t.point))];
 return commands.filter(k=>menu.includes(k.d)).map(command=>{
   const wrong=command.d!==first.command.d;
   const path=wrong?[{command,next:first.i,expected:first.before}]:suffix(route,model,command);
   assert(path);
   return {command,kind:wrong?'outOfPhase':first.phase,path:equal(command,first.command)?path.slice(0,1):path};
 });
}
function readStock(agent,prediction,n,credit,state){
 const {next,expected}=prediction;
 const {display}=agent.model;
 const initial=display.stages[0];
 const raw=credit?undefined:display.read(n,next);
 const restarted=!credit&&(state==='GAME_OVER'||next!==0&&sameStock(initial,display.read(n,0))&&
   !raw.left.length&&sameStock(raw,display.stages[next]));
 const actual=credit?'credit':restarted?'depleted':raw;
 return {...prediction,actual,verdict:score(expected,actual)};
}
const hist=trials=>{
 const out={total:trials.length,match:0,error:0,uncertain:0,unreadable:0};
 for(const t of trials)out[t.verdict]++;
 return out;
};
function measures(rows,costs){
 const tests=rows.map(t=>t.main);
 const alternatives=rows.flatMap(t=>t.branches);
 const prolonged=alternatives.filter(a=>a.future?.length);
 const complete=prolonged.filter(t=>t.future.length+1===t.length);
 const complements=rows.flatMap(t=>{
   const q=[t.main,...t.branches].filter(a=>a.kind==='test');
   return q.length?[q.map(a=>a.actual)]:[];
 });
 return {predictions:true,costs,factual:hist(tests),branches:hist(alternatives),
   categories:Object.fromEntries(Object.entries(Object.groupBy([...tests,...alternatives],a=>a.kind)).map(([k,a])=>[k,hist(a)])),
   partitions:complements.length,singlePositive:complements.filter(trial=>
     trial.every(v=>v)&&trial.filter(v=>v==='credit'||v==='global').length===1).length,
   continuations:prolonged.length,completed:complete.length,fullyPredicted:complete.filter(t=>
     [t,...t.future].every(a=>a.verdict==='match')).length,
   terminal:hist(complete.map(t=>t.future.at(-1))),
   outcomes:complete.map(t=>t.future.at(-1).actual).filter(v=>typeof v==='string')};
}

export async function investigate(r){
 const bank=await trainingPacket(r.policy,r.code);
 assert.equal(digest(bank),r.memoryDigest);
 const memory=bank[0].inferences,reference=new References(memory);
 const registry={diagnosis:new Diagnosis(reference),order:new OrderedExchange(reference,memory)};
 const h=dispatcher(r.seed);
 const {call,advance,prefix,costs,restore,expected}=bench(h,r);
 const levels=[],rows=[];
 try{
   let visible=await prefix(0),opening=true,left;
   for(const [i,step]of r.steps.entries()){
     const menu=visible.availableActionIds,s=scan(visible.frame);
     const level=visible.levelsCompleted+1;
     if(opening){
       left=game.get(r.code).budgets[level-1];
       for(const x of Object.values(registry))x.boundary();
     }
     const proposals=Object.values(registry).map(x=>[x,x.propose(s,menu,left)]).filter(([,v])=>v);
     assert.equal(proposals.length,1,'ambiguous initiative '+i);
     const [[agent,v]]=proposals;
     const {law}=v.proof,scope=law==='diagnosis';
     const model=scope?agent.index:agent.model;
     const trials=scope?scopePredictions(model,v.proof):exchangePredictions(agent,menu);
     assert.equal(new Set(trials.map(t=>JSON.stringify(t.command))).size,trials.length);
     const chosen=trials.find(k=>equal(k.command,v.command));
     assert(chosen);
     const {action,point}=physical(chosen.command);
     assert.equal(action,step.action);assert.deepEqual(point,step.point);
     if(opening)levels.push({level,i,law,scene:scope?
       {points:model.points,keys:model.q.colors}:{stages:model.display.stages,rel:model.legend.rel}});
     const row={i,level,law,before:expected(i),proof:v.proof,commitment:digest(trials),branches:[]};
     const readStep=(trial,a,credit,offset=0)=>{
       const n=credit?undefined:scan(a.frame);
       const result=scope?readScope(agent,trial,s,n,a,credit):readStock(agent,trial.path[offset],n,credit,a.state);
       return {...result,kind:trial.kind,signature:signature(a),film:digest(a.frames),credit};
     };
     for(const trial of trials){
       if(trial===chosen)continue;
       assert.equal(signature(visible),row.before);
       const length=trial.path?.length??1;
       let effect,credit;
       const parts=[];
       for(let j=0;j<length;j++){
         const k=trial.path?.[j].command??trial.command;
         if(j&&(!effect.availableActionIds.includes(k.d)||effect.state!=='NOT_FINISHED'||credit))break;
         effect=await call(physical(k));
         credit=effect.levelsCompleted>=level;
         parts.push(readStep(trial,effect,credit,j));
       }
       let method;
       if(parts.length>1){
         costs.rebuild++;
         visible=await prefix(i);method='prefix';
       }else{
         const back=await restore(i,effect,credit,opening);
         visible=back.state;method=back.restoration;
       }
       assert.equal(signature(visible),row.before);
       row.branches.push({...parts[0],length,future:parts.slice(1),method});
     }
     visible=await advance(i);
     const credit=visible.levelsCompleted>=level,n=credit?undefined:scan(visible.frame);
     row.main=readStep(chosen,visible,credit);
     reference.see(s,v.command,credit||step.changed);
     row.response=agent.observe(s,n,v.command,credit,v,visible.frames);
     rows.push(row);
     opening=credit;left--;
   }
   assert.equal(visible.state,'WIN');assert.equal(levels.length,r.levels);
   return {code:r.code,source:r.hash,bank:r.memoryDigest,levels,rows,stats:measures(rows,costs),
     proof:digest({levels,rows})};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [out,selection]=process.argv.slice(2),wanted=selection.split(',');
 const records=[],entries=loadRegister().filter(t=>wanted.includes(t.code));
 assert.equal(entries.length,wanted.length);
 for(const r of verifiedSources(entries)){
   const t=await investigate(r);
   records.push(t);console.log(t.code,JSON.stringify(t.stats));
 }
 save(out,{records,proof:digest(records)});
}
