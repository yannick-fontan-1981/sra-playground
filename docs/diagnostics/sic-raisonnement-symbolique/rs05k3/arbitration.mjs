// Deterministic transfer laboratory. Only the evaluator knows the actual
// branch. The reader gets the same hypotheses, public requirements and budget.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { compareRestorations } from '../../../../src/sic/inner-voice-arbitration.ts';
const [{ rule }] = JSON.parse(readFileSync(new URL('./reuse.json', import.meta.url)));
const budget = { steps: 4, nodes: 64, resource: 1, closed: true };
const finish = (command) => ({ command, cost: 1, outcome: 'credit' });
const next = (command, observation, outcome) => ({ command, observation, outcome, cost: 1 });
const records = [];
for (const [domain, role, restore, probe, ends] of [
  ['field', 'inactive-corner', 'rotate', 'inspect', ['turn', 'slide']],
  ['stock', 'unfilled-reserve', 'refill', 'weigh', ['ship', 'keep']],
]) {
  const scope = { reader: 'public-interface', domain, property: 'ready', at: 'before' };
  const frame = {
    question: {
      scope,
      now: 1,
      schema: {
        source: 'roles',
        members: [role],
        requirements: [
          {
            role,
            source: 'work-order',
            due: 1,
            origin: 'public',
            purpose: { capacity: 'release', source: 'release-contract' },
          },
        ],
      },
      witness: { ...scope, visibility: 'covered', source: 'check' },
      observations: [{ role, source: 'sensor', status: 'absent' }],
    },
    offered: [probe, restore],
    links: [
      {
        role,
        command: restore,
        source: 'binding',
        effect: 'oriented-position',
        guard: 'fixed-receivers-and-actor',
        window: 1,
      },
    ],
    otherFacts: ['spare'],
  };
  for (const variant of ['hidden', 'readable', 'tie']) {
    const worlds = ends.map((end, i) => [
      next(restore, variant === 'hidden' ? 'same' : 'phase-' + i, [finish(end)]),
      next(probe, 'phase-' + i, variant === 'tie' ? [finish(end)] : [next(restore, 'ready', [finish(end)])]),
    ]);
    // Recompute each continuation from the public history, including B & C.
    // If the common action has no legal continuation, record an impasse.
    const play = (arm, actual, cut) => {
      let live = worlds,
        truth = worlds[actual],
        path = [],
        first;
      while (path.length < budget.steps) {
        const available = path.length
          ? [...new Set(live.flatMap((w) => w.map((o) => o.command)))]
          : frame.offered;
        const read = path.length ? { ...frame, offered: available, links: [] } : frame;
        const d = compareRestorations(
          cut === 'rule' ? undefined : rule,
          read,
          live,
          { ...budget, steps: budget.steps - path.length },
          cut === 'source' ? rule.source : cut === 'foreign' ? 'spare' : undefined,
        );
        assert.ok(!d.truncated);
        if (!path.length) {
          first = { commands: d[arm], reuse: d.reuse.commands, removed: d.reuse.removed };
        }
        // Public interface order, identical across arms and hidden worlds.
        const command = available.find((c) => d[arm].includes(c));
        if (!command) break;
        const transition = truth.find((o) => o.command === command);
        assert.ok(transition);
        path.push(command);
        if (transition.outcome === 'credit') return { first, path, credit: 1 };
        live = live.flatMap((w) =>
          w
            .filter((o) => o.command === command && o.observation === transition.observation)
            .map((o) => o.outcome),
        );
        truth = transition.outcome;
      }
      return { first, path, credit: 0 };
    };
    const pairs = (arm, cut) => worlds.map((_, i) => play(arm, i, cut));
    const B = pairs('direct'),
      C = pairs('classified'),
      D = pairs('deliberated'),
      E = pairs('deliberated', 'rule'),
      F = pairs('deliberated', 'source'),
      G = pairs('deliberated', 'foreign');
    for (const i of [0, 1]) {
      assert.deepEqual(B[i].path, variant === 'tie' ? [probe, ends[i]] : C[i].path);
      assert.equal(B[i].credit, Number(variant !== 'hidden'));
      assert.equal(C[i].credit, B[i].credit);
      assert.equal(D[i].credit, 1);
      assert.equal(D[i].path[0], variant === 'hidden' ? probe : restore);
      assert.equal(E[i].path[0], variant === 'tie' ? probe : D[i].path[0]);
      assert.deepEqual(E[i].path, F[i].path);
      assert.deepEqual(G[i].path, D[i].path);
      assert.ok(G[i].first.removed && F[i].first.removed);
    }
    records.push({
      domain,
      variant,
      worlds: worlds.length,
      relearningActions: 0,
      arms: Object.fromEntries(
        Object.entries({ B, C, D, E, F, G }).map(([name, r]) => [
          name,
          {
            first: r[0].first,
            credits: r.reduce((s, t) => s + t.credit, 0),
            paths: r.map((t) => t.path),
          },
        ]),
      ),
    });
  }
}
console.log(JSON.stringify({ budget, records }, null, 2));
