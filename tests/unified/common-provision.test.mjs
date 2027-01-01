import assert from 'node:assert/strict';
import test from 'node:test';
import {margins,provisioning} from '../../src/gsa/knowledge/common/approach-reserves.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';

test('replenishment is discounted by outstanding obligations and separate regions',()=>{
  const offers=[{region:1,site:4,cost:1,supply:2,due:2},
    {region:1,site:7,cost:1,supply:2,due:2},{region:2,site:8,cost:3,supply:3,due:1},
    {region:3,site:12,cost:Infinity,supply:7,due:2}];
  const values=opts=>margins(3,offers,opts).map(t=>t.margin);
  assert.deepEqual(values(),[-1,-1,1]);
  assert.deepEqual(values({noReservation:true}),[1,1,2]);
  assert.deepEqual(values({noRenewal:true}),[-3,-3,-2]);
  const reverse=margins(3,[...offers].reverse()).reverse();
  assert.deepEqual(reverse,margins(3,offers));
  assert.equal(margins(1,[offers[0]])[0].next,0);
});
function regions(options={},paid=true){
  const g=geometry({places:Array(9),pool:{w:9,walls:[],water:[2,5,6],gates:[],conditions:[]}});
  const charges=[],proof={};
  const ledger={pay(n){charges.push(n);return paid}};
  const judge=provisioning(g,g.wall,[1,7],ledger,options,proof);
  const state={agents:[4],crates:[1,3,4,7,8],bridges:[],turn:0};
  const work=[{p:1,n:1},{p:7,n:2}];
  const decide=(s=state,relation=work)=>judge(s,s.bridges.join(','),relation);
  return {proof,decide,charges,state,work};
}
test('rebind the live stock after conversion and movement, even with cached geometry',()=>{
  const {decide,charges,state}=regions();
  const a=decide();
  assert.deepEqual(a.focus,[{p:7,n:2}]);
  assert(!a.accessible(7)&&a.accessible(3));
  const n=charges.length;
  const b=decide({...state,crates:[0,1,3,4,7]});
  assert.equal(charges.length,n+1);
  assert.deepEqual(b.focus,[{p:1,n:1}]);
  const c=decide({...state,bridges:[5,6],crates:[1,7,8]},[{p:7,n:0}]);
  assert(c.accessible(8));
  assert.equal(charges.length,n+3);
  assert.equal(regions({},false).decide(),undefined);
});
test('an infeasible estimate can defer work but cannot remove the only candidate',()=>{
  const a=regions(),d=regions({direct:true}),u=regions({noOutlook:true});
  assert.deepEqual(d.decide().focus,a.decide().focus);
  assert.deepEqual(a.proof,d.proof);
  assert.deepEqual(a.charges,d.charges);
  assert.deepEqual(u.decide().focus,[{p:1,n:1}]);
  const f=a.decide({...a.state,crates:[3]});
  assert(f.deferred&&f.focus.length);
  assert.deepEqual(a.decide(a.state,[a.work[1]]).focus,[a.work[1]]);
});
