import test from 'node:test';
import assert from 'node:assert/strict';
import {read,caseAt,lanes} from '../../scripts/unified/indicator-transfer.mjs';
import {arrangements} from '../../scripts/unified/indicator-layers.mjs';
import {play} from '../../scripts/unified/indicator-study.mjs';

const data=read('docs/unified/evidence/U710b-layers.json.gz');
const run=(id,opts={},arm='use',lane=0,cause=0)=>{
  const w=data.population.find(v=>v.id===id);
  const m={...caseAt(w,lanes(w)[lane],1,cause),...opts};
  return play(m,arrangements(data,w,1,'conditional')[arm],true);
};

test('a contact need not make the alternative impossible, but that assumption must be testable',()=>{
  for(const id of ['neighbor-12','controls-12']){
    const open=run(id),closed=run(id,{exclusive:true});
    assert.equal(open.credit,true);
    assert.equal(closed.credit,false);
    assert.deepEqual(open.commands,closed.commands);
    // Including the final decision, there is no public way to tell
    // that only one of the policies will permit the extra contact.
    assert.deepEqual(open.log.map(e=>e.before),closed.log.map(e=>e.before));
    assert.equal(closed.lack,'mixed-project-refused');
    const announced=open.log[0].before.offer.plan.conditional;
    assert.equal(announced.predicted.strict,false);
    assert.equal(announced.predicted.open,true);
    assert.deepEqual(open.observation.conditional,announced);
    assert.equal(open.log.at(-1).after.response.additional,'tolerated-here');
    assert.deepEqual(open.samples,[]);
    assert.deepEqual(closed.samples,[]);
    assert.deepEqual(run(id,{},'direct').commands,open.commands);
    const base=run(id,{},'original'),ablated=run(id,{},'noProof');
    assert.deepEqual(ablated.commands,base.commands);
    assert.equal(ablated.credit,false);
    assert.deepEqual(base.commands[0],open.commands[0]);
    assert(open.peak<=32);
  }
});

test('the alternative is unused when the conservative return can still be paid',()=>{
  for(const id of ['neighbor-12','controls-12']){
    const a=run(id,{budget:35,exclusive:true}),b=run(id,{budget:35,exclusive:true},'original');
    assert(a.credit);
    assert.deepEqual(a.commands,b.commands);
    assert(!a.log[0].before.offer.plan.conditional);
    assert(a.commands.some(t=>t.host));
  }
});

test('allowing a different first experiment can trade existing successes for new ones',()=>{
  const same=run('controls-1',{},'use',1,1),other=run('controls-1',{},'switchFirst',1,1);
  assert(same.credit&&!other.credit);
  assert.notDeepEqual(same.commands[0],other.commands[0]);
  const first=run('controls-9',{},'use',0,1),second=run('controls-9',{},'switchFirst',0,1);
  assert(!first.credit&&second.credit);
  const cold=run('controls-9',{},'cold',0,1);
  assert(!cold.log[0].before.offer.plan.conditional);
});
