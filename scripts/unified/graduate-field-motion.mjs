// Separate, post-run counterfactuals. The agent sees only its own prefix.
// Commit alternatives, including mechanically unmodelled outcomes, before
// the first branch. Never count a collision warning as an exact prediction.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,game,digest} from './harness.mjs';
import {verifyBatches} from './transfer-score.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digitize} from '../../src/gsa/factors/cell-field.mjs';
import {complete,projectMotion} from '../../src/gsa/factors/motion-field.mjs';
import {predictedSurface,FieldStudy} from '../../src/gsa/factors/field-study.mjs';

const exact=(g,v)=>complete(g,v)?'credit':digest(predictedSurface(g,v));
const count=(a,f)=>a.filter(f).length;
function forecast(g,t,d){
 const result=projectMotion(g,t.state,d,t.law);
 return result?exact(g,result):'risk';
}
export function forecasts(agent,menu){
 const {g,programs,focus}=agent;
 const trials=[];
 for(const action of menu.filter(d=>Number.isInteger(d)&&d>=1&&d<=5)){
   const expected=forecast(g,focus,action);
   const rivals=programs.map(p=>forecast(g,p,action));
   assert.equal(expected,rivals[programs.indexOf(focus)]);
   trials.push({action,expected,rivals});
 }
 assert.equal(trials.length,new Set(trials.map(r=>r.action)).size);
 return trials;
}
export function outcome(g,trial,a,credit){
 const surface=!credit&&a.state==='NOT_FINISHED'&&digitize(a.frame,g);
 const actual=credit?'credit':a.state!=='NOT_FINISHED'?'loss':surface?digest(surface.values):'unreadable';
 const {expected}=trial;
 const verdict=expected==='unknown'?'unknown':expected==='risk'?'risk':
   actual==='unreadable'?'unreadable':expected===actual?'match':'error';
 return {...trial,actual,verdict,restarted:actual===digest(g.values),
   credit,signature:signature(a),film:digest(a.frames)};
}
export function statistics(rows,costs){
 const summarize=a=>({total:a.length,
   match:count(a,q=>q.verdict==='match'),error:count(a,q=>q.verdict==='error'),
   unreadable:count(a,q=>q.verdict==='unreadable'),unknown:count(a,q=>q.verdict==='unknown'),
   warnings:count(a,q=>q.verdict==='risk'),warningThenLoss:count(a,q=>q.verdict==='risk'&&q.actual==='loss'),
   warningThenOpening:count(a,q=>q.verdict==='risk'&&q.restarted),
   observedWins:count(a,q=>q.credit),expectedWins:count(a,q=>q.expected==='credit'),
   correctWins:count(a,q=>q.credit&&q.expected==='credit'),
   discriminating:count(a,q=>new Set(q.rivals).size>1),
   rescuedByRival:count(a,q=>q.verdict==='error'&&q.rivals.includes(q.actual))});
 return {costs,factual:summarize(rows.map(t=>t.main)),branches:summarize(rows.flatMap(t=>t.branches))};
}
export async function investigate(r){
 const learner=new FieldStudy(),h=dispatcher(r.seed),b=bench(h,r);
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
     const {g}=learner;
     if(opening)levels.push({level,i,shape:[g.w,g.h],scale:g.scale,opening:digest(g.values),
       sides:g.sides,pockets:g.pockets.map(({i,d,type})=>({i,d,type})),
       initial:g.start,paint:[...g.paint],walls:[...g.walls]});
     const trials=forecasts(learner,menu);
     const chosen=trials.find(t=>t.action===v.command.d);
     assert(chosen);
     assert.equal(chosen.action,step.action);
     assert.equal(chosen.expected,exact(g,v.future));
     assert.equal(digest({...v.proof,terminal:v.terminal}),digest(r.intents[i].inference));
     const row={i,level,before,proof:v.proof,laws:learner.programs.map(p=>p.law),
       commitment:digest(trials),branches:[]};
     for(const trial of trials){
       if(trial===chosen)continue;
       assert.equal(signature(visible),before);
       const state=await b.call({action:trial.action});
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
 const arm=panel.arms.find(a=>a.manifest.policy==='counted-factoredfield');
 const sources=verifyBatches(arm,[arm.rows.map(t=>t.code)]);
 const records=[];
 for(const r of sources.values()){
   if(!r.finished||!r.intents.every(q=>q.inference?.law==='field'))continue;
   const t=await investigate(r);
   console.log(r.code,JSON.stringify(t.stats));
   records.push(t);
 }
 assert(records.length);
 save(out,{records,proof:digest(records)});
}
