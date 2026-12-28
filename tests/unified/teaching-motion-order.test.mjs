import test from 'node:test';
import assert from 'node:assert/strict';
import {pairs} from '../../scripts/unified/teach-motion-order.mjs';
import {language,compile} from '../../src/gsa/factors/priority-votes.mjs';
import {receivers,outcome,pair,tournament,motionFields} from '../../src/gsa/factors/motion-order.mjs';
import {ProgressSigns,orient} from '../../src/gsa/factors/progress-signs.mjs';
import {episode} from '../../src/gsa/factors/effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {describeReply} from '../../src/gsa/factors/scene-order.mjs';

test('each pair labels the demonstrated side even if the menu changes order',()=>{
  const terms=[[null,[[1],[2]],[[3],[4]]],[null,null,[[5],[6]]],[null,null,null]];
  assert.deepEqual(pairs({target:1,terms,n:3}),[
    {terms:terms[0][1],target:1},{terms:terms[1][2],target:0}]);
  assert.deepEqual(pairs({target:-1,terms,n:3}),[]);
  const tally=tournament(terms,([x])=>x);
  assert.deepEqual(tally,[-2,0,2]);
  assert.deepEqual(tournament(terms,()=>0),[0,0,0]);
});
test('opposite actions differ in what they approach, without an absolute direction preference',()=>{
  const vocabulary=language(motionFields);
  const prefers=compile([['approach.form',1]],vocabulary);
  const continues=compile([['movement.direct',1]],vocabulary);
  for(const sign of [-1,1]){
    const row=sign===1?'000100010':'010001000';
    const s=scan(['000000000','000000000',row,'000000000','000000000'].map(t=>Array.from(t,Number)));
    const bodies=[{t:s.objects.find(t=>t.p[0]===4-sign)}],e=episode();
    const matrix=receivers(e,s,bodies);
    const forward=sign===1?4:3,other=sign===1?3:4;
    const act=(p,d)=>outcome(e,matrix,bodies,d,{features:describeReply(s),next:[[p,2]],uncertain:false},other);
    const fav=act(4,forward),rev=act(4-2*sign,other);
    const terms=pair(fav,rev,orient(new ProgressSigns()));
    assert.equal(prefers(terms[0]),1);assert.equal(prefers(terms[1]),0);
    assert.equal(continues(terms[0]),0);assert.equal(continues(terms[1]),1);
  }
});
