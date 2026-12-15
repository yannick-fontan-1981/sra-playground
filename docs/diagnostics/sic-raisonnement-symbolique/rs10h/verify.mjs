import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { compareSupport } from '../../../../src/sic/inner-voice-release.ts';
import { planPressureCircuit } from '../../../../src/sic/pressure-group-transfer.ts';
import { sourceRevision } from '../rs10g/controle.mjs';
const raw = (n) => readFileSync(new URL(n, import.meta.url)),
  read = (n) => JSON.parse(gunzipSync(raw(n + '.json.gz')));
const prior = read('avant'),
  records = read('temoins'),
  summary = JSON.parse(raw('parcours.json'));
const old = prior.control.information;
assert.equal(old.value.common.cost, 0);
assert.equal(prior.order, 120);
const decision = planPressureCircuit(prior.memory, prior.circuit, prior.source, prior.rows, 16);
assert.equal(decision.choice.pressure.kind, 'exit');
assert.deepEqual(decision.choice.pressure.information.value, records[0].cases[0].original.value);
assert.equal(decision.choice.pressure.information.value.common.cost, 30);
const noExit = planPressureCircuit(
  prior.memory,
  { ...prior.circuit, goals: [] },
  prior.source,
  prior.rows,
  16,
);
assert.match(noExit.id, /contrast/);
assert.ok(!noExit.choice.pressure.information);
assert.equal(
  planPressureCircuit(
    prior.memory,
    {
      ...prior.circuit,
      checks: [...prior.circuit.checks, { ref: 'other', gate: 'open', active: [], held: [] }],
    },
    prior.source,
    prior.rows,
    16,
  ),
  null,
);
assert.deepEqual(
  records.map((r) => r.mode),
  ['ordinary', 'C25', 'mirror', 'transpose'],
);
let removed = 0;
for (const [i, a] of records.entries()) {
  const s = summary[i],
    masked = a.mode === 'C25';
  assert.equal(a.mode, s.mode);
  assert.equal(s.revision, 'fd436a37591815daec0de3740527845285fdb818');
  assert.equal(a.tickets.length + s.undo, s.actions);
  assert.equal(a.returned.length, s.undo);
  assert.deepEqual(
    s.levels.map((l) => l.actions),
    [a.mode === 'transpose' ? 77 : 73, masked ? 85 : 61],
  );
  assert.equal(
    s.levels.reduce((n, l) => n + l.actions, 0),
    s.actions,
  );
  assert.deepEqual(s.roles, [43, 16, 2]);
  assert.equal(a.origin.role, 'pull');
  assert.ok(a.origin.roleRefs.every((ref) => a.tickets.some((t) => t.ref === ref && t.level === 1)));
  const first = a.cases[0];
  const { input } = first;
  const selection = a.tickets.findIndex((t) => t.ref === input.route.source);
  assert.equal(s.first, selection + 1);
  assert.deepEqual(first.original.window.uses, [3, 4, 12, 13]);
  assert.equal(first.original.window.firstGap, null);
  assert.equal(first.original.window.through, 13);
  assert.equal(first.original.reason, 'preserved');
  for (const test of a.cases) {
    assert.deepEqual(compareSupport(test.input), test.original);
    const local = structuredClone(test.input);
    if (masked)
      local.release.question.evidence = local.release.question.evidence.filter(
        (f) => f.terms[0] !== 'indiceLien',
      );
    assert.deepEqual(compareSupport(local) ?? null, test.actual);
  }
  for (const cut of a.cuts) {
    const local = structuredClone(input);
    const q = cut.target === 'release' ? local.release.question : local.dependencies[Number(cut.target)];
    assert.equal(q.id, cut.rule);
    assert.equal(q.evidence[cut.i].source, cut.source);
    q.evidence.splice(cut.i, 1);
    assert.equal(cut.preserved, false);
    assert.equal(compareSupport(local), undefined);
    removed++;
  }
  for (const [j, t] of a.tickets.entries()) {
    const n = sourceRevision(t.ref);
    assert.ok(t.digest);
    assert.ok(t.index >= 0 && t.index < 16);
    assert.equal(t.start + t.index, n);
    if (j && a.tickets[j - 1].after !== t.ref)
      assert.ok(
        a.returned.some(
          (r) => r.order === n - 1 && r.observed === a.tickets[j - 1].after && r.restored === t.ref,
        ),
      );
  }
  for (const phase of a.phases) {
    const t = a.tickets.find((t) => t.ref === phase.at);
    assert.equal(t.index, phase.index);
    assert.equal(t.after, phase.after);
    assert.ok(
      phase.proof.every((ref) =>
        a.tickets.some((r) => r.ref === ref && sourceRevision(ref) <= phase.revision - phase.index),
      ),
    );
    assert.equal(phase.command, t.action);
  }
  const contacts = a.phases.filter((p) => p.phase === 'intervention');
  assert.equal(contacts.length, masked ? 3 : 2);
  assert.deepEqual(
    contacts.slice(0, 2).map((p) => p.rules),
    [['C08'], ['C08']],
  );
  assert.deepEqual(
    contacts.map((p) => p.revision),
    s.interventions.map((x) => x.order),
  );
  assert.ok(contacts.every((p) => p.matched));
  const plan = a.tickets.slice(selection, selection + first.original.projection.actions.length);
  if (masked) {
    assert.deepEqual(
      a.tickets.slice(0, selection).map((t) => [t.ref, t.action, t.click]),
      records[0].tickets.slice(0, selection).map((t) => [t.ref, t.action, t.click]),
    );
    assert.equal(a.tickets[selection].ref, records[0].tickets[selection].ref);
    assert.notEqual(plan[0].action, records[0].tickets[selection].action);
    assert.equal(contacts[2].index, 13);
    assert.deepEqual(contacts[2].rules, ['C08', 'C25', 'C13']);
    assert.match(plan.at(-1).reason, /closed_verified/);
    const [undo] = a.returned;
    assert.equal(undo.order, 135);
    assert.equal(undo.prior, plan.at(-1).ref);
    assert.equal(undo.observed, plan.at(-1).after);
    assert.notEqual(undo.prior, undo.restored);
    assert.equal(undo.prior.split(':frame:')[1], undo.restored.split(':frame:')[1]);
    assert.ok(undo.evidence.includes(undo.observed) && undo.evidence.includes(undo.restored));
    assert.match(undo.kind, /exit/);
  } else {
    assert.equal(plan.length, 15);
    assert.deepEqual(
      plan.map((t) => t.action),
      first.original.projection.actions.map((n) => (n.startsWith('select/') ? 'ACTION6' : n)),
    );
    for (const t of plan) assert.deepEqual(t.tiles.slice(0, -1), plan[0].tiles.slice(0, -1));
    assert.deepEqual(
      plan.flatMap((t, i) => (t.tiles.at(-1) === plan[0].tiles.at(-1) ? [] : [i + 1])),
      [4, 13],
    );
    assert.equal(a.phases.filter((p) => p.question.startsWith('preserve/')).length, 6);
    assert.ok(
      a.phases.filter((p) => p.question.startsWith('preserve/')).every((p) => p.phase === 'preparation'),
    );
  }
}
console.log({
  cases: records.length,
  removed,
  commands: summary.map((r) => r.actions),
  chargedUndo: summary[1].undo,
});
