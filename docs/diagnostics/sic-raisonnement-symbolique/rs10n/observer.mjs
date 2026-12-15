import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { inverse, shifted } from './geometrie.mjs';
assert.ok(process.env.RS_POINTS);
const view = process.env.RS_VIEW ?? 'native';
assert.ok(['native', 'mirror', 'extended'].includes(view));
if (view === 'mirror') await import('../rs10h/transferts.mjs');
else await import('../rs10g/observer.mjs');
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
const decisions = [],
  outcomes = [];
globalThis.issuedRS = (action, board, p, plan) => {
  issued(action, board, p, plan);
  if (p.kind !== 'sic_ordered_support_transfer' || decisions.at(-1)?.at === p.binding.observation_ref) return;
  decisions.push({
    at: p.binding.observation_ref,
    level: board.level,
    priority: p.priority,
    replacement: p.replacement,
    reception: p.reception,
    expanded: p.expanded,
    transfer: p.transfer,
    phase: p.phasePlan,
    refs: p.route_refs,
    intermediate: p.intermediate,
    repairs: p.repairs,
    steps: p.steps.map((s) => ({ action: s.action, choice: s.resolutionExplanation.choice })),
  });
};
globalThis.observeContact = (before, after, proposal, index, matched, vacancy, handover) =>
  outcomes.push({
    before: before.observation_ref,
    after: after.observation_ref,
    source: proposal.binding.observation_ref,
    index,
    matched,
    vacancy,
    handover,
  });
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.contacts.gz',
    gzipSync(JSON.stringify({ view, decisions, outcomes }), { level: 9 }),
    { flag: 'wx' },
  );
};
globalThis.extendView = async (games, request) => {
  let command = request;
  if (request.type === 'action' && request.actionId === 6) {
    const [x, y] = inverse(request.data.x, request.data.y);
    command = { ...request, data: { x, y } };
  }
  return shifted(await games.dispatch(command));
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const record = url.endsWith('/sic/support-transfer.ts');
    const extend = view === 'extended' && url.endsWith('/scripts/check-sic-chronological.mjs');
    if (!record && !extend) return m;
    const s = String(m.source);
    const anchor = record
      ? 'return { events: handover ? [handover] : [],'
      : 'const game=request=>games.dispatch(request);';
    assert.equal(s.split(anchor).length, 2);
    return {
      ...m,
      source: s.replace(
        anchor,
        record
          ? 'globalThis.observeContact(before,after,proposal,index,matched,vacancy,handover);' + anchor
          : 'const game=request=>globalThis.extendView(games,request);',
      ),
    };
  },
});
