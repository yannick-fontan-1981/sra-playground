import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { active } from './i4-memory.mjs';
import { pin } from './i5-transfer.mjs';
import { principle, preserve, alternative } from '../../../../../src/sic/gsa-principles.ts';
import { monitor } from '../../../../../src/sic/gsa-principle-review.ts';
const [root, out] = process.argv.slice(2);
const weak = principle('model', 'if witnessed then probe');
const games = [];
for (const fetch of active(root, pin)) {
  const run = fetch(),
    code = run.meta.code;
  const permission = monitor(preserve),
    pilot = monitor(alternative),
    unchecked = monitor(weak);
  let n = 0,
    weakStarted = false,
    prior = 0,
    protectedSteps = 0,
    refused = 0;
  for (const [kind, x] of run.events) {
    if (kind === 'forecast') {
      const evidence = {
        witnessed: x.forecast.predictions.some((p) => p.model === 'same-control' && p.values[0] === 'change'),
      };
      // Negative control: does one prior change guarantee a new visible change?
      weakStarted = unchecked.start(x.forecast.source, evidence);
    }
    if (kind !== 'revision') continue;
    n++;
    if (weakStarted) unchecked.finish(x.source, x.effect === 'credit' ? undefined : x.effect === 'change');
    if (x.index > 0) {
      protectedSteps++;
      assert(!x.choice.admission);
      assert.equal(
        permission.start(x.source, { current: true, isolated: false, notCommitted: false }),
        false,
      );
    }
    const c = x.choice;
    if (!c.route) continue;
    assert.deepEqual(c.admission.principles, [preserve.text, alternative.text]);
    refused += c.admission.rejected;
    const ok = permission.start(x.source, {
      current: c.source === x.source,
      isolated: x.index === 0,
      notCommitted: x.index === 0,
    });
    assert(ok);
    permission.finish(x.source, c.fallback ? undefined : x.input === c.route.peer);
    if (c.fallback || x.input !== c.route.peer) continue;
    prior++;
    const asked = pilot.start(x.source, {
      witnessed: c.route.proof.length >= 3,
      repeated: c.route.held.length > 0,
      lessTried: c.route.counts.slice(1).every((v) => v > c.route.counts[0]),
    });
    if (asked) pilot.finish(x.source, x.effect === 'credit' ? undefined : x.effect === 'change');
  }
  assert.equal(n, run.r.actions);
  games.push({
    code,
    protectedSteps,
    refused,
    admitted: prior,
    human: permission.read(),
    model: pilot.read(),
    weak: unchecked.read(),
  });
}
const sum = (fn) => games.reduce((n, g) => n + Number(fn(g)), 0);
const summary = {
  games: games.length,
  protectedSteps: sum((g) => g.protectedSteps),
  refused: sum((g) => g.refused),
  admitted: sum((g) => g.admitted),
  changed: sum((g) => g.model.confirmed),
  weakTrials: sum((g) => g.weak.trials),
  weakRevoked: sum((g) => !!g.weak.refuted),
};
console.log(summary);
writeFileSync(out, JSON.stringify({ pin, summary, games }, null, 2) + '\n');
