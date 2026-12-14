import './native.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const { runs } = JSON.parse(readFileSync(new URL('../rs05o/receipts.json', import.meta.url)));
const [code, mode] = process.argv.slice(2);
const r = runs.find((x) => x.code === code && x.label === 'joint');
const { DuoPuzzleSession } = await import(
  '../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/core.ts'
);
const spec = (await import('../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/levels.ts'))[
  code + '_LEVELS'
];
const family = createObservedActorComposition();
const session = new DuoPuzzleSession(spec);
const flip = mode === 'flip',
  remap = flip ? [0, 4, 2, 1, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
const palette = [8, 10, 4, 6, 0, 9, 3, 5, 12, 11, 7, 13, 2, 1, 15, 14];
const project = (b) => (flip ? b.frame.map((row) => row.map((x) => palette[x]).reverse()) : b.frame);
let board = session.observe(),
  t = 0;
const observe = async (frame) =>
  measureNativeObservation(
    {
      frame_rows: frame,
      frame_hash: await publicFrameHash(frame),
      level: board.level,
      levels_completed: board.levelsCompleted,
      state: board.state,
      available_action_refs: board.availableActionIds.map((i) => 'ACTION' + remap[i]),
    },
    t + 1,
    'verify',
  );
let rows = project(board),
  o = await observe(rows);
await family.propose(o, rows, {}, 240);
for (const [ref, action] of r.executed) {
  assert.ok(ref.endsWith(await publicFrameHash(board.frame)));
  board = session.action(action.id, action.data);
  t++;
  const next = project(board),
    a = await observe(next);
  globalThis.reuse.record(o, a, { action_ref: 'ACTION' + remap[action.id] }, rows, next);
  o = a;
  rows = next;
}
if (mode === 'cut') globalThis.transferInterface = () => undefined;
if (['straight', 'NoCargoTransfer'].includes(mode)) {
  const original = globalThis.transferInterface;
  globalThis.transferInterface = (roles, ...args) => {
    const proof = original(roles, ...args);
    for (const e of roles.exchanges) {
      if (!e) continue;
      if (mode === 'straight') e.bent = false;
      if (mode === 'NoCargoTransfer' && e.cargo?.hypothesis) delete e.cargo;
    }
    return proof;
  };
}
const steps = [];
outer: while (board.levelsCompleted === r.credit && steps.length < 240) {
  const p = await family.propose(o, rows, {}, 240 - steps.length);
  if (!p?.steps[0]?.common) break;
  for (const [i, s] of p.steps.entries()) {
    assert.ok(family.before(p, i, { frame_rows: rows }, o).admitted);
    const id = remap.indexOf(Number(s.action.action_ref.slice(6))),
      data = s.action.data;
    board = session.action(id, id === 6 && flip ? { ...data, x: 63 - data.x } : data);
    t++;
    const next = project(board);
    if (s.compareRole && mode === 'hide') for (const row of next) row.fill(0);
    const a = await observe(next),
      v = family.after(p, i, o, a, rows, next);
    family.record(o, a, s.action, rows, next, p, i);
    steps.push({ n: steps.length + 1, id, compare: s.compareRole, matched: v.matched });
    rows = next;
    o = a;
    if (!v.matched) break outer;
    if (v.seal_prefix) break;
  }
}
const e = globalThis.reuse.log.episodes.at(-1);
console.log(
  JSON.stringify({
    code,
    mode,
    prior: r.credit,
    prefix: r.executed.length,
    total: t,
    credit: board.levelsCompleted,
    steps: steps.length,
    stop: e?.stop,
    search: e?.search,
    control: steps.filter((t) => t.compare),
    last: steps.at(-1),
  }),
);
