import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { observedCarrierReturn } from '../src/sic/carrier-return.ts';
import { approachReason } from '../src/sic/approach-reason.ts';
import { observedContactSelection } from '../src/sic/contact-selection.ts';
import { action, noun, renderSentence } from '../src/sic/reasoning-english.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const blank = () => Array.from({ length: 16 }, () => Array(26).fill(1) as number[]);
const sha = (rows: number[][]) => createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0, 16);
function record(before: number[][], after: number[][], facts: Record<string, unknown>, pair = false) {
  const key = 'trial:epoch:2:revision:', ref = key + '8:frame:' + sha(before);
  const choice: CapturedChoiceRationale = {
    schema: 'sic.choice.v1', facts, criterion: pair ? 'contacts.select_next_contributor' : 'carriers.move_solve',
    clause: action('test', { object: noun('movement') }), expected: action('move', { subject: noun('piece') }),
    evidence: [ref], capturedAt: { sequence: 7, stepIndex: 0, level: 2, observationRef: ref },
  };
  const receipt = { sessionId: 'trial', fromLevel: 2, toLevel: 2, sequence: 8, command: pair ? 6 : 4,
    ...(pair ? { clickPosition: [13, 4] } : {}),
    nativeCheck: { family: pair ? 'sic_translate_coupled_pieces' : 'sic_transport_and_reduce_visible_population',
      reason: pair ? 'compare_carrier_and_contact_piece_poses' : 'carrier_and_population_projection_confirmed',
      matched: true, boardFingerprint: sha(after), observationRef: key + '9:frame:' + sha(after) } } as DirectionalReturn;
  return { choice, receipt };
}
test('the load belongs to a specific column and travels with an intact outline', () => {
  for (const column of [0, 2, 3]) {
    const before = blank(), after = blank();
    for (const [rows, x] of [[before, 3], [after, 8]] as const) {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        rows[5 + i]![x + j] = Math.max(Math.abs(i), Math.abs(j)) === 2 ? 7 : 6;
      }
    }
    const positions = (x: number) => [0, 1, 2, 3].map(k => k === 1 || k === column ? [[x, 0]] : []);
    const facts = { current: positions(0), expected: positions(1), beforePieces: +(column === 0), afterPieces: +(column === 0),
      grid: { width: 26, height: 16, unit: 3, pitch: 5, offset: [0, 0], phase: [2, 4] },
      command: 'ACTION4', stage: 'move', purpose: 'solve', knownVector: [1, 0], reframes: false,
      pendingJump: { source: [2, 0], landing: [4, 0], railMoves: 2 },
      path: [['move', [1, 0]], ['move', [1, 0]], ['jump', [2, 0], [4, 0]]] };
    const { choice, receipt } = record(before, after, facts);
    const result = observedCarrierReturn(choice, receipt, false, { before, after });
    assert.ok(result);
    const text = renderSentence(result, ['black', 'red', 'blue', 'yellow', 'white', 'brown', '#50b848']);
    assert.match(text, /rail outline carried .*one cell right from pixel \(4, 6\) to pixel \(9, 6\).*1 rail move/);
    assert.match(text, column === 0 ? /green piece/ : column === 2 ? /green support/ : /green auxiliary piece/);
    assert.equal(observedCarrierReturn({ ...choice, evidence: [] }, receipt, false, { before, after }), undefined);
    after[5]![8] = 4;
    assert.equal(observedCarrierReturn(choice, record(before, after, facts).receipt, false, { before, after }), undefined);
  }
});

test('a multi-pixel selection needs two intact rectangles and excludes the unrelated change', () => {
  const before = blank(), after = blank();
  const pose = (selected: number) => ({ selected, pieces: [8, 12] });
  const facts = { kind: 'contact_route', selecting: true, contact: false, before: pose(0), expected: pose(1),
    model: { width: 8, height: 5, origin: [0, 0], calibration: { pitch: 3 }, paint: 7, selectedInk: 0,
      pieces: [{ width: 1, height: 1 }, { width: 2, height: 1 }] },
    plan: [{ input: 'ACTION6', position: pose(1) }], remaining: 1 };
  for (let y = 3; y < 6; y++) for (const x of [0, 1, 2, 12, 13, 14, 15, 16, 17]) before[y]![x] = after[y]![x] = 7;
  before[4]![1] = 0; after[4]![1] = 4;
  before[4]![14] = before[4]![15] = 5; after[4]![14] = after[4]![15] = 0;
  after[14]![21] = 2;
  const result = () => {
    const { choice, receipt } = record(before, after, facts, true);
    return observedContactSelection(choice, receipt, { before, after });
  };
  assert.match(renderSentence(result()!), /central mark moved from the piece at pixel \(1, 4\).*pixel \(13, 4\).*Pixel \(22, 15\) changed outside both pieces/);
  after[14]![22] = 2;
  assert.equal(result(), undefined);
  after[14]![22] = 1; after[4]![15] = 5;
  assert.equal(result(), undefined);
});

test('jump preparation requires the current choice and a visible route to the stated landing', () => {
  const source = [0, 0], landing = [2, 0], current = [[source], []];
  const facts = { source, landing, current, expected: current, command: 'ACTION6', stage: 'select', retained: true,
    path: [['jump', source, landing]], grid: { width: 26, height: 16, pitch: 5, unit: 3, offset: [0, 0], phase: [2, 4] } };
  const choice = { ...record(blank(), blank(), facts).choice, criterion: 'carriers.select_reachable_jump' };
  assert.match(renderSentence(approachReason(choice)!), /Select the piece at pixel \(4, 6\).*jump to pixel \(14, 6\) over pixel \(9, 6\)/);
  assert.equal(approachReason({ ...choice, evidence: [] }), undefined);
  assert.equal(approachReason({ ...choice, facts: { ...facts, landing: [1, 1] } }), undefined);
});
