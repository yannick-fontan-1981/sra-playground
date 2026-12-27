import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {fixture,commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const load=checkpoint=>controller(true,true,true,true,'investigate-memory',undefined,checkpoint);
function view(rows,film,i){
  const b=board(rows,film,i);
  b.inputs=commands.map(action_ref=>({action_ref}));
  Object.assign(b.o,{revision:i,available_action_refs:commands,
    entities:geometricComponents(rows).map(p=>({...p,palette_value:p.color}))});
  return b;
}
async function replay(agent,{code,level,first},count){
  const game=(await fixture(code,level-1))(),steps=[];
  const start=game.position();
  agent.boundary();
  let b=view(game.frame,undefined,0);
  for(let i=0;i<count;i++){
    await agent.propose(b,true);
    const {p,trace}=agent.arbitrate(b,{command:b.inputs.find(c=>c.action_ref===first),
      rule:'frontier',cost:1,support:1,operations:[]});
    const command=p.command.action_ref,offer=trace.agenda.identity;
    const response=game.send(+command.at(-1));
    const next=view(response.frame,response.frames,i+1);
    agent.feedback(b,p,next,!!response.levelsCompleted);
    const review=agent.returned.agenda.experiments.identity;
    steps.push({command,source:b.o.frame_hash,offer,after:game.position(),status:review?.status,
      centre:review?.centre,recall:review?.recall,learned:review?.learned,transfer:review?.transfer});
    b=next;
  }
  return {code,level,first,start,steps};
}
const agent=load();
const source=await replay(agent,{code:'SS01',level:2,first:commands[0]},2);
const snapshot=JSON.parse(JSON.stringify(agent.methodCheckpoint()));
assert.equal(snapshot.records.length,1);
assert.deepEqual(snapshot.records[0],source.steps.at(-1).learned);
const rows=[],divergent=[];
for(const file of ['M18','M19']){
  const panel=JSON.parse(readFileSync('docs/meta/'+file+'.json')).rows;
  for(const row of panel.filter(r=>r.transfer.score.revised)){
    const {code,level,first}=row;
    const warm=await replay(rows.length?load(snapshot):agent,row,row.transfer.steps.length);
    const cold=await replay(load(),row,row.cold.steps.length);
    if([warm,cold].some(run=>run.steps.some((t,i)=>t.command!==(run===warm?row.transfer:row.cold).steps[i].command))){
      divergent.push({warm,cold});console.log('override',code,level,first,warm.steps.map(s=>s.command),cold.steps.map(s=>s.command));
      continue;
    }
    for(const [actual,expected] of [[warm,row.transfer],[cold,row.cold]]){
      assert.deepEqual(actual.start,expected.start);
      for(const k of ['source','command','status','after'])
        assert.deepEqual(actual.steps.map(t=>t[k]),expected.steps.map(t=>t[k]),[code,level,first,k].join('/'));
    }
    const last=warm.steps.at(-1);
    assert.equal(last.transfer.hit,true);
    assert.deepEqual(last.centre,warm.start);
    assert.deepEqual(last.centre,last.after);
    assert.deepEqual(last.offer.transfer.h.dest,warm.steps.at(-2).after);
    rows.push({warm,cold});
    console.log(file,code,first,last.status);
  }
}
assert.equal(rows.length+divergent.length,12);
writeFileSync('docs/meta/M20.json',JSON.stringify({source,snapshot,rows,divergent})+'\n');
