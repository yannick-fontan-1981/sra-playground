import test from 'node:test';
import assert from 'node:assert/strict';
import {scene,shortest} from '../../scripts/unified/relational/stock-world.mjs';
import {draw,prototype,menu,mark} from '../../scripts/unified/relational/stock-draw.mjs';
import {plan,open,episode,policies} from '../../scripts/unified/relational/stock-trial.mjs';
import {quote,receipt} from '../../scripts/unified/relational/cognitive-receipts.mjs';

test('one stock of two, one support, one simultaneous hold on a separate site',()=>{
  const g=scene(prototype),drain=scene(prototype,{gaps:'drain'});
  assert.equal(shortest(g).length,14);
  let a=g.start,b=drain.start;
  for(const d of [1,4,4,3,2,4,4,4]){
    assert.deepEqual(g.frame(a),drain.frame(b));
    a=g.move(a,{d});b=drain.move(b,{d});
  }
  assert.notDeepEqual(g.frame(a),drain.frame(b));
  assert.equal(a.loads.length,1);assert.equal(b.loads.length,1);
  assert.equal(a.planks.length,1);assert.equal(b.planks.length,0);
  assert(g.open(a)&&drain.open(b));
  assert.equal(shortest(drain).status,'impossible');
});
test('dry seed keeps siblings together, does not filter or substitute draws',()=>{
  const seed='1'.repeat(40);
  const entries=draw(seed),tasks=plan(seed);
  assert.equal(entries.length,60);
  assert.equal(new Set(entries.map(t=>t.id)).size,48);
  assert.equal(tasks.length,600);
  assert.deepEqual(new Set(tasks.map(t=>t.arm)),new Set(menu));
  assert.equal(new Set(tasks.map(t=>t.file)).size,600);
  for(const t of entries){
    const g=scene(t.layout,{gaps:t.law});
    assert(!g.win(g.start));
    assert(g.frame(g.start).every(row=>row.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=15)));
    assert.equal(g.start.loads.length,t.n+t.extra);
    assert.equal(t.layout.join('').split('!').length-1,g.start.people.length);
  }
  assert.deepEqual(policies.live,policies.restart);
  assert.deepEqual(policies.live.lessons,policies.quiet.lessons);
});
test('opening commitments preserve public inputs and private evidence until actual feedback',async()=>{
  const r=await episode(await open(),{layout:prototype,law:'fill'},'live');
  assert.equal(r.stop,'credit');assert.equal(r.records.length,14);
  let last;
  for(const [i,t]of r.records.entries()){
    const e=t.event;
    const q=quote(e,t.image,last);
    const after=receipt(q,e,r.records[i+1]?.image??null);
    assert.equal(mark([q,after]),t.profile);
    assert.deepEqual(quote({before:e.before,proof:e.proof},t.image,last),q);
    assert.equal(mark([e.before,e.proof,e.applied]),t.prior);
    assert.throws(()=>receipt(q,{...e,review:{...e.review,actual:{d:99}}},t.image));
    last=after;
  }
  assert(last.credit);
});
