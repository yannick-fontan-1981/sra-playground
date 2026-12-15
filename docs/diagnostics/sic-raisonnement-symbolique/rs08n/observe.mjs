// Same HDLE dispatcher as the baseline, live solver, no action injection.
import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const game = pathToFileURL(resolve('.sic-iv08/HDLE/src/runtime/native-game-dispatcher.ts'));
globalThis.trackHandle = (kind, ref, step, study, refs) =>
  appendFileSync(
    process.env.RS_PROGRESS + '.handle',
    JSON.stringify({
      kind,
      ref,
      step,
      refs,
      groups: study.groups,
      facts: study.groupFacts.slice(-2),
      teams: study.teams,
      changes: study.changes,
      control: study.control,
      marks: study.marks,
      known: study.known,
      assist: study.assist,
      witness: study.witnesses.at(-1),
      pose: study.pose,
      suspended: study.suspended,
    }) + '\n',
  );
registerHooks({
  resolve(id, ctx, next) {
    if (id.endsWith('/src/runtime/native-game-dispatcher.ts')) return next(game.href, ctx);
    return next(id, ctx);
  },
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/rs05k3/levels.mjs') && !url.endsWith('/sic/observed-actor-composition.ts')) return m;
    let source = String(m.source).replaceAll('\r', '');
    const edit = (old, value) => {
      assert.equal(source.split(old).length, 2);
      source = source.replace(old, value);
    };
    if (url.endsWith('/rs05k3/levels.mjs')) {
      edit("'SS15','PRSM'].includes(code)", "'SS15','PRSM','HDLE'].includes(code)");
      if (process.env.RS_TARGET)
        edit(
          'const target=board.levelCount;',
          'const target=Math.min(Number(process.env.RS_TARGET),board.levelCount);',
        );
    } else {
      const guard = "return {admitted,reason:admitted?'visible_contact_pose':'contact_pose_changed'};";
      edit(
        guard,
        "globalThis.trackHandle(admitted?'guard':'rejected',o.observation_ref,step.handle,h.handles,p.route_refs);" +
          guard,
      );
      const record = 'recordHandle(h.handles,contact,first,second,b,a,handlePolicy);';
      edit(record, record + "\n globalThis.trackHandle('return',a.observation_ref,contact,h.handles);");
    }
    return { ...m, source };
  },
});
