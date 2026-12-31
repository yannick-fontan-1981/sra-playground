import assert from 'node:assert/strict';
import {test} from 'node:test';
import {projectedCommands,tally,status,sourceRows} from '../../scripts/unified/model-alternatives.mjs';

test('A projected selection uses the predicted position at that point of the program',()=>{
  const p={
    project:{length:3},
    trajectory:{ops:[1,-2,-1],centers:[[2,4],[2,3],[1,1],[2,2]]},
    evidence:{prior:{agents:[0,2]},scope:{states:[{agents:[1,3]},{agents:[1,3]},{agents:[1,3]}]}}
  };
  assert.deepEqual(projectedCommands(p,[1,6]),[{d:1},{d:6,p:[2,2]},{d:6,p:[2,3]}]);
  assert.deepEqual(projectedCommands(p,[1,5]),[{d:1},{d:5},{d:5}]);
  p.evidence.scope.states.shift();
  assert.throws(()=>projectedCommands(p,[1,6]));
});

test('The development source is closed and contains every command in the ten recorded trajectories',()=>{
  const data=sourceRows();
  const sum=f=>data.reduce((n,r)=>n+f(r),0);
  assert.equal(sum(r=>r.gestures),4231);
  const moments=data.flatMap(r=>r.answered.filter(t=>t.prior.proposed&&!t.prior.same));
  assert.equal(moments.length,161);
  assert.equal(moments.filter(t=>t.prior.assessment?.status==='supported').length,106);
});

test('Overlapping opportunities on the same level are not independent successes',()=>{
  const attempt=(at,stop)=>({at,level:1,prior:{commands:[1],controls:{verified:false,live:2,agree:1}},
    result:{stop,observed:['x']},reference:3});
  const a=attempt(1,'unfinished'),b=attempt(2,'credit');
  assert.equal(status(a),'unfinished');
  assert.equal(status(b),'shorter');
  const x=tally([{count:4,trials:[a,b],opportunities:[a,b]}]);
  assert.equal(x.all.tested,2);
  assert.deepEqual(x.first.result,{unfinished:1});
  assert.equal(x.unanimous.tested,0);
});
