// A second run is an experiment, never an input to a playing policy.
// Commit ALL enabled control predictions for the public prefix first.
// Read feedback solely from the recorded action and restore every fork.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,game,digest} from './harness.mjs';
import {verifyBatches} from './transfer-score.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {operation,readout,Contributions,satisfied} from '../../src/gsa/factors/superposition.mjs';

const physical=({d,p})=>p?{action:d,point:{x:p[0],y:p[1]}}:{action:d};
const same=(a,b)=>a.d===b.d&&String(a.p)===String(b.p);

export function forecasts(agent,relation,menu){
 const {model:g,current:s,effects}=agent;
 const trials=[];
 for(const op of g.controls){
   if(op.when!=null&&op.when!==s.selected||!menu.includes(op.command.d))continue;
   const {command}=op;
   const projected=operation(g,s,op,effects);
   const state=projected??s;
   const measures=readout(g.table,state.values,relation);
   const credit=satisfied(g.target,measures);
   const expected=credit?'credit':{values:state.values,selected:state.selected,measures};
   const rivals=agent.goals.map(({relation})=>({relation,measures:readout(g.table,state.values,relation)}));
   trials.push({command,expected,stationary:!projected,rivals});
 }
 assert.equal(trials.length,new Set(trials.map(v=>digest(physical(v.command)))).size);
 return trials;
}
export function outcome(g,trial,a,credit,scene=t=>scan(t.frame)){
 const actual=credit?'credit':a.state!=='NOT_FINISHED'?'loss':g.read(scene(a));
 const verdict=!actual?'unreadable':digest(trial.expected)===digest(actual)?'match':'error';
 return {...trial,actual,verdict,credit,signature:signature(a),film:digest(a.frames)};
}
const count=(a,f)=>a.filter(f).length;
export function statistics(rows,costs){
 const summarize=a=>({total:a.length,
   match:count(a,q=>q.verdict==='match'),error:count(a,q=>q.verdict==='error'),
   unreadable:count(a,q=>q.verdict==='unreadable'),
   observedWins:count(a,q=>q.credit),expectedWins:count(a,q=>q.expected==='credit'),
   correctWins:count(a,q=>q.credit&&q.expected==='credit'),
   idle:count(a,q=>q.stationary),correctIdle:count(a,q=>q.stationary&&q.verdict==='match'),
   discriminating:count(a,q=>new Set(q.rivals.map(t=>digest(t.measures))).size>1)});
 return {contributions:true,costs,factual:summarize(rows.map(t=>t.main)),branches:summarize(rows.flatMap(t=>t.branches))};
}

export async function investigate(r){
 const learner=new Contributions(),h=dispatcher(r.seed),b=bench(h,r);
 const levels=[],rows=[];
 try{
   let visible=await b.prefix(0),opening=true,left;
   for(const [i,step]of r.steps.entries()){
     const before=b.expected(i),level=visible.levelsCompleted+1;
     assert.equal(before,signature(visible));assert.equal(level,step.level);
     if(opening){
       left=game.get(r.code).budgets[level-1];
       learner.boundary();
     }
     const menu=visible.availableActionIds,s=scan(visible.frame);
     const v=learner.propose(s,menu,left);
     assert(v,'model did not propose at '+i);
     const {model:g}=learner;
     if(opening)levels.push({level,i,kind:g.kind,target:g.target,table:g.table,controls:g.controls});
     const trials=forecasts(learner,v.proof.relation,menu);
     const chosen=trials.find(t=>same(t.command,v.command));
     assert(chosen);
     assert.equal(chosen.expected==='credit',v.terminal);
     const row={i,level,before,proof:v.proof,commitment:digest(trials),branches:[]};
     const {action,point}=physical(chosen.command);
     assert.equal(action,step.action);assert.deepEqual(point,step.point);
     assert.equal(digest({...v.proof,terminal:v.terminal}),digest(r.intents[i].inference));
     for(const trial of trials){
       if(trial===chosen)continue;
       assert.equal(signature(visible),before);
       const state=await b.call(physical(trial.command));
       const credit=state.levelsCompleted>=level;
       const test=outcome(g,trial,state,credit);
       const back=await b.restore(i,state,credit,opening);
       visible=back.state;
       assert.equal(signature(visible),before);
       row.branches.push({...test,method:back.restoration});
     }
     visible=await b.advance(i);
     const credit=visible.levelsCompleted>=level;
     row.main=outcome(g,chosen,visible,credit);
     row.response=learner.observe(s,credit?undefined:scan(visible.frame),v.command,credit,v);
     rows.push(row);
     opening=credit;left--;
   }
   assert.equal(visible.state,'WIN');assert.equal(levels.length,r.levels);
   return {code:r.code,source:r.hash,levels,rows,stats:statistics(rows,b.costs),proof:digest({levels,rows})};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [file,out]=process.argv.slice(2),panel=read(file);
 const arm=panel.arms.find(a=>a.manifest.policy==='counted-factoredindication');
 const sources=verifyBatches(arm,[arm.rows.map(t=>t.code)]);
 const records=[];
 for(const r of sources.values()){
   if(!r.finished||!r.intents.every(q=>q.inference?.law==='contributions'))continue;
   const t=await investigate(r);
   console.log(r.code,JSON.stringify(t.stats));
   records.push(t);
 }
 assert(records.length);
 save(out,{records,proof:digest(records)});
}
