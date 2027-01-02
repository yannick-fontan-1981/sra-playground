import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activity,counts,necessary,watchSurface} from '../../scripts/unified/relational/precarious.mjs';

const command={d:2};
const before={search:200,walks:2,edges:500,investigations:4,probes:6,tests:128};
const cost=edges=>({branches:3,left:{...before,edges:before.edges-edges},
  spent:{search:0,walks:0,edges,investigations:0,probes:0,tests:0}});
function observation(read,forecast=1){
  return {before,proof:{command,inputs:['a'],plans:1,eligible:1,remaining:3,forecasts:[forecast],
    project:{steps:[2,3],basis:['b'],info:[1]},cost:cost(3)},
    review:{reads:[read],actual:command,cost:cost(7)}};
}
const silence={status:'contradicted'};
function pair(first,second,after='p'){
  return activity({opening:'p',steps:[{after:'p'},{after}],events:[first,second]});
}
test('An earlier contradiction licenses a warning, never a veto or predicted result',()=>{
  const a=pair(observation(silence),observation(silence));
  const b=pair(observation(silence),observation({status:'confirmed'}),'q');
  const c=pair(observation(silence),observation(silence,2));
  for(const x of [a,b,c])assert.ok(x[1].before);
  assert.deepEqual(a[0],b[0]);
  assert.deepEqual(a[0],c[0]);
  assert.equal(counts(a).unresolved,1);assert.equal(counts(b).unresolved,0);
  assert.equal(counts(c).denied,0);
  assert.equal(counts(a).budget.edges,3);
});
test('Permission to retry, numerical reduction and visible motion are distinct',()=>{
  const q=pair(observation({...silence,revision:'retry-once-after-silence'}),
    observation({status:'confirmed'}),'q');
  const x=counts(q);
  assert.equal(x.quietNarrowing,0);assert.equal(x.retryPermission,1);assert.equal(x.alert,0);
  assert.equal(q[1].outcome,'visible');assert.equal(x.reopened,1);
  const n=counts(pair(observation({...silence,prior:3,left:1}),observation(silence)));
  assert.equal(n.quietNarrowing,1);assert.equal(n.retryPermission,0);assert.equal(n.alert,0);
});
test('Credit breaks continuity even when two pixels and two projections match',()=>{
  const x=observation(silence);x.review.credit=true;
  const s=counts(pair(x,observation(silence)));
  assert.equal(s.alert,0);assert.equal(s.repeat,0);
});
test('Horizon pricing includes returns and rechecks of nonterminal moves only',()=>{
  assert.equal(necessary(0,5),null);assert.equal(necessary(2,0),null);
  for(let n=1;n<=340;n+=7)for(let h=1;h<=80;h++){
    let minimal=0;for(let i=h-1;i>0;i--)minimal+=n+1+i;
    assert.equal(necessary(n,h).minimum,minimal);
  }
  assert.deepEqual(necessary(332,29),{readings:9324,rechecks:406,minimum:9730});
});
test('No extrapolation from an unconfirmed or changed project',()=>{
  const w=watchSurface();
  assert.equal(w.before(10),null);
  const p={forecasts:[{change:'pooled-contact',from:{agents:[4]}}],
    project:{steps:[1,2,3],legs:[{}],constraint:'joint-access',revalidated:true},
    cost:{left:{edges:15}}};
  assert.equal(w.proposed({...p,forecasts:[]}),null);
  const r=w.proposed(p);assert.equal(r.short,false);
  w.received(r,20,true);assert.equal(w.before(9).short,false);
  assert.equal(w.before(8).short,true);
  w.received(r,20,false);assert.equal(w.before(0),null);
});
test('A receipt cannot manufacture unspent search or change the issued action',()=>{
  const a=observation(silence);a.review.cost=cost(2);
  assert.throws(()=>pair(a,observation(silence)));
  const b=observation(silence);b.review.actual={d:4};
  assert.throws(()=>pair(b,observation(silence)));
});
