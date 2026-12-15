import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { timed, args, overlap } from './lecteur.mjs';
import { exposureMask, planLightTiming } from '../../../../src/sic/lit-route-timing.ts';

// Rotate every pixel of the measured exposure, including partially exposed tiles.
// Translate the grid, recolour the public display and transform the available
// routes (including their public order when shortest paths tie).
function turn(input, frame, sign) {
  const [clock, view, p, w, h, routes, n] = input;
  if (!sign) return input;
  const edge = sign > 0 ? 2 : 6,
    W = h + 2 * edge,
    H = w + 2 * edge;
  const project = ([x, y], size = p) =>
    sign > 0 ? [h - y - size + edge, x + edge] : [y + edge, w - x - size + edge];
  const original = ([a, b]) => (sign > 0 ? [b - edge, h - a - p + edge] : [w - b - p + edge, a - edge]);
  const colour = (v) => (v + (sign > 0 ? 5 : 11)) % 16;
  const scene = {
    actor: project(view.actor),
    goal: project(view.goal),
    light: colour(view.light),
    guardInk: colour(view.guardInk),
    walls: colour(view.walls),
  };
  const samples = clock.samples.map((s) => {
    const mask = Buffer.from(s, 'base64'),
      mapped = Buffer.alloc(Math.ceil((W * H) / 8));
    for (let i = 0; i < w * h; i++) {
      if (!(mask[i >> 3] & (1 << (i & 7)))) continue;
      const [x, y] = project([i % w, Math.floor(i / w)], 1),
        k = y * W + x;
      mapped[k >> 3] |= 1 << (k & 7);
    }
    return mapped.toString('base64');
  });
  const rows = Array.from({ length: H + p }, () => Array(W).fill(scene.walls));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [a, b] = project([x, y], 1);
      rows[b][a] = colour(frame[y][x]);
    }
  assert.equal(exposureMask(rows, scene, p), samples[clock.elapsed % clock.period]);
  const rotated = (start) =>
    new Map(
      [...routes(original(start)).values()].map((t) => {
        const point = project(t.point);
        return [String(point), { point, route: t.route.map((q) => project(q)) }];
      }),
    );
  return [{ ...clock, samples }, scene, p, W, H, rotated, n];
}
function inspect(e, sign) {
  const input = turn(args(e), e.publicBefore.frame, sign),
    [clock, view, p, w, h, routes, remaining] = input;
  const plan = planLightTiming(...input);
  assert.ok(plan);
  const crossing = plan.legs[0].comparison;
  const goal = String(view.goal),
    direct = routes(view.actor).get(goal).route;
  const restricted = (point) =>
    String(point) === goal ? routes(point) : new Map([[goal, routes(point).get(goal)]]);
  const without = planLightTiming(clock, view, p, w, h, restricted, remaining);
  const denied = planLightTiming(...input.slice(0, -1), plan.commands - 1);
  assert.equal(denied, null);
  const route = plan.legs.flatMap((l) => l.route);
  assert.equal(overlap(input, route), null);
  assert.equal(plan.arrival, clock.elapsed + route.length * p);
  assert.deepEqual(plan.legs.at(-1).point, view.goal);
  if (crossing) {
    assert.equal(crossing.elapsed, 80);
    assert.equal(crossing.inside, true);
    assert.deepEqual(route.slice(20), direct);
    assert.deepEqual(route[19], view.actor);
    assert.notEqual(overlap(input, direct), null);
    const conflict = overlap(input, direct, crossing.elapsed);
    if (conflict) {
      assert.equal(crossing.alternative, 'interrupted');
      assert.equal(crossing.blocked, conflict.at);
      assert.equal(without, null);
    } else {
      assert.equal(crossing.alternative, 'possible');
      assert.equal(without.commands, 5);
      assert.equal(without.arrival, plan.arrival);
      assert.equal(without.legs.filter((l) => l.wait).length, 4);
    }
  }
  return {
    i: e.sequence,
    sign,
    origin: view.actor,
    target: plan.first.point,
    period: clock.period,
    arrival: plan.arrival,
    commands: plan.commands,
    substitution: crossing ?? null,
    restricted: without?.commands ?? null,
  };
}
const results = [];
for (const e of timed) {
  const rows = [0, 1, -1].map((s) => inspect(e, s));
  for (const row of rows.slice(1)) {
    for (const key of ['period', 'arrival', 'commands', 'substitution', 'restricted'])
      assert.deepEqual(row[key], rows[0][key]);
    assert.notDeepEqual(row.target, rows[0].target);
  }
  results.push(...rows);
}
console.table(
  results
    .filter((r) => r.substitution)
    .map(({ i, sign, commands, arrival, restricted, target, substitution }) => ({
      i,
      sign,
      commands,
      arrival,
      restricted,
      target,
      alternative: substitution.alternative,
    })),
);
const file = new URL('transferts.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(file, JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, JSON.parse(readFileSync(file)));
