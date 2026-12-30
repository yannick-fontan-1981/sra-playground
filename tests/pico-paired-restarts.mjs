import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { RelayBank } from '../src/gsa/transport/relay-store.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { renewable, Renewals } from '../src/gsa/transport/renewal.ts';
import { interleave } from '../src/gsa/transport/interleave.ts';
import { macroLane } from '../src/gsa/transport/macro.ts';
import { proofTable } from '../src/gsa/deadlock-proofs.ts';
const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const c = resolveOptions({
  nodes: 8000,
  mem: 128,
  t: 0,
  'revive-root': true,
  'revive-root-walls': true,
  'restart-backoff': false,
});
const pulse = (n) => ({ stored: 100, request: 1024, expanded: n, witnesses: [] });
test('An independent alternate can revive on the residual without publishing reduced certificates', () => {
  const bank = new RelayBank(w, c);
  assert.ok(bank.seed([4, 4, 4]));
  const renewals = new Renewals(),
    proof = proofTable('exchange');
  const t = { renewals, lease: { bytes: 128 << 20, mail: [], proofs: proof } };
  const observed = [];
  let closed = 0;
  function* survivor(trial) {
    try {
      for (let k = 1; k <= 6; k++) {
        observed.push([trial.phase, trial.lease.proofs === proof, k]);
        yield pulse(k);
      }
      return new Run(w, c, 'macro', trial).end('exhausted');
    } finally {
      closed++;
    }
  }
  function* fallback(root, trial) {
    if (!trial.phase) {
      assert.equal(root, w);
      const run = new Run(w, c, 'macro', trial);
      run.step(1, 0);
      return run.end('memory');
    }
    assert.equal(trial.phase, 1);
    assert.deepEqual(trial.prefix, bank.boards[0].post.actions);
    assert.equal(trial.lease.proofs, undefined);
    assert.equal(trial.original, w);
    yield { ...pulse(1), witnesses: [{ key: 'private', reverse: false, actions: [] }] };
    return yield* macroLane(root, c, { ...trial, noPlan: true });
  }
  const pair = interleave(
    new Run(w, c, 'macro', t),
    [
      { label: 'stable', start: survivor },
      { label: 'alternate', start: (trial) => renewable(w, c, trial, 'macro-alt', true, fallback) },
    ],
    { divide: 'live' },
  );
  let previous = 0,
    step;
  while (!(step = pair.next()).done) {
    assert.ok(step.value.expanded >= previous);
    previous = step.value.expanded;
    assert.ok(!step.value.witnesses.some((x) => x.key === 'private'));
    const roots = Renewals.respond(bank, structuredClone(renewals.pending.splice(0)));
    renewals.receive(structuredClone(roots));
  }
  assert.equal(step.value.stats.extra.slot, 1);
  assert.equal(step.value.stats.extra.revivals, 1);
  assert.deepEqual(bank.picks.get('macro-alt'), [0]);
  assert.ok(replay(w.problem, step.value.route.commands).solved);
  assert.equal(closed, 1);
  assert.ok(observed.length > 1 && observed.every(([p, same, k], i) => !p && same && k === i + 1));
});
test('Static and live memory division differ only after a sibling exits', () => {
  for (const divide of ['fixed', 'live']) {
    const sizes = [];
    function* a(t) {
      sizes.push(t.lease.bytes);
      yield pulse(1);
      sizes.push(t.lease.bytes);
      return new Run(w, c, 'dive', t).end('exhausted');
    }
    function* b(t) {
      sizes.push(t.lease.bytes);
      return new Run(w, c, 'dive', t).end('exhausted');
    }
    const out = finish(
      interleave(
        new Run(w, c, 'dive'),
        [
          { label: 'a', start: a },
          { label: 'b', start: b },
        ],
        { divide },
      ),
    );
    assert.equal(out.end, 'exhausted');
    assert.deepEqual(sizes, [64 << 20, 64 << 20, (divide === 'live' ? 128 : 64) << 20]);
  }
});
