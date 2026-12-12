import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { contactPlacement } from '../src/sic/contact-placement.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function packet(n: number) {
  const file = '../docs/diagnostics/sic-clarity-lot-3/series-16-SS01-' + Math.ceil(n / 12) + '.json.gz';
  const p = JSON.parse(gunzipSync(readFileSync(new URL(file, import.meta.url))).toString()).find((v: any) => v.action === n);
  const c = p.summary.choice, f = c.facts;
  const actor = '524c84acc9ad5eca57fd7923';
  const model = { ...f, origin: [0,0], pitch: [6,6], actor, project: { purpose: f.purpose, landing: f.alignment,
    steps: [f.step, f.nextContact] }, decisionPremises: [f.premise, f.nextPremise] };
  const place = () => contactPlacement(model, 0, c.evidence, c.expected);
  const placement = place();
  if (placement) {
    c.facts.placement = placement.proof;
    c.expected = placement.expected;
  }
  const boards = { before:p.before.frame, after:p.after.frame, frames:p.after.frames };
  const result = () => preparedPhysicalReturn(p.receipt, c, false, boards);
  return { p, c, f, model, actor, boards, result, place, placement, show: () => renderSentence(result()!, p.before.palette) };
}

test('A transfer prepares a push but the stationary piece is checked in every frame', () => {
  const { boards, placement, result, show, model, place } = packet(374);
  assert.match(renderSentence(placement!.why), /Space.*row 10, column 13.*push.*row 9, column 13.*if.*row 11, column 13/);
  assert.match(show(), /moved from row 11, column 14.*stayed.*other pattern moved/);
  boards.frames[1][33][38] ^= 1;
  assert.equal(result(), undefined);
  model.decisionPremises[1].destinationFree = false;
  assert.equal(place(), undefined);
});

test('One pixel on a failed walk cannot establish arrival or an absent piece', () => {
  const { p, c, f, actor, boards, result, show } = packet(375);
  c.facts.leg = { source:[38,32,40,34], target:[38,29,40,31], actor, walk:true,
    stationary:[35,26,37,28], objectCell:210, objectRole:f.nextContact.role };
  if (!c.evidence.includes(f.scoring)) c.evidence.push(f.scoring);
  assert.match(show(), /1 orange pixel.*did not appear.*stopped.*outline of the object stayed/);
  assert.doesNotMatch(show(), /piece reached|piece arrived/);
  p.receipt.nativeCheck.matched = true;
  assert.equal(result(), undefined);
  p.receipt.nativeCheck.matched = false;
  boards.after[30][38] = boards.after[30][39];
  boards.frames[0] = boards.after;
  assert.equal(result(), undefined);
});

test('A support used for alignment is never inferred from a colour change or a different witness', () => {
  const { c, place, placement, result, boards, show, f } = packet(377);
  assert.match(renderSentence(placement!.why), /align the transfer.*row 15, column 13/);
  assert.match(renderSentence(placement!.expected), /row 9, column 13 changes.*enters row 10, column 13/);
  assert.match(show(), /vacated cell.*pattern appeared.*does not confirm/);
  c.evidence = c.evidence.filter((id: string) => id !== f.alignment.witness);
  assert.equal(place(), undefined);
  boards.after = boards.before;
  boards.frames[0] = boards.before;
  assert.equal(result(), undefined);
});
