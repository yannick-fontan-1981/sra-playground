import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {PrincipleAgenda} from '../../src/gsa/principle-agenda.mjs';
import {run} from './method-trials.mjs';
import {opening,save} from './principles.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import M37 from '../../docs/meta/M37.json' with {type:'json'};
import assert from 'node:assert/strict';

const load=snapshot=>controller(true,true,true,true,'investigate-principles',undefined,snapshot);
let agent=load(M33.final);
const agenda=new PrincipleAgenda(new PrincipleLab(M33.final.principles));
const rows=[];
for(const item of M37.study){
  const current=new PrincipleLab(agent.methodCheckpoint().principles);
  const decision=agenda.choose(M36.cases.map(({source,facts})=>({source,facts})),current);
  const t=M36.cases.find(t=>t.source===decision.source);
  assert.equal(item.decision.source,decision.source);
  const trace=await replay(agent,t,item.live.steps.length);
  for(const k of ['command','status','source','after'])
    assert.deepEqual(trace.steps.map(s=>s[k]),item.live.steps.map(s=>s[k]));
  const snapshot=agent.methodCheckpoint();
  const state=new PrincipleLab(snapshot.principles).state();
  assert.deepEqual(state,item.after);
  rows.push({source:decision.source,trace,prefix:t.prefix,state});
  if(item.revision==='rollback'||item.revision==='authorize-trial')
    agent=load(JSON.parse(JSON.stringify(snapshot)));
  if(item.revision==='adopt')break;
}
assert.equal(rows.at(-1).state.phase,'adopted');

// Hide just the condition from the description, without changing the
// source evidence or its eligibility, so this is a slot ablation.
class Masked extends PrincipleMemory {
  exceptions(...args){return {...super.exceptions(...args),refs:[]};}
}
const controls=[];
for(const t of M36.cases.filter(c=>c.eligible)){
  const create=await opening(t.code,t.level,t.prefix);
  const trial=run(create,t.first,new PrincipleEpisode(
    new Masked(M33.final.methods,new PrincipleLab(M37.final,{frozen:true}))));
  const {reference,revised}=M37.rows.find(r=>r.source===t.source);
  assert.deepEqual(trial.steps.map(s=>s.command),reference.steps.map(s=>s.command));
  controls.push({source:t.source,with:revised.score.actions,without:trial.score.actions});
}
console.log(rows.map(r=>[r.trace.code,r.state.phase]),controls.filter(r=>r.with!==r.without).length);
save('M38',{rows,controls,checkpoint:agent.methodCheckpoint()});
