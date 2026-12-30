import assert from 'node:assert/strict';
import test from 'node:test';
import {commonEndpoint,paths} from '../../src/gsa/factors/common-endpoint.mjs';
const q={a:{d:4},b:{d:1},c:{d:3}};
const yes={matched:true},no={matched:false,prior:true,expected:{covered:false},
  individual:[{arrived:false,stayed:true}]};
test('two possible free initial moves can both stop short of their shared endpoint',()=>{
  const t={a:[yes],ba:[yes,no],ab:[yes,no],ca:[yes,yes],bb:[yes,yes],aa:[yes,yes],
    backA:[yes,yes],backB:[yes,yes]};
  const r=commonEndpoint(q,t);
  assert(r.strict&&r.bothStay&&r.sameMember&&!r.different);
  assert(!commonEndpoint(q,{...t,aa:[yes]}).strict);
  assert(!commonEndpoint(q,{...t,ab:[yes,null]}).comparable);
  assert(commonEndpoint(q,{...t,ab:[yes,yes]}).different);
  assert(!commonEndpoint({...q,b:q.c},t).comparable);
});
test('an unavailable opposite direction cannot serve as evidence',()=>{
  const a=paths(q,[4,1,3]);
  assert.deepEqual(a.backA,[q.b,q.c]);assert(!a.backB);
});
