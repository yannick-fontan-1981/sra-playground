import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import { startHandles } from '../../../../src/sic/handle-study.ts';
import { readHandleScene, axes, measureHandle, onGrid } from '../../../../src/sic/handle-observations.ts';
import { relation } from '../../../../src/sic/handle-transform.ts';
import { learnRole, transferRole } from '../../../../src/sic/inner-voice-role-transfer.ts';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import { adjudicate } from '../../../../src/sic/inner-voice-refutations.ts';

const { frames, records } = JSON.parse(
  gunzipSync(readFileSync(new URL('../rs10w/HDLE.observations.gz', import.meta.url))),
);
const policy = await loadHandlePolicy();
const read = (m, k) =>
  readHandleScene(
    frames[k],
    records[k].ref,
    policy,
    m.grid,
    m.goals,
    m.surfaces,
    m.marks.map((t) => t.pattern),
    m.attached,
  );
const visible = (a, t) => a.actors.some((z) => z.at === t.site);
function projection(a, x, d, t, context) {
  const subject = t.ref + '/contact/' + x.site,
    site = t.ref + '/body/' + x.body,
    input = t.actionRef;
  const appearance = { subject, shape: 'mark', port: 'contact', mark: x.pattern };
  const relations = [
    ['command', input, subject, site],
    ['role/' + relation(x, d), subject, site],
  ];
  const slots = a.marks.filter((y) => x.body === y.body && y.site !== x.site);
  if (context !== 'single') {
    const peers = slots.filter((y) => visible(a, y));
    const signature = (context === 'layout' ? slots : peers)
      .map((y) => (visible(a, y) ? 'held/' : 'free/') + (context === 'count' ? '' : relation(y, d)))
      .sort();
    relations.push(['context/' + JSON.stringify(signature), subject, site]);
  }
  return { source: t.ref, input, subject, site, appearance, relations };
}
const board = (a) =>
  JSON.stringify([
    a.active,
    a.actors.map((x) => x.at).sort((a, b) => a - b),
    a.bodies.map((x) => [x.at, x.ink]).sort((a, b) => a[0] - b[0]),
  ]);
// Before seeing the reply, let each contact and the object stay or move one step.
// Static observers and other objects are also checked against the complete reply.
function forecasts(a, x, d) {
  const peers = a.marks.filter((y) => y.body === x.body && visible(a, y) && y.site !== x.site);
  const places = [x.site, x.body, ...peers.map((y) => y.site)];
  const project = (bits) => {
    const move = (z) => ({ ...z, at: z.at + (bits[places.indexOf(z.at)] ? d : 0) });
    return { active: move({ at: a.active }).at, bodies: a.bodies.map(move), actors: a.actors.map(move) };
  };
  const options = jointAssignments(
    places.map(() => [0, 1]),
    [],
    [
      {
        id: 'grid',
        holds: (bits) => {
          const scene = project(bits),
            cells = [...scene.bodies, ...scene.actors].map((z) => z.at);
          return cells.every((n) => onGrid(a.grid, n)) && new Set(cells).size === cells.length;
        },
      },
    ],
    512,
  );
  if (options.status !== 'supported') return [];
  return options.possible.map(({ values }) => ({ model: values.join(''), values: [board(project(values))] }));
}
const contexts = ['single', 'count', 'occupied', 'layout'];
const training = [],
  evaluation = [],
  reports = {};
function summary(rows) {
  return Object.fromEntries(
    [...contexts, 'roles', 'rolesAndVacancies'].map((name, j) => [
      name,
      {
        supported: rows.filter((r) => r.offered[j] && r.observed === 'coupled').length,
        opposed: rows.filter((r) => r.offered[j] && r.observed === 'separated').map((r) => r.order),
        stationary: rows.filter((r) => r.offered[j] && r.observed === 'stationary').length,
        abstentions: rows.filter((r) => !r.offered[j]).length,
      },
    ]),
  );
}
const omitted = [];
for (const level of [...new Set(records.map((t) => t.level))]) {
  const prior = training.slice();
  const start = records.findIndex((t) => t.level === level);
  const s = startHandles(
    frames[start],
    {
      observation_ref: records[start].ref,
      level_epoch: level,
      available_action_refs: Array.from({ length: 7 }, (_, k) => 'ACTION' + (k + 1)),
    },
    policy,
  );
  if (!s) {
    omitted.push(level);
    continue;
  }
  for (let i = start; i + 1 < records.length && records[i + 1].level === level; i++) {
    const t = records[i],
      d = axes[s.commands.indexOf(t.actionRef)];
    if (!d) continue;
    const a = read(s, i);
    const marks = a?.marks.filter((x) => x.site === a.active);
    if (marks?.length !== 1) continue;
    const x = marks[0];
    const descriptions = contexts.map((context) => projection(a, x, d, t, context));
    const matches = (q, j) => prior.filter((r) => transferRole(r.proofs[j], q)).map((r) => r.order);
    const offered = descriptions.map(matches);
    // Compare a joint crew of individually attested roles with a replay of the whole configuration.
    // An absent role needs separate evidence that it could be left vacant.
    const slots = a.marks.filter((y) => x.body === y.body);
    const vacant = slots
      .filter((y) => !visible(a, y))
      .map((y) => relation(y, d))
      .sort();
    const held = slots.filter((y) => visible(a, y));
    const sources = held.map((y) => matches(projection(a, y, d, t, 'single'), 0));
    const witnessed = sources.every((s) => s.length);
    const compatibleVacancies = prior
      .filter((r) => offered[0].includes(r.order) && JSON.stringify(r.vacant) === JSON.stringify(vacant))
      .map((r) => r.order);
    offered.push(witnessed ? offered[0] : [], witnessed ? compatibleVacancies : []);
    const predictions = forecasts(a, x, d);
    const b = read(s, i + 1);
    if (!b) continue;
    const after = records[i + 1].ref;
    const observed = measureHandle(policy, a, b, t.ref, after, true);
    if (!observed) continue;
    for (const k of [i, i + 1])
      assert.equal(records[k].ref.split(':frame:').at(-1), await publicFrameHash(frames[k]));
    const trial = { source: t.ref, subject: descriptions[0].subject, input: t.actionRef };
    const verdict = adjudicate({ ...trial, predictions }, { ...trial, after, value: board(b) });
    if (level < 5 && observed.predicate === 'coupled') {
      training.push({
        order: t.order,
        vacant,
        proofs: descriptions.map((q) => ({
          rule: learnRole(t.ref, q, q.relations),
          appearance: q.appearance,
          before: t.ref,
          after,
        })),
      });
    }
    if (prior.length)
      evaluation.push({
        level,
        order: t.order,
        vacant,
        sources: sources.map((a) => a.at(-1) ?? null),
        observed: observed.predicate,
        offered: offered.map((o) => o.length),
        vector: verdict?.unique ?? null,
        possibilities: predictions.length,
      });
  }
}

const firstGap = records.find(
  (t) => t.level === 5 && t.actual.outcome?.reason === 'contact_prediction_revised',
);
const before = evaluation.find((r) => r.order === firstGap.order);
assert.equal(before.vector, '100');
assert.equal(before.observed, 'separated');
for (const level of new Set(evaluation.map((r) => r.level)))
  reports[level] = summary(evaluation.filter((r) => r.level === level));
console.log(
  JSON.stringify(
    {
      training: training.length,
      omitted,
      reports,
      contexts: [...contexts, 'roles', 'rolesAndVacancies'],
      evaluation: evaluation.filter((r) => r.level === 5),
    },
    null,
    2,
  ),
);
