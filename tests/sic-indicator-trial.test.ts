import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { indicatorTrial } from '../src/sic/indicator-trial.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';

const examples=JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/REGN-source-proof.json.gz')).toString()).examples;
const sample=(index=47)=>structuredClone(examples[index-1]);
const inspect=x=>indicatorTrial(x.choice,x.command,x.publicBefore.frame,x.publicAfter.frame,x.receipt);

test('A rotated footprint is evidence for a trial, not identity in the returned image',()=>{
  const x=sample(), read=inspect(x)!;
  const front=indicatorTrial(x.choice,x.command,x.publicBefore.frame)!;
  assert.deepEqual(front.reason,read.reason);
  assert.deepEqual(front.expectation,read.expectation);
  assert.equal(front.result,undefined);
  assert.match(renderSentence(front.reason!,x.palette),/Right.*marker.*Right.*blue shape at pixel \(8, 62\).*white marker at pixel \(58, 62\)/);
  assert.match(renderSentence(read.result!,x.palette),/All 3 pixels kept.*All 9 pixels changed.*All 32 pixels kept.*lost track.*unconfirmed/);
});

test('A landmark on an even-width mask is a pixel, not a fractional address',()=>{
  const x=sample(26), read=inspect(x)!;
  assert.match(renderSentence(read.expectation!,x.palette),/green marker containing pixel \(34, 7\)/);
  assert.match(renderSentence(read.result!,x.palette),/no matching shape/);
  const alternate=sample(27);
  assert.match(renderSentence(inspect(alternate)!.result!,alternate.palette),/2 matching shapes.*unconfirmed/);
});

test('Absent evidence, foreign commands, duplicate peers and damaged outlines block transfer',()=>{
  for (const change of [
    x=>x.choice.evidence.pop(), x=>x.command.id=1,
    x=>x.choice.facts.preview.peers[1]=x.choice.facts.preview.peers[0],
    x=>x.choice.facts.preview.witness.epoch=x.choice.capturedAt.level+1,
    x=>x.choice.facts.preview.witness.indicatorForm='unknown',
    x=>x.choice.expected.prediction.follow.subject.count++,
    x=>{x.publicBefore.frame[60][7]++;
      const at=x.choice.capturedAt;
      at.observationRef=at.observationRef.slice(0,-16)+symbolicDigest(x.publicBefore.frame).slice(0,16);
      x.choice.evidence[0]=at.observationRef;}
  ]) {
    const x=sample();
    change(x);
    assert.equal(inspect(x),undefined);
  }
});

test('A mismatched verdict or a substituted image cannot be used as an unobserved arrival',()=>{
  for (const change of [
    x=>x.receipt.nativeCheck.experimentVerdict='refuted',
    x=>x.receipt.nativeCheck.observationFacts.actual=[1,1],
    x=>x.receipt.nativeCheck.observationFacts.peers--,
    x=>x.receipt.nativeCheck.observationRef=undefined,
    x=>x.publicAfter.frame[0][0]++,
    x=>x.receipt.publicBoundary.state='WIN'
  ]) {
    const x=sample();
    change(x);
    assert.equal(inspect(x)!.result,undefined);
  }
});

test('A refutation requires the measured outline away from the predicted position',()=>{
  for (const n of [3,41,56,57]) {
    const x=sample(n);
    assert.match(renderSentence(inspect(x).result,x.publicBefore.palette),/contradicted the prediction/);
    x.receipt.nativeCheck.observationFacts.actual=x.choice.facts.preview.indicated;
    assert.equal(inspect(x).result,undefined);
  }
});
