import test from 'node:test';
import assert from 'node:assert/strict';
import {compareSchedules,keepsOptions,relaxedOrders,supportedOrder,retainOrder,lastService} from '../../src/gsa/factors/schedules.mjs';
const graph=[
  [1,3],[4],[0],[2],[5],[6],[7],[8],[9],[3]
];
const next=(s,d)=>graph[s][d]==null?undefined:
  {state:graph[s][d],settle:[graph[s][d]]};
const options={identify:String,remaining:15};
test('the cheapest prefix can delay the overall completion',()=>{
  const q=compareSchedules(0,[1,2],[0,1],next,options);
  assert.equal(q.proved,true);
  assert.deepEqual(q.results.map(t=>t.cost),[9,4]);
  assert.deepEqual(q.preferred,[2]);
  assert.equal(q.results[1].events[0].settled,2);
  const partial=compareSchedules(0,[1,2],[0,1],next,{...options,limit:5});
  assert(!partial.proved);
  assert.equal(partial.preferred,undefined);
});
test('a released delivery can rearm before the other delivery',()=>{
  const r=compareSchedules(0,[1,2],[0,1],(s,d)=>{
    const a=next(s,d);
    if(a?.state===3)a.revoke=[1];
    return a;
  },options);
  assert.deepEqual(r.preferred,[2]);
  assert.equal(r.results[0].events.filter(e=>e.reopened===1).length,1);
  assert.equal(r.results[0].cost,11);
});

test('two arrivals at the same time can have incomparable future supplies',()=>{
  // Either draw early or economise. The last three steps are possible
  // only if the source can still be tapped after the first delivery.
  const next=({slot,used,amount},draw)=>{
    if(!amount||slot===5)return;
    if(draw&&slot!==0)return;
    const charge=draw||slot===2&&!used;
    return {state:{slot:slot+1,used:used|Number(charge),amount:charge?3:amount-1},settle:[slot+1]};
  };
  const run=dominates=>compareSchedules({slot:0,used:0,amount:3},[1,5],[true,false],next,
    {remaining:6,identify:s=>s.slot,dominates});
  assert.equal(run((a,b)=>a.amount>=b.amount).proved,false);
  assert.equal(run(keepsOptions).minimum,5);
  assert.equal(run(keepsOptions).results[0].commands[0],false);
  assert(!keepsOptions({amount:3,used:1},{amount:2,used:2}));
  assert(keepsOptions({amount:3,used:1},{amount:2,used:3}));
  assert(!keepsOptions({used:0},{used:0,amount:1}));
});

test('inverse distance permits detours and discards unfinished relaxations',()=>{
  const use=limit=>relaxedOrders(0,[1,2],[0,1],next,String,limit);
  const full=use(10),cut=use(4);
  assert(cut.cut&&!cut.bound);
  assert.equal(full.bound(0,1,[1,2]),9);
  assert.equal(full.bound(0,2,[1,2]),4);
  for(const relaxation of [cut,full]){
    const q=compareSchedules(0,[1,2],[0,1],next,{...options,relaxation});
    assert.deepEqual(q.results.map(t=>t.cost),[9,4]);
  }
});

test('a remaining delivery expires on the first contradiction or unresolved effect',()=>{
  const trial={first:1,cost:3,commands:[2,4,6],
    forecast:[{amount:2},{amount:1,law:'set',via:'seen'},{amount:0}],
    events:[{i:0,settled:1},{i:2,settled:2}]};
  const q={proved:true,scope:'measured reserve',results:[trial],preferred:[1]};
  assert(supportedOrder(q));
  const order=retainOrder(null,q,2,t=>t.amount===2,'start');
  assert.equal(lastService(order,1),undefined);
  assert.deepEqual(lastService(order,2).commands,[4,6]);
  assert.equal(retainOrder(order,null,4,t=>t.amount===2),undefined);
  assert.equal(retainOrder(order,null,6,()=>true),undefined);
  assert.equal(retainOrder(order,null,4,t=>t.amount===1).at,2);
  assert(!supportedOrder({...q,scope:'actions only'}));
  assert(!supportedOrder({...q,conflicts:1}));
  trial.forecast[1].via='test';
  assert(!supportedOrder(q));
  assert.equal(retainOrder(null,q,2,()=>true),undefined);
});
