/** Read-only characterization and physical truth checks, with no admission writes or game execution.
 * Run with node --test docs/diagnostics/sic-clarity-lot-2/common-candidates/observed-priority/observed.test.mjs
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import test from 'node:test';
import {projectResolutionReasoning, observedBoardClause} from '../../../../../src/sic/resolution-reasoning.ts';
import {resultClauses, resolutionSentence} from '../../../../../src/sic/resolution-language-en.ts';
import {measureCompartments, readInhabitants, openGates, gateRegion} from '../../../../../src/sic/compartment-growth.ts';

const fixture = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url)));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const unpack = payload => JSON.parse(gunzipSync(Buffer.from(payload, 'base64')));
const rows = fixture.records.map(({rawGzip,...record}) => {
  const raw = unpack(rawGzip);
  return {...record,...raw,choice:raw.decision.resolutionEvidence.choice,
    facts:raw.decision.resolutionEvidence.choice.facts};
});
const [refused, selected, moved, passage, panel] = rows;
const at = (board,[x,y]) => board[y][x];
const patch = (board,[x,y],radius=2) => board.slice(y-radius,y+radius+1).map(line=>line.slice(x-radius,x+radius+1));
const xy = p=>p.map(n=>n+1);
const center = ([l,t,r,b]) => [(l+r)/2,(t+b)/2];
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const changed = (a,b) => a.flat().reduce((n,v,i)=>n+(v!==b[i>>6][i%64]),0);

// Both ends of the same action matter. A correct-looking value copied from an
// adjoining action, an earlier animation image or a different game is insufficient.
function bound(r) {
  const {receipt,choice} = r;
  const ref = (revision,hash) => receipt.sessionId+':epoch:'+r.level+':revision:'+revision+':frame:'+hash.slice(0,16);
  return receipt.sequence===r.sequence && receipt.fromLevel===r.level && receipt.toLevel===r.level
    && choice.capturedAt.sequence===r.sequence-1 && choice.capturedAt.observationRef===r.beforeRef
    && receipt.nativeCheck.observationRef===r.afterRef
    && ref(r.sequence,digest(r.before))===r.beforeRef && ref(r.sequence+1,digest(r.after))===r.afterRef
    && r.beforeSha256===digest(r.before) && r.afterSha256===digest(r.after)
    && r.factsSha256===digest(r.facts) && same(choice.facts,r.facts)
    && r.criterion===choice.criterion && r.check.matched===receipt.nativeCheck.matched;
}

for (const r of rows) {
  test(r.game+' A'+r.sequence+' · reproduce the three exclusive baseline alternatives on the native receipt', () => {
    assert.ok(bound(r));
    assert.equal(r.receipt.nativeCheck.observationFacts,undefined);
    const {receipt,decision,before,after,frames} = r;
    const reasoning = projectResolutionReasoning(receipt, decision, false, {before,after,frames});
    const boardFinding = observedBoardClause(receipt, false);
    assert.equal(reasoning.evidenceRef,r.afterRef);
    assert.deepEqual(JSON.parse(JSON.stringify(reasoning.finding)),r.reasoningFinding);
    assert.deepEqual(JSON.parse(JSON.stringify(boardFinding)),r.boardFinding);
    assert.equal(reasoning.findingCoversObservation,undefined);
    const clauses = resultClauses({command:receipt.command, check:r.check, reasoning, boardFinding});
    assert.equal(clauses.length,3);
    const count = changed(before,after);
    assert.equal(count,receipt.changes.totalPixels);
    for (const [i,clause] of clauses.entries()) {
      const text = resolutionSentence(clause,r.palette,r.choice);
      assert.equal(text,r.observed.alternatives[i]);
      assert.notEqual(text,r.observed.inherited);
      if (i<2) {
        assert.equal(clause.verb,'change');
        assert.equal(clause.subject.head,'pixel');
        assert.equal(clause.subject.count,count);
      } else {
        assert.equal(clause.verb,r.check.matched?'support':'contradict');
        assert.equal(clause.object.head,'prediction');
      }
    }
  });
}

test('A different return or a changed board invalidates a physical claim', () => {
  assert.equal(bound({...selected,afterRef:moved.afterRef}),false);
  assert.equal(bound({...moved,after:moved.frames[0]}),false);
  assert.equal(bound({...panel,choice:passage.choice}),false);
  assert.equal(bound({...refused,facts:{...refused.facts,nextCenter:[46,44]}}),false);
  assert.equal(bound({...passage,receipt:{...passage.receipt,toLevel:4}}),false);
});

test('R11L · selection, placement and refusal stay separate in the recorded order', () => {
  assert.equal(refused.afterRef,selected.beforeRef);
  assert.equal(selected.afterRef,moved.beforeRef);
  const rf=refused.facts, sf=selected.facts, mf=moved.facts;
  assert.deepEqual(xy(rf.nextCenter),[33,56]);
  assert.notDeepEqual(patch(refused.after,rf.nextCenter),patch(refused.before,rf.center));
  assert.deepEqual(patch(refused.after,rf.center),patch(refused.before,rf.center));
  assert.equal(refused.check.matched,false);
  // The rejected target belongs to the marker. It is not the missing piece's center.
  for (const next of [sf,mf]) {
    const refusal=next.lastRejected;
    assert.equal(refusal.observationRef,refused.afterRef);
    assert.equal(refusal.mismatch,'piece_colors');
    assert.deepEqual(refusal.prediction,rf.nextCenter);
    assert.deepEqual(xy(refusal.destination),[20,59]);
    assert.deepEqual(refusal.destination,rf.move);
  }
  assert.equal(sf.selecting,true);
  assert.deepEqual(xy(sf.anchor),[47,53]);
  assert.notDeepEqual(patch(selected.before,sf.anchor),patch(selected.after,sf.anchor));
  assert.deepEqual(patch(selected.after,sf.anchor),patch(refused.before,rf.anchor));
  const positions = selected.tracked.focus.filter(x=>['Linked piece before this click','Earlier contact','Other linked piece'].includes(x.label));
  assert.equal(positions.length,3);
  for(const {box} of positions) assert.deepEqual(patch(selected.before,center(box)),patch(selected.after,center(box)));
  assert.notDeepEqual(patch(selected.after,sf.nextCenter),patch(selected.before,sf.center));
  assert.equal(mf.selecting,false);
  assert.deepEqual(mf.move,sf.move);
  assert.deepEqual(xy(mf.move),[4,51]);
  assert.deepEqual(xy(mf.nextCenter),[25,44]);
  assert.deepEqual(mf.nextCenter,mf.move.map((v,i)=>Math.floor((v+rf.anchor[i])/2)));
  assert.deepEqual(patch(moved.after,mf.nextCenter),patch(moved.before,mf.center));
  assert.notDeepEqual(patch(moved.after,mf.center),patch(moved.before,mf.center));
  assert.deepEqual(patch(moved.frames[moved.tracked.frameIndex],mf.nextCenter),patch(moved.before,mf.center));
  assert.notDeepEqual(mf.destination,mf.nextCenter);
});

// Reconstruct the room layout on an earlier frame before
// the opening of further doors. The meter mask belongs to this witness only.
function access(board) {
  const {calibration} = fixture;
  const setup = unpack(calibration.frameGzip);
  assert.equal(digest(setup),calibration.beforeSha256);
  assert.ok(calibration.sequence<passage.sequence && passage.choice.evidence.includes(calibration.afterRef));
  assert.equal(calibration.ref,passage.receipt.sessionId+':epoch:'+passage.level+':revision:'+calibration.sequence+':frame:'+calibration.beforeSha256.slice(0,16));
  const layout=measureCompartments(setup);
  const f=passage.facts;
  const gates=openGates(layout,board);
  const reachable=gateRegion(f.tracked.room,gates);
  const companions=f.companions.filter(x=>reachable.has(x.room));
  const meter = Array.from({length:13},(_,i)=>board[1][2+i*2]);
  assert.match(meter.join(''),/^1*2*$/);
  return {open:gates.some(g=>same(g.point,f.gate)), turns:meter.filter(p=>p===1).length,
    rooms:new Set(companions.map(c=>c.room)).size,companions:companions.length,
    red:readInhabitants(layout,board).filter(o=>o.color===f.tracked.color&&o.area===f.tracked.area).map(o=>xy(center(o.box)))};
}

test('UPST · one more room, two reachable companions, one turn spent and no immediate meeting', () => {
  assert.deepEqual(xy(passage.facts.gate),[50,35]);
  assert.deepEqual(access(passage.before),{open:false, turns:9, rooms:0, companions:0, red:[[32,35]]});
  assert.deepEqual(access(passage.after),{open:true, turns:8, rooms:1, companions:2, red:[[46,35]]});
  const f=passage.facts, returned=passage.frames[passage.tracked.frameIndex];
  assert.equal(at(returned,f.gate),at(passage.after,f.gate));
  assert.equal(returned[1][18],passage.after[1][18]);
  const redCenter=access(passage.after).red[0];
  assert.ok(f.companions.every(c=>xy(center(c.box))[0]>redCenter[0]+1));
  assert.notDeepEqual(returned,passage.after);
  const shut=structuredClone(passage.after);
  const [x,y]=f.gate;
  shut[y][x]=at(passage.before,f.gate);
  assert.equal(access(shut).rooms,0);
  assert.equal(access(shut).turns,8);
  const noSpend=structuredClone(passage.after);
  noSpend[1][18]=passage.before[1][18];
  assert.equal(access(noSpend).open,true);
  assert.equal(access(noSpend).turns,9);
});

function occupancy(board) {
  const f=panel.facts;
  const returned=f.positions.map((from,i)=>{
    const to=f.expected[i], color=at(panel.before,from);
    if(at(board,to)===color) return to;
    if(at(board,from)===color) return from;
    return null;
  });
  return {moved:returned.filter((p,i)=>p&&!same(p,f.positions[i])).length,
    targets:f.context.frames.length,
    seated:f.context.frames.filter(frame=>same(frame.point,returned[frame.room])).length,
    follows:returned.every((p,i)=>same(p,f.expected[i]))};
}
function solid(board,[left,top,right,bottom],ink) {
  return board.slice(top,bottom+1).every(line=>line.slice(left,right+1).every(v=>v===ink));
}
test('CATR · the two samples move apart without swapping sides, and five of seven frames are filled', () => {
  const f=panel.facts,control=f.settings[f.selected];
  assert.deepEqual(xy(control.point),[11,48]);
  const [left,right]=control.samples;
  const blue=at(panel.before,left),orange=at(panel.before,right);
  assert.notEqual(blue,orange);
  assert.ok(solid(panel.before,left,blue)&&solid(panel.before,right,orange));
  const leftOut=[4,45,5,46],rightOut=[15,45,16,46];
  assert.ok(solid(panel.after,leftOut,blue)&&solid(panel.after,rightOut,orange));
  assert.ok(!solid(panel.after,left,blue)&&!solid(panel.after,right,orange));
  assert.ok(!solid(panel.after,rightOut,blue)&&!solid(panel.after,leftOut,orange));
  assert.deepEqual(occupancy(panel.before),{moved:0,targets:7,seated:4,follows:false});
  const expected={moved:2,targets:7,seated:5,follows:true};
  assert.deepEqual(occupancy(panel.after),expected);
  assert.deepEqual(occupancy(panel.frames[panel.tracked.frameIndex]),expected);
  assert.deepEqual(f.positions.flatMap((from,i)=>same(from,f.expected[i])?[]:[[xy(from),xy(f.expected[i])]]),
    [[[41,18],[38,18]], [[47,21],[53,21]]]);
  const missing=structuredClone(panel.after);
  missing[20][52]=panel.before[20][52];
  assert.equal(occupancy(missing).follows,false);
  assert.equal(occupancy(missing).seated,4);
});
