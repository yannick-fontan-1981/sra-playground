import assert from 'node:assert/strict';
import test from 'node:test';
import { stackQuestions } from '../src/sic/resource-questions.ts';
import { supportPriority } from '../src/sic/replacement-use.ts';
import {
  planReplacement,
  receiveAt,
  releasedPlace,
  observedReplacement,
} from '../src/sic/support-replacement.ts';
import { searchOrderedSupports, applySupportStep } from '../src/logos-engine/ordered-support-search.ts';
import { supportChoiceRationale } from '../src/sic/choice-ordered-support-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

for (const [stacks, target] of [
  [[[27], [18], [5]], 2],
  [[[31, 8], [21], [14]], 0],
  [[[16], [36, 9], [19]], 1],
] as [number[][], number][]) {
  const source = 'occupied',
    epoch = 4;
  const hypotheses = stackQuestions(source, stacks);
  const preference = supportPriority(source, hypotheses, stacks, target)!;
  const total = stacks.flat().length;
  const solve = (cap: number, hint?: typeof preference) =>
    searchOrderedSupports(
      stacks,
      [...stacks.keys()],
      (s) => s[target]!.length === total,
      cap,
      Infinity,
      undefined,
      hint,
    );
  const solved = solve(200, preference);
  const path = solved.path!;
  const route = path.map(([extent, source_support_index, destination_support_index]) => ({
    extent,
    source_support_index,
    destination_support_index,
  }));
  const after = applySupportStep(stacks, path[0]!);
  const end = applySupportStep(after, path[1]!);
  const p = planReplacement(source, epoch, stacks, target, preference, route)!;
  test('replacement requires a competing demand, a compatible member and a selected path ' + target, () => {
    assert.ok(preference);
    assert.ok(p);
    assert.equal(p.target, target);
    assert.equal(p.incoming, route[1]!.extent);
    assert.equal(p.outgoing, route[0]!.extent);
    for (const rule of ['C06', 'C19'])
      assert.equal(
        supportPriority(
          source,
          hypotheses.filter((q) => q.id !== rule),
          stacks,
          target,
        ),
        undefined,
      );
    assert.equal(planReplacement('foreign', epoch, stacks, target, preference, route), undefined);
    assert.equal(planReplacement(source, epoch, stacks, target, preference, [route[0]!]), undefined);
    assert.equal(
      planReplacement(source, epoch, stacks, target, preference, [
        route[0]!,
        { ...route[1]!, destination_support_index: p.destination },
      ]),
      undefined,
    );
    assert.equal(
      planReplacement(source, epoch, [...stacks, [p.incoming]], target, preference, route),
      undefined,
    );
    assert.equal(
      supportPriority(source, stackQuestions(source, [...stacks, []]), [...stacks, []], target),
      undefined,
    );
    assert.equal(solve(solved.expanded - 1, preference).stateBound, true);
    assert.deepEqual(solve(solved.expanded, preference).path, path);
  });
  test(
    'the vacant port has a named producer, an independently measured consumer and a real interruption ' +
      target,
    () => {
      assert.equal(releasedPlace(p, epoch, 'pick1', 'blank', 'drop1', stacks, target), undefined);
      assert.equal(releasedPlace(p, epoch, 'blank', 'blank', 'drop1', after, target), undefined);
      assert.equal(releasedPlace(p, epoch + 1, 'pick1', 'blank', 'drop1', after, target), undefined);
      const open = releasedPlace(p, epoch, 'pick1', 'blank', 'drop1', after, target)!;
      assert.ok(open);
      const move = route[1]!;
      const receipt = receiveAt(structuredClone(open), epoch, 'blank', after, target, move, 'drop2')!;
      assert.ok(receipt);
      assert.deepEqual(receipt.use.refs, [source, 'blank']);
      assert.equal(receiveAt(open, epoch + 1, 'blank', after, target, move, 'drop2'), undefined);
      assert.equal(receiveAt(open, epoch, 'elsewhere', after, target, move, 'drop2'), undefined);
      assert.equal(
        receiveAt(open, epoch, 'blank', after, target, { ...move, extent: p.outgoing }, 'drop2'),
        undefined,
      );
      assert.equal(receiveAt(open, epoch, 'blank', stacks, target, move, 'drop2'), undefined);
      assert.equal(receiveAt(open, epoch, 'blank', after, p.keepFree, move, 'drop2'), undefined);
      const result = observedReplacement(receipt, epoch, 'pick2', 'arrived', { configuration: end, target })!;
      assert.equal(result.replaced, 'confirmed');
      assert.equal(result.preserved, 'confirmed');
      assert.equal(result.continuity, 'contradicted');
      assert.equal(result.vacancy, 'blank');
      assert.deepEqual(result.occupancy, [true, null, false, null, true]);
      assert.equal(observedReplacement(receipt, epoch, 'pick2', 'unknown')!.replaced, 'unknown');
      assert.equal(
        observedReplacement(receipt, epoch, 'pick2', 'wrong', { configuration: stacks, target })!.replaced,
        'contradicted',
      );
      assert.equal(
        observedReplacement(receipt, epoch, 'pick2', 'other', { configuration: end, target: p.keepFree })!
          .replaced,
        'unknown',
      );
      assert.equal(
        observedReplacement(receipt, epoch, 'pick2', 'ambiguous', {
          configuration: [...end, [p.incoming]],
          target,
        })!.replaced,
        'unknown',
      );
      assert.equal(
        observedReplacement(receipt, epoch + 1, 'pick2', 'arrived', { configuration: end, target }),
        undefined,
      );
      assert.equal(
        observedReplacement(receipt, epoch, 'pick2', 'blank', { configuration: end, target }),
        undefined,
      );
      const earlierTransfer = {
        from: target,
        to: p.destination,
        width: p.outgoing,
        receiver: p.load,
        incoming: p.incoming,
      };
      const facts = {
        selection: true,
        source: p.keepFree,
        destination: target,
        target,
        extent: p.incoming,
        receiving: p.base.at(-1) ?? null,
        nextExposed: null,
        configuration: after,
        expected: end,
        route: route.slice(1),
        traversalOrder: 0,
        traversalOrders: [[0, 1, 2]],
        stateBound: 200,
        depthBound: 50,
        known: true,
        supportPoints: [
          [8, 8],
          [23, 8],
          [41, 8],
        ] as const,
      };
      const sentence = renderSentence(
        supportChoiceRationale({ ...facts, earlierTransfer }, receipt.use.refs).clause,
      );
      assert.match(
        sentence,
        new RegExp('moved the ' + p.outgoing + '-pixel-wide piece.*onto the ' + p.load + '-pixel-wide piece'),
      );
      assert.doesNotMatch(
        renderSentence(supportChoiceRationale(facts, receipt.use.refs).clause),
        /moved the/,
      );
    },
  );
}
