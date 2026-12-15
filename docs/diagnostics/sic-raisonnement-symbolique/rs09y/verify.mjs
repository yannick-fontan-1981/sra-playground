import assert from 'node:assert/strict';
import { read } from './archive.mjs';
import { intermediateAccess, comparePreservation, without } from './lecteur.mjs';
for (const run of read('parcours')) {
  const { code, choices, decisions, settlements, prior, current, delta } = run;
  let offers = 0,
    trials = 0;
  for (const { order, level, args, result } of choices) {
    assert.deepEqual(comparePreservation(...args), result);
    assert.equal(comparePreservation(args[0], null), undefined);
    assert.equal(comparePreservation(args[0], { ...args[1], source: 'foreign' }), undefined);
    assert.equal(result.preferAlternative, result.alternative <= result.original);
    assert.ok(
      !settlements.some((r) => r.order === order + 1 && r.result.opened.length) === result.preferAlternative,
    );
  }
  for (const { order, args, result, proof } of decisions) {
    const a = [...args];
    a[2] = new Map(a[2]);
    assert.deepEqual(intermediateAccess(...a), result);
    assert.ok(proof.includes(a[0].source));
    for (const id of ['C21', 'C28', 'C09']) {
      const cut = without(intermediateAccess, a, id);
      assert.equal(cut === null, !!(id === 'C09' ? result.trials.length : result.offers.length));
    }
    for (const offer of result.offers) {
      const created = settlements.find((t) => t.order === order + offer.left - 1);
      const debt = created?.result.opened.find((d) => d.role === offer.role);
      assert.deepEqual(debt.access, offer);
      const arrived = settlements.find((t) => t.order === order + offer.useAt - 1);
      assert.ok(
        arrived?.result.used?.some((t) => t.target === offer.target && t.openedBy.includes(debt.created)),
      );
      offers++;
    }
    for (const trial of result.trials) {
      assert.ok(trial.openedBy.every((ref) => proof.includes(ref)));
      const given = settlements.find((t) => t.order === order + trial.at - 1);
      assert.ok(given?.result.used?.some((t) => t.target === trial.target));
      trials++;
    }
  }
  const uses = settlements.flatMap((r) => r.result.used ?? []);
  assert.equal(uses.flatMap((t) => t.openedBy).length, offers);
  assert.equal(settlements.flatMap((r) => r.result.restored).length, offers);
  assert.deepEqual(
    prior.levels.map((t) => [t.won, t.actions]),
    current.levels.map((t) => [t.won, t.actions]),
  );
  if (delta) {
    assert.equal(choices.find((t) => t.result.preferAlternative).order, delta);
    assert.notEqual(run.suffix[0], run.previousSuffix[0]);
    console.log(
      choices.map((c) => [c.order, c.result.original, c.result.alternative, c.result.preferAlternative]),
    );
  }
  console.log({
    code,
    offers,
    trials,
    uses: uses.length,
    delta,
    early: run.early.filter((e) => e.level === run.target).length,
  });
}
