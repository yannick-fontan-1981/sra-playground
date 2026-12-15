import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
globalThis.note = (item) => appendFileSync(process.env.RS_RESERVE, JSON.stringify(item) + '\n');
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/tests/sic-observed-pressure-reserve.test.ts')) {
      const token =
        "model = observePressureReserve(model, travel, before, after, command, ref, plan, {\n      before: 'return:' + (sequence-1), available: board.availableActionIds.map(id=>'ACTION'+id) });";
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        token +
          `
 globalThis.note({gateClosedAt,sequence,command:command.action_ref,ref,gate:model?.gate,actor:travel?.actor,marks:travel?.grid.annotatedMarks,moves:Object.keys(travel?.moves??{}),known:!!model,recovered:!!model?.recovered,questions:model?.questions,answer:model?.answer,press:model?.press,probe:plan?.release,goal:plan?.goal});`,
      );
    }
    return r;
  },
});
