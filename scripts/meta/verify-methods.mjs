import {controller} from '../../src/gsa/controller.mjs';
import {commands} from './native-judge.mjs';
import {replay} from './method-controller.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const load=checkpoint=>controller(true,true,true,true,'investigate-memory',undefined,checkpoint);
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
