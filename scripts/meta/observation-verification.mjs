import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {accepts} from '../../src/gsa/observation-focus.mjs';
import {run} from './method-trials.mjs';
import {save} from './principles.mjs';
import {path,make} from './criteria.mjs';
import {compare,project,checkpoint} from './observations.mjs';
import {native} from './observation-controls.mjs';
import firstSnapshot from '../../docs/meta/M56-checkpoint.json' with {type:'json'};
import firstPool from '../../docs/meta/M56-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

const revised=process.argv.includes('--revised-observations');
const snapshot=revised?(await import('../../docs/meta/M59-checkpoint.json',{with:{type:'json'}})).default:firstSnapshot;
const pool=revised?(await import('../../docs/meta/M60-pool.json',{with:{type:'json'}})).default:firstPool;
if(revised)assert.ok(pool.cases.every(t=>!firstPool.cases.some(p=>p.source===t.source)));
const modes=['withdraw','probe','usual','alternative'];
const labs=Object.fromEntries(modes.map(mode=>[mode,new ObservationLab(snapshot.observations,{mode})]));
const history=snapshot.observations.events;
const focus=labs.probe.focus();
const rows=[],tests=[],totals={};
for(const t of pool.cases){
  const create=await make(t),arms={},traces={};
  assert.ok(!history.some(e=>e.source===t.source));
  for(const [mode,lab] of Object.entries(labs)){
    const episode=new ObservationEpisode(new PrincipleMemory(snapshot.methods,lab));
    const trace=traces[mode]=run(create,t.first,episode);
    const d=project(trace);
    assert.equal(d.source,t.source);
    assert.deepEqual(d.facts,t.facts);
    const {score}=trace;
    const sum=totals[mode]??={correct:0,wrong:0,open:0,actions:0,gains:0,lost:0,interventions:0};
    for(const k of ['correct','wrong','open','actions'])sum[k]+=score[k];
    sum.interventions+=Number(d.strategy==='follow');
    if(mode!=='withdraw'){
      sum.gains+=Number(!arms.withdraw.score.correct&&score.correct);
      sum.lost+=Number(arms.withdraw.score.correct&&!score.correct);
    }
    arms[mode]={score,path:path(trace),strategy:d.strategy,positions:trace.steps.map(s=>s.after)};
  }
  const d=project(traces.probe);
  const targeted=d.observation.refinement.targeted;
  assert.deepEqual(arms.probe.path,targeted?arms.alternative.path:arms.withdraw.path);
  const votes=focus.ties.map(rule=>accepts(rule,d.view,d.detail));
  if(targeted)tests.push({...compare(traces.usual,traces.alternative),detail:d.detail});
  rows.push({...t,arms,votes,targeted});
}
console.table(totals);
console.log('tie disagreements',rows.filter(r=>new Set(r.votes).size>1).length);
save(revised?'M60':'M57',{rows,totals,tests});
const lab=new ObservationLab(snapshot.observations);
const phases=tests.map(t=>lab.confirm(t));
const final=lab.checkpoint();
console.log('after prospective trials',phases);
assert.deepEqual(new ObservationLab(final).focus(),lab.focus());
save(revised?'M61-checkpoint':'M58-checkpoint',checkpoint(final));
const enabled=lab.focus().phase==='adopted';
const checks=await native(rows.map(t=>({...t,arms:{...t.arms,
  live:enabled?t.arms.probe:t.arms.withdraw}})),final);
save(revised?'M61':'M58',{phases,checks,focus:lab.focus()});
