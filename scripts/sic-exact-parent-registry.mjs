// Historical projections only. A merged registry remains the one used by the viewer.
// Both parents must reconstruct the same main snapshot exactly, including key order
// and the lengths of the sparse arrays. Positions in the delta are one-based.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const hash = value => digest(JSON.stringify(value) + '\n');
const delta = readFileSync(new URL('./sic-exact-parent-registry.json', import.meta.url));
assert.equal(digest(delta), 'd5c9438b2f978279cda460362e516c7da1eefd1745ad27de586dca3379f67a22');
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
  // PR #332 added 15 certificates to empty slots. Verify every slot before
  // projecting the preceding registry for historical comparisons only.
  if (hash(installed) === 'f54615fa4bd2e000d04045d937d91662ff21f719938072541103ef2ac975ab96') {
    const entries = readFileSync(new URL('../docs/diagnostics/sic-clarity-lot-5/c10/fields.json', import.meta.url));
    assert.equal(digest(entries), 'fa39913a689cdf01b4979705d643a8b0847fce344e1f65c3b2885eb8e64e6574');
    installed = structuredClone(installed);
    const additions = JSON.parse(entries);
    assert.equal(additions.length, 15);
    for (const {game, field, n, signature} of additions) {
      assert.equal(installed[game][field][n - 1], signature);
      installed[game][field][n - 1] = null;
    }
    assert.equal(hash(installed), '8a905b4278568cf419dc3281e37a1b39c22e1691ce1678723c7cf79324f6e4be');
  }
  // The viewer keeps the full lot 5 registry. Only historical comparisons
  // use the pinned pre-lot-5 projection, whose digest is checked again below.
  if (hash(installed) === '8a905b4278568cf419dc3281e37a1b39c22e1691ce1678723c7cf79324f6e4be') {
    const patch = readFileSync(new URL('./sic-lot5-parent-delta.json',import.meta.url));
    assert.equal(digest(patch),'00c86f7c9d7c6216228c0075bb55ed0f723898986863ebfe34180fba2c18f568');
    installed = restore(installed,JSON.parse(patch));
  }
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
