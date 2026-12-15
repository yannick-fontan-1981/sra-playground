import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs06v/native.mjs';

const report = globalThis.experimentAudit;
const orders = new Map();
globalThis.experimentAudit = () => ({ ...report(), orders: [...orders.values()] });
globalThis.supportOrder = (ref, request, priority, solve) => {
  const actual = solve(request, priority);
  const first = actual.witnesses[0];
  const result = {
    ref,
    request,
    priority,
    expanded: actual.total_expanded_state_count,
    first: first?.steps[0],
  };
  if (priority) {
    const plain = solve(request);
    const stacks = request.configuration.support_extents,
      source = priority.source;
    const direct = stacks
      .map((s, destination) => ({ source, destination, width: s.at(-1) ?? Infinity }))
      .filter((p) => p.width > stacks[source].at(-1))
      .sort((a, b) => a.width - b.width);
    const largest = solve(request, direct.at(-1));
    const smallest = solve(request, direct[0]);
    const metric = (r) => ({
      expanded: r.total_expanded_state_count,
      first: r.witnesses[0]?.steps[0],
      length: r.witnesses[0]?.steps.length,
    });
    Object.assign(result, {
      plain: metric(plain),
      largest: metric(largest),
      smallest: metric(smallest),
      length: first?.steps.length,
    });
  }
  orders.set(ref, result);
  return actual;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/support-transfer.ts')) return r;
    let s = String(r.source);
    for (const [old, value] of [
      ['() => planSupportTransfers({', '() => globalThis.supportOrder(ref,{'],
      ['}, priority).witnesses[0]', '}, priority,planSupportTransfers).witnesses[0]'],
    ]) {
      assert.equal(s.split(old).length, 2);
      s = s.replace(old, value);
    }
    r.source = s;
    return r;
  },
});
