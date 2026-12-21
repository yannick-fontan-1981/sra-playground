import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { replays } from './an289-receipts.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { describeMotion } from '../../../../../src/gsa/motion-memory.mjs';
import { scenes } from '../../../../../src/gsa/world-families.mjs';
import { sensors, motionCondition } from '../../../../../src/gsa/world-sensors.mjs';
import { questionFor } from '../../../../../src/gsa/world-contrast.mjs';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { probe } from './an144-probe.mjs';
import previous from './AN291.json' with { type: 'json' };
import trials from './AN294.json' with { type: 'json' };
import native from './AN228c.json' with { type: 'json' };
const file = (n) => new URL(n, import.meta.url);
const save = process.argv.includes('--write');
const games = [],
  questions = [],
  episodes = [],
  special = {},
  coherences = {};
const inc = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const point = (x) => (x?.startsWith('obj/') ? x.slice(4).split(',').map(Number) : null);
function locate(tree, point) {
  if (!point) return;
  const hits = [...tree.unique.values()].filter((p) =>
    p.mask.some(([x, y]) => x + p.bbox[0] === point[0] && y + p.bbox[1] === point[1]),
  );
  return hits.length === 1 ? hits[0].id : undefined;
}
const board = ([frame, , level, levelsCompleted, state, availableActionIds]) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});
for await (const { code, packets, effects, fold, programs } of replays(true)) {
  const counts = { code, fold, steps: 0, questions: 0, known: 0 };
  const digest = createHash('sha256');
  let tree;
  for (const [i, [, command, ticket, , from]] of effects.entries()) {
    counts.steps++;
    const before = packets[i],
      [rows, , level, credit] = before;
    tree ??= new MotionTree(rows);
    const p = tree.forecast(command);
    digest.update(JSON.stringify([ticket, from, p]));
    const prepared = p.questions.map((q) => describeMotion(tree, q, p.at));
    const { plan, verdict } = programs[i];
    assert.equal(ticket, programs[i].ticket);
    const pending = [];
    for (const job of plan) {
      const request = questionFor(job),
        k = job.id;
      const row = (coherences[k] ??= {
        families: request.alternatives,
        trigger: 0,
        issued: 0,
        judged: 0,
        conflicting: 0,
        modes: {},
      });
      row.trigger++;
      inc(row.modes, request.mode);
      if (job.issued) {
        row.issued++;
        const x = verdict[k];
        if (Boolean(x.support) !== Boolean(x.against)) row.judged++;
        else if (x.support && x.against) row.conflicting++;
      }
      if (k === 'C18' && job.issued)
        pending.push([locate(tree, point(job.probe[1])), locate(tree, point(job.predict[0][1]))]);
      if (k === 'C12' || k === 'C25') {
        const o = (special[k] ??= {});
        if (k === 'C12') {
          if ((await publicFrameHash(rows)) !== job.probe[1]) inc(o, 'wrongPhase');
          else if (packets[i + 1][2] !== level) inc(o, 'transition');
          else
            inc(
              o,
              (await publicFrameHash(packets[i + 1][0])) === job.predict[0][1]
                ? 'phaseDuringAction'
                : 'differentDuringAction',
            );
        } else {
          const check = await probe(job, board(before), command);
          if (!check || packets[i + 1][2] !== level) inc(o, 'unbound');
          else {
            const after = board(packets[i + 1]);
            const r = await check.compare(after, after);
            inc(
              o,
              r.selection[0] == null
                ? 'unreadable'
                : r.selection[0] === r.initial
                  ? 'maintained'
                  : 'changedDuringAction',
            );
          }
        }
      }
    }
    const [after, , next, won, state] = packets[i + 1];
    if (level !== next || credit !== won || state !== 'NOT_FINISHED') {
      tree = undefined;
      continue;
    }
    const result = tree.observe(after);
    for (const [a, b] of pending) {
      const u = tree.unique.get(a)?.step,
        v = tree.unique.get(b)?.step;
      inc(
        (special.C18 ??= {}),
        !u || !v || a === b
          ? 'unresolved'
          : !u.some(Boolean)
            ? 'noPerturbation'
            : u.every((z, j) => z === -v[j])
              ? 'opposite'
              : 'other',
      );
    }
    result.questions.forEach((q, j) => {
      counts.questions++;
      counts.known += +!!q.actual.b;
      questions.push(q);
      episodes.push({
        code,
        fold,
        id: [code, ticket, q.a, q.b].join('/'),
        ...prepared[j],
        actual: q.actual.b,
      });
    });
  }
  counts.digest = digest.digest('hex');
  games.push(counts);
}
const prior = readFileSync(file('AN291-games.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
assert.deepEqual(
  games.map((g) => g.digest),
  prior.map((l) => l.split(',').at(-1)),
);
assert.equal(episodes.length, previous.total.questions);
for (const r of native.agenda.coverage) assert.equal(coherences[r.id].trigger, r.trigger);
const families = Object.fromEntries(
  Object.values(scenes).map((s) => [
    s.id,
    {
      sensor: sensors[s.id][0],
      missing: sensors[s.id][1],
      question: s.question,
      links: s.links,
      rival: s.rival,
      opportunities: s.links.reduce((n, k) => n + coherences[k].trigger, 0),
      historicalVerdicts: s.links.reduce((n, k) => n + coherences[k].judged, 0),
    },
  ]),
);
const scope = {
  identity: previous.total.matched,
  assembly: episodes.length,
  container: previous.total.containers,
  condition: motionCondition(questions),
  cause: trials.counts,
  passive: special,
};
const summary = JSON.stringify({ families, coherences, scope, games }, null, 2) + '\n';
const log = JSON.stringify(episodes);
if (save) {
  writeFileSync(file('AN297.json'), summary);
  writeFileSync(file('AN297-episodes.gz'), gzipSync(log));
}
assert.equal(readFileSync(file('AN297.json'), 'utf8').replaceAll('\r\n', '\n'), summary);
assert.equal(gunzipSync(readFileSync(file('AN297-episodes.gz'))).toString(), log);
console.log(scope);
