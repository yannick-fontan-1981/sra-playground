import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

const removed = new Map(),
  history = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...history(), removed: [...removed.values()] });
globalThis.dropConservation = (ref, scene, resources) => {
  const questions = resources.filter((q) => q.id === 'C04');
  if (questions.length) removed.set(ref, { ref, stacks: scene.configuration, questions });
  return resources.filter((q) => q.id !== 'C04');
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/support-transfer.ts')) return r;
    const token = 'const resources = stackQuestions(ref, scene.configuration);';
    assert.equal(String(r.source).split(token).length, 2);
    r.source = String(r.source).replace(
      token,
      'const resources = globalThis.dropConservation(ref,scene,stackQuestions(ref,scene.configuration));',
    );
    return r;
  },
});
