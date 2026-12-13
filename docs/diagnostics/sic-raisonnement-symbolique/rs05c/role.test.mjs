import assert from 'node:assert/strict';
import test from 'node:test';
import { learnSeries, compareSeries, checkSeries } from '../../../../src/sic/series-effect.ts';
import { observedCommandFrontier, rememberCommandReturn } from '../../../../src/sic/observed-command-frontier.ts';
import { supposer } from '../rs04/supposer.mjs';

function fixture({ pitch = 3, n = 3, ink = 4, empty = 0, shift = 0, flip = false } = {}) {
  const before = Array.from({ length: 64 }, () => Array(64).fill(empty));
  const x = 5 + shift,
    y = 5 + pitch,
    cx = x + 5 + n * pitch,
    cy = 42;
  for (let i = 1; i <= n; i++) {
    before[y + i * pitch][x] = ink;
    before[cy][cx - i * pitch] = ink;
  }
  const after = structuredClone(before);
  after[y][x] = ink;
  const map = (m) => (flip ? m[0].map((_, i) => m.map((r) => r[i])) : m);
  const box = (a, b, c, d) => (flip ? [b, a, d, c] : [a, b, c, d]);
  const key = (u, v) => 'ACTION6:' + (flip ? [v, u] : [u, v]).join(',');
  const first = key(x + 1, y),
    other = key(cx + 1, cy),
    decoy = key(cx + 7, cy);
  const shape = (box, area, color) => ({ box, shape: { color, area }, repeated: false, marker: false });
  const targets = new Map([
    [decoy, shape(box(cx + 7, cy - 8, cx + 7, cy), 9, 1)],
    [other, shape(box(cx + 1, cy - 12, cx + 4, cy), 21, 7)],
  ]);
  const evidence = { before: 'a', after: 'b', actionTested: first, ref: 'r1', evidence: 'r2' };
  const origin = box(x + 1, 1, x + 1, y + pitch * n);
  const s = learnSeries(map(before), map(after), origin, evidence);
  const graph = {};
  rememberCommandReturn(graph, 'a', 'b', first, 'r2');
  const decide = () =>
    observedCommandFrontier(
      graph,
      'b',
      [decoy, other],
      1,
      undefined,
      undefined,
      () => {},
      (tied) => compareSeries(tied, targets, graph, 'b', map(after), s),
    );
  const predicted = compareSeries([decoy, other], targets, graph, 'b', map(after), s);
  const fill = structuredClone(after);
  fill[cy][cx] = ink;
  return {
    before: map(before),
    after: map(after),
    filled: map(fill),
    decide,
    graph,
    first,
    other,
    decoy,
    predicted,
    s,
    origin,
    evidence,
  };
}
test('Changement de forme, emplacement, pas, longueur, teinte et commande', () => {
  for (const options of [
    {},
    { pitch: 4, n: 2, ink: 7, empty: 5, shift: 6 },
    { pitch: 2, n: 5, ink: 0, empty: 8, flip: true },
  ]) {
    const f = fixture(options);
    assert.equal(f.decide().action, f.other);
    assert.equal(checkSeries(f.predicted, f.after, f.filled).verdicts.extend, 'confirmed');
    assert.equal(f.predicted.rule, 'C13');
    assert.equal(f.predicted.extension.role.length, options.n ?? 3);
  }
});
test('Toute autre réaction est insuffisante, même avec un changement visible', () => {
  const f = fixture();
  const wrong = structuredClone(f.after);
  wrong[0][0] = 12;
  assert.equal(checkSeries(f.predicted, f.after, wrong).verdicts.extend, 'contradicted');
  assert.equal(checkSeries(f.predicted, f.after, []).verdicts.extend, 'suspended');
  const lost = structuredClone(f.filled);
  const { cell, direction } = f.predicted.extension.chosen;
  lost[cell.y + direction.y * f.s.pitch][cell.x + direction.x * f.s.pitch] = f.s.empty;
  assert.equal(checkSeries(f.predicted, f.after, lost).verdicts.extend, 'contradicted');
});
test('Preuve manquante ou retour contradictoire, le choix initial subsiste', () => {
  const f = fixture();
  assert.equal(learnSeries(f.before, f.after, f.origin, { ...f.evidence, ref: '' }), undefined);
  rememberCommandReturn(f.graph, 'a', 'contradiction', f.first, 'r3');
  assert.equal(f.decide().action, f.decoy);
});
test('Deux prédictions de remplissage incompatibles pour un même clic, abstention', () => {
  const f = fixture();
  const { cell, direction } = f.predicted.extension.chosen;
  const board = structuredClone(f.after);
  for (let i = 1; i <= f.s.length; i++) board[cell.y - 9][cell.x + i * direction.x * f.s.pitch] = f.s.ink;
  board[cell.y - 6][cell.x] = 6;
  const targets = new Map([
    [f.other, { shape: { color: 6, area: 9 }, box: [cell.x + 1, cell.y - 15, cell.x + 1, cell.y] }],
  ]);
  assert.equal(compareSeries([f.decoy, f.other], targets, f.graph, 'b', board, f.s), undefined);
});
test('Relire les faits du moteur avec les règles C02, C11 et C13 de la bibliothèque', () => {
  const f = fixture(),
    t = f.predicted;
  const cell = JSON.stringify(t.extension.chosen.cell);
  const facts = [
    ['répétition', 'ligne'],
    ['place', 'ligne', cell],
    ['vide', cell],
    ['intervention', f.first, 'avant'],
    ['changement', JSON.stringify(f.s.origin), 'avant'],
    ['disponible', t.action],
    ...t.predictions.map((p) => ['prévoit', p.model, p.action, p.outcome]),
  ];
  const claims = supposer(
    facts.map((fait, i) => ({ fait, ref: 'obs' + i, contexte: 'plateau', instant: 2 })),
    { instant: 2, contexte: 'plateau' },
  );
  for (const id of ['C02', 'C11', 'C13']) assert.ok(claims.some((c) => c.id === id));
});
