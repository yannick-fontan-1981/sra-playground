// Historical projections only. A merged registry remains the one used by the viewer.
// Both parents must reconstruct the same main snapshot exactly, including key order
// and the lengths of the sparse arrays. Positions in the delta are one-based.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const hash = value => digest(JSON.stringify(value) + '\n');
const delta = readFileSync(new URL('./sic-exact-parent-registry.json', import.meta.url));
assert.equal(digest(delta), 'a3c82e2170a5b52cbba4e45eddae8348a8038e36dc1737106a0578756e58eb33');
const {joint, common, parents} = JSON.parse(delta);

function restore(registry, changes) {
  const prior = structuredClone(registry);
  for (const [game, channels] of Object.entries(changes)) {
    assert.ok(Object.hasOwn(registry, game), game);
    if (channels === null) {
      delete prior[game];
      continue;
    }
    prior[game] = {};
    for (const [name, [length, entries]] of Object.entries(channels)) {
      const installed = registry[game][name];
      assert.ok(Array.isArray(installed) && installed.length >= length);
      const values = installed.slice(0, length);
      for (const [step, previous] of Object.entries(entries)) {
        const index = Number(step) - 1;
        assert.ok(Number.isInteger(index) && index >= 0 && index < length && values[index]);
        values[index] = previous;
      }
      prior[game][name] = values;
    }
  }
  return prior;
}

export function exactParentRegistries(installed) {
  assert.equal(hash(installed), joint, 'Expected the pinned joint registry');
  const {lot2, lot3} = parents;
  for (const game of Object.keys(lot2.previous)) assert.ok(!Object.hasOwn(lot3.previous, game), game);
  const two = restore(installed, lot2.previous), three = restore(installed, lot3.previous);
  assert.equal(hash(two), lot2.sha256, lot2.commit);
  assert.equal(hash(three), lot3.sha256, lot3.commit);
  assert.equal(hash(restore(two, lot3.previous)), common, 'lot 2 common ancestor');
  assert.equal(hash(restore(three, lot2.previous)), common, 'lot 3 common ancestor');
  return {lot2: two, lot3: three};
}
