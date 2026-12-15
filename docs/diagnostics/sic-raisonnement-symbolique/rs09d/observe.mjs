import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const path = process.env.RS_PROGRESS + '.field';
const starts = new Set();
globalThis.field9d = (kind, value) => {
  if (kind === 'start') {
    const level = value.o.level_epoch;
    if (starts.has(level)) return;
    starts.add(level);
  }
  appendFileSync(
    path,
    JSON.stringify({ kind, ...value }, (_, v) =>
      v instanceof Map ? [...v] : v instanceof Set ? [...v] : v,
    ) + '\n',
  );
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts') && !url.endsWith('/rs05k3/levels.mjs'))
      return mod;
    let s = String(mod.source).replaceAll('\r', '');
    const before = (key, expr) => {
      assert.equal(s.split(key).length, 2, key);
      s = s.replace(key, expr + '\n' + key);
    };
    if (url.endsWith('/rs05k3/levels.mjs')) {
      before(
        'stamp(tickets,[ticket.observationRef,',
        "globalThis.field9d('action',{ref:ticket.observationRef,index:ticket.actionIndex,action,plan,rows:board.frame,available:board.availableActionIds,refs:s.proposal?.route_refs});",
      );
      before('measure(l,type);', "globalThis.field9d('control',{l,type,ref:ticket?.observationRef});");
    } else {
      before('if (h.epoch!==o.level_epoch) h=', "globalThis.field9d('start',{o,rows,h,remaining});");
      before(
        'const planned=linked??preparedAccess',
        "if(linked)globalThis.field9d('reason',{ref:o.observation_ref,reason:h.relayField.requirements,pose:relayPose(scene,h),linked});",
      );
      before(
        s.includes('const interrupted=maintenance?.watch?')
          ? 'const interrupted=maintenance?.watch?'
          : "if(relayAgreement(after,h,step.relay.after,policy,'after',step.relay)&&!maintenance?.release?.reopen){",
        "if(maintenance)globalThis.field9d('maintenance',{ref:a.observation_ref,reason:maintenance,actual,step:step.relay,outputs:h.relayField.gates.map(g=>after.tiles.get(decodeCell(g.cell))?.gate),revealed:after.tiles.get(decodeCell(maintenance.use.boundary))});",
      );
      before(
        'if(h.relayField?.requirements)delete h.relayField;',
        "if(h.relayField?.requirements)globalThis.field9d('mismatch',{ref:a.observation_ref,expected:step.relay.after,observed:relayPose(after,h),gates:h.relayField.gates.map(g=>after.tiles.get(decodeCell(g.cell))),tiles:[...after.tiles].filter(([id,t])=>!t.uniform)});",
      );
      before(
        'if(scene&&!h.shape&&!h.study){',
        "globalThis.field9d('scene',{o:o.observation_ref,shape,scene:scene&&{actors:scene.actors,active:scene.active,goals:scene.goals},recovered:!!recovered,study:!!h.study,suspended:h.study?.suspended});",
      );
      before(
        'const trial=study.passage?undefined:await nextMotion(study,o,rows,remaining,execution);',
        "globalThis.field9d('study',{o,rows,study,remaining});",
      );
      before(
        'const contact=p.steps[index]?.handle;\n      if(contact&&h.handles&&handlePolicy){\n        if(a.level_epoch===b.level_epoch',
        "globalThis.field9d('executed',{b,a,action,offer:p.offer,step:p.steps[index],index,refs:p.route_refs,known:h.roles,transfer:h.transfer});",
      );
    }
    return { ...mod, source: s };
  },
});
