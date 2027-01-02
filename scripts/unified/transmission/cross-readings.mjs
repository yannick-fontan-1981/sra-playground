// Post-game evidence only. No imports from this file in a student,
// no evaluation launch, no sample outside the forty development starts.
// A call in the atlas, a course graph and a shared program are separate
// traces. Their names alone can never show a causal relationship.
import assert from 'node:assert/strict';
import {registry,openCode} from '../discovery-roster.mjs';
import {digest,read,check,sum} from '../harness.mjs';
import {verify} from './audit.mjs';
import {lineage,evidence,tally,totals,activation} from './capital.mjs';
import {contrastOf} from './impact.mjs';
import {reportCost} from '../reconstruct.mjs';

const known=registry.map(v=>v.code).sort();
assert.equal(known.length,40);
const names=['initial','properties','timing','visibility','relays','classes',
  'relations','resources','extent','sequence','supply','series','cohorts','patterns','transcriptions','impulses','addresses','durations','views','collections','successors','attainment','windows','expiry','bearers','opportunity','admission','reliability','survey','revival','relevance','release','multiplicity','recovery','contingency','discretion'];
const directory='docs/unified/evidence/';
const full=label=>read(directory+label+'.json.gz');
const unique=a=>[...new Set(a)].sort();
const debit=costs=>{
  const t=totals(costs);
  const {branches,analysisMs,...spent}=t;
  return {spent,peak:Math.max(0,...costs.map(t=>t.branches))};
};
function seam(r,step){
  if(!step)return null;
  const p=r.events[step.at-1].proof;
  const requests=p.requests.map(t=>({effect:t.effect,question:t.information?.needs??null,
    rel:t.rel,test:t.test??null,horizon:t.information?.by??null,
    rivals:t.information?.rivals??[]}));
  const trials=p.attempts.map(t=>({expanded:t.expanded??null,transitions:t.transitions??null,
    cut:t.cut??null,activation:t.activation?{complete:t.activation.complete,
      transitions:t.activation.transitions??null,cut:t.activation.cut??null}:null}));
  return {at:step.at,inputs:p.inputs,requests,plans:p.plans,candidates:p.candidates.length,
    command:p.command??null,lack:p.lack??null,work:p.cost.spent,left:p.cost.left,
    cuts:p.cost.cuts,refusals:p.refusals,trials};
}
export function rollup(r){
  openCode(r.code);
  check(r);
  const {calls,costs,observations}=evidence(r);
  const rows=[];
  for(let level=1;level<=r.levels;level++){
    const at=v=>v.level===level;
    const local=calls.filter(at),entries=observations.filter(at);
    const used=entries.filter(t=>t.method);
    const outcomes=activation(entries);
    const count=costs.filter(at);
    const methods=[...Map.groupBy(used,t=>t.method.id)].map(([id,points])=>({
      id,first:points[0].at,terms:points[0].method.terms,
      steps:points[0].method.steps,degree:unique(points.flatMap(t=>t.method.degree)),
      uses:points.length,issued:points.filter(t=>t.selected).length}));
    const forms=[...Map.groupBy(local.flatMap(p=>p.used.map(id=>({...p,id}))),t=>t.id)]
      .map(([id,ps])=>({id,calls:ps.length,first:ps[0].at,
        responded:ps.filter(p=>p.status==='found').length,phases:tally(ps,t=>t.phase)}));
    const status=level<=r.won?'credit':count.length?'open':'unseen';
    const last=count.at(-1),opening=seam(r,count[0]),end=seam(r,last);
    const lack=last?r.events[last.at-1].proof.lack??null:null;
    rows.push({level,status,opening,end,visits:count.length,lack,first:count[0]?.at??null,
      last:last?.at??null,work:debit(count),outcomes,methods,forms});
  }
  return {code:r.code,opening:r.opening,seal:r.hash,levels:r.levels,won:r.won,
    steps:r.steps.length,rows,calls:calls.length,plans:activation(observations),
    course:unique(observations.flatMap(t=>t.method?.terms??[])),
    atlas:unique(calls.flatMap(t=>t.used))};
}
export function auditSet(tag='U876b',through='supply'){
  const pos=names.indexOf(through);assert(pos>=0);
  const courses=Object.fromEntries(names.slice(0,pos+1).map(n=>
    [n,read('docs/unified/instruction/'+n+'.json')]));
  const declarations=lineage(courses);
  assert.equal(declarations.rows.filter(t=>t.active).length,courses[through].length);
  const fullRun=full(tag+'-general'),e=full(tag+'-levels');
  verify(fullRun);
  assert.equal(fullRun.index.source,e.source);
  assert.deepEqual(fullRun.room.arms.active.lessons,courses[through]);
  assert.equal(e.table.length,270);
  const sample=fullRun.items.filter(t=>t.arm==='active');
  assert.deepEqual(sample.map(t=>t.result.code).sort(),known);
  const starts=sample.map(t=>{
    const r=t.result;
    const run=rollup(r);
    const levels=e.table.filter(s=>s.code===run.code);
    assert.equal(levels.length,run.levels);
    for(const [k,l]of levels.entries()){
      const at=run.rows[k];
      assert.equal(l.level,at.level);
      assert.equal(at.status==='credit',l.trained.status==='credit');
      assert.equal(at.status==='unseen',l.trained.status==='unseen');
      at.attribution=l.attribution;
      at.authority=l.teaching;
      at.instructor=l.source;
      at.closing=l.trained.failure??null;
      at.trained=l.trained.status;at.gestures=l.trained.n??null;
      if(at.status==='unseen')assert.equal(at.visits,0);
      else assert.equal(at.outcomes.selected,l.trained.used);
    }
    return run;
  }).sort((a,b)=>a.code.localeCompare(b.code));
  const open=starts.flatMap(r=>{
    const first=r.rows.find(t=>t.status!=='credit');
    if(!first)return [];
    assert.equal(first.status,'open');
    const {level,closing,outcomes,forms,methods,visits,instructor,opening,end,work,gestures}=first;
    return [{code:r.code,level,closing,visits,instructor,outcomes,methods,forms,opening,end,work,gestures}];
  });
  assert.equal(open.length,starts.filter(t=>t.won<t.levels).length);
  const byNeed=starts.filter(t=>t.plans.needs);
  return {tag,through,source:e.source,declarations,starts,open,
    totals:{reached:sum(starts,t=>t.won),complete:starts.length-open.length,
      steps:sum(starts,t=>t.steps),triggers:byNeed.length,first:tally(open,t=>t.closing),
      asked:open.filter(t=>t.outcomes.asked).length,used:open.filter(t=>t.outcomes.selected).length,
      forms:unique(starts.flatMap(t=>t.atlas)).length,terms:unique(starts.flatMap(t=>t.course)).length}};
}

