import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { supportPriority } from '../../../../src/sic/replacement-use.ts';
import { stackQuestions, tokenQuestions } from '../../../../src/sic/resource-questions.ts';
import { planSupportTransfers } from '../../../../src/logos-engine/v6-ordered-support.ts';
const read = (p) => JSON.parse(readFileSync(join(process.argv[2], p + '.jsonl'), 'utf8'));
const h = read('07N/HANO'),
  previous = read('07M/HANO'),
  s = read('06V/SB26');
for (const key of ['effects', 'series', 'recoveries', 'trace', 'levels', 'actions', 'authority'])
  assert.deepEqual(h[key], previous[key]);
assert.equal(h.reason, 'target_levels_completed');
for (const [i, l] of h.levelStats.entries()) {
  assert.deepEqual(l.budget, previous.levelStats[i].budget);
  assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
}
const events = h.experiment.resources;
assert.deepEqual(events, previous.experiment.resources);
assert.equal(h.experiment.orders.length, events.length);
const choices = [];
let plain = 0,
  actual = 0;
for (const [i, e] of events.entries()) {
  const order = h.experiment.orders.find((o) => o.ref === e.source);
  const req = order.request,
    stacks = req.configuration.support_extents,
    target = req.endpoint_support_index;
  assert.deepEqual(stacks, e.stacks);
  const qs = stackQuestions(e.source, stacks);
  const priority = supportPriority(e.source, qs, stacks, target);
  assert.deepEqual(priority, order.priority);
  const metric = (r) => ({
    expanded: r.total_expanded_state_count,
    first: r.witnesses[0]?.steps[0],
    length: r.witnesses[0]?.steps.length,
  });
  const base = metric(planSupportTransfers(req));
  actual += order.expanded;
  plain += base.expanded;
  assert.deepEqual(base.first, order.first);
  if (!priority) {
    assert.equal(order.expanded, base.expanded);
    continue;
  }
  assert.deepEqual(base, order.plain);
  for (const rule of ['C06', 'C19'])
    assert.equal(
      supportPriority(
        e.source,
        qs.filter((q) => q.id !== rule),
        stacks,
        target,
      ),
      undefined,
    );
  const { source, destination, keepFree, holder, load, proof } = priority;
  const movable = stacks[source].at(-1);
  const alternatives = stacks
    .map((s, j) => ({ source, destination: j, width: s.at(-1) ?? Infinity }))
    .filter((p) => p.destination !== source && p.width > movable)
    .sort((a, b) => a.width - b.width);
  assert.equal(alternatives.length, 2);
  const small = metric(planSupportTransfers(req, alternatives[0]));
  const large = metric(planSupportTransfers(req, alternatives.at(-1)));
  assert.deepEqual(small, order.smallest);
  assert.deepEqual(large, order.largest);
  assert.equal(small.expanded, order.expanded);
  assert.equal(source, e.from);
  assert.equal(destination, e.to);
  assert.equal(e.config[keepFree].at(-1), holder);
  const replace = events[i + 1],
    use = events[i + 3];
  for (const a of events.slice(i + 1, i + 4))
    assert.equal(a.source.split(':revision:')[0], e.source.split(':revision:')[0]);
  assert.equal(replace.from, keepFree);
  assert.equal(replace.to, target);
  assert.equal(replace.config[target].at(-1), holder);
  assert.equal(use.to, target);
  assert.deepEqual(use.config[target].slice(-2), [holder, load]);
  const at = (x) => Number(x.ref.split(':revision:')[1].split(':')[0]);
  choices.push({
    selection: at(e) - 1,
    release: at(e),
    replace: at(replace),
    use: at(use),
    holder,
    load,
    proof,
    ordinary: base.expanded,
    preferred: order.expanded,
    small: small.expanded,
    large: large.expanded,
  });
}
const tokens = [];
for (const e of s.experiment.resources.filter((e) => e.stage === 'place_selected_token')) {
  const [available, contents, selected] = e.prior;
  const qs = tokenQuestions(e.source, e.targets, e.values, available, contents);
  if (!qs.some((q) => q.id === 'C06' && q.probe[2] === 'slot/' + e.slot)) continue;
  const candidates = e.values.flatMap((mark, i) => (available[i] && mark === e.targets[e.slot] ? [i] : []));
  assert.ok(candidates.includes(selected) && candidates.length > 1);
  const remaining = candidates.map((take) =>
    e.targets.map((mark, i) =>
      contents[i] === null && i !== e.slot
        ? e.values.filter((v, j) => j !== take && available[j] && v === mark).length
        : null,
    ),
  );
  assert.ok(remaining.every((r) => JSON.stringify(r) === JSON.stringify(remaining[0])));
  assert.equal(e.returned[1][e.slot], e.targets[e.slot]);
  tokens.push({
    at: Number(e.ref.split(':revision:')[1].split(':')[0]),
    candidates,
    selected,
    remaining: remaining[0],
  });
}
assert.equal(choices.length, 2);
assert.equal(tokens.length, 8);
console.log(
  JSON.stringify(
    { trace: h.trace, levels: h.levelStats.map((l) => l.actions), plain, actual, choices, tokens },
    null,
    2,
  ),
);
