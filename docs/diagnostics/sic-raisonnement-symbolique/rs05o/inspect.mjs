import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { learner, boundary } from './observe.mjs';
import assert from 'node:assert/strict';
const hook = registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      result.source = String(result.source) + '\nexport {gateMark,occupiedControl};';
    return result;
  },
});
const { gateMark, occupiedControl } = await import('../../../../src/sic/observed-actor-composition.ts');
hook.deregister();
export function replay(dir, history = 'SS13', start = 'start') {
  const read = (n) => JSON.parse(readFileSync(dir + '/' + n + '.json'));
  const a = read(history),
    { shape, classes } = read(start);
  const objects = Object.values(classes).filter((x) => x.detail.object);
  assert.equal(objects.length, 1);
  const memory = learner(shape, objects[0].detail.pixels);
  let frame;
  for (const [i, t] of a.entries()) {
    if (t.first) {
      frame = structuredClone(t.first);
      const visible = boundary(frame, memory, gateMark, occupiedControl);
      if (visible) return { frame, memory, visible, at: t.i, ref: t.ref };
    }
    const prior = structuredClone(frame);
    for (const [x, y, p, q] of t.diff) {
      assert.equal(frame[y][x], p);
      frame[y][x] = q;
    }
    if (!t.credit) memory.record(prior, frame, 'ACTION' + t.action.id, t.ref, a[i + 1]?.ref);
  }
  return { memory };
}
if (process.argv[1]?.endsWith('inspect.mjs')) {
  const { memory: m, visible: v, at } = replay(...process.argv.slice(2));
  console.log(
    at,
    [...m.facts].map(([k, e]) => [k, e.span, e.command]),
    [...m.directions].map(([k, e]) => [k, e.axis]),
    v?.initial,
    v?.model.gates,
  );
}
