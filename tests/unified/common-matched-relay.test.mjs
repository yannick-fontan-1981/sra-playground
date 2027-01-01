import test from 'node:test';
import assert from 'node:assert/strict';
import {match} from '../../scripts/unified/matched-relay.mjs';

function cases(){
  const start={frame:[[1]],state:'NOT_FINISHED',canUndo:false,availableActionIds:[6],
    level:1,levelCount:3,levelsCompleted:0};
  const q={type:'action',actionId:6,data:{x:0,y:0}};
  const next={...start,frame:[[2]]};
  const end={...next,level:2,levelsCompleted:1,frame:[[3]]};
  return [{before:start,request:q,after:next,left:2},{before:next,request:q,after:end,left:1}];
}
function mock(choices){
  const calls=[];
  return {calls,send:async t=>{
    calls.push(t);
    if(t.board)assert(!('levelCount'in t.board));
    if(t.type==='enter')return {entered:true};
    if(t.type==='decision'){
      assert.deepEqual(Object.keys(t),['type','left']);
      return choices.shift();
    }
    assert.equal(t.type,'return');return {observed:true};
  },finish:async discard=>({discard})};
}
test('a single different pixel destroys rather than trains the prospective reader',async()=>{
  const a=cases(),request=structuredClone(a[1].request);request.data.x=1;
  const agent=mock([{request:a[0].request},{request}]);
  const result=await match(agent,a);
  assert.deepEqual(agent.calls.map(t=>t.type),['enter','decision','return','decision']);
  assert.equal(result.observations.length,1);
  assert(result.stats.discard);
  assert(!agent.calls.some(t=>t.board?.frame[0][0]===3));
});
test('a shared level must end in a public credit, and abstention cannot receive feedback',async()=>{
  const a=cases(),choices=a.map(t=>({request:t.request}));
  const x=mock(choices.slice()),v=await match(x,a);
  assert.deepEqual(v.observations.map(t=>t.credit),[false,true]);
  assert(!v.rejected);
  assert.equal(x.calls.filter(t=>t.type==='return').length,2);
  const y=mock([{abstain:true}]),w=await match(y,a);
  assert(w.rejected.abstain&&!w.stats.discard&&!w.observations.length);
  await assert.rejects(()=>match(mock(choices),a.slice(0,1)),/new level/);
});