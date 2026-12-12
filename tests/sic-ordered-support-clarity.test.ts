import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { supportChoiceRationale, type SupportChoiceFacts } from '../src/sic/choice-ordered-support-rationale.ts';
import { createSicSupportTransfer } from '../src/sic/support-transfer.ts';
import { materializeOrderedSupportTransferWitnesses, ORDERED_SUPPORT_POLICY } from '../src/logos-engine/v6-ordered-support.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { input, renderSentence, renderTerm } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/sic-series-03-choice-facts.json', import.meta.url), 'utf8'));
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.game === 'HANO' && entry.sequence === sequence);
const compose = (entry: any, changes = {}) => {
  // The exact three support click points are independently recorded by the F
  // commands in this level; source order does not imply left/right identity.
  const supportPoints = [[row(40).command.data.x, row(40).command.data.y],
    [row(44).command.data.x, row(44).command.data.y], [row(46).command.data.x, row(46).command.data.y]];
  const raw = supportChoiceRationale({ ...entry.rawChoice.facts, supportPoints, ...changes }, entry.rawChoice.evidence);
  return { raw, why: renderSentence(raw.clause, entry.palette), check: renderSentence(raw.expected!, entry.palette) };
};

test('the actual exposure chain locates the source, receiver and marked destination and measures widths', () => {
  const selection = compose(row(39)), placement = compose(row(40));
  assert.match(selection.why, /reference marks the rightmost support at pixel \(50, 50\)/);
  assert.match(selection.why, /7-pixel-wide .*piece can fit on the 19-pixel-wide piece/);
  assert.match(selection.why, /selects.*rightmost support.*transfer it to the leftmost support/);
  assert.match(selection.why, /exposes.*11-pixel-wide piece.*rightmost support/);
  assert.match(placement.why, /move the selected piece from the rightmost support.*to the leftmost support/);
  assert.match(selection.check, /^Check whether the click selects.*rightmost support/);
  assert.doesNotMatch(selection.check, /reaches|forecast/);
  assert.match(placement.check, /selected piece reaches the leftmost support.*19-pixel-wide piece is under the selected piece/);
  assert.match(placement.check, /rightmost support exposes.*11-pixel-wide piece and the other pieces stay in place/);
  assert.doesNotMatch(placement.check, /forecast/);
  const absentNext = compose(row(39), { nextExposed: null });
  assert.doesNotMatch(absentNext.why, /exposes|following transfer/);
  const differentNext = compose(row(39), { nextExposed: 15 });
  assert.match(differentNext.why, /15-pixel-wide piece/);
  assert.notEqual(differentNext.why, selection.why);
});

test('support identity follows measured geometry instead of assuming the numbered order', () => {
  const original = compose(row(39)), mirrored = compose(row(39), { supportPoints: [[49, 49], [31, 49], [13, 49]] });
  assert.match(mirrored.why, /reference marks the leftmost support at pixel \(14, 50\)/);
  assert.match(mirrored.why, /transfer it to the rightmost support at pixel \(50, 50\)/);
  assert.notEqual(mirrored.check, original.check);
  assert.deepEqual(mirrored.raw.facts.expected, original.raw.facts.expected);
});

test('support labels agree with public clicks even on the border and leave raw points unchanged', () => {
  const supportPoints = [[0, 0], [7, 0], [15, 0]];
  const reading = compose(row(39), { supportPoints });
  assert.deepEqual(reading.raw.facts.supportPoints, [[0, 0], [7, 0], [15, 0]]);
  const command = renderTerm(input(6, [15, 0]));
  assert.ok(command.endsWith('pixel (16, 1)'));
  assert.ok(reading.check.includes(command.slice(command.indexOf('pixel'))));
  assert.match(reading.why, /leftmost support at pixel \(1, 1\)/);
});

