import test from 'node:test';
import assert from 'node:assert/strict';
import {finance,fundRoute} from '../../src/gsa/factors/route-finance.mjs';
import {costGoal} from '../../src/gsa/factors/search.mjs';
import {BudgetObserver} from '../../src/gsa/factors/budget-observer.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
function options(arcs){
  const complete=t=>t.name==='end';
  return {start:{name:'origin'},goals:[costGoal(complete)],complete,
    operators:arcs.map(([from,name,cost])=>({command:name,
      project:s=>s.name===from?{state:{name},cost}:undefined})),
    identify:p=>p.name,remaining:15};
}
const plan=steps=>steps.map(([name,cost])=>({edge:{state:{name},cost}}));
const settings={rate:1,available:5,capacity:6,
  touch:(s,q)=>q.name===s.name,offers:[{name:'charge',value:6}]};
test('a later gain cannot pay an earlier debt or be counted twice',()=>{
  const past=finance(plan([['charge',6],['end',1]]),settings);
  assert(!past.solvent);assert.equal(past.unsupportedAt,0);
  const limited=finance(plan([['charge',2],['a',2],['charge',2],['end',3]]),settings);
  assert(!limited.solvent);assert.equal(limited.receipts.length,1);
  assert.equal(limited.receipts[0].after,6);assert.equal(limited.receipts[0].items[0].gained,3);
});
test('reconsider a costlier detour when it is the only financed approach',()=>{
  const o=options([['origin','a',4],['origin','charge',4],['charge','a',1],['a','end',3]]);
  const path=plan([['a',4],['end',3]]);
  const t=fundRoute(o,settings,path);
  assert(!t.proof.first.solvent&&t.proof.preferred.solvent);
  assert.deepEqual(t.path.map(x=>x.command),['charge','a','end']);
  assert(!fundRoute(o,{...settings,available:3},path).proof.preferred);
});
test('visible recharge is identified after several irregular ticks and can reappear behind a release',()=>{
  const image=(count,x,marker=true)=>{
    const a=Array.from({length:24},()=>Array(30).fill(2));
    for(let i=0;i<30;i++)a[0][i]=a[1][i]=i<count?1:7;
    if(marker)for(let j=9;j<=10;j++)a[j][12]=a[j][13]=7;
    for(let j=8;j<12;j++)for(let y=x;y<x+4;y++)a[j][y]=6;
    return {s:scan(a),regions:[],actor:{x,y:8,a:4,b:4}};
  };
  const b=new BudgetObserver();
  let t=image(0,1);
  for(const z of [image(0,1),image(2,1),image(2,1),image(4,1),image(6,1)]){
    b.observe(t,z);t=z;
  }
  assert.equal(b.propose(t).offers.length,0);
  const n=image(1,11,false);
  const pickup=b.observe(t,n);
  assert.equal(pickup.gained,5);
  const a=image(3,16,false),c=image(4,16,true);
  b.observe(n,a);b.observe(a,c,{effect:'release',at:[11,8,14,11]});
  assert.equal(b.propose(c).offers[0].value,5);
  assert.deepEqual(b.propose(c).offers[0].released,[11,8,14,11]);
});
