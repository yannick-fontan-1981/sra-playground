// Isomorphic display adapters around the recorded CWSE transition. The
// inverse command is checked before its measured return is used. No tie seed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { measureExposedReception as read } from '../../../../src/logos-engine/v6-exposed-reception-observation.ts';
import { receptionRivals, receptionFrame } from '../../../../src/sic/reception-rivals.ts';
import { reuseRestoration } from '../../../../src/sic/inner-voice-reuse.ts';
import { bindRivals, reviewRivals } from '../../../../src/sic/inner-voice-rivals.ts';
const capture = JSON.parse(readFileSync(process.argv[2]));
const audit = JSON.parse(readFileSync(new URL('./cwse.json', import.meta.url)));
assert.equal(capture.trace, audit.trace);
const [record] = audit.rivals.experiments;
const [reuse] = JSON.parse(readFileSync(new URL('./reuse.json', import.meta.url)));
const first = capture.entries[record.seq - 1],
  next = capture.entries[record.seq];
const scene = read(first.frame);
const [x, y] = scene.origin;
const width = scene.size[0] * scene.pitch,
  height = scene.size[1] * scene.pitch;
const dialX = scene.dial.map((d) => d.point[0]);
const axis = Math.min(...dialX) + Math.max(...dialX);
const [a, b] = [scene.slots[0].color, scene.bodies[0].color];
const result = [];
for (const reflect of [false, true])
  for (const palette of [false, true]) {
    function transform(rows) {
      const grid = rows.map((row) => row.map((v) => (!palette ? v : v === a ? b : v === b ? a : v)));
      if (!reflect) return grid;
      function flip(row, x, width) {
        row.splice(x, width, ...row.slice(x, x + width).reverse());
      }
      for (let j = y; j < y + height; j++) flip(grid[j], x, width);
      const low = Math.min(...scene.dial.map((d) => d.point[1])) - 2;
      for (let j = low; j < grid.length; j++)
        flip(grid[j], Math.min(...dialX) - 2, Math.max(...dialX) - Math.min(...dialX) + 5);
      return grid;
    }
    function map(c) {
      if (!reflect) return c;
      const [sx, sy] = c.split(':')[1].split(',').map(Number);
      return 'ACTION6:' + (axis - sx) + ',' + sy;
    }
    const stamp = {
      session: 'view',
      episodeNonce: 'transformed',
      frameDigest: 'fixture',
      observationRef: 'fixture',
      revision: 1,
    };
    const view = (e, at) =>
      receptionRivals(
        transform(e.frame),
        e.actions.map((i) => 'ACTION' + i),
        { ...stamp, revision: at },
        at,
        { models: 16, experiments: 32 },
        true,
      );
    assert.deepEqual(transform(transform(first.frame)), first.frame);
    assert.deepEqual(transform(transform(next.frame)), next.frame);
    const trial = view(first, 1),
      candidate = view(next, 4);
    assert.deepEqual(trial.comparison.preferred.slice().sort(), record.preferred.map(map).sort());
    const ticket = {
      id: 'fixture',
      stamp,
      index: 0,
      order: 2,
      planDigest: 'fixture',
      command: map(record.ticket.command),
    };
    assert.equal(map(ticket.command), record.ticket.command);
    const bound = bindRivals(trial.comparison, ticket);
    const outcome = trial.measure(transform(first.after));
    const review = reviewRivals(bound, {
      ticket,
      execution: 'executed',
      measuredAt: 3,
      outcome,
      readable: true,
      actualCommand: ticket.command,
      actualIndex: 0,
      guard: true,
      binding: 'verified',
    });
    assert.deepEqual(review.confirmed, record.review.confirmed);
    const frame = receptionFrame(candidate, 'next', 4, []);
    const full = reuseRestoration(reuse.rule, frame);
    assert.deepEqual(full.commands, [map(reuse.actual)]);
    assert.deepEqual(full.evidence, reuse.full.evidence);
    assert.deepEqual(reuseRestoration(reuse.rule, frame, reuse.rule.source).commands, []);
    result.push({
      reflect,
      palette,
      orbit: trial.comparison.preferred,
      selected: ticket.command,
      confirmed: review.confirmed,
      unique: full.commands[0],
      relearningActions: 0,
    });
  }
console.log(JSON.stringify(result, null, 2));