test('three public levels retain all commands and guards while each Check follows selection or placement', async () => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/v6-ordered-support-reference.json', import.meta.url), 'utf8'));
  const family = createSicSupportTransfer(ORDERED_SUPPORT_POLICY);
  let packet = fixture.session.initial.public;
  let observation = await measureNativeObservation(packet, 0, 'ordered-support-clarity');
  let sequence = 0;
  for (const event of fixture.session.transitions) {
    const proposal = await family.propose(observation, packet.frame_rows, [], event.remaining);
    assert.ok(proposal);
    assert.deepEqual(proposal.actions, event.proposal.actions);
    for (const [index, step] of event.steps.entries()) {
      const raw = proposal.steps[index]!.resolutionExplanation!.choice!;
      const [x, y] = raw.facts.supportPoints[index === 0 ? raw.facts.source : raw.facts.destination];
      assert.deepEqual(proposal.actions[index]!.data, { x, y });
      // The protocol fixture carries indexed rows only. Use the independently
      // recorded public HANO palette for the English rendering, not for the plan.
      const palette = observation.palette ?? row(1).palette;
      const text = renderSentence(raw.expected!, palette);
      const why = renderSentence(raw.clause, palette);
      const publicPoint = `pixel (${x + 1}, ${y + 1})`;
      assert.ok(text.includes(publicPoint));
      assert.ok(why.includes(publicPoint));
      assert.doesNotMatch(why, /declared order|remains empty|selected support|shortest/);
      assert.match(text, index === 0 ? /click selects.*piece at the top/ : /selected piece reaches.*support/);
      if (index === 0) assert.doesNotMatch(text, /reaches|other pieces/);
      const action = sequence + 1;
      if (action === 8 || action === 10) {
        assert.match(why, /support of the central pair is empty/);
        assert.match(text, action === 8 ? /leftmost support of the central pair at pixel \(26, 51\)/
          : /rightmost support of the central pair at pixel \(40, 51\)/);
      }
      if (action === 13 || action === 15) {
        assert.doesNotMatch(renderSentence(raw.expected!, []), /yellow|green/);
        assert.match(text, action === 13 ? /yellow piece.*rightmost support of the central pair at pixel \(40, 51\)/
          : /green piece.*leftmost support of the central pair at pixel \(26, 51\)/);
        assert.equal(raw.facts.memberInk, proposal.transfer.member.value);
      }
      if (action === 17 || action === 18) assert.match(why, /temporary step/);
      if (action === 21 || action === 22) assert.match(why, /frees the rightmost support for the 15-pixel-wide piece/);
      if (action === 29 || action === 30) assert.doesNotMatch(why, /temporary|following transfer/);
      const guard = await family.before(proposal, index, packet, observation);
      assert.equal(guard.admitted, true);
      const after = await measureNativeObservation(step.afterPublic, ++sequence, 'ordered-support-clarity');
      const verdict = await family.after(proposal, index, observation, after, packet.frame_rows, step.afterPublic.frame_rows);
      assert.equal(verdict.matched, step.afterGuard.matched);
      if (index === 0) {
        assert.equal(verdict.seal_prefix, false);
        assert.deepEqual(verdict.resolutionObservation, { schema: 'sic.support-return.v1', kind: 'selected',
          beforeRef: observation.observation_ref, afterRef: after.observation_ref, member: proposal.transfer.member });
        const unchanged = await family.after(proposal, index, observation, after, packet.frame_rows, packet.frame_rows);
        assert.equal(unchanged.matched, false);
        assert.equal(unchanged.resolutionObservation, undefined);
      }
      await family.record(observation, after, proposal.actions[index]!, packet.frame_rows, step.afterPublic.frame_rows,
        proposal, index, step.afterPublic.frame_packet);
      packet = step.afterPublic; observation = after;
    }
  }
  assert.equal(sequence, 30);
  assert.equal(packet.levels_completed, 3);
});

test('the two central supports are ordered spatially and the selected color is measured, never inferred from width', () => {
  const points = [[11, 50], [25, 50], [39, 50], [53, 50]];
  const reading = (supportPoints: number[][], memberInk: number) =>
    compose(row(39), { source: 2, target: 3, destination: 3, supportPoints, memberInk, nextExposed: null, extent: 11,
      receiving: 15, configuration: [[], [7], [11], [15]], expected: [[], [7], [], [15, 11]], traversalOrders: [[0, 1, 2, 3]],
      route: [{ extent: 11, source_support_index: 2, destination_support_index: 3 },
        { extent: 7, source_support_index: 1, destination_support_index: 3 }] });
  const actual = reading(points, 11), swapped = reading([points[0]!, points[2]!, points[1]!, points[3]!], 11);
  assert.match(actual.check, /yellow piece.*rightmost support of the central pair at pixel \(40, 51\)/);
  assert.match(swapped.check, /yellow piece.*leftmost support of the central pair at pixel \(26, 51\)/);
  assert.match(reading(points, 14).check, /green piece/);
  assert.doesNotMatch(reading([points[0]!, points[2]!, points[2]!, points[3]!], 11).check, /central pair|selected support/);
  assert.doesNotMatch(reading([[11, 51], ...points.slice(1)], 11).check, /central pair|selected support/);
});

