import assert from 'node:assert/strict';
import { campaign } from '../tableaux.mjs';
import { begin, ready, route, readProbe, answer, suggest } from './logic.mjs';

const traces = [];
for (const [index, level] of campaign.entries()) {
  // Exhaust all reachable nonterminal mechanical states. The guide only
  // depends on these fields. Verify recovery after arbitrary extra reads.
  const key = r => JSON.stringify([r.split,r.cursor,r.seen,r.answer]);
  const states = new Map([[key(begin()),begin()]]);
  for (const s of states.values()) {
    for (const b of [-1,2,null,undefined,'',NaN]) {
      assert.equal(readProbe(level,s,b),s);
      assert.equal(answer(level,s,b),s);
    }
    const before = JSON.stringify(s);
    for (const i of [0,1]) {
      const t = readProbe(level,s,i);
      assert.equal(t.won,false);
      assert.equal(t.answer,s.answer);
      assert.equal(t.last.side,route(level,s,i));
      assert.equal(t.split,s.split || i===level.fork);
      assert.equal(JSON.stringify(s),before);
      if (t.last.opens) assert.notEqual(route(level,t,0),route(level,t,1));
      if (t.last.independent) assert.notEqual(route(level,t,i),t.last.side);
      if (t.last.fault) {
        assert.equal(t.last.value,null);
        assert.deepEqual(t.seen,s.seen);
      }
      for (const side of [0,1]) {
        if (s.seen[side] !== null) assert.equal(t.seen[side],s.seen[side]);
        if (t.seen[side] !== null) assert.equal(String(t.seen[side]),level.pair[side]);
      }
      if (!states.has(key(t))) states.set(key(t),t);
      const u = answer(level,s,i);
      if (!ready(s)) assert.equal(u,s);
      else if (String(i) !== level.pair[s.answer]) assert.deepEqual(u,begin());
      else {
        assert.equal(u.answer,s.answer+1);
        assert.equal(u.won,s.answer===1);
        if (!u.won && !states.has(key(u))) states.set(key(u),u);
      }
    }
    let r=s;
    for(let i=0; i<3 && !ready(r); i++) r=readProbe(level,r,suggest(level,r));
    assert.ok(ready(r));
    assert.equal(suggest(level,r),null);
    while (!r.won) r=answer(level,r,r.seen[r.answer]);
    assert.equal(readProbe(level,r,0),r);
    assert.equal(answer(level,r,0),r);
  }
  let r=begin(), buttons='';
  for (let i=0; i<100; i++) r=readProbe(level,r,1-level.fork);
  assert.equal(r.split,false);
  r=begin();
  while(!ready(r)) {
    const b=suggest(level,r);
    r=readProbe(level,r,b);
    buttons+=b;
  }
  assert.equal(buttons,['01','00','11','10','011','100'][index]);
  traces.push({level:index+1, reachable:states.size, buttons, answer:r.seen.join('')});
}
assert.equal(traces.length,6);
console.table(traces);
