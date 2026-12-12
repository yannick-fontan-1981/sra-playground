import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrialReading} from '../src/sic/trial-reading.ts';

function examples(color=0,y=1){
  const grid=n=>Array.from({length:5},(_,w)=>[color,color,color,color,color,w===0?n:color]);
  const palette=['#FFFFFF','#000000','#008000'];
  const shape=x=>({command:{action_ref:'ACTION6',data:{x,y}},box:[x,y,x+1,y+1],
    shape:{area:3,color},repeated:false,marker:false});
  const board=n=>({level:1,frame:grid(n),availableActionIds:[5,6]});
  const row=n=>({sequence:n,palette,command:{id:5},choice:{evidence:['obs'],facts:{}},
    publicBefore:board(n-1),publicAfter:{...board(n),frames:[grid(n)]}});
  const a=row(1),b=row(2),probe='ACTION6:0,'+y,alternative='ACTION6:3,'+y;
  a.choice.facts={comparison:{probe:'ACTION5',alternative:probe,alternativeReturns:0},peer:shape(0)};
  b.command={id:6,data:{x:0,y}};
  b.choice.criterion='input.encounter_order.input_order';
  b.choice.facts={target:shape(0),peer:shape(3),depth:0,previousChange:{action:'ACTION5',evidence:'obs'},
    comparison:{probe,alternative,criterion:'encounter_order',witnessedReturns:0,alternativeReturns:0,
      nearestAlternatives:[{action:alternative,returns:0,deferred:false}]}};
  return [a,b];
}
function read([a,b]){
  const reader=createTrialReading();reader(a);return reader(b);
}
test('the earlier alternative is ranked by its present rival',()=>{
  const pair=examples();
  assert.match(read(pair).reason,/untried.*3 pixels each.*test order/);
  const [a,b]=examples(2,2);
  b.choice.criterion='input.encounter_order.larger_shape';
  b.choice.facts.peer.shape.area=2;
  assert.match(read([a,b]).reason,/larger \(3 pixels versus 2\)/);
  assert.equal(read([a,b]).result,undefined);
});
test('a different pair has no inherited ranking',()=>{
  const [a,b]=examples();a.choice.facts.comparison.alternative='ACTION6:2,2';
  assert.match(read([a,b]).reason,/new pair/);
});
test('ambiguous, contradictory and interrupted comparisons abstain',()=>{
  for(const change of [(a,b)=>b.choice.facts.comparison.nearestAlternatives.push(b.choice.facts.comparison.nearestAlternatives[0]),
    a=>a.choice.facts.peer.shape.area--,(a,b)=>b.sequence++,(a,b)=>b.publicBefore.frame[0][0]++,
    (a,b)=>b.choice.facts.peer.shape.area--,(a,b)=>b.choice.facts.comparison.witnessedReturns++,
    (a,b)=>b.choice.facts.previousChange.evidence='later',(a,b)=>b.choice.facts.target.marker=true]){
    const pair=examples();change(...pair);assert.deepEqual(read(pair),{});
  }
});
test('settled changes inside and outside the box do not explain the choice',()=>{
  const pair=examples(),why=read(pair).reason;
  const after=pair[1].publicAfter;
  for(const [x,y] of [[1,1],[0,2],[3,2]])after.frame[y][x]=2;
  after.frames=[after.frame];
  assert.match(read(pair).result,/2 pixels changed inside.*2 outside/);
  assert.equal(read(pair).reason,why);
  after.frame[1][0]=2;
  assert.equal(read(pair).result,undefined);
  assert.equal(read(pair).reason,why);
});
