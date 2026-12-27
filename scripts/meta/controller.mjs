import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const archive=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
function board(rows,revision){
  const inputs=[1,2,3,4].map(i=>({action_ref:'ACTION'+i}));
  return {inputs,rows,left:2-revision,o:{revision,observation_ref:'o'+revision,
    frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    available_action_refs:inputs.map(c=>c.action_ref),
    entities:geometricComponents(rows).map(part=>({...part,palette_value:part.color}))}};
}
async function run(mode,before,branches){
  const agent=controller(true,true,true,true,mode);
  agent.boundary();
  const b=board(before.frame,0);
  await agent.propose(b,true);
  const {p,trace}=agent.arbitrate(b,{command:b.inputs[0],rule:'frontier',cost:1,support:1,operations:[]});
  const action=Number(p.command.action_ref.at(-1));
  const after=branches.find(x=>x.action===action).observation;
  agent.feedback(b,p,board(after.frame,1),after.levelsCompleted>before.levelsCompleted);
  const grid=agent.returned.agenda.experiments.grid;
  assert.equal(trace.agenda.grid?.selected,grid?.plan.selected);
  return {action,kind:trace.agenda.kind,proposed:grid?.plan.selected,review:grid?.review?.status};
}
const rows=[];
for(const {code,before,branches} of archive){
  if(branches.length!==4)continue;
  const base=await run('investigate',before,branches);
  const active=await run('investigate-grid',before,branches);
  assert(!base.proposed);
  if(!active.proposed)assert.deepEqual(active,base);
  rows.push({code,base,active});
}
console.log(rows.length,rows.filter(r=>r.active.proposed).length,rows.filter(r=>r.base.action!==r.active.action).length);
writeFileSync('docs/meta/controller.json',JSON.stringify(rows,null,2)+'\n');