export function contrastBatch(tag,tests){
  const packet=full(tag+'-cases');
  verify(packet);
  const {listing,seal}=packet.room.manifest;
  const get=(arm,code)=>{
    openCode(code);
    const record=packet.items.find(t=>t.result.code===code&&t.arm===arm);
    assert(record,tag+'/'+code+'/'+arm);
    return record.result;
  };
  const combine=r=>({won:r.won,hash:r.hash,steps:r.steps.length,
    ...debit(r.events.map(e=>reportCost(e)).map(t=>({...t.spent,branches:t.branches})))});
  function measure(code,arm,withArm='combined'){
    const a=get(arm,code),b=get(withArm,code);
    const d=contrastOf(a,b);
    const detail=({controls,lessons})=>({controls,claims:lessons.map(t=>
      t.proposition.kind+'/'+t.proposition.proposal)});
    const past=detail(packet.room.arms[arm]),now=detail(packet.room.arms[withArm]);
    // A decision difference at step n is meaningful only on a shared
    // prefix. This records receipt costs separately from deliberation.
    const point=d.first?.at;
    const before=r=>point&&r.events[point-1]?r.events[point-1].before:null;
    const payment=r=>point&&r.events[point-1]?reportCost(r.events[point-1]).spent:null;
    const outcomes=r=>point?r.events[point-1]?.review?.reads.find(t=>
      t.relation==='registration')?.revision?.afterTest??null:null;
    return {tag,source:packet.index.source,code,arm,withArm,
      firstRead:{enabled:outcomes(b),removed:outcomes(a)},
      removed:now.claims.filter(t=>!past.claims.includes(t)),
      introduced:past.claims.filter(t=>!now.claims.includes(t)),
      alternative:past.controls,normal:now.controls,
      full:combine(b),control:combine(a),delta:d.delta,
      start:d.first,comparableBefore:point?digest(before(a))===digest(before(b)):null,
      controlCharge:payment(a),fullCharge:payment(b),same:d.same,
      next:d.unlocked};
  }
  const pairs=tests.flatMap(([code,names])=>names.split(' ').map(arm=>measure(code,arm)));
  const files=Object.fromEntries(listing.filter(([p])=>p.includes('/knowledge/common/'))
    .map(([p,v])=>[p.split('/').at(-1).slice(0,-4),v]));
  return {tag,source:packet.index.source,files,seal,pairs};
}
