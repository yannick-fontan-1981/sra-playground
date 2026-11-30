import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';

const [reference, code, output, levelText = '1'] = process.argv.slice(2);
assert.match(code, /^SS0[1-9]$/);
assert.match(reference, /^[0-9a-f]{40}$/);
assert.ok(output);
assert.match(levelText, /^[1-8]$/);
const level = Number(levelText);
const repository = new URL('../', import.meta.url);
const directory = code === 'SS01' ? 'src/games/sinking-star/' : 'experiments/sinking-star-' + code.toLowerCase() + '/src/';
const [core, levels, runner] = await Promise.all([
  import(new URL(directory + 'core.ts', repository)),
  import(new URL(directory + 'levels.ts', repository)),
  import(new URL('scripts/sic-public-world-replay.mjs', repository)),
]);
const name = ({ SS01: 'SinkingStarSession', SS02: 'PushPuzzleSession', SS03: 'PullPuzzleSession',
  SS04: 'WizardPuzzleSession', SS05: 'BardPuzzleSession' })[code] ?? 'DuoPuzzleSession';
const session = new core[name]([levels[code + '_LEVELS'][level - 1]], code);
const world = { observe: () => session.observe(), step: (id, data) => session.action(id, data),
  undo: () => session.undo(), reset: () => session.reset() };
const budget = { actions: 80, activeTimeMs: 70000, source: 'matched_comparison' };
const result = await runner.executePublicWorld(world, await runner.loadNative(reference), budget, { recovery: true });
const { won, operations, trace, reason } = result;
const receipt = { code, reference, level, budget, won, operations, trace, reason };
await writeFile(output, JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify({ code, won, operations, reason }));
