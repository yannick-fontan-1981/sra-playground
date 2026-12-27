// Separate scientific bench. Test the *second* predicted effect from an
// unchosen first action. Commit whole paths before executing either action.
// A warning's new candidate consequence is a return to the opening board.
// This is an explicit prediction of the experiment, not a playing feature.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,game} from './harness.mjs';
import {verifyBatches} from './transfer-score.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digitize} from '../../src/gsa/factors/cell-field.mjs';
import {FieldStudy,predictedSurface} from '../../src/gsa/factors/field-study.mjs';
import {complete,projectMotion} from '../../src/gsa/factors/motion-field.mjs';

export const continuations=evidence+'U173e-continuations.json.gz';
const base=evidence+'U173b-withdrawals.json.gz',prior=evidence+'U173c-trials.json.gz';
const laws=['settle','retain','wrap','autonomous','transmit','release'];
const offered=menu=>menu.filter(k=>Number.isInteger(k)&&k>=1&&k<=5);
const describe=(g,state)=>complete(g,state)?'credit':digest(predictedSurface(g,state));
export function chain(g,s,law,commands){
 const out=[];
 for(const d of commands){
   const next=projectMotion(g,s,d,law);
   s=next??g.start;
   const expected=describe(g,s);
   out.push({expected,risk:!next});
   if(expected==='credit')break;
 }
 return out;
}
export function branchesFor(agent,menu,played){
 const {g,focus:{law,state}}=agent;
 const candidates=offered(menu);
 return candidates.filter(d=>d!==played).flatMap(d=>candidates.map(e=>{
   const actions=[d,e];
   const forecast=chain(g,state,law,actions);
   const rivals=laws.map(k=>chain(g,state,{...law,[k]:!law[k]},actions));
   return {actions,forecast,rivals};
 }));
}
export function compare(rows){
 const trials=rows.flatMap(x=>x.branches);
 const observed=trials.filter(t=>t.evidence.length===2);
 const exact=(t,v)=>v.length===2&&v.every((q,i)=>q.expected===t.evidence[i].actual);
 const right=t=>exact(t,t.forecast);
 const after=trials.filter(t=>t.forecast[0].risk);
 const risk=observed.filter(t=>t.forecast[1]?.risk);
 const atEnd=observed.filter(t=>t.forecast[1]?.expected==='credit');
 const actualEnd=observed.filter(t=>t.evidence[1].actual==='credit');
 const byLaw={};
 for(const [j,k]of laws.entries()){
   const contrast=observed.filter(t=>t.rivals[j].map(x=>x.expected).join()!==t.forecast.map(x=>x.expected).join());
   const rival=t=>exact(t,t.rivals[j]);
   const onlyOriginal=contrast.filter(t=>right(t)&&!rival(t)).length;
   const onlyRival=contrast.filter(t=>rival(t)&&!right(t)).length;
   byLaw[k]={different:contrast.length,onlyOriginal,onlyRival,net:onlyOriginal-onlyRival};
 }
 return {total:trials.length,bothCommands:observed.length,exact:observed.filter(right).length,
   proposedCredit:atEnd.length,credit:actualEnd.length,correctCredit:actualEnd.filter(right).length,
   afterRisk:after.length,correctAfterRisk:after.filter(right).length,
   secondRisk:risk.length,correctSecondRisk:risk.filter(right).length,byLaw};
}

