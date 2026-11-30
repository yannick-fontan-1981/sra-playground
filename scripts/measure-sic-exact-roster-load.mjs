import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { checkpoints } from './sic-ordered-checkpoints.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { openSyntheticWorld, originalRuleKernel } from './sic-source-rule-kernels.mjs';

const [variant, output, reference, profilePath] = process.argv.slice(2);
assert.ok(['stationary-holder', 'two-passengers', 'cargo-on-exit', 'cargo-next-to-exit', 'dual-circuit-release', 'dual-circuit-visible-gate', 'dual-circuit-loaded-exit'].includes(variant) && output && reference);
const budget = { actions: 80, activeTimeMs: 70000, source: 'matched_comparison' };
const { core, Session, roles, digest } = await originalRuleKernel(19);
assert.deepEqual([...roles].sort(), ['bard', 'warrior', 'wizard']);
const stationary = variant !== 'two-passengers';
const independent = variant.startsWith('dual-circuit-');
const visibleGate = variant === 'dual-circuit-visible-gate';
const occupiedExit = variant === 'cargo-on-exit' || variant === 'dual-circuit-loaded-exit';
const adjacentCargo = variant === 'cargo-next-to-exit' || variant === 'dual-circuit-release' || visibleGate;
const point = (x, y) => ({ x, y });
const rows = Array.from({ length: 20 }, () => Array(20).fill('#'));
const put = (x, y, ink) => { rows[y][x] = ink; };
put(1, 2, 'W');
put(2, 2, 'o');
put(3, 2, '.');
put(2, 3, 'g');
if (independent) {
  put(4, 2, '.');
  put(5, 2, '.');
}
put(4, 6, 'B');
put(5, 6, '.');
put(6, 6, occupiedExit ? 'o' : 'g');
if (occupiedExit) {
  put(7, 6, 'g');
  put(8, 6, '.');
}
if (adjacentCargo) {
  put(6, 7, 'o');
  put(7, 7, '.');
}
put(4, 8, 'Z');
put(5, 8, stationary && !independent ? 'g' : '.');
if (!stationary || independent) put(6, 8, visibleGate ? '.' : 'g');
if (visibleGate) put(7, 8, 'g');
const held = [{ id: 'hold', color: 10, buttons: [
  ...(independent ? [] : [point(2, 2)]), point(3, 2), ...(stationary && !independent ? [point(4, 8)] : []),
] }];
if (independent) held.push({ id: 'guard', color: 12, buttons: [point(4, 8)] });
const gates = (stationary ? [6] : [6, 8]).flatMap(y => [
  { circuit: 'hold', at: point(4, y), direction: 'E', closedWhen: 'pressed' },
  { circuit: 'hold', at: point(5, y), direction: 'W', closedWhen: 'released' },
]);
if (independent) gates.push({ circuit: 'guard', at: point(6, 8), direction: 'E', closedWhen: 'pressed' });
const spec = { id: variant, title: 'Appui à effectif constant', rows: rows.map(row => row.join('')), circuits: held, gates };
const model = core.compileLevel(spec);
const at = (state, role, x, y) => state.heroes.some(hero => hero.kind === role && hero.at.x === x && hero.at.y === y);
const move = (state, action) => core.stepDetailed(model, state, action).state;
const select = (state, role) => {
  const pixel = core.cellToPixel(state.heroes.find(hero => hero.kind === role).at);
  return core.stepDetailed(model, state, 6, { x: pixel.x + 1, y: pixel.y + 1 }).state;
};
const initial = core.initialState(model);
const pressured = move(select(initial, 'warrior'), 4);
assert.ok(core.circuitPressed(model, pressured, 'hold'));
assert.ok(pressured.stones.some(stone => stone.x === 3 && stone.y === 2));
assert.ok(at(pressured, 'bard', 5, 6));
assert.ok(at(pressured, 'wizard', stationary ? 4 : 5, 8));
const wizardTooEarly = move(select(pressured, 'wizard'), stationary ? 4 : 1);
const withoutWizard = independent ? move(move(select(pressured, 'warrior'), 4), 4) : stationary ? wizardTooEarly : move(select(pressured, 'warrior'), 2);
assert.equal(core.circuitPressed(model, withoutWizard, 'hold'), false);
assert.ok(at(withoutWizard, 'bard', 4, 6));
assert.equal(withoutWizard.complete, false);
const bardSafe = move(select(pressured, 'bard'), 4);
assert.ok(at(bardSafe, 'bard', 6, 6));
if (stationary) assert.equal(core.circuitPressed(model, bardSafe, 'hold'), independent);
if (independent) {
  assert.equal(core.circuitPressed(model, pressured, 'guard'), true);
  assert.equal(core.circuitPressed(model, bardSafe, 'guard'), false);
}
if (occupiedExit || adjacentCargo) {
  const expected = occupiedExit ? [7, 6] : [7, 7];
  assert.ok(bardSafe.stones.some(stone => stone.x === expected[0] && stone.y === expected[1]));
}
const bardAtGoal = occupiedExit ? move(bardSafe, 4) : bardSafe;
if (occupiedExit) {
  assert.ok(at(bardAtGoal, 'bard', 7, 6));
  assert.ok(bardAtGoal.stones.some(stone => stone.x === 8 && stone.y === 6));
}
const wizardSafe = move(select(bardAtGoal, 'wizard'), 4);
let wizardAtGoal = wizardSafe;
if (independent) {
  const target = visibleGate ? 7 : 6;
  for (let attempt = 0; attempt < 2 && !at(wizardAtGoal, 'wizard', target, 8); attempt++)
    wizardAtGoal = move(wizardAtGoal, 4);
  assert.ok(at(wizardAtGoal, 'wizard', target, 8));
}
const complete = move(select(wizardAtGoal, 'warrior'), 2);
assert.equal(complete.complete, true);

const world = openSyntheticWorld(Session, spec);
const result = await executePublicWorld(world, await loadNative(reference), budget, { recovery: true });
const receipt = {
  fixture: variant, reference, budget, roles: [...roles].sort(), engineRules: digest,
  seal: createHash('sha256').update(JSON.stringify(spec)).digest('hex'), won: result.won,
  operations: result.operations, trace: result.trace, reason: result.reason,
  physical: { loadTransported: true, stationaryWizardRequired: stationary && !independent, ...(independent ? { independentCircuitRelease: true } : {}), blockedWhenReleasedEarly: true, ...(occupiedExit || adjacentCargo ? { exitCarriesCargo: occupiedExit } : {}), complete: true },
};
await writeFile(output, JSON.stringify(receipt, null, 2) + '\n');
if (profilePath && result.won) {
  const { states } = checkpoints(core, model, result.issued, result.recoveries);
  await writeFile(profilePath, JSON.stringify({ receipt, states }) + '\n');
}
console.log(JSON.stringify({ variant, won: receipt.won, operations: receipt.operations, reason: receipt.reason }));
