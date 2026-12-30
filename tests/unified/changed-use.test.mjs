import test from 'node:test';
import assert from 'node:assert/strict';
import {equivalentOpening,donorsFor,readings,natural,learn} from '../../scripts/unified/changed-use-audit.mjs';
import {candidates,changedCount} from '../../scripts/unified/order-experiments.mjs';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {effects,situation,invite} from '../../src/gsa/factors/changed-use.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const world=[[1,1,1,1,1,1],[1,3,1,4,4,1],[1,1,1,4,4,1],[1,1,1,1,1,1]];
const next=[[1,1,1,1,1,1],[1,1,3,4,4,1],[1,1,1,4,4,1],[1,1,1,1,1,1]];
const rotate=g=>g[0].map((_,i)=>g.map(row=>row[i]).reverse().map(x=>10-x));
const bigger=g=>g.flatMap(r=>[r,r].map(t=>t.flatMap(x=>[x,x])));
test('the donor boundary compares geometry before any branch result is read',()=>{
  const basis=equivalentOpening(world);
  assert.equal(equivalentOpening(bigger(rotate(world))),basis);
  assert.notEqual(equivalentOpening(next),basis);
  const target={code:'a',fold:2,basis};
  const valid={code:'b',fold:1,basis:equivalentOpening(next),tasks:[{}]};
  assert.deepEqual(donorsFor([target,valid,{...valid,code:'a'},{...valid,fold:2},{...valid,basis}],target),[valid]);
});
test('a command may change role without a new instruction or a new colour',()=>{
  const read=situation(scan(world),{d:4},scan(next));
  const moved=situation(scan(rotate(world)),{d:2},scan(rotate(next)));
  assert.equal(read({d:3}),moved({d:1}));
  assert.equal(read({d:6,p:[2,1]}),moved({d:6,p:[2,2]}));
  assert.notEqual(read({d:3}),read({d:1}));
  assert.equal(changedCount(world,next),2);
  assert.equal(changedCount(world,rotate(world)),null);
  assert.deepEqual(candidates(world,[1,4,7],{action:4}),[{action:1}]);
  const menu=candidates(world,[6],{action:6,point:{x:1,y:1}});
  assert.equal(menu.length,1);assert.notEqual(menu[0].point.x,1);
});
test('a silent command, a different order and a gain of credit are separate outcomes',()=>{
  const q={before:{changed:false},after:{changed:true},orderMatters:true,jointCredit:0};
  assert(readings.activated(q)&&readings.order(q)&&!readings.forwardCredit(q));
  assert(!readings.activated({...q,after:null}));
  const repetition=changed=>({action:1,changed});
  assert.equal(natural([repetition(false),{action:2,changed:true},repetition(true)]).reactivated,1);
  assert.equal(natural([repetition(false),{action:'reset'},repetition(true)]).reactivated,0);
  assert.equal(natural([repetition(false),{action:2,credit:true,changed:true},repetition(true)]).reactivated,0);
});
test('few examples preserve ties instead of fabricating evidence',()=>{
  const choices=[{marks:{order:1},mask:1},{marks:{order:0},mask:0}];
  const model=learn([{tasks:[{choices}]}],'order',effects);
  assert.equal(invite(model,effects,choices,t=>t.mask).length,2);
  const learned=learn(Array.from({length:6},()=>({tasks:[{choices}]})),'order',effects);
  assert.deepEqual(invite(learned,effects,choices,t=>t.mask).map(q=>q.t),[choices[0]]);
});
test('every native branch retains its own prefix, witnesses and reported label',()=>{
  const {results,records,summary}=read(evidence+'U435d-orders.json.gz');
  assert.deepEqual(summary,read(evidence+'U435d-orders.json'));
  assert.equal(digest(records.map(t=>digest(t))),summary.hashes);
  assert.equal(digest(read(evidence+'U435c-protocol.json')),summary.protocol);
  let pairs=0,completed=0,orders=0,credited=0,active=0;
  for(const [j,t]of records.entries()){
    assert.equal(t.code,results[j].code);
    const byPosition=new Map(results[j].menus.map(q=>[q.i,q]));
    for(const {i,trials,menu}of t.records){
      assert.equal(digest(trials.map(e=>e.a)),menu);
      for(const [k,row]of trials.entries()){
        const [x,a,b,ab,ba]=row.witness;
        assert(x&&a&&b);assert.equal(x,trials[0].witness[0]);assert.equal(b,trials[0].witness[2]);
        assert.equal(row.before.changed,x!==a);
        if(ba)assert.equal(row.after.changed,b!==ba);
        const marks=byPosition.get(i).choices[k].marks;
        for(const [name,f]of Object.entries(readings))assert.equal(marks[name],Number(f(row)));
        pairs++;active+=marks.activated;credited+=marks.forwardCredit;
        if(!row.incomplete){
          assert(ab&&ba);completed++;orders+=marks.order;assert.equal(row.orderMatters,ab!==ba);
        }
      }
    }
  }
  const {total:t}=summary;
  assert.equal(t.pairs,pairs);assert.equal(t.comparable,completed);assert.equal(t.hits.order.pairs,orders);
  assert.equal(t.hits.activated.pairs,active);assert.equal(t.hits.forwardCredit.pairs,credited);
});
