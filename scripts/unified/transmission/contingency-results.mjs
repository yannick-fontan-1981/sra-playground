// The witness of a changed computation precedes the first changed command.
// Separately count credits opened downstream and any earlier loss of scope.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './contingency.mjs';
import {by,contrastOf} from './impact.mjs';
import {execute,reference} from './matched.mjs';
import {reportCost} from '../reconstruct.mjs';

const source='724a6c3d7a2b890f3130478a2a71e0a01d5e7666';
const contrastSource='724a6c3d7a2b890f3130478a2a71e0a01d5e7666';
const previous='docs/unified/evidence/U920b-general.json.gz';
const outputs=['cases','general','levels'].map(t=>'docs/unified/evidence/U922b-'+t+'.json.gz');
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const transfer=e=>read(e)?.transfer;
const claim=e=>e.proof.attempts.find(t=>t.replacement)?.replacement;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);
const point=(a,b)=>contrastOf(a,b).first?.at??null;
const charge=v=>Object.fromEntries(Object.keys(reportCost(v[0]).spent).map(k=>
  [k,v.reduce((s,e)=>s+reportCost(e).spent[k],0)]));
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export function mark(r){
  const hits=r.events.flatMap((e,i)=>transfer(e)?[{at:i+1,scope:e.proof.scope,...transfer(e)}]:[]);
  const risks=r.events.flatMap((e,i)=>claim(e)?[{at:i+1,scope:e.proof.scope,...claim(e)}]:[]);
  const found=hits.find(t=>t.status==='conjecture');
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
  const restored=mark(r).revised;
  if(!restored)return;
  const revision=reaction(r,restored);
  const scope=r.events[restored-1].proof.scope;
  const series=r.events.flatMap((e,i)=>i+1>=restored&&e.proof.scope===scope?[{e,i:i+1}]:[]);
  const first=series.find(({e})=>claim(e)?.risks);
  if(!first)return {revision};
  const plans=series.flatMap(({e,i})=>{
    const a=e.proof.attempts.find(t=>t.expanded&&t.constraints);
    return !a?[]:[{at:i,length:e.proof.project?.steps.length??0,action:e.proof.command,
      conditions:a.replacement??null,spent:reportCost(e).spent}];
  });
  const rejection=series.find(({e,i})=>i>first.i&&read(e)?.revision==='revised-condition');
  const revised=rejection?reaction(r,rejection.i):null;
  const credit=series.find(({e})=>e.review?.credit)?.i;
  return {revision,plans,first:claim(first.e),revised,credit:credit??null};
}
function contrastRecord(r,base){
  const i=r.events.findIndex((t,j)=>!same(reportCost(t).spent,
    base.events[j]&&reportCost(base.events[j]).spent));
  return {...mark(r),first:point(base,r),firstBill:i===-1?null:i+1,levels:r.cost};
}
const product=(rows,f)=>f(rows.combined)-f(rows.recognition)-f(rows.reserve)+f(rows.previous);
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
  const main=course('combined'),checked=trajectory(main);
  const first=point(course('previous'),main);
  const changes=Object.fromEntries(focus.flatMap(c=>{
    const a=by(groups,'previous',c),b=by(groups,'combined',c);
    if(a.hash===b.hash)return [];
    const diff=point(a,b),scope=(b.events[diff-1]??a.events[diff-1]).proof.scope;
    const at=b.events.findIndex(e=>e.proof.scope===scope&&claim(e));
    const res=at<0?null:{at:at+1,previous:a.events[at]?.proof.attempts.map(t=>Object.keys(t)),
      combined:b.events[at].proof.attempts.map(t=>Object.keys(t)),charges:claim(b.events[at])};
    return [[c,{diff,previous:reaction(a,diff),combined:reaction(b,diff),res}]];
  }));
  const scope=main.events[first-1].proof.scope;
  const byPhase=Object.fromEntries(Object.keys(contrast).flatMap(k=>{
    const r=course(k),events=r.events.filter(t=>t.proof.scope===scope);
    if(!events.length)return [];
    return [[k,{spent:charge(events),actions:events.filter(t=>t.proof.command).length,
      earliest:events.find(e=>e.proof.cost.spent.search>50)?.proof.cost.spent??null,
      end:events.at(-1).review?.credit?'credit':r.state}]];
  }));
  Object.assign(report.combined,{links,interaction,diagnostic:{checked,first,changes,byPhase}});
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
