import assert from 'node:assert/strict';
import { games } from './an469-native.mjs';
import { cat } from './an670.mjs';
import { prepare, nativeProposal, play } from './an677-world.mjs';
import { bank, command } from './an662-replay.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars } from '../../../../../src/gsa/action-contrast.mjs';
import { train } from '../../../../../src/gsa/role-cues.mjs';
import { pointTrial } from './an655-point.mjs';
const alt = process.argv.includes('--replicate');
const points = unpack('AN653'),
  samples = cat(664),
  sources = read('AN678.json'),
  rows = [];
for (const { code, fold, split, episodes } of games) {
  if (split === 'development') continue;
  let entry,
    locked = false;
  for (const level of new Set(episodes.map((t) => t[2]).filter((x) => x > 1))) {
    if (locked) {
      rows.push({ code, level, fold, split, locked, tests: [], branches: {}, checks: [] });
      continue;
    }
    let ctx;
    try {
      ctx = await prepare({ code, level, entry }, alt);
    } catch (err) {
      if (level !== 2 || err.message !== 'Start at level one.') throw err;
      const prior = cat(alt ? 681 : 680).find((g) => g.code === code).branches;
      const joint = prior.hid?.trace.length ? prior.hid : (prior.transfer ?? prior.guard);
      assert.ok(joint.pass);
      entry = joint.trace.map((e) => ({ id: 6, data: e.point }));
      ctx = await prepare({ code, level, entry }, alt);
    }
    const { s, tests } = ctx;
    const branches = {},
      checks = [];
    const first = tests.find((t) => t.pass);
    const pointer = s.b.availableActionIds.includes(6),
      cache = bank(s);
    const run = (arm, drop = []) =>
      play(ctx, lessons(points, fold, drop), exemplars(samples, fold, drop), train(sources, fold, drop), arm);
    if (!first && pointer) {
      branches.transfer = await run('transfer');
      branches.guard = await run('guard');
      branches.without = await play(ctx, [], [], [], 'transfer');
      branches.hid = await nativeProposal(s);
      if (branches.transfer.pass || branches.guard.pass) {
        for (const arm of ['local', 'rare', 'reverse']) branches[arm] = await run(arm);
        for (const arm of [
          'local',
          'reactive',
          'blind',
          'wrong',
          'analogy',
          ...Array.from({ length: 7 }, (_, i) => 'fixed/' + (i + 1)),
        ]) {
          const r = await pointTrial(s, lessons(points, fold), arm);
          branches['simple-' + arm] = { pass: r.pass, trace: r.events };
        }
        for (const arm of ['transfer', 'guard']) {
          const b = branches[arm];
          if (!b.pass) continue;
          const path = b.trace.map((e) => command(s, e)),
            removed = [],
            pivotal = [];
          for (const id of new Set(b.trace.flatMap((t) => t.from)))
            if (!(await run(arm, [id])).pass) removed.push(id);
          for (let n = 0; n < path.length; n++)
            if (!(await cache.run(path.filter((_, m) => n !== m))).pass) pivotal.push(n + 1);
          checks.push({ arm, removed, pivotal });
        }
      }
    }
    for (const t of [...tests, ...Object.values(branches)]) {
      const events = t.trace ?? t.events;
      assert.ok(events.length <= 8 && events.every((e) => !e.from?.includes(fold)));
      if (!t.pass) continue;
      const replay = await cache.run(events.map((e) => command(s, e)));
      assert.ok(replay.pass);
      assert.deepEqual(
        replay.after,
        events.map((e) => e.after),
      );
    }
    rows.push({ code, level, split, fold, pointer, tests, branches, checks, entry: entry?.length });
    if (entry) {
      const policy = first ?? (branches.hid?.trace.length ? branches.hid : branches.transfer);
      if (!policy?.pass) locked = true;
      else entry.push(...(policy.events ?? policy.trace).map((e) => command(s, e)));
    }
  }
}
const id = alt ? 'AN683-levels-alt' : 'AN683-levels';
const wins = (k) => rows.filter((g) => g.branches[k]?.pass).map((t) => t.code + t.level);
publish(id + '.json', {
  digest: store(id, rows),
  levels: rows.length,
  pointer: rows.filter((g) => g.pointer).length,
  first: rows.filter((g) => g.tests.some((t) => t.pass)).length,
  transfer: wins('transfer'),
  guard: wins('guard'),
  without: wins('without'),
  hid: wins('hid'),
});
console.log(read(id + '.json'));
