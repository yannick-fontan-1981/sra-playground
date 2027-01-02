// Post hoc. Reconstruct changes in the model from the public forecasts.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {check,archive} from './resource-results.mjs';
import {read} from './stock-trial.mjs';

const data=read(archive);
const {details,sibling,reports}=check(data);
const trial=(i,arm)=>data.rows[data.manifest.tasks.findIndex(r=>r.i===i&&r.arm===arm)].result;
const movement=e=>e.proof.forecasts?.find(f=>f.change==='pooled-contact');
for(const r of details){
  const change=r.comparisons['quiet-active'];
  if(!change.delta)continue;
  const {at,attempt,active,needed}=r.interviews.active.find(z=>z.at===change.project);
  const original=trial(r.i,'quiet'),treatment=trial(r.i,'active');
  const proof=treatment.records[at-1].event.proof;
  const {replacement}=proof.attempts[attempt];
  const [support]=replacement.plates;
  assert.deepEqual(original.records[at-1].event.before,treatment.records[at-1].event.before);
  assert.deepEqual(movement(original.records[at-1].event).from,movement(treatment.records[at-1].event).from);
  const review=({records})=>{
    const history=[];
    for(const [step,{event}]of records.entries()){
      const state=movement(event)?.from;
      if(!state)continue;
      const role=state.crates.includes(support)?'load':state.agents.includes(support)?'actor':'free';
      const count=state.bridges.length;
      if(role!==history.at(-1)?.role||count!==history.at(-1).count)history.push({before:step+1,role,count});
    }
    return history;
  };
  console.log(JSON.stringify({i:r.i,at,active,needed,checks:replacement.checks,support,
    common:change.common,from:change.first.from,to:change.first.to,base:review(original),activeRun:review(treatment)}));
}
const contradictions=[];
for(const twin of sibling){
  const seen=twin.runs.active;
  if(!seen)continue;
  const event=trial(twin.i,'active').records[seen.at-1].event;
  const got=event.review.reads.find(t=>t.relation==='mobility');
  const projected=movement(event);
  assert.equal(got.status,'contradicted');assert.equal(got.left,got.prior);
  assert(!got.revision&&projected.ways.length>0);
  assert.equal(got.actual.crates.length,projected.from.crates.length-1);
  assert.equal(got.actual.bridges.length,projected.from.bridges.length);
  const spares=projected.ways.filter(w=>w.state.crates.length===projected.from.crates.length);
  const consumed=projected.ways.filter(w=>w.state.crates.length===got.actual.crates.length);
  assert.equal(consumed.length+spares.length,projected.ways.length);
  assert(consumed.length&&consumed.every(w=>w.state.bridges.length>got.actual.bridges.length));
  contradictions.push({i:twin.i,after:seen.at,prior:got.prior,spares:spares.length,later:seen.later});
}
console.log(JSON.stringify({contradictions,following:contradictions.reduce((s,t)=>s+t.later,0),
  excluded:[reports.fill.unreachable,reports.drain.unreachable]}));
