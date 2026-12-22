import { induce, inspect } from './applicability.mjs';
export function fitGuards(data) {
  function learn(positive, negative) {
    const rows = data.map(({ fold, ref, t, label }) => ({
      t,
      ref,
      f: fold,
      y: label === positive ? 1 : negative == null || label === negative ? 2 : 0,
      w: 1,
    }));
    const m = induce(rows, { depth: 3 });
    if (m.interrupted) throw Error('guard budget');
    return m.tree;
  }
  return { stall: learn('stalled', 'exact'), loss: learn('lost'), continuation: learn('exact') };
}
export function guard(model, t) {
  if (!t || 'actual' in t || 'label' in t) throw Error('invalid conditions');
  const loss = inspect(model.loss, t),
    stall = inspect(model.stall, t),
    continuation = inspect(model.continuation, t);
  return { mode: loss.use ? 'unbound' : stall.use ? 'stop' : 'move', confidence: continuation.p };
}
