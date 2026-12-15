import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import {
  readMarkerField,
  nextMarkerStep,
  retainMarkerStep,
  assessMarkerStep,
} from '../../../../src/sic/observed-marker-field.ts';
const root = process.argv[2],
  out = process.argv[3];
async function capture() {
  const record = readdirSync(root)
    .filter((p) => p.startsWith('rs05b-'))
    .flatMap((p) =>
      readFileSync(root + '/' + p + '/strict.jsonl', 'utf8')
        .trim()
        .split(/\r?\n/)
        .map(JSON.parse),
    )
    .find((t) => t.code === 'SIGN');
  const host = createGameDispatcher(loadLegacy);
  let board = await host.dispatch({ type: 'load', code: record.code, level: 1 });
  const digest = createHash('sha256'),
    traces = [];
  for (const [i, e] of record.effects.entries()) {
    const before = board;
    const cmd = { id: e[0], ...(e[1] ? { data: e[1] } : {}) };
    board = await host.dispatch({ type: 'action', actionId: e[0], ...(e[1] ? { data: e[1] } : {}) });
    digest.update(
      JSON.stringify([cmd, board.frame, board.frames, board.level, board.levelsCompleted, board.state]),
    );
    if (before.level === 6)
      traces.push({
        at: i + 1,
        b: before.frame,
        a: board.frame,
        available: before.availableActionIds,
        command: 'ACTION' + e[0],
        credit: board.levelsCompleted > before.levelsCompleted,
      });
  }
  assert.equal(digest.digest('hex'), record.trace);
  assert.equal(traces.length, 81);
  writeFileSync(out, JSON.stringify(traces));
  return traces;
}
const entries = existsSync(out) ? JSON.parse(readFileSync(out)) : await capture();
const data = [];
let field = readMarkerField(entries[0].b, 6, ['prior'], ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4']);
assert.ok(field);
for (const [i, t] of entries.entries()) {
  const inputs = t.available.map((k) => ({ action_ref: 'ACTION' + k, data: {} }));
  const step = nextMarkerStep(field, t.b, inputs, 98 - i);
  assert.equal(step?.command.action_ref, t.command, 'gesture ' + (i + 1));
  const result = t.credit ? { kind: 'credit' } : assessMarkerStep(field, step, t.b, t.a);
  const { at, mobile } = field;
  data.push({
    i: i + 1,
    at,
    action: t.command,
    mode: field.modeChanges,
    goal: step.target.point,
    phase: mobile?.cycle?.phase,
    period: mobile?.cycle?.positions?.length,
    predicted: step.mobileContact?.turns,
    learning: !!step.mobileSample,
    actual: result.kind,
  });
  if (!t.credit) field = retainMarkerStep(field, step, result, 'after/' + (i + 1), t.a);
}
assert.deepEqual(
  JSON.parse(JSON.stringify(data)),
  JSON.parse(readFileSync(new URL('avant.json', import.meta.url))),
);
console.log('81 décisions et retours identiques au relevé antérieur.');
