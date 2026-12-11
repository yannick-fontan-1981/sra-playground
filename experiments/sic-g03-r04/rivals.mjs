// Post-freeze explanatory control, on the same 64 clear worlds. No new pilot.
// Override only choice A5, then return all observations to the witness at A6.
// In the forced-guess arm, if one glyph is unknown, guess the first sample.
import assert from 'node:assert/strict';
import { start, act, observe } from './game.mjs';
import { see, decide } from './witness.mjs';

const press = ({x,y}) => ({id:6,data:{x,y}});
const bytes = JSON.stringify;
function choose(rule, views, actions) {
  if (actions.length !== 4 || rule === 'full') return decide(views, actions).action;
  const [l,r] = views[4].buttons;
  const again = l.x === actions[3].data.x ? l : r;
  const other = again === l ? r : l;
  if (rule === 'lost') {
    // Strip just the origin of the executed reading from the decision's input.
    // This does not erase the pixels, or the rival's wire, from the raw log.
    const memory = structuredClone(views);
    memory[3].buttons.find(b => b.x === again.x).link = null;
    const d = decide(memory,actions);
    assert.equal(d.reason,'missing-first-link');
    assert.equal(d.action,null);
    return null;
  }
  return press(({repeat:again,change:other,left:l,right:r})[rule]);
}
function guess(views, actions) {
  const a = views[3].buttons.find(b=>b.x === actions[3].data.x);
  const marks = Array(2).fill(views[0].samples[0]);
  marks[a.link] = views[4].echo[0];
  return press(views[5].tiles.find(t => bytes(t.marks)===bytes(marks)));
}
function play(w, rule, force=false) {
  let state = start(w);
  const views = [], actions = [];
  for (;;) {
    const p = JSON.parse(bytes(observe(state)));
    if (p.state !== 'NOT_FINISHED') return {end:p.state,actions};
    views.push(see(p));
    let a = choose(rule,views,actions);
    if (force && actions.length === 5 && !a) a = guess(views,actions);
    if (!a) return {end:'ABSTAIN',actions};
    actions.push(a);
    state = act(state,a);
  }
}
const stats = {};
const sides = [0,1];
for (const skin of sides) for (const fork of sides) for (const origin of sides)
  for (const cross of sides) for (const pair of ['00','01','10','11']) {
    const w = {mode:'clear',skin,fork,origin,cross,pair};
    const full = play(w,'full');
    assert.equal(full.end,'WIN');
    for (const rule of ['repeat','change','left','right','lost']) {
      const row = stats[rule] ??= {samePrefix:0,changedA5:0,sureWins:0,abstentions:0,
        paid:0,winsWithGuess:0,lossesWithGuess:0};
      const r = play(w,rule);
      assert.deepEqual(r.actions.slice(0,4),full.actions.slice(0,4));
      row.samePrefix++;
      row.paid += r.actions.length;
      const changed = bytes(r.actions[4]) !== bytes(full.actions[4]);
      assert.equal(r.end,changed ? 'ABSTAIN' : 'WIN');
      if (changed) {
        row.changedA5++;
        row.abstentions++;
        assert.equal(r.actions.length,rule === 'lost' ? 4 : 5);
      } else row.sureWins++;
      if (rule !== 'lost') {
        const forced = play(w,rule,true);
        assert.equal(forced.actions.length,6);
        assert.deepEqual(forced.actions.slice(0,5),r.actions.slice(0,5));
        if (forced.end === 'WIN') row.winsWithGuess++;
        else row.lossesWithGuess++;
      }
    }
  }
for (const [key,r] of Object.entries(stats)) {
  assert.deepEqual(Object.values(r), key==='lost' ? [64,64,0,64,256,0,0] : [64,32,32,32,352,48,16]);
  if (key==='lost') r.winsWithGuess = r.lossesWithGuess = null;
}
console.log(JSON.stringify(stats,null,2));
