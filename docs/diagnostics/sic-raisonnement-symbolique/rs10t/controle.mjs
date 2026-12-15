import { inspect, decode } from '../rs10g/controle.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const file = process.argv[2];
for (const t of readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse)) {
  const { records } = await inspect(file, t);
  const cases = decode(file + '.' + t.code + '.contexts');
  const keys = new Set(),
    map = new Map(records.map((r) => [r.ref, r]));
  for (const sample of cases) {
    const { at, observation, family, actions, inputs, remaining, state, fresh } = sample;
    const r = map.get(at);
    assert.equal(at, observation.observation_ref);
    assert.equal(r.family, family);
    assert.equal(r.index, 0);
    assert.equal(actions.length, r.length);
    assert.equal(actions[0].action_ref, r.actionRef);
    if (r.actionRef === 'ACTION6') assert.deepEqual(actions[0].data, r.data);
    assert.ok(state && typeof state === 'object' && Array.isArray(inputs));
    assert.ok(remaining >= actions.length);
    assert.ok(fresh.length > 0);
    for (const id of fresh) {
      const key = JSON.stringify([observation.level_epoch, family, id]);
      assert.ok(!keys.has(key));
      keys.add(key);
    }
  }
  console.log({ code: t.code, actions: t.actions, contexts: cases.length, openings: keys.size });
}
