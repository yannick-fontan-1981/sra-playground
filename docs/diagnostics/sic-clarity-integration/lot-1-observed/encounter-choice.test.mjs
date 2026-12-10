import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';
import {resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {encounterChoice} from './encounter-choice.ts';

const raw=readFileSync(new URL('../../sic-clarity-lot-1/native-7deb0a6a/TU93-source-proof.json.gz',import.meta.url));
assert.equal(createHash('sha256').update(raw).digest('hex'),'0639cb600fb9dfe70948b37be566908f20449fe30c5e837647256af8f1ca5205');
const {examples}=JSON.parse(gunzipSync(raw));
const choice=()=>structuredClone(examples.at(-1).choice);
const read=c=>encounterChoice(c.facts,c.evidence,c.capturedAt.observationRef);
test('the target is named once and clearance is a prediction at the current step',()=>{
  const c=choice(), r=read(c);
  assert.equal(c.capturedAt.sequence,204);
  assert.ok(r);
  assert.ok(isReasoningClause(r.clause));
  assert.equal(resolutionSentence(r.clause),
    'Right can move the controlled piece from pixel (28, 41) onto the target at pixel (34, 41) because SIC predicts that both patrols and the following guard end this step elsewhere.');
  assert.deepEqual(r.facts.projectedPatrols,[[16,21],[16,45]]);
  assert.deepEqual(r.facts.projectedPursuer,[46,27]);
  for(const {choice:other} of examples.slice(177,-1)) assert.equal(read(other),undefined);
});

test('abstain when the evidence, current track, command geometry or forecast disagrees',()=>{
  for (const corrupt of [
    c=>c.evidence=[],
    c=>c.capturedAt.observationRef='different observation',
    c=>c.facts.clearLanding=false,
    c=>c.facts.guardState.learning=true,
    c=>c.facts.guardState.current.patrols[0].heading=[0,0],
    c=>c.facts.guardState.expected.pursuer=c.facts.guardState.to,
    c=>c.facts.guardState.expected.patrols[0].position=c.facts.guardState.to,
    c=>c.facts.guardState.expected.pursuer=c.facts.guardState.expected.patrols[0].position,
    c=>c.facts.controls[c.facts.guardState.input]=[-1,0],
    c=>c.facts.projected[0]++
  ]) { const c=choice(); corrupt(c); assert.equal(read(c),undefined); }
});

test('changing the command, observed offset, target, and patrol count changes the wording',()=>{
  const c=choice(), g=c.facts.guardState;
  g.input='ACTION3';
  g.to=g.current.target=g.expected.at=g.expected.target=[40,21];
  c.facts.projected=[40,21,42,23];
  g.current.patrols.pop();
  g.expected.patrols.pop();
  assert.match(resolutionSentence(read(c).clause),/^Left can move.*target at pixel \(22, 41\).*the patrol and the following guard end/);
});
