import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {close, defaults, examine, reconsider, revise} from '../../src/gsa/grid-inquiry.mjs';
import {Inquiry} from '../../src/gsa/investigation.mjs';
import landmark from '../../src/gsa/grid-landmark.json' with {type:'json'};

const data=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
const inputs=[1,2,3,4].map(i=>({action_ref:'ACTION'+i}));
const actions=inputs.map(c=>c.action_ref);
const opening=code=>data.find(t=>t.code===code).before.frame;
test('closure independent of declaration order, no self support',()=>{
  const chain=[{id:'end',when:['b'],then:'step',model:'x'},
    {id:'link',when:['a'],then:'b'},{id:'cycle',when:['b'],then:'a'}];
  assert.deepEqual(close([],chain).fired,[]);
  assert.equal(close(['a'],chain).predictions.x,'step');
  assert.deepEqual(close(['a'],chain).predictions,close(['a'],chain.toReversed()).predictions);
  assert.throws(()=>close([],Array(33).fill(chain[0])),RangeError);
});
test('conflicting consequences withdraw only their own model',()=>{
  const r=close(['target','supported','uncertain'],defaults.rules);
  assert.deepEqual(r.conflicts,['ground']);
  assert.deepEqual(r.predictions,{free:'step'});
});
test('C13 requires an available separating command and actual mediation',()=>{
  const rows=opening('SS01');
  assert.equal(examine(rows,actions).selected,'ACTION4');
  assert.equal(examine(rows,actions.slice(0,3)).selected,undefined);
  assert.equal(examine(rows,actions,{...defaults,strategy:null}).selected,undefined);
  assert.equal(examine(rows,actions,{...defaults,rules:defaults.rules.filter(r=>r.then!=='uncertain')}).selected,undefined);
});
test('first trial respects budget, protected decisions and disabled mode',()=>{
  for (const [book,left,free] of [[defaults,0,true],[defaults,1,false],[undefined,1,true]]) {
    const agent=new Inquiry(book);
    const b={rows:opening('SS01'),left,inputs,o:{frame_hash:'source'}};
    agent.begin([],b,{parts:[]},new Map(),[]);
    assert.equal(agent.suggest(b,{command:inputs[0]},null,free),undefined);
  }
});
test('review only when issued, never treat credit as disproof',()=>{
  for (const issued of ['ACTION1','ACTION4']){
    const agent=new Inquiry(defaults);
    const b={rows:opening('SS01'),left:1,inputs,o:{frame_hash:'source'}};
    agent.begin([],b,{parts:[]},new Map(),[]);
    assert.equal(agent.suggest(b,{command:inputs[0]},null,true).id,'ACTION4');
    agent.issue(issued,'waiting');
    const {grid}=agent.review({},'credit',null);
    assert.equal(grid.review?.status,issued==='ACTION4'?'suspended':undefined);
  }
});
test('same observation, competing representations change the next intervention',()=>{
  const rows=opening('HDL2');
  const plan=examine(rows,actions,{...defaults,rules:[...defaults.rules,landmark]});
  const trials=[{command:'ACTION1',observed:'stay'}];
  assert.equal(reconsider(examine(rows,actions),trials).next,undefined);
  assert.equal(reconsider(plan,trials).next,'ACTION3');
  assert.equal(reconsider(plan,[{command:'ACTION1',observed:'step'}]).next,undefined);
  assert.deepEqual(reconsider(plan,[{command:'ACTION1',observed:'unreadable'}]).rejected,{});
  const result=reconsider(plan,[...trials,{command:'ACTION3',observed:'stay'}]);
  assert.deepEqual(result.options.map(o=>o.prediction),['stay','stay']);
  assert.equal(revise(plan,'ACTION1','other').status,'gap');
});