async function measure(r,history){
 const learner=new FieldStudy(),h=dispatcher(r.seed),b=bench(h,r);
 const rows=[];
 try{
   let view=await b.prefix(0),opening=true,left;
   for(const [i,step]of r.steps.entries()){
     const level=step.level,before=b.expected(i),old=history.rows[i];
     assert.equal(view.levelsCompleted+1,level);
     assert.equal(signature(view),before);
     if(opening){learner.boundary();left=game.get(r.code).budgets[level-1]}
     const s=scan(view.frame),menu=view.availableActionIds;
     const proposal=learner.propose(s,menu,left);
     assert.equal(proposal.command.d,step.action);
     assert.equal(digest(proposal.proof),digest(old.proof));
     const {g}=learner,hypotheses=branchesFor(learner,menu,step.action);
     const row={i,before,level,commitment:digest(hypotheses),branches:[]};
     for(const hypothesis of hypotheses){
       const [a,d]=hypothesis.actions;
       const first=old.branches.find(t=>t.action===a);
       assert(first);
       const evidence=[];
       let mid;
       for(const action of [a,d]){
         if(view.levelsCompleted>=level||view.state!=='NOT_FINISHED'||!view.availableActionIds.includes(action))break;
         view=await b.call({action});
         const credit=view.levelsCompleted>=level;
         const readout=!credit&&view.state==='NOT_FINISHED'&&digitize(view.frame,g);
         const actual=credit?'credit':view.state!=='NOT_FINISHED'?'loss':readout?digest(readout.values):'unreadable';
         evidence.push({actual,signature:signature(view),film:digest(view.frames)});
         if(evidence.length===1){
           mid=view;
           assert.equal(signature(view),first.signature);
           assert.equal(digest(view.frames),first.film);
           assert.equal(first.actual,actual);
         }
       }
       assert(mid);
       let back;
       if(evidence.length===2&&view.levelsCompleted<level&&view.canUndo){
         b.costs.attempted++;
         const undo=await b.call({action:'undo'});
         if(signature(undo)===signature(mid)){
           b.costs.undo++;
           back=await b.restore(i,undo,false,opening);
         }
       }else if(evidence.length===1)back=await b.restore(i,view,view.levelsCompleted>=level,opening);
       if(!back){
         b.costs.rebuild++;
         back={state:await b.prefix(i),restoration:'prefix'};
       }
       view=back.state;
       assert.equal(signature(view),before);
       row.branches.push({...hypothesis,evidence,restored:back.restoration});
     }
     view=await b.advance(i);
     const credit=view.levelsCompleted>=level;
     const feedback=learner.observe(s,credit?undefined:scan(view.frame),proposal.command,credit,proposal);
     assert.deepEqual(feedback,old.response);
     rows.push(row);
     left--;opening=credit;
   }
   assert.equal(view.state,'WIN');
   return {code:r.code,source:r.hash,rows,costs:b.costs,summary:compare(rows)};
 }finally{h.close()}
}
export function audit(records,history,arm){
 const sources=verifyBatches(arm,[arm.rows.map(t=>t.code)]);
 assert.equal(history.proof,digest(history.records));
 assert.deepEqual(records.map(t=>t.code),arm.rows.map(t=>t.code));
 for(const result of records){
   const r=sources.get(result.code),h=history.records.find(t=>t.code===r.code);
   assert.equal(result.source,r.hash);assert.equal(h.source,r.hash);
   assert.equal(result.rows.length,r.steps.length);
   assert.equal(h.rows.length,r.steps.length);
   for(const [i,row]of result.rows.entries()){
     const old=h.rows[i],step=r.steps[i];
     assert.equal(row.i,i);assert.equal(row.level,step.level);assert.equal(row.before,old.before);
     assert.equal(row.before,i?r.steps[i-1].after:r.opening);
     const menu=[old.main,...old.branches].map(t=>t.action).sort((a,b)=>a-b);
     const paths=menu.filter(d=>d!==step.action).flatMap(d=>menu.map(e=>[d,e]));
     assert.deepEqual(row.branches.map(t=>t.actions),paths);
     assert.equal(row.commitment,digest(row.branches.map(({actions,forecast,rivals})=>({actions,forecast,rivals}))));
     for(const t of row.branches){
       const first=old.branches.find(f=>f.action===t.actions[0]);
       assert.deepEqual(t.evidence[0],{actual:first.actual,signature:first.signature,film:first.film});
       assert(t.evidence.length===1||t.evidence.length===2);
       assert.equal(t.rivals.length,laws.length);
       assert.equal(t.forecast[0].risk,first.expected==='risk');
       assert.equal(t.forecast[0].expected,t.forecast[0].risk?h.levels[step.level-1].opening:first.expected);
     }
   }
   assert.deepEqual(compare(result.rows),result.summary);
 }
 return digest(records);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const h=read(prior),arm=read(base).arms[0];
 const [mode='--check']=process.argv.slice(2);
 assert(['--write','--check'].includes(mode));
 const previous=mode==='--check'?read(continuations):null;
 const records=previous?.records??[];
 if(!previous)for(const r of arm.rows){
   const t=await measure(r,h.records.find(t=>t.code===r.code));
   records.push(t);
   console.log(t.code,t.summary,t.costs);
 }
 const proof=audit(records,h,arm);
 if(previous)assert.equal(previous.proof,proof);
 else save(continuations,{proof,records});
 console.log(proof);
}
