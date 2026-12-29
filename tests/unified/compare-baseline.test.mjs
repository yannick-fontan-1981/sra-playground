import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {compareBaseline} from '../../scripts/unified/compare-baseline.mjs';

function run(wins=[2,1,0]){
  const rows=wins.map((won,i)=>({code:'x'+i,won,levels:2,finished:won===2}));
  const t={reference:'panel',examined:rows.length,totals:{games:rows.length,
      won:wins.reduce((n,k)=>n+k,0),finished:rows.filter(t=>t.finished).length},
    lostGames:0,lostLevels:0,policy:'checkpoint',source:'commit',code:{manifest:'inputs'},
    trajectory:digest(wins),footprint:digest(rows.map(r=>[r.code,r.won]))};
  return {rows:rows.reverse(),t};
}
test('a simultaneous victory and lost level cannot mask a regression',()=>{
  const s={},initial=run(),ref=initial.t;
  const start=compareBaseline(initial.t,initial.rows,ref,s);
  assert(start.accepted&&start.identical);
  const g=run([2,0,2]),c=compareBaseline(g.t,g.rows,ref,s);
  assert.deepEqual(c.additions,['x2']);
  assert.equal(c.lost,0);assert.equal(c.gains,2);assert.equal(c.losses,1);
  assert(!c.accepted);assert.equal(c.worse,1);
  assert(!JSON.stringify(c).includes('x1'));
  assert.deepEqual(s.floor,[2,1,0]);
  const b=run([1,2,0]),k=compareBaseline(b.t,b.rows,ref,s);
  assert.equal(b.t.totals.won,ref.totals.won);
  assert(!k.accepted&&k.lost===1);
  const x=run([2,2,0]);assert(compareBaseline(x.t,x.rows,ref,s).accepted);
  assert(!compareBaseline({...x.t,lostGames:1},x.rows,ref,s).accepted);
});
test('only exact reconstruction of the sealed checkpoint initializes a session',()=>{
  const {rows,t}=run();
  for(const k of ['trajectory','source','policy','footprint','reference','examined']){
    assert.throws(()=>compareBaseline({...t,[k]:'changed'},rows,t,{}));
  }
  assert.throws(()=>compareBaseline({...t,code:{manifest:'other'}},rows,t,{}));
  assert.throws(()=>compareBaseline(t,rows,t,{floor:[2,0,1]}));
  assert.throws(()=>compareBaseline(t,rows.slice(1),t,{}));
  assert.throws(()=>compareBaseline(t,rows.map(r=>({...r,code:'same'})),t,{}));
  const g=run([2,2,0]);
  assert.throws(()=>compareBaseline(g.t,g.rows,t,{}));
});

import {compareArms,interactions} from '../../scripts/unified/factorial-floor.mjs';
test('keep and authenticate a four-way comparison without disclosing individual losses',()=>{
  const seen={},session={},ref=run().t;
  const add=(tag,policy,wins)=>{
    const {t,rows}=run(wins);
    t.policy='counted-factored'+policy;
    const r=compareArms(t,rows,ref,session,tag,k=>seen[k]);
    seen[tag]=t;
    return r;
  };
  compareArms(ref,run().rows,ref,session,'other');
  add('U350c','choicecontrol',[2,1,0]);
  add('U350p','choiceprior',[2,2,0]);
  session.floor[5]++;
  assert.throws(()=>add('U350g','choicegrowth',[2,1,1]));
  session.floor[5]--;
  add('U350g','choicegrowth',[2,1,1]);
  const q=add('U350b','choiceboth',[2,1,2]);
  assert.deepEqual(q.interactions.levels,{delta:0,positive:1,negative:1,requiresBoth:1,lostWithBoth:0});
  assert.deepEqual(q.interactions.games,q.interactions.levels);
  assert.equal(session.floor.length,7);
  assert.equal(q.protected,'U350p');
  const drift=add('U400a','unit',[2,1,2]);
  assert(drift.accepted);
  assert.equal(drift.incumbent.accepted,false);
  assert.equal(drift.incumbent.losses,1);
  assert(!JSON.stringify(drift).includes('x1'));
  assert.equal(session.floor[3],'U350p');
  const improved=add('U401a','unit',[2,2,1]);
  assert.equal(improved.incumbent.accepted,true);
  assert.equal(session.floor[3],'U401a');
  const again=add('U402a','unit',[2,2,1]);
  assert.equal(again.incumbent.key,'U401a');
  session.floor[5]--;
  assert.throws(()=>add('U403a','unit',[2,2,2]));
  assert.deepEqual(q.additions,['x2']);
  assert(!JSON.stringify(q).includes('x1'));
  assert.throws(()=>interactions([[1],[2]],[2]));
});
