import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { measureQueuedField } from '../../../../src/logos-engine/v6-queued-field-observation.ts';
import { fieldResult } from '../../../../src/sic/queue-transaction.ts';
const decode = (f) => f.map((row) => [...row].map((v) => parseInt(v, 16)));
for (const item of JSON.parse(readFileSync(new URL('lectures.json', import.meta.url)))) {
  const {
    order,
    geometry,
    empty,
    prior: { prediction: p, transaction: u },
  } = item;
  const first = decode(item.first),
    frames = item.frames.map(decode),
    placed = frames[1];
  assert.equal(u.complete, false);
  const values = JSON.parse(p.checks[1].expected),
    members = values.length;
  const active = measureQueuedField(first, geometry, members);
  assert.deepEqual(active.mark_alternatives.map((t) => t.values.length).sort(), [3, 4]);
  assert.deepEqual(
    measureQueuedField(placed, geometry, members).mark_alternatives.map((t) => t.values.length),
    [4],
  );
  const sites = JSON.parse(p.checks[1].site.slice(6));
  const plan = { contract: p, empty, sites, members };
  const before = {
    level_epoch: p.epoch,
    revision: u.revision - 1,
    levels_completed: p.epoch - 1,
    observation_ref: u.at,
  };
  const after = {
    level_epoch: p.epoch + Number(u.credit),
    revision: u.revision,
    levels_completed: before.levels_completed + Number(u.credit),
    observation_ref: u.after,
  };
  const read = (window) =>
    fieldResult(
      plan,
      p.index,
      { action_ref: p.command, data: {} },
      before,
      after,
      geometry,
      first,
      frames.at(-1),
      window,
    );
  const real = read(frames);
  assert.equal(real.complete, true);
  assert.equal(real.frame, 1);
  assert.equal(real.credit, u.credit);
  assert.equal(read([first]).verdicts.receipt, 'unknown');
  const wrong = structuredClone(placed);
  const {
    origin: [l, t],
    pitch: [dx, dy],
    size: [w, h],
  } = geometry;
  for (const [j, [x, y]] of sites.entries()) {
    for (let i = 0; i < h; i++)
      wrong[t + y * dy + i].fill(values[(j + 1) % members], l + x * dx, l + x * dx + w);
  }
  const result = read([first, wrong, placed]);
  assert.equal(result.frame, 1);
  assert.equal(result.verdicts.receipt, 'contradicted');
  assert.equal(result.verdicts.debit, 'confirmed');
  assert.equal(result.credit, u.credit);
  if (!u.credit) assert.equal(read([first, frames[2], placed]).verdicts.receipt, 'unknown');
  console.log(order, real.verdicts, result.verdicts);
}
