import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { branchReturn } from './branch-return.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

const hash = data => createHash('sha256').update(data).digest('hex');
const raw = readFileSync(new URL('../../sic-clarity-lot-1/native-9cd99f85/SP80-source-proof.json.gz',import.meta.url));
assert.equal(hash(raw),'158ce3259f6921c162ff72eaab4a6bf5c849b3c129ed5d354925e100f438cae8');
const proof = JSON.parse(gunzipSync(raw));
assert.equal(proof.sourceSha,'9cd99f85155c81c634eeffa58b0069ca8324604b');
const cases = proof.examples;
const read = ({choice,publicBefore,publicAfter}) => branchReturn(choice.facts,publicBefore,publicAfter);
const example = n => structuredClone(cases[n-1]);
const text = result => resolutionSentence(result.clause);

test('read only the captured choice and its own pair of public observations', () => {
  assert.equal(cases.length,110);
  const missing = [], tally = {}, fills = [];
  for (const [index,row] of cases.entries()) {
    assert.equal(row.sequence,index+1);
    assert.equal(row.choice.capturedAt.sequence,index);
    assert.equal(row.receipt.sequence,index+1);
    for (const [ref,board] of [[row.choice.capturedAt.observationRef,row.publicBefore],
      [row.receipt.nativeCheck.observationRef,row.publicAfter]]) {
      assert.equal(ref.split(':').pop(),hash(JSON.stringify(board.frame)).slice(0,16));
    }
    const result = read(row);
    if (!result) { missing.push(row.sequence); continue; }
    const {facts,clause} = result;
    assert.ok(isReasoningClause(clause));
    assert.ok(text(result)?.trim());
    tally[facts.kind]=(tally[facts.kind]??0)+1;
    if (facts.kind==='fill') fills.push([row.sequence,facts.frameIndex+1]);
    if (row.choice.facts.phase==='move') assert.equal(facts.matched,true);
    if (row.choice.facts.phase==='learn') assert.equal(facts.matched,undefined);
  }
  assert.deepEqual(tally,{movement:73,selection:12,fill:6});
  assert.deepEqual(missing,Array.from({length:19},(_,i)=>35+i));
  assert.deepEqual(fills,[[8,17],[19,19],[29,22],[54,27],[75,25],[110,22]]);
});

test('separate observed landing, plan and launch, including the occupied elbow anchor', () => {
  const step=read(example(82));
  assert.deepEqual(step.facts,{kind:'movement',from:[13,5],to:[13,6],target:[4,8],matched:true,
    remaining:11,stationary:3,shape:'vertical'});
  assert.doesNotMatch(text(step),/flow|openings|completion/);
  assert.match(text(step),/row 7, column 14/);
  assert.match(text(step),/11 additional moves to reach row 9, column 5/);
  assert.match(text(read(example(100))),/row 15, column 10 while all 4 pieces stayed in place/);
  assert.deepEqual(read(example(109)).facts.to,[7,11]);
  const end=read(example(110));
  assert.deepEqual(end.facts.receivers.map(r=>r.arrival+1),[22,18,19,4]);
  assert.match(text(end),/all 4 openings by frame 22/);
});

test('a contradictory landing is measured independently and cannot authorize the next step', () => {
  const row=example(82);
  row.publicAfter.frame=row.publicBefore.frame;
  const stopped=read(row);
  assert.equal(stopped.facts.matched,false);
  assert.equal(stopped.facts.remaining,undefined);
  assert.match(text(stopped),/stayed at row 6, column 14/);
  assert.match(text(stopped),/predicted a landing at row 7, column 14/);
  const wrong=example(82);
  wrong.choice.facts.step.piece.landing=[9,8];
  assert.deepEqual(read(wrong).facts.to,[13,6]);
  assert.equal(read(wrong).facts.matched,false);
});

test('ambiguous, incomplete, absent, overlapping or inconsistent highlights cannot prove movement or selection', () => {
  const row=example(82), ink=row.choice.facts.model.focusInk;
  row.publicAfter.frame[0][0]=ink;
  assert.equal(read(row),undefined);
  const broken=example(82);
  broken.publicAfter.frame[20][44]=broken.choice.facts.model.background;
  assert.equal(read(broken),undefined);
  const same=example(100);
  same.publicAfter.frame=same.publicBefore.frame;
  assert.equal(read(same),undefined);
  assert.equal(read(example(35)),undefined);
  const changed=example(82);
  changed.publicAfter.frame[41][23]=changed.choice.facts.model.background;
  assert.equal(read(changed),undefined);
});

test('neither a win nor a change of scene replaces the observed incoming front', () => {
  const won=example(110);
  won.publicAfter.frames=[];
  assert.equal(read(won),undefined);
  const late=example(110);
  late.publicAfter.frames.splice(0,21);
  assert.equal(read(late),undefined);
  const inconsistent=example(110);
  inconsistent.publicAfter.frames[21][23][8]=inconsistent.choice.facts.model.background;
  assert.equal(read(inconsistent),undefined);
  const future=example(75);
  future.publicAfter.frame=future.publicAfter.frames[24];
  future.publicAfter.frames=future.publicAfter.frames.slice(0,25);
  assert.equal(read(future),undefined);
  const noProgress=example(110);
  noProgress.publicAfter.levelsCompleted=noProgress.publicBefore.levelsCompleted;
  assert.equal(read(noProgress),undefined);
});

test('the focus follows the public palette, position and shape after translation and relabelling', () => {
  for(const n of [57,82,100,110]) {
    const row=example(n), m=row.choice.facts.model;
    const original=text(read(row));
    const shift=rows=>rows.map(r=>[99,...r.map(v=>v+19)]);
    m.origin[0]++;
    m.focusInk+=19;
    m.background+=19;
    if(m.capInk!==undefined) m.capInk+=19;
    for(const p of m.pieces) p.ink+=19;
    for(const b of [row.publicBefore,row.publicAfter]) { b.frame=shift(b.frame); b.frames=b.frames.map(shift); }
    assert.equal(text(read(row)),original);
  }
});

test('two independent calibration fixtures bind the control, footprint and measured axis', () => {
  const board = (x,y,w,h,ink) => ({
    frame:Array.from({length:12},(_,r)=>Array.from({length:16},(_,c)=>
      x<=c && c<x+w && y<=r && r<y+h ? ink : 7)),frames:[],level:10,levelsCompleted:9,
  });
  for (const [tangent,from,to,ink,w,h,command,shape,leading] of [
    [1,[3,2],[6,2],2,1,4,'ACTION4','vertical','Right moved the vertical bar from pixel (4, 3) to pixel (7, 3)'],
    [0,[6,7],[6,5],12,6,1,'ACTION1','horizontal','Up moved the horizontal bar from pixel (7, 8) to pixel (7, 6)'],
  ]) {
    const f={variant:'linear',phase:'learn',positions:[from],step:{command,piece:{from,shape}},
      model:{unit:1,axis:1-tangent,tangent,highlight:ink,goal_boxes:[],sources:[],
        bars:[{position:from,hue:ink,length:Math.max(w,h)}]}};
    const result=branchReturn(f,board(...from,w,h,ink),board(...to,w,h,ink));
    assert.deepEqual(result.facts.to,to);
    assert.ok(text(result).startsWith(leading));
  }
});
