import test from 'node:test';
import assert from 'node:assert/strict';
import { EvidenceExchange } from '../../src/gsa/evidence-exchange.mjs';
import { collaboration } from '../../src/gsa/collaboration.mjs';
const board=(revision,levels_completed=0,x=1)=>({
  rows:[[0,x,0],[0,0,0]],left:9-revision,
  o:{observation_ref:'observation/'+revision,frame_hash:'frame/'+x,
    revision,levels_completed,available_action_refs:['ACTION3','ACTION6'],entities:[{x}]},
});
const candidate=(source='observation/1')=>({
  action:{action_ref:'ACTION3',data:{}},source,command:'ACTION3',strategy:'walk',prediction:true,
  simulation:{hypothesis:'horizontal displacement'},
});
test('Observers predict before the return, see one immutable event and receive no surrogate credit',async()=>{
  const bus=new EvidenceExchange();
  const history=[];
  const from=board(1);
  bus.subscribe('moving',{ observe(){assert.fail('author is not a peer')} });
  bus.subscribe('patient',{
    predict(b,trial){history.push('expected');return {at:b.rows[0][1]+1,action:trial.command}},
    observe({after,before,trial,matched}) {
      assert.equal(trial.expectations.patient.at,2);
      assert.equal(after.o.entities[0].x,2);
      assert.equal(before.rows[0][1],1);
      assert.equal(matched.length,1);
      assert.throws(()=>{trial.action.data.x=30},TypeError);
      assert.throws(()=>{before.rows[0][1]=8},TypeError);
      assert.throws(()=>{after.o.entities[0].x=3},TypeError);
      history.push('confirmed');
      return {observed:'crossing'};
    },
  });
  const vote=candidate();
  const issue=bus.submit(from,'moving',vote);
  vote.action.data.x=71;
  from.rows[0][1]=34;
  assert.equal(issue.action.data.x,undefined);
  assert.deepEqual(history,['expected']);
  assert.throws(()=>bus.submit(board(1),'moving',candidate()),/Overlapping/);
  assert.throws(()=>bus.boundary(),/Missing/);
  const receipt=await bus.settle(board(2,0,2),'confirmed',[{command:'ACTION3'},{command:'ACTION6:1,1'}]);
  assert.deepEqual(history,['expected','confirmed']);
  assert.deepEqual(receipt.subscribers,{patient:{observed:'crossing'}});
  assert.equal(receipt.credit,false);
  await assert.rejects(()=>bus.settle(board(2),'confirmed'),/without/);
  bus.boundary();
});
test('Withdrawals affect peers only, including at the boundary',async()=>{
  for(const [arm,expected] of [['closed',[]],['shared',[false,true]],['sham',[false,true]],
    ['transitions',[false]],['credits',[true]]]) {
    const records=[];
    const ch=collaboration(arm);
    ch.attach({learnFromPeer(b,action,next,won){records.push(won)}},[]);
    ch.boundary();
    ch.issue(board(1),candidate(),'compose-learner');
    assert.equal(await ch.settle(board(2),'still'),'still');
    ch.issue(board(2),candidate('observation/2'),'compose-other');
    assert.equal(await ch.settle(board(3,1),'credit'),'credit');
    assert.deepEqual(records,expected);
  }
});
test('Missing sources, impossible commands, and a replayed or ambiguous return cannot teach a listener',async()=>{
  const bus=new EvidenceExchange();
  assert.throws(()=>bus.submit(board(1),'author',candidate('past')),/Stale/);
  assert.throws(()=>bus.submit(board(1),'author',{
    ...candidate(),action:{action_ref:'ACTION6',data:{x:4,y:0}},command:'ACTION6:4,0',
  }),/illegal/);
  bus.subscribe('memory',{observe(){assert.fail('unverified')}});
  bus.submit(board(1),'author',candidate());
  await assert.rejects(()=>bus.settle(board(1),'still'),/Inconsistent/);
  await assert.rejects(()=>bus.settle(board(2,1),'confirmed'),/Inconsistent/);
  await assert.rejects(()=>bus.settle(board(2,2),'credit'),/Inconsistent/);
});
