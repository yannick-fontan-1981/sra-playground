// Retrospective, detached prediction of the next command. This never
// manufactures an executed fourth ticket or changes the saved run.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { observedCommandKey } from '../../../../src/sic/observed-command-frontier.ts';
import { receptionRivals, receptionFrame } from '../../../../src/sic/reception-rivals.ts';
import { bindRivals, selectionEffect } from '../../../../src/sic/inner-voice-rivals.ts';
import { learnRestoration, reuseRestoration } from '../../../../src/sic/inner-voice-reuse.ts';
const capture = JSON.parse(readFileSync(process.argv[2]));
const audit = JSON.parse(readFileSync(new URL('./cwse.json', import.meta.url)));
assert.equal(capture.trace, audit.trace);
const bounds = { models: 16, experiments: 32 };
const actions = (e) => e.actions.map((a) => 'ACTION' + a);
const results = [];
for (const row of audit.rivals.experiments) {
  const { seq, ticket, seals } = row;
  const e = capture.entries[seq - 1];
  const exp = receptionRivals(e.frame, actions(e), ticket.stamp, ticket.order - 1, bounds);
  const b = bindRivals(exp.comparison, ticket);
  assert.deepEqual(
    b.predictions.map((p) => p.sealed.digest),
    seals,
  );
  const outcome = exp.measure(e.after);
  assert.equal(outcome, row.outcome);
  const reading = {
    ticket,
    actualCommand: ticket.command,
    actualIndex: ticket.index,
    execution: 'executed',
    measuredAt: ticket.order + 1,
    guard: true,
    readable: true,
    binding: 'verified',
    outcome,
  };
  const pred = (name) => b.predictions.find((p) => p.sealed.probe.hypothesis === name);
  const rule = learnRestoration(pred('oriented-position'), reading, {
    alternative: pred('same-signature'),
    unmetBefore: exp.roles.length > 0,
  });
  assert.ok(rule);
  const next = capture.entries[seq];
  assert.deepEqual(next.frame, e.after);
  const at = 'replay/' + (seq + 1);
  const view = receptionRivals(
    next.frame,
    actions(next),
    { ...ticket.stamp, observationRef: at, revision: seq + 1, frameDigest: 'offline' },
    ticket.order + 2,
    bounds,
    true,
  );
  const frame = receptionFrame(view, at, seq, ['previous-actor-position']);
  const full = reuseRestoration(rule, frame);
  const noRule = reuseRestoration(undefined, frame);
  const noProof = reuseRestoration(rule, frame, rule.source);
  const foreign = reuseRestoration(rule, frame, 'previous-actor-position');
  assert.ok(foreign.removed && noProof.removed);
  assert.deepEqual(full.evidence, foreign.evidence);
  assert.deepEqual(noRule.commands, []);
  assert.deepEqual(noProof.commands, []);
  assert.equal(full.commands.length, 1);
  const actual = observedCommandKey({ action_ref: 'ACTION' + next.action.id, data: next.action.data ?? {} });
  const effect = selectionEffect(actual, full.commands[0], actual, false);
  assert.equal(actual, full.commands[0]);
  results.push({ seq: seq + 1, rule, actual, full, noRule, noProof, foreign, effect });
}
assert.ok(results.length);
console.log(JSON.stringify(results, null, 2));
