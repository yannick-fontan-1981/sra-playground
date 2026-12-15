import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

const events = [],
  report = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...report(), resources: events });
globalThis.recordResource = (before, after, p, index, read) => {
  const source = p.binding.observation_ref;
  const questions = p.resources;
  assert.ok(questions.every((q) => q.source === source));
  const event = {
    source,
    ref: before.observation_ref,
    after: after.observation_ref,
    index,
    action: p.actions[index],
    kind: p.kind,
    questions,
    credited: after.levels_completed > before.levels_completed,
    ...read,
  };
  events.push(event);
  if (process.env.RS_RESOURCE_PATH)
    appendFileSync(process.env.RS_RESOURCE_PATH, JSON.stringify(event) + '\n');
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.includes('/src/sic/')) return mod;
    const name = url.split('/').at(-1);
    let source = String(mod.source).replaceAll('\r', '');
    function add(at, body) {
      assert.equal(source.split(at).length, 2, name);
      source = source.replace(at, () => at + body);
    }
    switch (name) {
      case 'support-transfer.ts':
        add(
          'await observeCompletedStack(proposal, index, before, after, rows, frames ?? []) : undefined;',
          `
 if(index===1){
 const config=completion?.resolutionObservation?.configuration??(before.level_epoch===after.level_epoch?(await measureOrderedSupportScene(rows))?.configuration:null);
 globalThis.recordResource(before,after,proposal,index,{stacks:proposal.scene.configuration,from:proposal.transfer.source,to:proposal.transfer.destination,config:config??null});
 }`,
        );
        break;
      case 'slot-transfer.ts':
        add(
          'record(before, after, _command, first, second, proposal) {',
          `
 const l=proposal.local.layout;
 globalThis.recordResource(before,after,proposal,0,{values:'portable' in l?l.tokens.map(t=>t.value):l.hues,targets:l.targets,stage:proposal.move.stage,
 token:proposal.move.choiceFacts.source,slot:proposal.move.choiceFacts.slot,prior:readState(first,l),returned:before.level_epoch===after.level_epoch?readState(second,l):null});`,
        );
        break;
      case 'ordered-replenishment.ts':
        add(
          'record(before, after, command, _first, second, proposal, _index, frames) {',
          `
 const b=measureOrderedRecruitment(_first,proposal.order),a=before.level_epoch===after.level_epoch?measureOrderedRecruitment(second,proposal.order):null;
 globalThis.recordResource(before,after,proposal,0,{prior:orderedRecruitmentSummary(b),controls:b.buttons.map(x=>'ACTION6/'+x.point.join(',')),returned:a?orderedRecruitmentSummary(a):null});`,
        );
        break;
      default:
        return mod;
    }
    return { ...mod, source };
  },
});
