// Install once in a fresh process. Keep K.4 as an independent fallback.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { reprise } from '../rs04/revision/sondes.mjs';
const arm = process.env.MAINTENANCE_ARM ?? 'complete';
assert.ok(['complete', 'direct', 'withoutRelation', 'withoutJudgment', 'unrelated'].includes(arm));
const tickets = [];
globalThis.captureMaintenanceTicket = (ticket, plan, action, level) => {
  tickets.push({
    ref: ticket.observationRef,
    i: ticket.actionIndex,
    plan: plan.id,
    family: plan.family,
    action,
    level,
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    const edit = (a, b) => {
      const s = String(r.source);
      assert.equal(s.split(a).length, 2, a);
      r.source = s.replace(a, b);
    };
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      reprise(edit);
      const mark =
        'const before=decode(first,h.shape,h), after=decode(second,h.shape,h), step=p.steps[index]!;';
      edit(
        mark,
        mark +
          '\n      if(h.relayField?.question||h.relayField?.releaseSource)globalThis.recordMaintenance({field:h.relayField,b,a,pose:after&&relayPose(after,h),prior:before&&relayPose(before,h),after,decodeCell,step});',
      );
    }
    if (url.endsWith('/rs05k3/levels.mjs')) {
      edit(
        'stamp(tickets,[ticket.observationRef',
        'globalThis.captureMaintenanceTicket(ticket,plan,action,level);stamp(tickets,[ticket.observationRef',
      );
      edit(
        'relations:runtime.inspectRelations()',
        'maintenance:globalThis.maintenanceAudit(),relations:runtime.inspectRelations()',
      );
    }
    return r;
  },
});
await import('../rs05k4/native.mjs');
const { controller } = await import('./maintenance.mjs');
const pilot = controller(arm);
const fallback = globalThis.arbitre;
globalThis.arbitre = (input) => pilot.propose(input) ?? fallback(input);
globalThis.poursuivre = pilot.resume;
globalThis.recordMaintenance = pilot.record;
globalThis.maintenanceAudit = () => ({ arm, ...pilot.log, tickets });
