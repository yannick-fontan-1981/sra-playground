// The witness of a changed computation precedes the first changed command.
// Separately count credits opened downstream and any earlier loss of scope.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './recovery.mjs';
import {by,contrastOf} from './impact.mjs';
import {execute,reference} from './matched.mjs';
import {reportCost} from '../reconstruct.mjs';

const source='2aecd13b8e0bd915a12d674d25d268f534fd07ee';
const contrastSource='d8888970651298fce78dd5d2293e32c873063d44';
const previous='docs/unified/evidence/U917b-general.json.gz';
const outputs=['cases','general','levels'].map(t=>'docs/unified/evidence/U920b-'+t+'.json.gz');
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const mixed=e=>e.proof.attempts.flatMap(t=>t.mixed?[t.mixed]:[]);
const cause=e=>e.proof.acquisition?.cause;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);
const point=(a,b)=>contrastOf(a,b).first?.at??null;
const charge=v=>Object.fromEntries(Object.keys(reportCost(v[0]).spent).map(k=>
  [k,v.reduce((s,e)=>s+reportCost(e).spent[k],0)]));
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export function mark(r){
  const hits=r.events.flatMap((t,i)=>cause(t)?[{at:i+1,status:cause(t).status}]:[]);
  const risks=r.events.flatMap((t,i)=>mixed(t).map(counts=>({at:i+1,scope:t.proof.scope,counts})));
  const found=hits.find(t=>t.status==='revised');
  const top=Math.max(...r.events.map(t=>reportCost(t).branches));
  assert(top<=32);
  return {code:r.code,won:r.won,count:r.steps.length,hits,risks,revised:found?.at??null,
    credits:credits(r),spend:charge(r.events),peak:top,stop:r.stopped??null,state:r.state};
}
function reaction(r,i){
  const e=r.events[i-1],q=e.proof;
  const v=read(e);
  return {at:i,pre:e.before,command:q.command??null,constraint:q.project?.constraint??q.lack??null,
    forecast:q.forecasts,measured:v??null,cost:reportCost(e)};
}
export function trajectory(r){
  const opened=r.events.findIndex(t=>cause(t)?.status==='contrasts');
  const changed=r.events.findIndex(t=>cause(t)?.status==='revised');
  if(opened<0||changed!==opened+1)return;
  const p=r.events[opened],q=r.events[changed],prior=cause(p),after=cause(q);
  const t=read(p),feedback=read(q);
  assert(t.measured&&t.from===prior.from);
  const test=prior.tests.find(v=>v.site===t.site);
  const compatible=test.recipients.flatMap((v,i)=>v===t.active?[i]:[]);
  assert.deepEqual(after.live,compatible);
  assert.equal(compatible.length,1);
  const held=prior.views[compatible[0]];
  assert.deepEqual(held.agents,after.after);
  const probe=after.derivations?.find(p=>p.target===t.site&&p.source===feedback?.active);
  const more=r.events.slice(changed+1).findIndex(t=>t.proof.project?.constraint==='discriminate-motion');
  const motion=r.events.slice(changed+1).findIndex(t=>t.proof.project?.constraint==='joint-access');
  return {prior,read:reaction(r,opened+1),after,revision:reaction(r,changed+1),probe:probe??null,
    calibrated:more>=0?reaction(r,changed+more+2):null,
    search:motion>=0?reaction(r,changed+motion+2):null};
}
function contrastRecord(r,base){
  const i=r.events.findIndex((t,j)=>!same(reportCost(t).spent,
    base.events[j]&&reportCost(base.events[j]).spent));
  return {...mark(r),first:point(base,r),firstBill:i===-1?null:i+1,levels:r.cost};
}
const product=(rows,f)=>f(rows.combined)-f(rows.roles)-f(rows.guard)+f(rows.previous);
export function targeted({groups,report}){
  const links={},interaction={};
  for(const c of focus){
    const get=k=>by(groups,k,c);
    const rows=Object.fromEntries(Object.keys(contrast).map(k=>[k,contrastRecord(get(k),get('combined'))]));
    links[c]=rows;
    interaction[c]={levels:product(rows,t=>t.won),complete:product(rows,t=>Number(t.state==='WIN')),
      gestures:product(rows,t=>t.count)};
  }
  const course=k=>by(groups,k,'SS10');
  const main=course('combined'),weak=course('observe'),checked=trajectory(main);
  assert(checked.probe&&checked.calibrated&&checked.search);
  const first=point(main,weak);
  const hazard=weak.events.findIndex((e,i)=>i+1>=first&&
    e.proof.forecasts.some(t=>t.ways?.some(p=>p.risk)));
  const loss=hazard<0?null:reaction(weak,hazard+1);
  const risks=loss?.forecast.flatMap(f=>f.ways?.flatMap(
    t=>t.risk?t.models:[])??[])??[];
  const scope=main.events[checked.read.at-1].proof.scope;
  const byPhase=Object.fromEntries(Object.keys(contrast).flatMap(k=>{
    const r=course(k),events=r.events.filter(t=>t.proof.scope===scope);
    if(!events.length)return [];
    return [[k,{spent:charge(events),actions:events.filter(t=>t.proof.command).length,
      earliest:events.find(e=>e.proof.cost.spent.search>50)?.proof.cost.spent??null,
      end:events.at(-1).review?.credit?'credit':r.state}]];
  }));
  Object.assign(report.combined,{links,interaction,diagnostic:{checked,first,loss,risks,byPhase}});
}
export function general({groups,report}){
  const before=reference(previous),empty=reference(previous,'empty');
  const delta=[],addressed=[];
  for(const r of groups.get('active')){
    const old=before.get(r.code);
    assert.deepEqual(by(groups,'previous',r.code).steps,old.steps);
    assert.deepEqual(by(groups,'empty',r.code).steps,empty.get(r.code).steps);
    if(old.hash===r.hash)assert.deepEqual(r.steps,old.steps);
    else delta.push({code:r.code,from:old.won,to:r.won,first:point(old,r),old:old.cost,now:r.cost});
    const note=mark(r);
    if(note.hits.length||note.risks.length)addressed.push(note);
  }
  Object.assign(report.active,{changed:delta,addressed});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
