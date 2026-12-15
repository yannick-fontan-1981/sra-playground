import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { rail } from './lecteur.mjs';
const { responses } = await import('../../../../src/sic/interaction-questions.ts');
const { responseTrials, reviewResponses, reviewReactionTrials } = await import(
  '../../../../src/sic/response-trials.ts'
);
const { railTransferChoice } = await import('../../../../src/sic/choice-rail-transfer-rationale.ts');
const { renderSentence, isReasoningClause } = await import('../../../../src/sic/reasoning-english.ts');
const { key, track, moves, project, at, observedExchanges, chooseRailResponse, compareRailEffects } = rail;
function card(x, y, dx, dy, shape, pitch, offset) {
  const bay = (box = null, slot = null) => ({ box, slot, alreadyFilled: false });
  const actor = (row, col, bays) => ({ row, col, length: bays.length + 2, bays });
  const upper = actor(y - 2 * dy, Math.min(x, x + dx) - 1, [bay(shape), bay(null, shape)]);
  if (dx === -1) upper.bays.reverse();
  const lower = actor(y + 2 * dy, x - dx - 1, [bay(null, shape)]);
  const middle = actor(y, x - 1 - dx, [bay()]);
  const trains = [upper, middle, lower].sort((a, b) => a.row - b.row);
  const rails = trains.flatMap((t) =>
    Array.from({ length: 7 }, (_, i) => ({ row: t.row, col: x + dx * (i - 3) })),
  );
  const arms = [
    { row: y - dy, col: x, dy },
    { row: y - dy, col: x + dx, dy: -dy },
    { row: y + dy, col: x - dx, dy },
  ];
  const grid = { pitch, x: offset, y: offset };
  const prior = { trains, rails, arms, stock: [], grid };
  const net = track('prior', prior);
  const move = moves(prior, net.connected).find((m) => m.train === 1 && m.col === x - 1);
  assert.ok(move);
  const transfer = project(prior, move);
  assert.equal(transfer.transfers, 1);
  const board = { ...prior, trains: transfer.trains };
  const effects = observedExchanges(prior, board);
  assert.equal(effects.length, 1);
  return { prior, board, effects, receiver: upper.row === trains[0].row ? 0 : 2 };
}
function arbitrate(card, cut) {
  globalThis.omit = cut;
  const { board, effects } = card,
    source = 'current';
  const options = moves(board, track(source, board).connected)
    .map((move) => ({ move, prediction: project(board, move) }))
    .filter((t) => t.prediction);
  const ready = options.filter((q) => q.prediction.filled).sort(compareRailEffects);
  assert.equal(ready.length, 2);
  const questions = responses(
    source,
    effects,
    options.map(({ move: m }) => 'train/' + m.train),
  );
  const trials = responseTrials(
    source,
    questions,
    options.map(({ move: m, prediction: p }) => ({
      input: key(m.rail),
      actor: 'train/' + m.train,
      projected: observedExchanges(board, { ...board, trains: p.trains }),
    })),
  );
  const pick = chooseRailResponse(source, board, trials, ready[0], 'immediate', ready);
  const choice = pick?.choice ?? ready[0],
    { move, prediction: p } = choice;
  const input = key(move.rail),
    selected = at(board.grid, move.rail);
  const seen = observedExchanges(board, { ...board, trains: p.trains });
  const review = reviewResponses(source, trials, input, seen);
  const reactions = reviewReactionTrials(pick?.comparison, source, input, review);
  if (!cut) {
    assert.equal(questions.length, 1);
    assert.equal(seen[0].to, 'train/' + card.receiver);
    assert.equal(review[0].status, 'observed');
    assert.equal(reactions[0].result, 'conditional-only');
    assert.equal(
      reviewReactionTrials(pick.comparison, source, input, reviewResponses(source, trials, input, []))[0]
        .result,
      'independent-only',
    );
    assert.equal(
      reviewReactionTrials(pick.comparison, source, input, reviewResponses(source, trials, input, null))[0]
        .result,
      'unknown',
    );
    const fixed = chooseRailResponse(source, board, trials, ready[0], 'retained', ready);
    assert.equal(fixed.choice, ready[0]);
    const facts = rail.retainedRailChoiceFacts(
      choice,
      board,
      'immediate',
      options,
      rail.railTransferEvidence(board, choice),
      null,
    );
    facts.response = rail.responseFacts(board, trials, pick.comparison, 'prior');
    assert.equal(facts.response.recipients.length, 1);
    assert.equal(facts.response.recipients[0], board.trains[card.receiver]);
    const rationale = railTransferChoice(facts, ['prior', source]);
    assert.ok(isReasoningClause(rationale.clause));
    assert.match(rationale.criterion, /test_reciprocal_transfer/);
    console.log(selected, renderSentence(rationale.clause));
  } else assert.equal(choice, ready[0]);
  return {
    cut: cut ?? null,
    selected,
    input,
    receiver: seen[0]?.to,
    filled: p.filled,
    exposed: p.exposed,
    disturbed: p.disturbed,
    travel: move.travel,
    tests: trials.length,
    review,
    reactions,
  };
}
const results = [];
for (const variant of [
  [4, 4, 1, 1, 'ring', 5, 0],
  [6, 5, -1, -1, 'stripe', 4, 2],
  [5, 6, 1, -1, 'corner', 3, 5],
]) {
  const fixture = card(...variant);
  const rows = [undefined, 'C16', 'C13'].map((k) => arbitrate(fixture, k));
  assert.notDeepEqual(rows[0].selected, rows[1].selected);
  assert.deepEqual(rows[1].selected, rows[2].selected);
  assert.equal(new Set(rows.map((r) => [r.filled, r.exposed, r.disturbed, r.travel].join())).size, 1);
  results.push({ variant, rows });
}
const path = new URL('transferts.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(path, JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, JSON.parse(readFileSync(path)));
