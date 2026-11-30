import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { linkedSpec, mirrorLinkedSpec, programAt } from './sic-linked-cascade-worlds.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [output, game, seedText, sideText, offsetText, reference] = process.argv.slice(2);
const seed = Number(seedText), side = Number(sideText), paletteOffset = Number(offsetText);
assert.ok(output && ['10', '11'].includes(game) && [0, 1].includes(side)
  && Number.isInteger(paletteOffset) && paletteOffset >= 0 && paletteOffset < 16);
const core = await import('../experiments/sinking-star-ss' + game + '/src/core.ts');
const raw = linkedSpec(programAt(seed), side);
const spec = mirrorLinkedSpec(game === '10' ? raw : { ...raw, rows: raw.rows.map(row => row.replace('T', 'Z')) });
const session = new core.DuoPuzzleSession([spec], 'LAB0');
const recolor = frame => frame.map(row => row.map(ink => (ink + paletteOffset) % 16));
function present(board) {
  return { ...board, frame: recolor(board.frame), frames: board.frames.map(recolor),
    palette: board.palette?.map((_, i) => board.palette[(i - paletteOffset + 16) % 16]) };
}
const world = { observe: () => present(session.observe()), step: (id, data) => present(session.action(id, data)),
  undo: () => present(session.undo()), reset: () => present(session.reset()) };
const budget = { actions: 48, activeTimeMs: 60000, source: 'matched_comparison' };
const result = await executePublicWorld(world, await loadNative(reference), budget, { recovery: true });
const prefix = result.issued.map((command, index) => [index + 1, command.id, command.strategy])
  .filter(command => command[2].includes('held_arrival'));
const receipt = { reference: reference ?? null, rules: 'SS' + game, synthetic: true,
  seed, side, mirror: true, paletteOffset, budget, won: result.won, operations: result.operations,
  reason: result.reason, trace: result.trace, prefix };
await writeFile(output, JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify(receipt));
