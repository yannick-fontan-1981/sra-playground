import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { supposer } from '../rs04/supposer.mjs';
import { anticipateUse, observeUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
import { transportContinuations } from '../../../../src/sic/guarded-ferry.ts';
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
export function register(scope, start, producer, condition, consumer) {
  const q = { scope, start, producer, condition, consumer };
  const facts = [
    ['produit', producer, condition],
    ['requiert', consumer, condition],
    ['manque', condition],
  ];
  const links = supposer(
    facts.map((fait, i) => ({ fait, ref: start + '#' + i, contexte: scope, instant: 0 })),
    { contexte: scope, instant: 0 },
  );
  const proposal = anticipateUse(q, links);
  assert.deepEqual(proposal.links, ['C21', 'C28']);
  for (const i of [0, 1]) assert.equal(anticipateUse(q, links, start + '#' + i), undefined);
  const partial = anticipateUse(q, links, start + '#2');
  assert.deepEqual(partial.links, ['C21']);
  assert.equal(partial.priorMissing, false);
  return proposal;
}
function follow(p, event) {
  const result = observeUse(p, { scope: p.scope, condition: p.condition, ...event });
  if (p.status === 'proposed') {
    assert.equal(
      observeUse(p, { ...event, scope: p.scope, condition: p.condition, present: false }).status,
      'refuted',
    );
  }
  return result;
}
function transport() {
  const { inputs, worlds, actions } = read('../rs05q/scenes.json');
  const outcomes = [];
  for (const [i, view] of inputs.entries()) {
    const { at, ref, world } = view;
    if (at.held === null) continue;
    const w = worlds[world],
      m = transportContinuations({
        ...view,
        ferry: { ...w, model: w, cargo: w.centers.map((centers) => ({ centers })) },
      });
    for (const r of m.choices(at, true)) {
      if (r.role !== 'release' || m.assess(r.expect, r, at) !== 'continue') continue;
      const pick = m.choices(r.expect, false).find((t) => t.role === 'take' && t.expect.held !== at.held);
      if (!pick || m.assess(pick.expect, pick, r.expect) === 'reject') continue;
      const producer = 'release/' + at.held,
        consumer = 'take/' + pick.expect.held;
      let p = register(ref, ref, producer, 'empty', consumer);
      const n = Number(ref.split(':revision:')[1].split(':')[0]);
      if (actions[n - 1] !== r.input) continue;
      const b = inputs[i + 1],
        c = inputs[i + 2];
      assert.ok(b.ref.includes(':revision:' + (n + 1) + ':') && c.ref.includes(':revision:' + (n + 2) + ':'));
      assert.equal(b.world, world);
      assert.equal(c.world, world);
      p = follow(p, { before: ref, after: b.ref, action: producer, present: b.at.held === null });
      const atReturn = p.status;
      const selected = actions[n] === pick.input;
      p = follow(p, {
        before: b.ref,
        after: c.ref,
        action: selected ? consumer : 'move',
        effect: c.at.held === pick.expect.held,
        present: c.at.held === null,
      });
      outcomes.push({ n, atReturn, ...p });
    }
  }
  return outcomes;
}
function passage() {
  const e = read('../rs05o/receipts.json').runs.at(-1).episode;
  const states = e.plans.flatMap((p) => p.projections);
  const cells = (s) =>
    s
      .split('|')
      .slice(0, 2)
      .map((part) => (part ? part.split(',').map(Number) : []));
  const outcomes = [];
  for (const g of e.gates) {
    const open = (s) => cells(s).flat().includes(g.control) !== g.closedWhenPressed;
    for (const [i, [, before, expected]] of states.entries()) {
      if (open(before) || !open(expected)) continue;
      const producer = 'operate/' + g.control,
        consumer = 'enter/' + g.cell;
      let p = register(e.at, e.executed[i].before, producer, 'open/' + g.cell, consumer);
      let atReturn;
      for (let j = i; j < states.length; j++) {
        const [a, from, to] = states[j],
          t = e.executed[j];
        const enter = cells(from)[0][a] !== g.cell && cells(to)[0][a] === g.cell;
        const measured = t.result === 'match';
        const obscured = cells(to).flat().includes(g.cell);
        p = follow(p, {
          before: t.before,
          after: t.after,
          action: j === i ? producer : enter ? consumer : 'other',
          present: measured && !obscured ? open(to) : null,
          effect: measured && enter ? true : null,
        });
        if (i === j) atReturn = p.status;
        if (p.status !== 'available') break;
      }
      outcomes.push({ n: i + 1, atReturn, ...p });
    }
  }
  return outcomes;
}
const releases = transport(),
  access = passage();
assert.deepEqual(
  releases.map((r) => r.n),
  [105, 113, 147, 155],
);
assert.deepEqual(
  access.map((r) => [r.n, r.observations.length]),
  [[3, 24]],
);
assert.ok([...releases, ...access].every((r) => r.atReturn === 'available' && r.status === 'used'));
console.log(JSON.stringify({ releases, access }, null, 2));
