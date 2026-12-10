import test from 'node:test';
import assert from 'node:assert/strict';
import { panelSettingChoice } from '../src/sic/panel-service-clarity.ts';
import { captureChoiceRationale, choiceRationale } from '../src/sic/choice-rationale.ts';
import { action, renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#000000', '#ffffff', '#9e6bd9', '#ffa033', '#43d9eb', '#ffe14a', '#8b5a2b'];
const ref = (n: number) => 'test:epoch:2:revision:' + n + ':frame:cab';
const now = { observationRef: ref(7), sequence: 6, level: 2, stepIndex: 0 };
const base = choiceRationale('panels.prepare', action('select', {}), { editing: true }, [ref(7)]);
const edit = { panel: 2, material: 2, room: 4, point: [22,8] as const };

test('a local panel click targets the control, not the receiver in the room', () => {
  const a = panelSettingChoice(base, { ...edit, kind: 'local', activity: [10,5] });
  assert.match(renderSentence(a.clause, palette), /purple material.*receiver at pixel \(11, 6\).*cyan room.*click at pixel \(23, 9\).*panel 2.*shared turn/i);
  assert.match(renderSentence(a.expected!, palette), /panel 2 selects the receiver.*other panels keep their selections/);
  assert.ok(captureChoiceRationale(a, now));
  assert.equal(captureChoiceRationale({ ...a, evidence: [ref(8)] }, now), undefined);
});

test('preparing conversion or delivery predicts a selection only', () => {
  const a = panelSettingChoice(base, { ...edit, kind: 'local', activity: [10,5], output: 3 });
  assert.match(renderSentence(a.clause, palette), /No local receiver matches the purple material.*can convert.*orange material.*would match/);
  const b = panelSettingChoice(base, { ...edit, room: 5, kind: 'destination', receiver: [8,10] });
  assert.match(renderSentence(b.clause, palette), /receiver at pixel \(9, 11\).*purple material.*yellow room/i);
  assert.match(renderSentence(b.expected!, palette), /panel 2 selects the yellow room/);
  for (const choice of [a,b]) assert.doesNotMatch(renderSentence(choice.expected!, palette), /convert|deliver|stock/);
});

test('the transfer symbol and the receiving room require distinct selections', () => {
  const move = { ...edit, kind: 'chain' as const, transfer: true, parameter: false, next: { room: 5, material: 2 } };
  const transfer = panelSettingChoice(base, move);
  const target = panelSettingChoice(base, { ...move, parameter: true, point: [45,0] });
  assert.match(renderSentence(transfer.expected!, palette), /selects the transfer at pixel \(23, 9\)/);
  assert.match(renderSentence(target.expected!, palette), /selects the yellow room at pixel \(46, 1\)/);
  const turn = { ...base, facts: { editing: false } };
  assert.equal(panelSettingChoice(turn, move), turn);
});
