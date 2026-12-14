import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gateMark } from '../rs05v/replay.mjs';
import { analyse } from './relations.mjs';
import { replay } from './trace.mjs';
const views = JSON.parse(readFileSync(new URL('../rs05w/next.json', import.meta.url)));
const rows = [];
for await (const { code, frames, target, level } of replay()) {
  const history = frames.filter((f, i) => f.level < level && (!i || frames[i - 1].level !== f.level));
  const view = views.find((v) => v.code === code);
  const readings = analyse(view, history, target, gateMark);
  // Preserve source identifiers so the comparison covers provenance as well as truth values.
  const rename = (x) => (5 * x + 3) % 16;
  const mapped = (arr) => arr.map((f) => ({ ...f, frame: f.frame.map((line) => line.map(rename)) }));
  const s = view.shape;
  const other = {
    shape: { ...s, inks: s.inks.map(rename), floor: rename(s.floor), backing: rename(s.backing) },
    cargo: view.cargo.map(rename),
  };
  assert.deepEqual(analyse(other, mapped(history), mapped(target), gateMark), readings);
  for (const { reading } of readings.outcomes) {
    assert.ok(reading);
    assert.notEqual(reading.status, 'inconsistent');
  }
  rows.push({
    code,
    level,
    frames: target.length,
    distinct: new Set(target.map((f) => f.ref)).size,
    ...readings,
  });
}
console.log(JSON.stringify(rows, null, 2));
