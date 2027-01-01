import test from 'node:test';
import assert from 'node:assert/strict';
import {lineage,composition,evidence,atlasUsage} from '../../scripts/unified/transmission/capital.mjs';

test('same closed clause in two editions counts once, scope and rivals survive',()=>{
  const a={proposition:{kind:'effect',proposal:'same'},parent:'pair',need:'change',until:'next'};
  const b={until:'next',need:'change',parent:'pair',proposition:{proposal:'same',kind:'effect'}};
  const c={...b,until:'earlier'},d={...b,proposition:{...b.proposition,proposal:'other'}};
  const x=lineage({one:[a],two:[b,d],three:[c,d]});
  assert.equal(x.rows.length,3);
  assert.equal(x.occurrences.length,5);
  assert.deepEqual(x.rows.map(t=>t.semantic),[null,'effect/other',null]);
  assert.equal(x.editions[2].removed.length,1);
  assert.equal(x.editions[2].added.length,1);
  assert.throws(()=>lineage({one:[a,b]}));
});

test('one binding, conjunctive inputs and actual causal order',()=>{
  function example(subject,flip=false){
    const t=role=>({role,subject,type:'inference'});
    const ready=['x','y'].map(t);
    return {request:{subject,known:['x','y','unused'],relation:'goal'},proof:{permission:true,
      proof:{ready,selected:[{effect:t('joint'),requires:flip?ready.toReversed():ready},
        {effect:t('goal'),requires:[t('joint')]}],queries:[{choices:[0]},{choices:[0]}],goal:t('goal'),alternatives:1}}};
  }
  const query=example('here'),select=q=>composition(q,['x','unused']);
  assert.equal(select(query).id,select(example('there',true)).id);
  assert.deepEqual(select(query).terms,['x']);
  const other=example('elsewhere');
  other.proof.proof.selected[1].requires[0].subject='other';
  assert.throws(()=>select(other));
  query.proof.proof.selected.reverse();
  assert.throws(()=>select(query));
});

test('cumulative receipt is counted once even for a multi-form query',()=>{
  const q=(...ids)=>({term:ids[0],status:'found',branches:1,used:ids});
  const a=q('one'),b=q('two','three');
  const budget=calls=>({calls,branches:calls.length,left:{tests:12},spent:{tests:0},cuts:0});
  const e={before:{tests:12},proof:{cost:budget([a]),requests:[]},applied:{cost:budget([a])},
    review:{cost:budget([a,b]),credit:false}};
  const read=()=>evidence({events:[e],times:[{inside:{}}],code:'example',won:0});
  const r=read();
  const catalogue=['one','two','three','absent'].map(id=>({id,family:'sample',test:{confirmed:1},native:{contrasts:{}}}));
  const u=atlasUsage(r.calls,catalogue);
  assert.equal(u.calls,2);
  assert.equal(u.overall.responses,3);
  assert.equal(u.rows[2].phases.return,1);
  assert.equal(u.rows[3].retention,null);
  e.review.cost.calls.reverse();
  assert.throws(read);
});
