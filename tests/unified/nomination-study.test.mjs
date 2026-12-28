import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dominant} from '../../scripts/unified/nomination-study.mjs';
import {eligibleForChoice} from '../../src/gsa/factors/relations.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {operations} from '../../scripts/unified/competence-labels.mjs';
import {score} from '../../scripts/unified/competence-forecast.mjs';

test('withdrawal preserves another proposer of the same action and the remaining policy',()=>{
  const base=configuration('factoredwidescope');
  const choices=[{relation:'completeValue',command:{d:5},utility:3},
    {relation:'alternate',command:{d:5},utility:2},{relation:'other',utility:-Infinity}];
  assert.deepEqual(eligibleForChoice(choices),choices.slice(0,2));
  assert.deepEqual(eligibleForChoice(choices,'completevalue'),choices.slice(1,2));
  for(const op of Object.keys(operations)){
    const key=op.toLowerCase();
    const {withholdProposal,...sibling}=configuration('factoredwidescopewithoutnomination'+key);
    assert.equal(withholdProposal,key);
    assert.deepEqual(sibling,base);
  }
  assert.equal(dominant({beta:2,gamma:3,alpha:3}),'alpha');
  assert.throws(()=>dominant({}));
});
test('prefix forecasts never consult an incomplete level, even when the remaining record is accessible',()=>{
  const row={code:'FAKE',won:1,levels:2};
  const decisions=[{modeling:{question:{relation:'relative'}}}];
  Object.defineProperty(decisions,1,{get(){throw Error('future read')}});
  const result=score(row,[{level:1},{level:2}],decisions,{code:row.code,reached:[1]});
  assert.equal(result.left,1);
  assert.equal(result.link,'Mobiles liés');
  assert.throws(()=>score(row,[{level:1},{level:2}],decisions,{code:row.code,reached:[2]}));
});
