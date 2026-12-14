// Independent observer of the held resource, upstream of the native guard.
// Neither the selected action nor the intended role is an input to read().
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { assessMaintenance, verifyRelease } from '../../../../src/sic/inner-voice-maintenance.ts';
function read(view) {
  const { at, reached, dependency, takeover, held, risks } = view;
  const facts = {
    at,
    condition: 'retention',
    resource: 'carrier',
    replacement: 'receiver',
    dependency,
    takeover,
    observed: held,
    alternatives: [
      { id: 'deposit', compatible: true, preserves: reached, enables: reached },
      ...risks.map((risk, i) => ({ id: 'unsafe-' + i, compatible: risk, preserves: false, enables: false })),
    ],
  };
  const forecast = assessMaintenance(facts);
  return {
    forecast,
    direct: reached ? 'release' : 'keep',
    noRelation: assessMaintenance(facts, { source: dependency }).decision,
    noJudgment: assessMaintenance(facts, { judgment: false }).decision,
  };
}
if (process.env.SIC_REPLAY_CHILD === '1') {
  const pending = new Map(),
    rows = [],
    tickets = new Map();
  let last,
    issued = 0,
    consumed = 0;
  globalThis.transportBefore = (obs, g, m, actor) => {
    const at = obs.observation_ref;
    if (!g && !m) return;
    const held = g ? g.at.held !== null : !!m.held;
    if (!held) return;
    const model = g ? g.ferry.model : m.model;
    const reached = g ? g.at.bank === 1 : actor[0] === model.crossing.to;
    const takeover = g ? g.transportEvidence?.pickup : m.refs.at(-1);
    const risks = g
      ? g.hazards.map(
          (pair) =>
            pair.includes(g.at.held) && pair.some((i) => i !== g.at.held && g.at.banks[i] === g.at.bank),
        )
      : [];
    const dependency = model.evidence.find((x) => x !== takeover);
    const assessment = read({
      at,
      held,
      reached,
      dependency: dependency ?? '',
      takeover: takeover ?? '',
      risks,
    });
    pending.set(at, { level: obs.level_epoch, at, kind: g ? 'guarded' : 'sequential', ...assessment });
  };
  globalThis.transportTicket = (ticket, command) => {
    tickets.set(ticket.observationRef, {
      issued: ++issued,
      ref: ticket.observationRef,
      index: ticket.actionIndex,
      digest: ticket.nativeExecutionDigest,
      command: command.action_ref,
      pre: pending.has(ticket.observationRef),
    });
  };
  globalThis.transportDone = () => consumed++;
  globalThis.transportAfter = (before, after, command, role, check) => {
    const prior = pending.get(before.observation_ref);
    const ticket = tickets.get(before.observation_ref);
    if (
      (role === 'take' && last && last.level === before.level_epoch && check?.reason?.includes('pickup')) ||
      (role === 'take' &&
        last &&
        last.level === before.level_epoch &&
        check?.reason === 'object_left_source_and_is_bound_to_the_carrier')
    ) {
      last.nextPickup = after.observation_ref;
      last = undefined;
    }
    if (!prior) return;
    pending.delete(before.observation_ref);
    const credit = after.levels_completed > before.levels_completed;
    const actual = role === 'release' ? 'release' : 'keep';
    const ret = check?.reason,
      ok = ret === 'release_in_matching_berth_observed' || ret === 'object_preserved_in_its_receiver';
    const result =
      actual === 'release' && !credit
        ? verifyRelease(
            prior.forecast,
            after.observation_ref,
            ok ? true : ret?.includes('reset') ? false : null,
            ok ? true : null,
          )
        : undefined;
    const row = { ...prior, role, actual, credit, ret, result, ticket, command: command.action_ref };
    rows.push(row);
    if (ok) last = row;
  };
  globalThis.transportAudit = () => ({ issued, consumed, rows });
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      function patch(token, body) {
        const s = String(r.source);
        assert.equal(s.split(token).length, 2, token);
        r.source = s.replace(token, body);
      }
      if (url.endsWith('/sic/carry-to-frame.ts')) {
        const before = 'before(proposal, index, packet, observation) {';
        patch(
          before,
          before +
            '\n globalThis.transportBefore(observation,isGuarded(proposal)?guardedAt(proposal,index,observation):null,proposal.deliveries,proposal.actor);',
        );
        const record = 'record(before, after, command, first, second, proposal, index, frames) {';
        patch(
          record,
          record +
            `
    if(isGuarded(proposal)||isMulti(proposal)){
     const g=isGuarded(proposal)?guardedAt(proposal,index,before):null;
     const leg=g?.plan[0];
     const v=after.levels_completed>before.levels_completed?null:g&&leg?
        observeGuardedFerry(g,leg,after,second,frames??[]):proposal.transfer?assessDelivery(proposal.deliveries,proposal.transfer,after,first,second,proposal.actor):null;
     globalThis.transportAfter(before,after,command,leg?.role??proposal.transfer?.phase,v);
    }`,
        );
      }
      if (url.endsWith('/runtime/v6-agent-service.ts')) {
        patch(
          'this.pending = { ticket, command:',
          'globalThis.transportTicket(ticket,yielded.command);this.pending = { ticket, command:',
        );
        patch(
          'this.usedTickets.add(operation.ticketId);',
          'globalThis.transportDone();this.usedTickets.add(operation.ticketId);',
        );
      }
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        patch(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {transport:globalThis.transportAudit(),code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
}
