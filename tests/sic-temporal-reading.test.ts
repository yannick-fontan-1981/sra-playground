import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { temporalReading } from '../src/sic/temporal-reading.ts';

const source = JSON.parse(gunzipSync(
  readFileSync('public/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz')
).toString('utf8'));
function fixture(action: number) {
  const x = structuredClone(source.examples[action-1]);
  assert.equal(x.sequence, action);
  assert.ok(x.machineChecks.capturedBeforeCommand && x.machineChecks.evidenceAvailableBeforeCommand);
  return { choice: x.choice, command: x.command, before: x.publicBefore.frame as number[][],
    after: x.publicAfter.frame as number[][], frames: x.publicAfter.frames as number[][][] };
}

test('a wait predicts the next sample without seeing its return', () => {
  const {choice,command,before,after,frames} = fixture(9);
  const intent = temporalReading(choice,command,before);
  const returned = temporalReading(choice,command,before,after,frames);
  assert.ok(intent?.reason && intent.expectation && returned?.result);
  assert.equal(intent.result,undefined);
  for (const clause of [intent.reason,intent.expectation,returned.result]) assert.ok(isReasoningClause(clause));
  assert.match(renderSentence(intent.reason),/\b21\b/);
  assert.match(renderSentence(returned.result),/\b41\b/);
  assert.doesNotMatch(renderSentence(intent.reason),/\b192\b/);
});

test('a newly supported period belongs to the return, never to the earlier sample', () => {
  const {choice,command,before,after,frames} = fixture(17);
  const intent = temporalReading(choice,command,before);
  const observed = temporalReading(choice,command,before,after,frames)?.result;
  assert.ok(intent?.expectation && observed && isReasoningClause(observed));
  assert.equal(choice.facts.timing.period,0);
  assert.doesNotMatch(renderSentence(intent.expectation),/\b192\b/);
  assert.match(renderSentence(observed),/\b192\b/);
});

test('the last frame of a forecast is one beyond its interval count', () => {
  const {choice,command,before} = fixture(63);
  const check = temporalReading(choice,command,before)?.expectation;
  assert.ok(check && isReasoningClause(check));
  const text = renderSentence(check);
  assert.match(text,/\b60\b/);
  assert.match(text,/\b61\b/);
  assert.equal(temporalReading(choice,{id:5},before),undefined);
  assert.equal(temporalReading(choice,{id:6,data:{x:command.data.x+4,y:command.data.y}},before),undefined);
  choice.facts.transitFrames++;
  assert.equal(temporalReading(choice,command,before),undefined);
});

test('a mismatched command, sample count or missing mask cannot justify waiting', () => {
  const {choice,command,before} = fixture(9);
  assert.equal(temporalReading(choice,{id:1},before),undefined);
  const inconsistent = structuredClone(choice);
  inconsistent.facts.samples++;
  assert.equal(temporalReading(inconsistent,command,before),undefined);
  choice.facts.timing.samples.pop();
  assert.equal(temporalReading(choice,command,before),undefined);
});

test('a second identical striped actor on a clear tile makes identity ambiguous', () => {
  const {choice,command,before} = fixture(9);
  const [x,y] = choice.facts.origin;
  const destination = x-4;
  const patch = before.slice(y,y+4).map(row=>row.slice(destination,x));
  assert.equal(new Set(patch.flat()).size,1);
  for (const row of before.slice(y,y+4)) row.splice(destination,4,...row.slice(x,x+4));
  rebind(choice,before);
  assert.equal(temporalReading(choice,command,before),undefined);
});

test('a missing, incomplete or contradictory animation does not attest a result', () => {
  const {choice,command,before,after,frames} = fixture(9);
  assert.equal(temporalReading(choice,command,before,after)?.result,undefined);
  assert.equal(temporalReading(choice,command,before,after,frames.slice(0,-1))?.result,undefined);
  const [x,y] = choice.facts.origin;
  after[y]![x] = choice.facts.scene.walls;
  assert.equal(temporalReading(choice,command,before,after,frames)?.result,undefined);
});

// A synthetic board needs its own observation reference. Timing masks encode
// occupied cells independently of the numeric palette labels.
function rebind(choice: ReturnType<typeof fixture>['choice'], before: number[][]) {
  const old = choice.capturedAt.observationRef;
  const ref = old.replace(/:frame:[0-9a-f]+$/,':frame:'+symbolicDigest(before).slice(0,16));
  choice.capturedAt.observationRef = ref;
  choice.evidence = choice.evidence.map((e:string)=>e===old ? ref : e);
}

test('the wait transfers to two independent permutations of the public palette', () => {
  for (const [a,b] of [[6,7],[8,9]] as const) {
    const {choice,command,before,after,frames} = fixture(9);
    const scene = choice.facts.scene;
    const [first,second] = scene.stripe;
    const ink = (p:number) => p===first ? a : p===a ? first : p===second ? b : p===b ? second : p;
    const convert = (grid:number[][]) => grid.map(row=>row.map(ink));
    scene.stripe = scene.stripe.map(ink);
    scene.walls = ink(scene.walls);
    scene.light = ink(scene.light);
    scene.guards.ink = ink(scene.guards.ink);
    const board = convert(before);
    rebind(choice,board);
    const intent = temporalReading(choice,command,board);
    const result = temporalReading(choice,command,board,convert(after),frames.map(convert))?.result;
    assert.ok(intent?.reason && intent.expectation && result && isReasoningClause(result));
    assert.match(renderSentence(result),/\b41\b/);
  }
});
