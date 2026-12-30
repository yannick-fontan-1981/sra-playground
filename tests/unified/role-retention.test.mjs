import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {memoryEffect} from '../../scripts/unified/role-retention.mjs';
import {bindingReply,carry} from '../../src/gsa/factors/role-revision.mjs';
const a=read('docs/unified/evidence/U609b-isolated.json.gz'),b=read('docs/unified/evidence/U609c-isolated.json.gz');
test('Two specific memories interact only after a shared first level on the development controls',()=>{
  const {rows,interaction,delta}=memoryEffect(a,b);
  assert.equal(delta,9);
  assert.equal(interaction,3);
  assert.deepEqual(rows.filter(t=>t.interaction).map(t=>[t.code,t.score]),[['SS05',[1,1,3,6]]]);
  assert(rows.every(t=>t.delta>=0));
  assert.equal(sum(rows,t=>t.restored),23);
  assert.equal(sum(rows,t=>t.transferred),24);
  assert.equal(sum(a.summaries,t=>t.finished)+sum(b.summaries,t=>t.finished),0);
  const control=b.summaries.find(t=>t.name==='silent');
  const experimental=a.summaries.at(-1);
  assert.deepEqual(control.records.map(t=>t.won),experimental.records.map(t=>t.won));
  assert.equal(experimental.moves-control.moves,35);
});
test('The revisable record contains role laws and a layout, not stored actions or a previous arrangement',()=>{
  const m={g:{frame:{},m:{stride:4,phase:[1,2]},floor:6,tones:[2,4],goal:8},
    live:[[{from:[1,0],to:[2,0]}],[{}]],candidates:[[{},{}],[{}]]};
  const t=carry(m);
  assert.deepEqual([...t.priors.keys()],[2]);
  assert.equal(t.layout.goal,8);
  assert(!('base' in t.layout));assert(!('cells' in t.layout));
  assert(!('path' in t));
});
test('An alternative binding must correctly forecast all tracked participants',()=>{
  const forecast={indices:[0],projections:[{state:{turn:0,agents:[2,7]}}]};
  const model={state:{turn:0},read:n=>({state:n})};
  assert.equal(bindingReply({model,forecast},{turn:1,agents:[2,7]}),undefined);
  assert.equal(bindingReply({model,forecast},{turn:0,agents:[2,6]}),undefined);
  assert.equal(bindingReply({model,forecast},{turn:0,agents:[2,7]}).model,model);
});
