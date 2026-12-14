// Instrument the service in a child process. No decision, transport or
// observation is overwritten. Compare the actual dispatch with the ticket.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { receptionRivals } from '../../../../src/sic/reception-rivals.ts';
import { observedCommandKey } from '../../../../src/sic/observed-command-frontier.ts';
import { bindRivals, reviewRivals } from '../../../../src/sic/inner-voice-rivals.ts';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const audit = { released: 0, consumed: 0, questions: 0, experiments: [] };
  let current, experiment, bound, actual;
  const stamp = (session, level, revision, observationRef, frameDigest) => ({
    session,
    episodeNonce: session + '/' + level,
    revision,
    observationRef,
    frameDigest,
  });
  const ticketOf = (t, input) => ({
    id: t.id,
    stamp: stamp(t.sessionId, t.level, t.decisionRevision, t.observationRef, t.frameHash),
    order: 3 * audit.released + 1,
    index: t.actionIndex,
    planDigest: t.nativeExecutionDigest,
    command: observedCommandKey(input),
  });
  globalThis.tryQuestions = (publicView, session, revision, ref) => {
    assert.ok(!current);
    audit.released++;
    experiment = receptionRivals(
      publicView.frame_rows,
      publicView.available_action_refs,
      stamp(session, publicView.level, revision, ref, publicView.frame_hash),
      3 * audit.released,
      { models: 16, experiments: 32 },
    );
    if (experiment) audit.questions++;
  };
  globalThis.bindQuestions = (t, input) => {
    current = ticketOf(t, input);
    if (experiment) bound = bindRivals(experiment.comparison, current);
  };
  globalThis.auditDispatch = (a) => {
    assert.ok(current && !actual);
    actual = observedCommandKey({ action_ref: 'ACTION' + a.id, data: a.data ?? {} });
    assert.equal(actual, current.command);
  };
  globalThis.closeQuestions = (pending, o, seq) => {
    const ticket = ticketOf(pending.ticket, pending.command);
    assert.deepEqual(ticket, current);
    assert.equal(actual, ticket.command);
    audit.consumed++;
    if (bound) {
      const same = o.level === pending.ticket.level && o.levels_completed === pending.ticket.levelsCompleted;
      const outcome = same ? experiment.measure(o.frame_rows) : undefined;
      const review = reviewRivals(bound, {
        ticket,
        actualCommand: actual,
        actualIndex: pending.ticket.actionIndex,
        measuredAt: ticket.order + 1,
        readable: outcome !== undefined,
        outcome,
        binding: 'verified',
        guard: same,
        execution: 'executed',
      });
      audit.experiments.push({
        seq,
        ticket,
        preferred: experiment.comparison.preferred,
        seals: bound.predictions.map((p) => p.sealed.digest),
        outcome,
        review,
      });
    }
    current = experiment = bound = actual = undefined;
  };
  globalThis.rivalAudit = () => {
    assert.equal(audit.released, audit.consumed);
    return audit;
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      function edit(token, sub) {
        const s = String(r.source);
        assert.equal(s.split(token).length, 2, token);
        r.source = s.replace(token, sub);
      }
      if (url.endsWith('/runtime/v6-agent-service.ts')) {
        edit(
          'ticket = freeze({',
          'globalThis.tryQuestions(this.current,this.sessionId,decisionRevision,authorization.observation_ref);ticket = freeze({',
        );
        edit(
          'this.pending = { ticket, command:',
          'globalThis.bindQuestions(ticket,yielded.command);this.pending = { ticket, command:',
        );
        edit(
          'this.usedTickets.add(operation.ticketId);',
          'globalThis.closeQuestions(pending,observation,operation.sequence);this.usedTickets.add(operation.ticketId);',
        );
      }
      if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
        edit('const previous=board;', 'globalThis.auditDispatch(action);const previous=board;');
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {rivals:globalThis.rivalAudit(),code,target,mode,parallelWorkers,recoveries,',
        );
      }
      return r;
    },
  });
}
