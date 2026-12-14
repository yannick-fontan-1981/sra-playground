import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import {
  stackQuestions,
  tokenQuestions,
  queueQuestions,
  compensation,
} from '../../../../src/sic/resource-questions.ts';
import {
  ORDERED_SUPPORT_POLICY as policy,
  declaredSupportOrders,
  materializeOrderedSupportTransferWitnesses,
} from '../../../../src/logos-engine/v6-ordered-support.ts';
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/learn-support-moves.ts')) r.source = String(r.source) + '\nexport {nextTransfer};';
    return r;
  },
});
const { nextTransfer } = await import('../../../../src/sic/learn-support-moves.ts');
const read = (p) => JSON.parse(readFileSync(join(process.argv[2], p + '.jsonl'), 'utf8'));
const archive = readFileSync(new URL('../rs06v/resultats.jsonl', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse);
const result = [];
for (const code of ['HANO', 'SB26', 'RECR']) {
  const g = read('06V/' + code);
  const verified = archive.find((e) => e.code === code);
  assert.equal(g.trace, verified.trace);
  const entry = {
    code,
    trace: g.trace,
    open: Object.fromEntries(Object.entries(verified.steps).map(([id, steps]) => [id, steps.length])),
    disputed: verified.competition.length,
    substitutions: verified.substitutions.length,
  };
  result.push(entry);
  const forecasts = [],
    tests = [],
    matches = [];
  for (const e of g.experiment.resources) {
    const qs = e.stacks
      ? stackQuestions(e.source, e.stacks)
      : e.controls
        ? queueQuestions(e.source, e.prior.quota, e.controls)
        : tokenQuestions(e.source, e.targets, e.values, e.prior[0], e.prior[1]);
    assert.deepEqual(qs, e.questions);
    if (e.stacks) {
      const q = qs.find((q) => q.id === 'C04' && q.probe[1] === 'transfer/' + e.from);
      const width = e.stacks[e.from].at(-1);
      assert.equal(Number(q.forecasts[0][3]), width);
      assert.equal(e.config[e.to].at(-1), width);
      const projected = structuredClone(e.stacks);
      projected[e.to].push(projected[e.from].pop());
      assert.deepEqual(projected, e.config);
      forecasts.push(width);
      // Compare both search implementations without reading the destination
      // of a future credit. Every support is tried as a potential goal.
      for (const target of e.stacks.keys()) {
        const path = materializeOrderedSupportTransferWitnesses({
          configuration: { support_extents: e.stacks },
          endpoint_support_index: target,
          traversal_orders: declaredSupportOrders(e.stacks.length, target, policy.traversal_orders),
          maximum_transfer_depth: policy.maximum_transfer_depth,
          maximum_state_expansions: policy.maximum_state_expansions,
        });
        const step = path.witnesses[0]?.steps[0];
        const alternative = nextTransfer(
          { configuration: e.stacks, target },
          { selected: null, refused: [] },
        );
        const a = step ? [step.source_support_index, step.destination_support_index, step.extent] : null;
        const b = alternative
          ? [
              alternative.source,
              alternative.destination,
              alternative.expected[alternative.destination].at(-1),
            ]
          : null;
        matches.push({ state: e.stacks, target, a, b });
      }
    }
    if (e.stage === 'place_selected_token') {
      const [available, contents, active] = e.prior;
      assert.equal(active, e.token);
      const direct = [
        available.map((v, i) => v && i !== active),
        contents.map((v, i) => (i === e.slot ? e.targets[i] : v)),
        null,
      ];
      assert.deepEqual(direct, e.returned);
      assert.ok(qs.some((q) => q.id === 'C18'));
      const totals = ([a, b]) => [a.filter(Boolean).length, b.filter((x) => x !== null).length];
      tests.push(compensation(totals(e.prior), totals(e.returned)));
    }
    if (e.controls && qs.some((q) => q.id === 'C18')) {
      tests.push(
        compensation(
          [e.prior.quota, e.prior.queue.length],
          e.returned && e.returned.room === e.prior.room ? [e.returned.quota, e.returned.queue.length] : null,
        ),
      );
    }
  }
  if (forecasts.length) {
    const cut = read('07L/cut');
    assert.equal(cut.reason, 'target_levels_completed');
    assert.equal(cut.trace, g.levelStats[0].prefixHash);
    assert.equal(cut.actions, cut.authority);
    assert.deepEqual(cut.levelStats[0].budget, g.levelStats[0].budget);
    assert.deepEqual(
      cut.effects.map((e) => e.slice(0, 6)),
      g.effects.slice(0, cut.actions).map((e) => e.slice(0, 6)),
    );
    assert.ok(cut.effects.every((e) => e[7] === 'sic_learn_support_moves'));
    entry.gate = {
      checked: forecasts.length,
      removed: cut.experiment.removed.length,
      actions: cut.actions,
      trace: cut.trace,
      series: cut.series,
    };
    const unique = [...new Map(matches.map((m) => [JSON.stringify([m.state, m.target]), m])).values()];
    entry.planners = {
      all: matches.length,
      distinct: unique.length,
      nonempty: unique.filter((m) => m.a || m.b).length,
      differences: unique.filter((m) => JSON.stringify(m.a) !== JSON.stringify(m.b)),
    };
  }
  if (tests.length) {
    assert.deepEqual(
      tests,
      verified.balances.map((t) => t.match),
    );
    entry.balance = {
      confirmed: tests.filter((x) => x === true).length,
      refuted: tests.filter((x) => x === false).length,
      unknown: tests.filter((x) => x === null).length,
    };
  }
}
console.log(JSON.stringify(result, null, 2));
