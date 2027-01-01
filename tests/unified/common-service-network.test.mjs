import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,induce} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {account,derive,plan,undertake} from '../../src/gsa/knowledge/common/service-network.mjs';
import {alternative,opening,reunion} from '../../scripts/unified/continuity-examples.mjs';
import {chamber,optimum} from '../../scripts/unified/continuity-chamber.mjs';

function play(view,law,memory,options={}){
  const agent=undertake(view,compile(memory,options),options);
  const environment=chamber(view,law),ops=[];
  for(let op;(op=agent.next())!==undefined;){
    const before=agent.report();
    assert.equal(agent.next(),op);
    assert.deepEqual(agent.report(),before);
    assert.ok(before.proposals.at(-1).forecast);
    ops.push(op);
    agent.feedback(environment.apply(op));
  }
  const answer=agent.report();
  assert.equal(answer.stop==='credit',environment.audit().done);
  return {ops,...answer};
}
const acquire=play(opening,'steady');
const memory=induce(acquire.receipts.map(t=>({...t,group:0})),1);

test('an uninterrupted route and a broken route with identical endpoints remain distinct',()=>{
  const brief={...opening,horizon:3};
  const guided=play(brief,'steady',memory),withdrawn=play(brief,'steady',memory,{withdraw:true});
  assert.deepEqual(guided.ops,[1,0,2]);
  assert.deepEqual(withdrawn.ops,[0,1,2]);
  const {cold,inferred}=guided.proposals[0];
  assert.equal(cold.at,inferred.at);
  assert.ok(inferred.splits>0);
  assert.equal(guided.stop,'credit');
  assert.equal(withdrawn.stop,'denied');
  assert.equal(withdrawn.receipts[0].predicted,false);
  assert.deepEqual(guided.cost,withdrawn.cost);
  assert.deepEqual(play(brief,'steady',memory,{representation:'forget'}).ops,withdrawn.ops);
  assert.deepEqual(play(brief,'steady',memory,{representation:'full'}).ops,guided.ops);
});
test('an unsuccessful experiment is charged, and recovery must have a new prediction',()=>{
  assert.deepEqual(acquire.receipts.map(r=>[r.success,r.cost]),[[false,3],[true,4]]);
  assert.deepEqual(acquire.ops,[0,1,2,'reset',1,0,2]);
  for(const opts of [{noRestart:true},{representation:'forget'}])
    assert.deepEqual(play(opening,'steady',undefined,opts).ops,[0,1,2]);
  for(const view of [{...opening,reset:false},{...opening,horizon:6}])
    assert.deepEqual(play(view,'steady').ops,[0,1,2]);
  const forbid=play(opening,'identity',memory);
  assert.ok(!forbid.ops.includes('reset')||forbid.receipts.length>1);
  assert.notEqual(forbid.stop,'credit');
});
test('a missing or competing sensor, an ambiguous terminal, an exhausted search and a malformed board never give credit',()=>{
  for(const signals of [[],[...opening.signals,...opening.signals]]){
    assert.equal(playFail({...opening,signals}).stop,'missing-roles');
  }
  const parallel={...opening,moves:[...opening.moves,{on:[1],off:[],add:[3],remove:[]}]};
  assert.equal(playFail(parallel).stop,'missing-roles');
  for(const cap of [{branches:2},{edges:1},{searches:0},{expansions:0}])
    assert.equal(playFail(opening,{cap}).stop,'capacity');
  assert.throws(()=>playFail(opening,{cap:{searches:9}}));
  assert.throws(()=>playFail({...opening,count:31}));
  assert.throws(()=>playFail({...opening,horizon:0}));
  assert.throws(()=>playFail({...opening,target:[3,3]}));
  function playFail(v,o){
    const agent=undertake(v,compile(),o);
    assert.equal(agent.next(),undefined);
    assert.equal(agent.report().receipts.length,0);
    return agent.report();
  }
});
test('a projected credit, a changed public transition and an unmeasured release cannot serve as observations',()=>{
  const learner=()=>undertake(opening,compile());
  const changed=learner();
  assert.throws(()=>changed.feedback({active:[2],status:'ready'}));
  changed.next();
  changed.feedback({active:[0],status:'ready'});
  assert.equal(changed.next(),undefined);
  assert.equal(changed.report().stop,'transition-mismatch');
  for(const receipt of [{active:[1,2],status:'credited'},{active:[1,2],status:'unknown'}]){
    const t=learner(),game=chamber(opening,'present');
    for(let j=0;j<2;j++)t.feedback(game.apply(t.next()));
    assert.equal(t.next(),2);
    assert.throws(()=>t.feedback(receipt));
    assert.equal(t.report().receipts.length,0);
  }
});
test('endpoint, minimal residual and full histories match an independent exhaustive check when supplied the law',()=>{
  const terms={present:[],steady:['continuous'],overlap:['linked'],identity:['constant'],
    reestablish:['returns'],successor:['!returns'],'maintained-replacement':['!returns','continuous'],
    'escorted-replacement':['!returns','linked'],dual:['shared'],'new-supply':['fresh'],
    recharge:['returns','!continuous'],sole:['continuous','!shared']};
  let total=0;
  for(const pattern of [opening,alternative,reunion])for(let horizon=1;horizon<=7;horizon++){
    const view={...pattern,horizon};
    for(const [law,required]of Object.entries(terms)){
      const independent=optimum(view,law);
      assert.notEqual(independent.possible,null);
      let first;
      for(const options of [{},{representation:'full'},{direct:true}]){
        const meter=account();
        const answer=plan(derive(view,meter),horizon,['available',...required],meter,options);
        assert.equal(meter.used.limits,0);
        assert.deepEqual(answer.ops,independent.ops);
        if(first)assert.deepEqual(answer.ops,first.ops);
        first=answer;
        total++;
      }
    }
  }
  assert.equal(total,756);
});
test('renaming public registers, witnesses and sockets preserves application and retrieval',()=>{
  const moveIds=[1,3,0,2];
  const renumber=xs=>xs.map(k=>moveIds[k]);
  const v={...opening,target:renumber(opening.target),initial:renumber(opening.initial),
    moves:opening.moves.map(op=>({on:renumber(op.on),off:renumber(op.off),
      remove:renumber(op.remove),add:renumber(op.add),...op.read&&{read:{pin:17,pattern:[1,4,5]}}})),
    signals:[{pin:17,pattern:[1,2,3],contacts:[{item:3,identity:5},{item:1,identity:6}]}]};
  assert.deepEqual(play(v,'steady',memory).ops,[1,0,2]);
  assert.deepEqual(play(v,'steady',memory).receipts,play(opening,'steady',memory).receipts);
});
