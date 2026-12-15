import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, 'final', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('X', '.passage'),
  events = log('X', '');
let refused;
globalThis.refusal = (cell, control, open, held) => {
  refused = { cell, control, open, held };
};
const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    if (url.endsWith('/sic/motion-transfer.ts')) {
      const source = String(mod.source),
        mark = 'if (controls.length === 1 ? open !== coveredMotionSite(state, control) : !group) return;';
      assert.equal(source.split(mark).length, 2);
      return {
        ...mod,
        source: source.replace(
          mark,
          mark.replace(
            'return;',
            'return void globalThis.refusal(cell,control,open,coveredMotionSite(state,control));',
          ),
        ),
      };
    }
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion, visibleGate } = await import(
  '../../../../src/sic/motion-transfer.ts'
);
const { tile } = await import('../../../../src/sic/motion-corner.ts');
loader.deregister();
const edge = records.find((t) => t.kind === 'effect' && t.b.revision === 352);
const { study: m, b, a, rows } = edge;
const memory = preserveMotion(m, b, a);
const scene = decode(rows, m.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
assert.equal(transferMotion(memory, scene, m.shape, a), undefined);
assert.deepEqual(refused, { cell: 518, control: 647, open: true, held: false });
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
for (const { action } of events.slice(0, 352))
  board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
assert.equal(board.level, 6);
assert.deepEqual(board.frame, rows);
const gates = [...scene.tiles]
  .filter(([, t]) => t.gate)
  .map(([key, t]) => {
    const [x, y] = key.split(',').map(Number);
    return { cell: x + 64 * y, accent: t.gate.accent, rim: t.pixels[0] };
  });
const capture = (action) => ({
  action,
  open: gates.map((g) => visibleGate(m, g, board.frame)),
  pixels: [580, 647, 392, 265, 329, 518, 780].map((n) => ({ cell: n, pixels: tile(m, board.frame, n) })),
});
const sequence = [capture(null)];
for (const id of [6, 2, 4, 4, 4, 2, 1]) {
  const cmd = { type: 'action', actionId: id, ...(id === 6 ? { data: { x: 15, y: 27 } } : {}) };
  board = await host.dispatch(cmd);
  assert.equal(board.level, 6);
  assert.equal(board.state, 'NOT_FINISHED');
  sequence.push(capture(cmd));
}
assert.deepEqual(
  sequence.map((t) => t.open),
  [
    [true, true],
    [true, true],
    [true, false],
    [true, true],
    [true, true],
    [true, true],
    [false, true],
    [true, true],
  ],
);
// Isolated diagnostic only. Compare the existing direct phase relation
// with the shared reversal test on the same two public transitions.
const { confirmRemoteBarrier } = await import('../../../../src/sic/remote-phase-barrier.ts');
const polarity = [];
for (const [site, door, index] of [
  [580, 780, 2],
  [647, 518, 6],
]) {
  const output = gates.findIndex((g) => g.cell === door);
  const transitions = [index, index + 1].map((k) => {
    const from = sequence[k - 1],
      to = sequence[k];
    const held = (sample) =>
      m.inks.some(
        (ink) =>
          m.shape.mask.filter((i) => sample.pixels.find((t) => t.cell === site).pixels[i] === ink).length >=
          m.shape.mask.length - 1,
      );
    assert.notEqual(held(from), held(to));
    assert.ok(gates.every((g, i) => i === output || from.open[i] === to.open[i]));
    return {
      control: site,
      cell: door,
      pressed: held(to),
      solid: !to.open[output],
      before: from.pixels.find((t) => t.cell === door).pixels.join(),
      after: to.pixels.find((t) => t.cell === door).pixels.join(),
      from: 'trial/' + (k - 1),
      to: 'trial/' + k,
    };
  });
  const [press, release] = transitions;
  assert.equal(confirmRemoteBarrier(undefined, press), undefined);
  const common = confirmRemoteBarrier(press, release);
  const direct = transitions.map((t) => t.pressed === t.solid);
  assert.equal(common.closedWhenPressed, true);
  assert.deepEqual(direct, [common.closedWhenPressed, common.closedWhenPressed]);
  polarity.push({ transitions, common, direct });
}
const six = events.filter((t) => t.level === 6);
const actual = {
  first: six[0],
  strategies: Object.fromEntries(
    [...new Set(six.map((t) => t.strategy))].map((s) => [s, six.filter((t) => t.strategy === s).length]),
  ),
  questions: [...new Set(six.flatMap((t) => t.questions))],
};
writeFileSync(
  new URL('frontiere.json', import.meta.url),
  JSON.stringify({ source: a.observation_ref, refused, gates, sequence, actual, polarity }, null, 2) + '\n',
);
console.log(refused, actual.strategies, actual.questions);
