import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { timed, args, overlap } from './lecteur.mjs';
import { searchLightTiming } from '../../../../src/sic/lit-route-timing.ts';
const output = [];
for (const e of timed) {
  assert.ok(e.machineChecks.capturedBeforeCommand && e.machineChecks.evidenceAvailableBeforeCommand);
  const input = args(e);
  const [clock, view, pitch, width, height, routes] = input;
  const step = searchLightTiming(...input),
    f = e.choice.facts;
  assert.deepEqual(step.point, f.target);
  assert.deepEqual(step.route, f.route);
  assert.deepEqual(e.command, { id: 6, data: { x: f.target[0] + 1, y: f.target[1] + 1 } });
  assert.equal(overlap(input, f.route), null);
  const direct = routes(view.actor).get(String(view.goal)).route;
  const hit = overlap(input, direct);
  const waits = Array.from({ length: Math.ceil(clock.period / clock.waitTicks) }, (_, i) =>
    overlap(input, direct, clock.waitTicks * i) === null ? i : null,
  ).filter((n) => n !== null);
  const series = timed.filter((x) => x.level === e.level && x.sequence >= e.sequence);
  const future = series.flatMap((x) => x.choice.facts.route);
  const back = future.findLastIndex((p) => String(p) === String(view.actor));
  const returnAfter = back >= 0 ? (back + 1) * pitch : null;
  const sameDuration = returnAfter
    ? {
        wait: overlap(input, [], returnAfter),
        rest: overlap(input, future.slice(back + 1), returnAfter),
        shorter: overlap(input, future.slice(back + 1)),
      }
    : null;
  output.push({
    level: e.level,
    i: e.sequence,
    period: clock.period,
    now: clock.elapsed,
    pitch,
    from: view.actor,
    goal: view.goal,
    target: step.point,
    steps: step.route.length,
    hit,
    waits,
    returnAfter,
    sameDuration,
  });
  console.log(e.sequence, step.point + '', hit?.at ?? 'direct', waits, returnAfter, sameDuration ?? '');
}
const file = new URL('avant.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(file, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(output, JSON.parse(readFileSync(file)));
