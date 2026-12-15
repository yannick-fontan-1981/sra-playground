import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { loadRun, read, save } from './cadres.mjs';
import { explainHandover, handoverObserved } from '../../../../src/sic/inner-voice-passage.ts';
import { assessMaintenance } from '../../../../src/sic/inner-voice-maintenance.ts';
const phases = read('avant');
if (process.argv[2]) {
  const root = process.argv[2];
  const { summary, records, tickets, executed, actions, starts } = loadRun(join(root, 'joint'));
  const events = (folder) =>
    readFileSync(join(root, folder, 'SS11.actions'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const prefix = [
    ['frozen', 180],
    ['active', 214],
    ['controle', 247],
  ];
  for (const [folder, length] of prefix)
    assert.deepEqual(tickets.slice(0, length), events(folder).slice(0, length));
  assert.deepEqual(
    actions.slice(0, 258).map((t) => t.ref),
    executed.slice(0, 258).map((t) => t.b.observation_ref),
  );
  const proof = records.find((t) => t.kind === 'reason' && t.ref === actions[180].ref).reason;
  const updates = records.filter((t) => t.kind === 'maintenance' && t.ref.includes(':epoch:7:'));
  assert.equal(updates.length, 38);
  const final = updates.at(-1).reason;
  const stamps = [final.opening, final.handover.ref, final.contact.ref, final.release.after];
  const returns = updates
    .filter((t) => stamps.includes(t.ref))
    .map((t) => ({
      ref: t.ref,
      pose: t.actual,
      outputs: t.outputs.map((g) => g?.open ?? null),
      revealed: t.revealed?.gate,
    }));
  const refs = [...new Set(actions.slice(180, 258).flatMap((t) => t.refs))];
  for (const ref of refs)
    assert.ok(
      actions.slice(0, 258).some((t) => t.ref === ref),
      ref,
    );
  const commands = tickets.slice(180, 258).map((t, i) => {
    const at = actions[180 + i];
    assert.ok(at.refs.every((ref) => actions.findIndex((a) => a.ref === ref) <= 180 + i));
    return {
      n: 181 + i,
      at: t.ref,
      index: t.index,
      id: t.action,
      decision: t.declared,
      questions: t.questions,
      ...(t.index ? {} : { refs: at.refs.map((s) => refs.indexOf(s)) }),
      after: executed[180 + i].a.observation_ref,
    };
  });
  const readout = starts.find((t) => t.o.level_epoch === 8).o;
  save('passages', {
    summary,
    prefix,
    proof,
    final,
    returns,
    refs,
    commands,
    entry: readout.observation_ref,
    count: readout.levels_completed,
  });
  const archived = JSON.parse(readFileSync(join(root, '..', '09C', 'active', 'SS15-active.json')));
  const prior = readFileSync(join(root, '..', '09C', 'active', 'SS15.actions.passage'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  const i = prior.findIndex((t) => t.kind === 'guard' && t.step.passage?.handover?.length);
  const g = prior[i],
    pre = prior[i - 1],
    post = prior[i + 1];
  assert.ok(g.admitted && g.ref === pre.o.observation_ref && g.ref === post.b.observation_ref);
  const slots = g.step.passage.handover.map((t) => t.site);
  function pick(study) {
    const group = study.gates.find((g) => g.group?.sites.some((p) => slots.includes(p)));
    return { pose: study.position.state, cell: group.cell, open: group.group.open };
  }
  const a = updates.find((t) => t.ref === final.handover.ref);
  save('substitution', [
    {
      code: archived.code,
      revision: archived.revision,
      at: g.ref,
      after: post.a.observation_ref,
      actor: g.step.actor,
      input: g.step.input,
      sites: slots,
      prior: pick(pre.study),
      actual: pick(post.study),
      expected: g.step.passage.handover,
    },
    {
      code: 'SS11',
      revision: summary.revision,
      at: executed.find((t) => t.a.observation_ref === a.ref).b.observation_ref,
      after: a.ref,
      actor: a.step.actor,
      input: a.step.action,
      sites: [final.use.control],
      prior: { pose: a.step.before, open: updates[updates.indexOf(a) - 1].outputs.every((g) => g?.open) },
      actual: { pose: a.actual, open: a.outputs.every((g) => g?.open) },
      expected: [{ site: final.use.control, actor: final.use.holder, from: final.use.substitute }],
    },
  ]);
}

const { summary, prefix, proof, final, returns, refs, commands, entry, count } = read('passages');
assert.equal(count, 7);
assert.equal(summary.credit, 7);
assert.equal(commands.length, 78);
assert.deepEqual(
  summary.levels.slice(0, 7).map((l) => [l.actions, l.undo, l.reset, l.won]),
  [63, 29, 17, 31, 40, 34, 44].map((a) => [a, 0, 0, true]),
);
assert.equal(commands.at(-1).after, entry);
assert.equal(commands[0].id.id, 5);
assert.equal(commands[0].at, proof.source);
assert.deepEqual(new Set(commands[0].questions), new Set(proof.rules));
assert.deepEqual(new Set(commands[34].questions), new Set(final.rules));
assert.deepEqual(new Set(commands[67].questions), new Set(['C25', 'C27', 'C28']));
let references = [];
for (const [i, t] of commands.entries()) {
  if (!t.index) references = t.refs.map((k) => refs[k]);
  else assert.equal(commands[i - 1].index, t.index - 1);
  assert.ok(t.index < 16);
  if (i) assert.equal(commands[i - 1].after, t.at);
  const indexes = references.map((s) => +s.split(':revision:')[1].split(':')[0]);
  for (const revision of [2, 3, 4, 13, 14, 37, 121, 149, i >= 34 ? 214 : 180, i >= 34 ? 215 : 181])
    assert.ok(indexes.includes(revision), 'ticket ' + t.n + ', missing ' + revision);
  if (i >= 67)
    for (const ref of [final.opening, final.handover.ref, final.contact.ref])
      assert.ok(references.includes(ref));
}
assert.equal(returns.length, 4);
assert.deepEqual(
  returns.map((t) => t.outputs),
  [
    [true, true],
    [true, true],
    [true, true],
    [false, false, true],
  ],
);
assert.equal(final.handover.result, true);
assert.equal(final.contact.result, 'support');
assert.equal(final.release.result, 'confirmed');
assert.equal(assessMaintenance(final.reading).decision, 'release');
for (const source of [final.opening, final.handover.ref, final.contact.ref]) {
  assert.equal(assessMaintenance(final.reading, { source }).decision, 'unresolved');
}
for (const t of read('substitution')) {
  const step = { actor: t.actor, action: t.input, before: t.prior.pose, after: t.actual.pose, projected: [] };
  const changes = explainHandover(t.at, t.sites, step);
  assert.deepEqual(changes, t.expected);
  assert.ok(t.prior.open && t.actual.open && handoverObserved(changes, t.actual.pose));
  assert.equal(handoverObserved(changes, t.prior.pose), false);
  assert.deepEqual(explainHandover(t.at, t.sites, { ...step, after: t.prior.pose }), []);
}
console.log(
  'SS11',
  phases.map((r) => r.credit),
  summary.credit,
  'sources',
  refs.length,
  'tickets',
  commands.length,
  'fenêtres',
  commands.filter((t) => !t.index).length,
);
