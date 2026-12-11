// Human campaign sanity check. Independent episodes at equal cost.
// The page itself does not import this file or the witness.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { campaign } from './tableaux.mjs';
import { start, observe, act, zone } from './game.mjs';
import { subject } from './witness.mjs';

const runs = campaign.map((config,i) => {
  let state = start(config);
  const next = subject(), commands = [], ids = [];
  while (true) {
    const bytes = JSON.stringify(observe(state));
    const p = JSON.parse(bytes);
    ids.push(createHash('sha256').update(bytes).digest('hex'));
    if (p.state !== 'NOT_FINISHED') {
      assert.equal(p.state,'WIN');
      assert.equal(p.stepIndex,6);
      return {board:i+1, actions:commands.join(''), packets:ids};
    }
    const d = next(p);
    assert.ok(d.action && commands.length<6);
    commands.push(zone(d.action));
    state = act(state,d.action);
  }
});
assert.equal(runs.length,6);
const [a,b] = runs;
assert.notEqual(a.packets[3],b.packets[3]);
for (const i of [0,1,2,4,5]) assert.equal(a.packets[i],b.packets[i]);
assert.equal(a.actions.slice(0,4),b.actions.slice(0,4));
for (const i of [4,5]) assert.notEqual(a.actions[i],b.actions[i]);
console.log(JSON.stringify(runs,null,2));
