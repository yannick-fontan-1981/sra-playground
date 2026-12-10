import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { pairedPassageChoice, type PairedPassageChoiceFacts } from '../src/sic/choice-paired-passage-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

type P = readonly [number, number];
const frame = ([x, y]: P) => ({ point: [x, y] as P, box: [x - 1, y - 1, x + 2, y + 2] as const, color: 2, area: 11 });
const leg = (point: P, entry: P, partner: P) => {
  const from = frame(entry), to = frame(partner);
  return { point, crossing: { from, to, pair: { key: [entry.join(','), partner.join(',')].sort().join('/'), frames: [from, to] } } };
};
// Observation revisions are deliberately unrelated to public action numbers.
const id = (rev: number) => 'paired:epoch:2:revision:' + rev + ':frame:abcd';
const refs = [id(980), id(979), id(978)];
const at = { observationRef: refs[0]!, sequence: 26, stepIndex: 0, level: 2 };
function read(facts: PairedPassageChoiceFacts) {
  const selected = pairedPassageChoice(facts, refs);
  const captured = captureChoiceRationale(selected, at);
  assert.ok(captured?.expected);
  return { why: renderSentence(captured.clause), check: renderSentence(captured.expected) };
}

const reverse = (): PairedPassageChoiceFacts => {
  // PORT L2 A27. The earlier transfer went through these openings in the
  // opposite direction. Only the connection, not this landing, was tested.
  const first = leg([19, 19], [39, 31], [23, 19]);
  const second = leg([43, 23], [23, 15], [39, 23]);
  return { kind: 'cross', neutral: true, confirmedPair: true, completeCoverage: true, switching: false,
    remainingVisits: 1, switchDistances: [], rejected: [], routeLength: 8, goal: frame([47, 7]),
    route: [first, { point: [19, 15] }, second, { point: [43, 19] }, { point: [43, 15] },
      { point: [43, 11] }, { point: [43, 7] }, { point: [47, 7] }],
    actor: { color: 0, side: 2, point: [43, 31] }, pairs: [first.crossing.pair, second.crossing.pair],
    markings: { traversed: [first.crossing.pair.key] },
    pairProof: { key: first.crossing.pair.key, beforeRef: id(979), afterRef: id(980) } };
};

test('PORT: the witnessed pair, proposed landing and next opening are three distinct facts', () => {
  const f = reverse(), actual = read(f);
  assert.match(actual.why, /Action 26 confirmed the connection between.*\(40, 32\).*\(24, 20\)/);
  assert.match(actual.why, /planned landing at pixel \(20, 20\) would allow.*reach.*\(24, 16\)/);
  assert.doesNotMatch(actual.why, /verified transfer|remaining route|action 980/i);
  assert.match(actual.check, /reaches pixel \(20, 20\) beyond.*\(24, 20\).*remain unchanged/);
  const changed = read({ ...f, route: [f.route[0]!, f.route[1]!, leg([43, 19], [23, 23], [39, 19])] });
  assert.match(changed.why, /would allow.*\(24, 24\)/);
  assert.equal(changed.check, actual.check);
  const noLater = read({ ...f, route: f.route.slice(0, 1) });
  assert.doesNotMatch(noLater.why, /would allow|remaining route|\(24, 16\)/);
});

test('PORT: a missing, unrelated or older crossing never becomes the last public action', () => {
  const f = reverse(), proof = f.pairProof!;
  const candidate = read({ ...f, confirmedPair: false, markings: { traversed: [] } });
  assert.match(candidate.why, /Check whether the entry.*transfers/);
  assert.doesNotMatch(candidate.why, /confirmed the connection|earlier crossing|Action 26/);
  assert.match(candidate.check, /indicators.*change\./);
  for (const pairProof of [undefined, { ...proof, key: 'different' }, { ...proof, beforeRef: id(971) },
    { ...proof, afterRef: id(981) }, { ...proof, afterRef: proof.beforeRef }]) {
    const observed = read({ ...f, pairProof });
    assert.doesNotMatch(observed.why, /confirmed the connection|Action 26|verified transfer/);
  }
  const older = read({ ...f, pairProof: { ...proof, beforeRef: id(978), afterRef: id(979) } });
  assert.match(older.why, /earlier crossing confirmed the connection/i);
  assert.doesNotMatch(older.why, /Action 26|action 979/i);
});

test('PORT: an incomplete pairing skips coverage search and prior switch comparisons retain their origin', () => {
  const f = reverse();
  const initial: PairedPassageChoiceFacts = { ...f, kind: 'switch', confirmedPair: false, switching: true,
    actor: { color: 0, side: 2, point: [11, 15] }, route: [{ point: [15, 15] }, leg([35, 15], [19, 15], [31, 15])],
    routeLength: 2, remainingVisits: 8, switchDistances: [4, 12],
    switch: { point: [35, 15], badge: [52, 57, 58, 59], color: 6, start: [11, 7],
      unpaired: [[31, 35], [43, 35], [31, 39], [43, 39]] } };
  const approach = read(initial);
  assert.match(approach.why, /openings at pixel \(32, 36\).*\(44, 40\) have no matching opening/);
  assert.doesNotMatch(approach.why, /did not find/);
  assert.match(approach.why, /search at pixel \(12, 8\) compared 2 untested sites/i);
  assert.match(approach.why, /marked tile required 4 moves.*other site required 12 moves.*2 moves remain/);
  assert.match(approach.check, /advance.*pixel \(16, 16\)/);
  assert.doesNotMatch(approach.check, /new pairing/);
  const noRoute = read({ ...initial, switch: { ...initial.switch!, unpaired: [] } });
  assert.match(noRoute.why, /did not find a complete route/);
  assert.doesNotMatch(noRoute.why, /no matching opening/);
  const contact = read({ ...initial, route: initial.route.slice(1), routeLength: 1,
    actor: { ...initial.actor, point: [15, 15] }, switch: { ...initial.switch!, start: [15, 15] }, switchDistances: [1, 9] });
  assert.match(contact.why, /marked tile required 1 move and the other site required 9 moves/);
  assert.match(contact.why, /entry at pixel \(20, 16\) would transfer.*beyond the opening at pixel \(32, 16\).*reach the marked tile/i);
  assert.match(contact.check, /reaches pixel \(36, 16\) beyond the opening at pixel \(32, 16\).*new pairing/);
});
