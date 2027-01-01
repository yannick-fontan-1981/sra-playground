import {test} from 'node:test';
import assert from 'node:assert/strict';
import {accountFor,transact} from '../../src/gsa/knowledge/common/supply.mjs';
import {occupies} from '../../src/gsa/knowledge/common/means.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/reachable.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';

function strip(){
  const water=[0,0,1,0,0,1,0,0],wall=Array(8).fill(0),none=wall.map(()=>-1);
  const step=[[],none,none,wall.map((_,i)=>i-1),wall.map((_,i)=>i===7?-1:i+1)];
  return {count:water.length,step,water,wall};
}
const start={agents:[0],turn:0,crates:[1,4,7],bridges:[],mirrors:[],threats:[]};
test('the borrowed support has to precede the new supply, with no credit for later availability',()=>{
  const g=strip(),a=accountFor(g,start);
  assert.deepEqual(a.balance,[1,2,0]);
  assert.deepEqual(a.release(2),[4]);
  assert.deepEqual(a.release(5),[]);
  const b={...start,crates:[4,7],bridges:[2]};
  assert.deepEqual(transact(a,start,b).expected,[1,1,1]);
  assert.deepEqual(accountFor(g,b).balance,[1,1,1]);
  const c={...b,crates:[7],bridges:[2,5]};
  assert.deepEqual(accountFor(g,c).balance,[1,0,2]);
  const absent={...start,crates:[4,7]};
  assert.equal(transact(accountFor(g,absent),absent,{...absent,bridges:[2],crates:[7]}).accepted,false);
  assert.equal(transact(a,start,{...start,bridges:[2]}),undefined);
  assert.equal(transact(a,start,c),undefined);
  assert.deepEqual(g.water,[0,0,1,0,0,1,0,0]);
});
test('joining an empty component does not replenish stock behind another cut',()=>{
  const s={...start,crates:[1,7]},stock=accountFor(strip(),s);
  const x=transact(stock,s,{...s,crates:[7],bridges:[2]});
  assert.deepEqual(x.expected,[0,1,1]);
  assert.deepEqual(x.released,[]);
});
test('an unassigned role does not bind the first actor by default',()=>{
  const s={...start,agents:[1,0]};
  const mark={role:'agent',site:0,layer:null};
  assert(occupies(s,mark));
  assert(!occupies(s,{...mark,layer:0}));
  const x={relation:'mobility',places:strip().water.map((_,i)=>[i,0]),
    marks:[mark],state:s,laws:[[{},{axial:true,translation:true,permute:false,from:[1,0],to:[2,0]}],[{}]],
    pool:{w:8,walls:[],water:[2,5],gates:[],conditions:[],reflectors:[],simultaneous:false,disproved:[]}};
  const a=packet([x]);
  x.laws[0].reverse();
  assert.deepEqual(packet([x,x]),a);
  for(const field of ['rank','choice','command','route','hint','task','reward'])
    assert.throws(()=>packet([{...x,pool:{...x.pool,[field]:1}}]));
  assert.throws(()=>createInquiry({availability:{rule:1}}));
});
test('only sensor, contact, and exogenous observation can cross the new import boundary',async()=>{
  const {receipt}=await detached('reachable');
  const ks=Object.keys(receipt);
  for(const w of ['learner','rival-support','effect-access','replenishment','causal-order','turnstile','supports','projects-solver','inventory-reader','staging'])
    assert(!ks.some(k=>k.endsWith('/'+w+'.mjs')));
  assert.deepEqual(receipt['gsa/factors/processes.mjs'].parts,[[5,6],[8,83],[86,373]]);
  assert.deepEqual(receipt['gsa/factors/travel-space.mjs'].parts,[[21,33]]);
  assert.deepEqual(receipt['gsa/knowledge/atlas/surfaces.mjs'].parts,[[3,6],[9,205]]);
});
