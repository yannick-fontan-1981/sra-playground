import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calibrateSpans,
  rememberSpan,
  predictSpan,
  preferSpan,
  reviseSpan,
} from '../src/sic/inner-voice-span.ts';
import { exchangeSpan, checkExchange } from '../src/sic/relay-range-inquiry.ts';

const receipt = (kind: string, distance: number, gap: number, label: string) => ({
  class: kind,
  distance,
  gap,
  before: 'prior/' + label,
  after: 'receipt/' + label,
  action: 'push',
  control: 'direction',
  medium: gap ? 'liquid' : null,
});
const samples = [receipt('actor', 4, 1, 'A'), receipt('cargo', 3, 2, 'B'), receipt('cargo', 5, 1, 'C')];
const fresh = () => calibrateSpans('start', samples, ['actor', 'cargo'], 'liquid', true)!;
test('Only dominated measurements under matching terrain are redundant', () => {
  const retained = samples.reduce((a, s) => rememberSpan(a, s), [] as typeof samples);
  assert.equal(retained.length, 3);
  assert.equal(rememberSpan(retained, receipt('cargo', 2, 1, 'D')), retained);
  const next = rememberSpan(retained, receipt('cargo', 6, 2, 'E'));
  assert.deepEqual(
    next.map((r) => r.after),
    ['receipt/A', 'receipt/E'],
  );
  assert.equal(rememberSpan(next, receipt('cargo', 4, 0, 'F')).length, 3);
  assert.equal(rememberSpan(next, { ...receipt('actor', 8, 5, 'G'), medium: 'foreign' }).length, 3);
  assert.equal(rememberSpan(next, receipt('actor', 2, 2, 'H')), next);
  assert.equal(rememberSpan(next, receipt('actor', 9, 3, 'A')), next);
});
test('Class and terrain cannot be inferred from the better covered neighbor', () => {
  const fit = (s: typeof samples) => calibrateSpans('x', s, ['actor', 'cargo'], 'liquid', false);
  assert.equal(fit(samples.slice(1)), undefined);
  assert.equal(fit([{ ...samples[0]!, medium: 'other' }, ...samples.slice(1)]), undefined);
  assert.equal(fit([{ ...samples[0]!, control: '' }, ...samples.slice(1)]), undefined);
  assert.equal(fit([...samples, samples[1]!]), undefined);
  assert.equal(fit(samples)!.domain.length, 9);
  const q = fresh();
  assert.equal(q.domain.length, 11);
  const close = predictSpan(q, { class: 'actor', distance: 4, gap: 1 }, 1, 'local')!;
  assert.deepEqual(close.no, []);
  assert.equal(close.linked, false);
  const slightlyFurther = predictSpan(q, { class: 'actor', distance: 5, gap: 2 }, 1, 'across')!;
  assert.ok(slightlyFurther.no.includes('distance/open'));
  assert.ok(slightlyFurther.yes.includes('shared/distance'));
  assert.equal(slightlyFurther.linked, true);
  assert.equal(predictSpan(q, { class: 'third', distance: 5, gap: 2 }, 1, 'foreign'), undefined);
});
test('Earlier information may cost extra. Identical predictions cannot justify that expense', () => {
  const q = fresh();
  const probe = (at: number) => predictSpan(q, { class: 'actor', distance: 7, gap: 5 }, at, 'trial')!;
  const direct = { id: 'short', cost: 9, tests: [probe(8)] };
  const early = { id: 'probe', cost: 10, tests: [probe(2)] };
  const score = preferSpan(q, [direct, early]);
  assert.equal(score.direct, 'short');
  assert.equal(score.selected, 'probe');
  assert.equal(preferSpan(q, [direct, { ...early, tests: [probe(8)] }]).selected, 'short');
  assert.equal(
    preferSpan(q, [direct, { ...early, tests: [{ ...probe(2), linked: false }] }]).selected,
    'short',
  );
});
test('Refusal narrows a domain. A recycled or unreadable response never does', () => {
  const q = fresh(),
    t = predictSpan(q, { class: 'actor', distance: 7, gap: 5 }, 1, 'A')!;
  const initial = [...q.domain];
  for (const result of [
    reviseSpan(q, t, 'x', 'x', true),
    reviseSpan(q, t, 'x', 'y', null),
    reviseSpan(q, t, '', 'y', false),
  ]) {
    assert.equal(result.proceed, false);
    assert.deepEqual(q.domain, initial);
  }
  assert.equal(reviseSpan(q, t, 'x', 'z', false).proceed, false);
  assert.deepEqual(q.domain, t.no);
  const confirmed = fresh();
  assert.equal(reviseSpan(confirmed, t, 'x', 'y', true).proceed, true);
  assert.deepEqual(confirmed.domain, t.yes);
  assert.ok(confirmed.domain.includes('open/gap'));
  const later = predictSpan(confirmed, { class: 'cargo', distance: 10, gap: 3 }, 2, 'B')!;
  assert.equal(reviseSpan(confirmed, later, 'next', 'next2', true).proceed, true);
  assert.deepEqual(confirmed.domain, ['open/open']);
});
test('A support breaks the gap, a reflection is not a range receipt', () => {
  const before = { actors: [2, 9], loads: [12], reflectors: [], supports: [5] };
  const swap = { actor: 0, action: 'east', before, after: { ...before, actors: [9, 2] }, projected: [] };
  const water = new Set([3, 4, 5, 6, 7, 8]);
  assert.equal(exchangeSpan(0, swap, water)!.span.gap, 5);
  assert.equal(exchangeSpan(0, { ...swap, after: { ...before, actors: [9, 1] } }, water), undefined);
  assert.equal(exchangeSpan(0, { ...swap, projected: [1] }, water), undefined);
  for (const [match, same, measured] of [
    [true, false, true],
    [false, false, false],
    [false, true, false],
    [true, true, false],
  ]) {
    const inquiry = fresh(),
      reason = { actor: 0, inquiry, observed: [] as unknown[] };
    assert.equal(checkExchange(reason, swap, water, 'x', 'y', match, same), measured);
    assert.equal(reason.observed.length, 1);
    assert.equal(inquiry.domain.length, match === same ? 11 : match ? 3 : 8);
  }
});
