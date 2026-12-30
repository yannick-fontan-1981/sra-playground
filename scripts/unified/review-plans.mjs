// Reuse only successful teachers and counterfactual withdrawals made
// on those teachers. The assessor knows which episode ends in credit.
// Nothing about that label reaches the monitor during a decision.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {pathFor,inspect} from './panel.mjs';
import {flags,ReviewPlans} from '../../src/gsa/factors/review-plans.mjs';

const examples={
  original:['sameversion','choiceprior',60],
  destination:['arguments','maskdestination',17],
  activation:['conditions','silentactivation',14],
  arrival:['preparations','heldarrival',8]
};
const counter=()=>({episodes:0,steps:0,withinHalf:0,delay:0,atOpening:0});
const group=()=>Object.fromEntries(flags.map(k=>[k,counter()]));
export function recover(r){
  assert(successes.includes(r.code));
  const episodes=[];
  let state=r.opening,old;
  const reader=new ReviewPlans();
  for(const [i,step]of r.steps.entries()){
    if(!old||old.level!==step.level){
      reader.reset();
      old={level:step.level,steps:[],restored:0,won:false};
      episodes.push(old);
    }
    if(typeof step.action==='string'){
      reader.restore();old.restored++;state=step.after;continue;
    }
    const d=r.unified.decisions[i],q=d.modeling?.question;
    assert(q&&d.modelReceipt,r.code+' '+i+' no proposal');
    const action={d:step.action,...step.point&&{p:[step.point.x,step.point.y]}};
    const plan={relation:q.relation,route:q.steps,discovery:q.discovery,
      study:q.inference&&q.hypotheses?.some(t=>t.relation==='predictedChange')};
    const marker=reader.check(state,plan,action);
    const facts=q.hypotheses??[],observed=d.modelReceipt.observed??[];
    const credit=d.outcome==='credit';
    const comparable=!!facts.length&&facts.length===observed.length&&facts.every((t,j)=>t.id===observed[j].id);
    if(comparable)reader.observe(marker,step.after,plan,facts,observed);
    else reader.record(marker,step.after,{});
    old.steps.push({signals:marker.signals,comparable,credit,source:marker.source,
      available:q.alternatives??0,command:step.action,changed:!!step.changed});
    old.won||=credit;
    state=step.after;
  }
  return episodes;
}
export function approvedRuns(root,example){
  assert(Object.hasOwn(examples,example));
  return loadApproved(root,...examples[example]);
}
export function loadApproved(root,study,suffix,size,view='native'){
  const p='counted-factored'+suffix;
  const base=join(root,study),dir=join(base,view,p);
  const archive=read(join(dir,'panel.json.gz')),proof=read(join(dir,'checked.json.gz'));
  assert.equal(archive.manifest.policy,p);assert.equal(archive.manifest.view,view);
  const controls=archive.rows.map(r=>r.code);
  assert.equal(controls.length,size);
  assert(controls.every(k=>successes.includes(k)));assert.equal(new Set(controls).size,size);
  matchSet(proof.runs,controls);
  assert.equal(proof.executed,archive.summary.gestures);assert.equal(proof.steps,proof.executed);
  const runs=[];
  for(const row of archive.rows){
    const data=read(pathFor(base,p,view,row.code));
    const run=inspect(data,archive.manifest),verification=proof.runs.find(t=>t.code===row.code);
    for(const field of ['hash','source','receipt','audit'])assert.equal(run[field],row[field]);
    assert.equal(verification.hash,row.hash);assert.equal(verification.won,row.won);
    const episodes=recover(data.receipt);
    assert.equal(episodes.filter(z=>z.won).length,row.won,row.code+' credit count');
    runs.push({code:row.code,episodes});
  }
  return {source:archive.manifest.source,policy:p,proof:digest(proof.runs),runs};
}
function counts(){return {episodes:0,actions:0,restored:0,comparable:0,marks:group()}}
export function collect(rows){
  const won=counts(),unfinished=counts();
  for(const {episodes}of rows)for(const t of episodes){
    const v=t.won?won:unfinished;
    v.episodes++;v.actions+=t.steps.length;v.restored+=t.restored;
    v.comparable+=t.steps.filter(k=>k.comparable).length;
    for(const k of flags){
      const m=v.marks[k];
      const first=t.steps.findIndex(z=>z.signals[k]);
      if(first<0)continue;
      m.episodes++;m.steps+=t.steps.filter(z=>z.signals[k]).length;
      m.delay+=first;
      m.withinHalf+=+(first<t.steps.length/2);m.atOpening+=+(first===0);
    }
  }
  return {won,unfinished};
}
export function examine(root){
  const studies={},masked=[];
  for(const id of Object.keys(examples)){
    const {runs,...proof}=approvedRuns(root,id);
    studies[id]={...proof,...collect(runs)};
    if(id!=='original')masked.push(...runs);
    const {won:a,unfinished:b}=studies[id];
    console.log(id,a.episodes,b.episodes,a.actions,b.actions,a.comparable+b.comparable,a.restored+b.restored);
  }
  const combined=collect(masked);
  return {scope:'Historical approved teachers only. One replayed source per arm. Compare incidence of prospective signals in completed episodes versus last episodes after a development withdrawal. A failed withdrawal is not a blinded failure. Games can recur between arms and controls use different source versions. No assertion about the effect of a change in action.',studies,combined};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=examine(process.argv[2]);save(process.argv[3],result);
  const {studies,combined}=result;
  for(const k of flags)console.log(k,...[studies.original.won,combined.won,combined.unfinished].map(t=>{
    const v=t.marks[k];return [v.episodes,v.withinHalf,v.steps].join('/');
  }));
}