test('A51 clears the top of a still occupied target for the immediate incoming piece, not for an arbitrary later move', () => {
  const configuration = [[11], [15], [19, 7]], traversalOrders = [[0, 1, 2]];
  const plan = materializeOrderedSupportTransferWitnesses({ configuration: { support_extents: configuration },
    endpoint_support_index: 2, traversal_orders: traversalOrders, maximum_state_expansions: 65536, maximum_transfer_depth: 30 });
  const route = plan.witnesses[0]!.steps;
  assert.deepEqual(route.slice(0, 2).map(s => [s.extent, s.source_support_index, s.destination_support_index]),
    [[7, 2, 0], [15, 1, 2]]);
  const facts: SupportChoiceFacts = { selection: true, source: 2, destination: 0, target: 2, extent: 7, receiving: 11,
    nextExposed: null, configuration, expected: [[11, 7], [15], [19]], route, traversalOrder: 0, traversalOrders,
    stateBound: 65536, depthBound: 30, known: true, memberInk: 14, supportPoints: [[13, 49], [31, 49], [49, 49]] };
  const explain = (changes: Partial<SupportChoiceFacts>) => renderSentence(
    supportChoiceRationale({ ...facts, ...changes }, ['pre-command']).clause, row(39).palette);
  assert.match(explain({}), /exposes.*19-pixel-wide piece.*rightmost support to receive.*15-pixel-wide piece/);
  assert.doesNotMatch(explain({ selection: false }), /frees|is empty/);
  assert.doesNotMatch(explain({ route: [route[0], route[2], route[1]] }), /to receive|frees/);
  assert.doesNotMatch(explain({ expected: [[11, 7], [15], [13]] }), /to receive|frees/);
  assert.doesNotMatch(explain({ route: [] }), /to receive|frees/);
});

test('the retained route distinguishes the next receiver from a later one and a permanent base', () => {
  // Pre-selection configurations from HANO 10fd60d6. Rebuild the witness using
  // the actual bounds, without supplying a later command or public result.
  const example = (configuration: number[][], depthBound: number, memberInk: number, y = 49) => {
    const traversalOrders = [[0, 1, 2]];
    const result = materializeOrderedSupportTransferWitnesses({ configuration: { support_extents: configuration },
      endpoint_support_index: 2, traversal_orders: traversalOrders,
      maximum_state_expansions: 65536, maximum_transfer_depth: depthBound });
    const route = result.witnesses[0]!.steps;
    const { source_support_index: source, destination_support_index: destination, extent } = route[0]!;
    const expected = configuration.map(stack => [...stack]);
    expected[destination]!.push(expected[source]!.pop()!);
    const facts: SupportChoiceFacts = { selection: true, source, destination, target: 2, extent, memberInk,
      receiving: configuration[destination]!.at(-1) ?? null, nextExposed: null, configuration, expected, route,
      traversalOrders, traversalOrder: 0, stateBound: 65536, depthBound, known: true, supportPoints: [[13, y], [31, y], [49, y]] };
    return { facts, route, read(changes: Partial<SupportChoiceFacts> = {}) {
      const raw = supportChoiceRationale({ ...facts, ...changes }, ['pre-command']);
      return { why: renderSentence(raw.clause, row(39).palette), check: renderSentence(raw.expected!, row(39).palette) };
    } };
  };
  const a19 = example([[15, 11], [], [7]], 39, 11, 50);
  const a33 = example([[19, 15, 11], [7], []], 39, 11);
  const a37 = example([[19, 15], [], [11, 7]], 37, 12);
  const a41 = example([[19, 7], [15], [11]], 35, 11);
  const a49 = example([[], [15, 11], [19, 7]], 31, 11);
  for (const entry of [a19, a33, a41, a49]) {
    for (const selection of [true, false]) {
      const text = entry.read({ selection });
      assert.match(text.why, /temporary placement enables the next transfer.*7-pixel-wide piece.*onto the yellow piece/);
      // The extra reason comes from the plan. This command still has only its own Check.
      const withoutDeparture = entry.read({ selection, route: entry.route.slice(0, 2) });
      assert.doesNotMatch(withoutDeparture.why, /temporary/);
      assert.equal(text.check, withoutDeparture.check);
    }
  }
  assert.match(a19.read().why, /from the rightmost support onto/);
  assert.match(a33.read().why, /from the central support onto/);
  assert.match(a41.read().why, /from the leftmost support onto/);
  assert.match(a49.read().why, /from the rightmost support onto/);
  assert.match(a37.read().why, /enables a later transfer.*11-pixel-wide piece from the rightmost support onto the orange piece/);
  assert.doesNotMatch(a37.read().why, /enables the next transfer/);
  // At A37 the yellow piece is still covered. Removing the intervening
  // green transfer makes an apparent immediate arrival invalid.
  assert.doesNotMatch(a37.read({ route: [a37.route[0], ...a37.route.slice(2)] }).why, /temporary/);
  assert.doesNotMatch(a37.read({ route: [a37.route[0], null, ...a37.route.slice(2)] }).why, /temporary/);
  assert.doesNotMatch(a49.read({ expected: [[13], [15], [19, 7]] }).why, /temporary/);
  assert.doesNotMatch(example([[11], [7], []], 39, 11, 51).read().why, /temporary/);
});
