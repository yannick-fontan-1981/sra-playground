import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { checkpoints } from './sic-ordered-checkpoints.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { openSyntheticWorld, originalRuleKernel, roleGlyph } from './sic-source-rule-kernels.mjs';

const [kernelText, output, reference, profilePath, layout = 'direct'] = process.argv.slice(2);
assert.match(layout, /^(direct|elbow)$/);
assert.match(kernelText, /^(23|24|25)$/);
if (reference !== 'physical') assert.match(reference, /^[0-9a-f]{40}$/);
assert.ok(output);
const kernel = Number(kernelText);
const elbow = layout === 'elbow';
const suffix = elbow ? '-elbow' : '';
const fixture = 'quartet-handoff-' + kernel + suffix;
const { core, Session, roles, digest } = await originalRuleKernel(kernel);
assert.equal(roles.length, 4);
assert.ok(roles.includes('wizard'));
const recipient = roles.includes('thief') ? 'thief' : 'merchant';
const later = roles.filter(role => role !== 'wizard' && role !== recipient);
const budget = { actions: 96, activeTimeMs: 85000, source: 'matched_comparison' };

const cells = Array.from({ length: 20 }, () => Array(20).fill('#'));
const put = (x, y, value) => { cells[y][x] = value; };
put(2, 2, 'Z');
put(3, 2, '.');
put(4, 2, '.');
put(5, 2, 'o');
put(5, 3, '.');
put(5, 4, elbow ? '.' : 'g');
if (elbow) {
  put(4, 4, '.');
  put(3, 4, 'g');
}
const exit = recipient === 'merchant' ? { x: 5, y: 6, action: 2 } : { x: 4, y: 5, action: 3 };
put(exit.x, exit.y, elbow ? '.' : 'g');
const openerGoal = { x: exit.x, y: exit.y + Number(elbow) };
if (elbow) put(openerGoal.x, openerGoal.y, 'g');
put(5, 5, 'o');
put(6, 5, roleGlyph[recipient]);

put(11, 8, roleGlyph[later[0]]);
put(12, 8, '.');
put(13, 8, 'g');
put(13, 9, '.');
put(13, 10, '.');
put(11, 10, roleGlyph[later[1]]);
put(12, 10, 'g');

const spec = { id: 'quartet-cargo-handoff' + suffix, title: 'Deux échanges puis passage du partenaire',
  rows: cells.map(row => row.join('')) };
const model = core.compileLevel(spec);
const initial = core.initialState(model);
const at = (state, role, x, y) => state.heroes.some(hero => hero.kind === role && hero.at.x === x && hero.at.y === y);
const loadAt = (state, x, y) => state.stones.some(stone => stone.x === x && stone.y === y);
const select = (state, role) => {
  const pixel = core.cellToPixel(state.heroes.find(hero => hero.kind === role).at);
  return core.stepDetailed(model, state, 6, { x: pixel.x + 1, y: pixel.y + 1 }).state;
};
const move = (state, action) => core.stepDetailed(model, state, action).state;

const contactBefore = move(select(initial, recipient), 3);
assert.ok(at(contactBefore, recipient, 6, 5) && loadAt(contactBefore, 5, 5));
const first = move(select(initial, 'wizard'), 4);
assert.ok(at(first, 'wizard', 5, 2) && loadAt(first, 2, 2) && loadAt(first, 5, 5));
const second = move(first, 2);
assert.ok(at(second, 'wizard', 5, 5) && loadAt(second, 2, 2) && loadAt(second, 5, 2));
const reserved = move(select(second, recipient), 3);
assert.ok(at(reserved, recipient, 6, 5));
const clear = move(select(second, 'wizard'), exit.action);
let reached = move(move(select(clear, recipient), 3), 1);
assert.ok(at(reached, 'wizard', exit.x, exit.y) && at(reached, recipient, 5, 4));
if (elbow) {
  reached = move(move(reached, 3), 3);
  assert.ok(at(reached, recipient, 3, 4));
  reached = move(select(reached, 'wizard'), 2);
  assert.ok(at(reached, 'wizard', openerGoal.x, openerGoal.y));
}
for (const [index, role] of later.entries()) {
  reached = move(select(reached, role), 4);
  if (index === 0) reached = move(reached, 4);
}
assert.ok(reached.complete);

function withoutSecondCargoExchange(limit) {
  const seen = new Set();
  const queue = [{ state: initial, swaps: 0 }];
  const identity = (state, swaps) => JSON.stringify([swaps, state]);
  seen.add(identity(initial, 0));
  let examined = 0;
  for (let index = 0; index < queue.length; index++) {
    if (examined === limit) return { examined, exhausted: false, win: false };
    const { state, swaps } = queue[index];
    examined++;
    if (state.complete) return { examined, exhausted: false, win: true };
    if (state.dead) continue;
    const push = (after, count) => {
      if (count > 1) return;
      const key = identity(after, count);
      if (seen.has(key)) return;
      seen.add(key);
      queue.push({ state: after, swaps: count });
    };
    for (const action of [1, 2, 3, 4, 5]) {
      const result = core.stepDetailed(model, state, action);
      const exchanged = result.phases.some(phase => phase.kind === 'swap'
        && phase.moves?.some(movement => movement.actor === 'stone'));
      push(result.state, swaps + Number(exchanged));
    }
    for (const role of roles) push(select(state, role), swaps);
  }
  return { examined, exhausted: true, win: false };
}

if (reference === 'physical') {
  const ablation = withoutSecondCargoExchange(200000);
  const proof = { fixture, schema: 'at_most_one_cargo_exchange',
    seal: createHash('sha256').update(JSON.stringify(spec)).digest('hex'),
    engineRules: digest, roster: [...roles].sort(), authoredTwoSwapWin: true, ...ablation };
  await writeFile(output, JSON.stringify(proof, null, 2) + '\n');
  console.log(JSON.stringify(proof));
  process.exit(0);
}

const world = openSyntheticWorld(Session, spec);
const result = await executePublicWorld(world, await loadNative(reference), budget, { recovery: true });
const receipt = {
  fixture, reference, budget, roles: [...roles].sort(),
  engineRules: digest, seal: createHash('sha256').update(JSON.stringify(spec)).digest('hex'),
  won: result.won, operations: result.operations, reason: result.reason, trace: result.trace,
  physical: { sequentialSwaps: 2, partnerBlockedByCargo: true, partnerBlockedByOccupant: true, complete: true },
};
await writeFile(output, JSON.stringify(receipt, null, 2) + '\n');
if (profilePath) {
  const { states } = checkpoints(core, model, result.issued, result.recoveries, { requireWin: result.won });
  await writeFile(profilePath, JSON.stringify({ receipt, states }) + '\n');
}
console.log(JSON.stringify({ fixture: receipt.fixture, won: receipt.won, operations: receipt.operations, reason: receipt.reason }));
