import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

const report = globalThis.experimentAudit;
const orders = new Map(),
  events = [],
  arrivals = new Map(),
  routes = new Map();
globalThis.experimentAudit = () => ({
  ...report(),
  access: { events, arrivals: [...arrivals.values()], routes: [...routes.values()] },
});
globalThis.checkOrder = (select, options, read, source, chosen) => {
  const cuts = ['C21', 'C28'].map((rule) => {
    const cut = select(options, read, source, rule);
    return { rule, index: cut?.index ?? null, prerequisites: cut?.prerequisites ?? null };
  });
  orders.set(source, {
    questions: chosen.questions,
    prerequisites: chosen.prerequisites,
    index: chosen.index,
    cuts,
  });
};
globalThis.auditAccess = (before, after, proposal, index, observed) => {
  if (index) return;
  const source = before.observation_ref;
  const order = orders.get(source);
  const questions = proposal.access ?? (proposal.choice?.selectedMark ? order?.questions : undefined);
  if (!questions?.length) return;
  assert.ok(questions.every((q) => q.source === source));
  const credited = after.levels_completed > before.levels_completed;
  events.push({
    source,
    after: after.observation_ref,
    level: before.levels_completed + 1,
    kind: proposal.kind,
    input: proposal.actions[index],
    questions,
    credited,
    measured: credited ? null : observed(),
    ...(order ? { order: { index: order.index, prerequisites: order.prerequisites, cuts: order.cuts } } : {}),
  });
  if (process.env.RS_ACCESS_PATH)
    appendFileSync(process.env.RS_ACCESS_PATH, JSON.stringify(events.at(-1)) + '\n');
};
globalThis.accessArrival = (ref, questions) => {
  if (questions.length) arrivals.set(ref, { ref, questions });
};
globalThis.checkPassage = (ref, sample, cut) => {
  if (arrivals.has(ref) && sample)
    Object.assign(arrivals.get(ref), { onward: sample.onward, without: cut?.onward ?? null });
};
globalThis.checkRoute = (ref, preference, full, cut) =>
  routes.set(ref, {
    ref,
    preference,
    full: full.steps[0]?.direction,
    without: cut.steps[0]?.direction ?? null,
  });

registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.includes('/src/sic/')) return mod;
    const name = url.split('/').at(-1);
    let source = String(mod.source).replaceAll('\r', '');
    function inject(at, extra) {
      assert.equal(source.split(at).length, 2, name + ' ' + at);
      source = source.replace(at, () => at + extra);
    }
    switch (name) {
      case 'preparation-order.ts':
        inject(
          'if (!chosen) return null;',
          ' if(!without)globalThis.checkOrder(preparationOrder, options,read,source,chosen);',
        );
        break;
      case 'legend-recolor.ts':
        inject(
          'record(before, after, _command, first, second, proposal, _index, animation) {',
          'globalThis.auditAccess(before,after,proposal,_index,()=>returned(proposal,first,second));',
        );
        break;
      case 'staged-marks.ts':
        inject(
          'record(before, after, _action, first, second, proposal, _index, frames) {',
          'globalThis.auditAccess(before,after,proposal,_index,()=>!!checkStagedMarkStep(proposal,second));',
        );
        break;
      case 'paired-channels.ts':
        inject(
          'record(before, after, action, first, second, proposal, _index, frames = []) {',
          'globalThis.auditAccess(before,after,proposal,_index,()=>measureTile(second,...proposal.tile.point,proposal.state.layout.pitch).color!==proposal.state.layout.closed);',
        );
        break;
      case 'inventory-access.ts':
        inject(
          'const position = verifyInventoryReturn(local.scene, local.position, next, before, after, first, second);',
          'globalThis.auditAccess(before,after,proposal,index,()=>!!position);',
        );
        break;
      case 'observed-surfaces.ts':
        inject(
          'const questions = opportunity(source, [access], interactions);',
          'globalThis.accessArrival(source,questions);',
        );
        break;
      case 'switched-surface.ts':
        inject(
          'const sample = observedPassageContinuation(first, second, command, afterRef);',
          "globalThis.checkPassage(afterRef,sample,observedPassageContinuation(first,second,command,''));",
        );
        inject(
          'const route = planSurfaceRoute(memory, view.address, remaining, maximumCommittedActions, preference);',
          'if(preference!==null)globalThis.checkRoute(ref,preference,route,planSurfaceRoute(memory,view.address,remaining,maximumCommittedActions,null));',
        );
        break;
      default:
        return mod;
    }
    return { ...mod, source };
  },
});
