import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const log = (kind, data) =>
  appendFileSync(process.env.RS_PROGRESS + '.pairs', JSON.stringify({ kind, ...data }) + '\n');
globalThis.inspectChoice = (ticket, proposal) => {
  const follow = proposal?.discoveryFollowUp;
  const choice = follow?.choice.pressure;
  const ref = ticket.observationRef;
  if (choice && !ticket.actionIndex) log('circuit', { ref, choice, checks: follow.circuit?.checks });
  const motion = proposal?.steps?.[ticket.actionIndex]?.motion;
  if (motion?.pressure || motion?.trial)
    log('motion', { ref, pressure: motion.pressure, trial: motion.trial });
};
globalThis.inspectReturn = (before, after, test, pending) =>
  log('return', {
    before,
    after,
    test,
    groups: pending.map((p) => ({
      cell: p.gate.cell,
      sites: p.revised.sites,
      samples: p.revised.samples,
      live: p.revised.live.map((r) => r.id),
    })),
  });
const records = new Set();
globalThis.inspectPair = (effect, roles, samples, status, required) => {
  const key = JSON.stringify([effect, roles, samples.at(-1)?.ref, status, required]);
  if (records.has(key)) return;
  records.add(key);
  log('judgment', { effect, roles, samples, status, required });
};
registerHooks({
  load(url, context, next) {
    const mod = next(url, context);
    if (
      !['/rs05k3/levels.mjs', '/sic/inner-voice-joint-condition.ts', '/sic/motion-transfer.ts'].some((t) =>
        url.endsWith(t),
      )
    )
      return mod;
    let source = String(mod.source).replaceAll('\r', '');
    function edit(tag, body) {
      assert.equal(source.split(tag).length, 2, tag);
      source = source.replace(tag, body);
    }
    if (url.endsWith('/levels.mjs')) {
      edit(
        'const target=board.levelCount;',
        'const target=Number(process.env.RS_THROUGH);assert.ok(target>0 && target<=board.levelCount);',
      );
      const tag = 'stamp(tickets,[ticket.observationRef,';
      edit(tag, 'globalThis.inspectChoice(ticket,s.proposal);' + tag);
    } else if (url.endsWith('/motion-transfer.ts')) {
      const tag = 'for (const { gate, revised } of pending) {';
      edit(tag, 'globalThis.inspectReturn(m.latest,after,test,pending);' + tag);
    } else {
      const tag = 'return { status, required, counter, schema:';
      edit(tag, 'globalThis.inspectPair(effect,roles,samples,status,required);' + tag);
    }
    return { ...mod, source };
  },
});
