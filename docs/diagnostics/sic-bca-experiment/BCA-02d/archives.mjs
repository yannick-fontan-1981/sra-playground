// Predictions are made in stream order. No game imports or rule labels.
import assert from 'node:assert/strict';
import {packets} from '../BCA-02b/flux.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {veille} from './veille.mjs';

const files=[],histories={};
for(const name of ['A-all','B-all','A-without-value','B-without-value']) {
  let o,pending;
  const events=[],plans={},forecasts={};
  const path=new URL('../BCA-02/recus/'+name+'.jsonl.gz',import.meta.url);
  for await(const {rows,xy} of packets(path)) {
    if(!o) { o=veille(rows); continue; }
    if(xy) {
      const pre=o.before(),send=o.sent(xy);
      assert.equal(send.prior,pre.plan.frame);
      pending={pre,send,digest:id([pre,send])};
    } else {
      const {pre,send,digest}=pending;
      const result=o.returned(rows);
      assert.equal(id([pre,send]),digest);
      const {phase,plan,candidates,action,withoutContrast,checkingSample,conditionalCopy,risks,visited}=pre;
      const entry={phase,frame:plan.frame,candidates,action,withoutContrast,checkingSample,conditionalCopy,risks,
        visited,read:plan.read,strict:plan.raw?.control??null,facts:plan.facts};
      const key=id(entry);
      plans[key]=entry;
      const fk=id(send.predictions);
      forecasts[fk]=send.predictions;
      events.push({plan:key,xy,kind:send.kind,strict:send.strict,rivals:fk,effect:result.effect,
        request:result.request,after:result.outcome.after,seal:digest});
      pending=null;
    }
  }
  assert.equal(pending,null);
  assert.equal(events.length,55);
  const at=n=>plans[events[n-1].plan];
  assert.equal(at(2).action.kind,'back');
  assert.equal(at(6).action.kind,'read');
  assert.equal(at(7).action.kind,'back');
  assert.equal(at(9).action.kind,'open');
  assert.equal(at(9).withoutContrast.kind,'hold');
  assert.equal(at(9).checkingSample.kind,'read');
  assert.deepEqual(at(9).action,at(52).action);
  assert.equal(at(9).frame,at(52).frame);
  assert.deepEqual(at(9).facts,at(53).facts);
  assert.equal(at(53).action.kind,'hold');
  assert.ok(at(53).conditionalCopy);
  assert.deepEqual(events[50].xy,events[51].xy);
  const missed=events.flatMap((e,i)=>e.effect!=='inert'&&e.kind==='unknown'?[i+1]:[]);
  const narrowMisses=events.flatMap((e,i)=>e.effect!=='inert'&&e.strict==='unknown'?[i+1]:[]);
  assert.deepEqual(narrowMisses,[21,52,55]);
  assert.deepEqual(missed,[]);
  assert.deepEqual(events.slice(50).map(e=>e.kind),['back','open','unknown','unknown','deposit']);
  assert.equal(events.filter(e=>e.effect==='inert'&&e.kind!=='unknown').length,0);
  const history={plans,forecasts,events,missed,narrowMisses};
  const key=id(history);
  if(histories[key]) assert.deepEqual(histories[key],history);
  histories[key]=history;
  files.push({name,key});
}
assert.equal(Object.keys(histories).length,2);
console.log(JSON.stringify({files,histories}));
