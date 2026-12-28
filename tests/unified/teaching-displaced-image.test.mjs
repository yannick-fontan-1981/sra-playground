import test from 'node:test';
import assert from 'node:assert/strict';
import {render,forecast} from '../../src/gsa/factors/displaced-image.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {episode} from '../../src/gsa/factors/effects.mjs';
import {grade} from '../../scripts/unified/forecast-effects.mjs';
const view=rows=>scan(rows.map(t=>[...t].map(Number)));
const s=view(['0000000','0000000','0012000','0000000','0000000']);
const bodies=s.objects.map(t=>({t,confidence:1,rate:1,sign:[1,1],observation:{floor:new Map([[0,5]])}}));
test('a simultaneous forecast frees the old places before writing any arrival',()=>{
  const picture=render(s,bodies,[[3,2],[4,2]]);
  assert.equal(picture[2].join(''),'0001200');
  assert.equal(s.rows[2].join(''),'0012000');
  assert.equal(render(s,bodies,[[3,2],[3,2]]),undefined);
  assert.equal(render(s,bodies,[[2,2],[2,2]]),undefined);
  assert.equal(render(s,bodies,[[-1,2],[3,2]]),undefined);
  assert.deepEqual(grade(s.rows,picture,{rows:picture}),{observed:3,predicted:3,matched:3});
});
test('inconsistent evidence cannot fill the hole left by a moving body',()=>{
  for(const votes of [[],[[0,1],[2,1]],[[0,3],[2,2],[1,1]]]){
    const b={...bodies[0],observation:{floor:new Map(votes)}};
    assert.equal(render(s,[b],[[1,2]]),undefined);
  }
});
test('a forecast comes from existing motion models and changes no material evidence',()=>{
  const f=forecast(episode(),s,bodies);
  assert.deepEqual(f(4).next,[[3,2],[4,2]]);
  assert.equal(f(4).rows[2].join(''),'0001200');
  assert.equal(f(4),f(4));
  assert.equal(f(6),undefined);
  assert.equal(forecast(episode(),s,[]),undefined);
  assert.deepEqual([...bodies[0].observation.floor],[[0,5]]);
});
