import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fieldRepairChoice } from '../../../../../src/sic/choice-spatial-rationales.ts';
import { coupledPressureClaritySites } from '../../../../../src/sic/choice-coupled-clarity.ts';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';
import { repairResult } from './repair-results.ts';
import { heldPassage, pairedProbeResult } from './coupled-effects.ts';

const read = file => JSON.parse(gunzipSync(readFileSync(new URL('../../'+file,import.meta.url))));
const palette = JSON.parse(readFileSync(new URL('../../../../../tests/fixtures/sic-dnoi-field-candidate-f.json',import.meta.url))).renderPalette;
const denoise = read('dnoi-field-review-b2094b93.json.gz').rows;
const coupled = read('m0r0-actions-review.json.gz').actions;
const fingerprint = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
const ref = (revision,rows,level=1) => 'lab:epoch:'+level+':revision:'+revision+':frame:'+fingerprint(rows);

test('Scope of the two mixed predictions survives composition, without future rewrites', () => {
  for(const [n,hint,check] of [[42,/2 of 3 independent returns showed red/,/green to red/],
                                  [59,/2 of 4 independent returns showed cyan/,/blue to cyan/]]) {
    const r=denoise[n-1];
    const source=fieldRepairChoice(r.facts,r.evidence);
    const captured=captureChoiceRationale(source,r.capturedAt);
    assert.match(renderSentence(captured.clause,palette),hint);
    assert.match(renderSentence(captured.expected,palette),check);
    assert.equal(captureChoiceRationale({...source,evidence:[r.decisionRef.replace(/revision:\d+:/,'revision:999:')]},r.capturedAt),undefined);
  }
});

// The public images below are synthetic. An edited image is resealed so a contradictory
// result must fail the physical comparison even when the receipt has a valid fingerprint.
function example(won=false) {
  const before=Array.from({length:8},()=>Array(12).fill(1));
  before[2][2]=before[2][3]=14;
  before[2][6]=before[2][7]=8;
  const painted=structuredClone(before);
  painted[2][2]=painted[2][3]=8;
  painted[7][4]=0;
  const after=won?before.map(row=>row.map(()=>0)):painted;
  const frames=won?[before,painted,after]:[painted];
  const fields=[{xs:[2,6],ys:[2],size:[2,1],values:[['2,2',14],['6,2',8]]}];
  const choice={criterion:denoise[0].criterion,capturedAt:{observationRef:ref(5,before),sequence:4,level:1},
    facts:{modelInputs:{fields},point:[2,2],before:14,expected:8}};
  const receipt={sessionId:'lab',sequence:5,command:6,fromLevel:1,toLevel:won?2:1,clickPosition:[3,2],frameCount:frames.length,
    nativeCheck:{family:'sic_field_repair',reason:won?'official_boundary':'local_correspondence_restored',matched:won?null:true}};
  const boards={before,after,frames};
  const read=()=>{
    Object.assign(receipt.nativeCheck,{observationRef:ref(6,after,receipt.toLevel),boardFingerprint:fingerprint(after)});
    return repairResult(receipt,choice,won,boards);
  };
  return {boards,choice,receipt,read};
}
test('A full cell changes, a separator does not, and an external pixel is counted on its own',()=>{
  const output=example().read();
  assert.ok(isReasoningClause(output));
  assert.equal(renderSentence(output,palette),'The cell at pixel (3, 3) changed from green to red. The rest of the pattern stayed unchanged. 1 pixel changed outside the pattern.');
  for(const mutate of [
    e=>e.boards.after[2][2]=9, e=>e.boards.after[2][6]=9, e=>e.boards.after[2][4]=9,
    e=>e.receipt.clickPosition=[6,2], e=>e.receipt.nativeCheck.matched=false, e=>e.receipt.sequence++,
    e=>e.choice.capturedAt.observationRef=ref(4,e.boards.before), e=>e.choice.facts.modelInputs.fields[0].values.pop(),
  ]) {const e=example();mutate(e);assert.equal(e.read(),undefined);}
});
test('A level change needs the old-board animation. The next board never certifies the repair',()=>{
  assert.match(renderSentence(example(true).read(),palette),/^Frame 2 showed .*SIC completed level 1\.$/);
  const missing=example(true);missing.boards.frames=[];assert.equal(missing.read(),undefined);
  const other=example(true);other.boards.frames[1]=other.boards.after;assert.equal(other.read(),undefined);
  const swapped=example(true);swapped.boards.frames.reverse();assert.equal(swapped.read(),undefined);
});
test('Matching two equal pieces is local and preserves both directions. A single survivor is insufficient',()=>{
  const row=coupled[2], before=Array.from({length:64},()=>Array(64).fill(0));
  const rowPaint=(grid,x,ink)=>{ for(let y=49;y<54;y++) grid[y].fill(ink,x,x+5); };
  const after=structuredClone(before);
  rowPaint(before,19,8);rowPaint(before,39,8);
  rowPaint(after,14,8);rowPaint(after,44,8);
  const c={criterion:'coupled_clarity.measure_direction',capturedAt:{...row.capturedAt,observationRef:ref(3,before)},
    facts:{...row.facts,sites:{unit:'pixel',pieces:[[19,49],[39,49]],matchingAppearance:true,projected:null}}};
  const read=()=>pairedProbeResult({sessionId:'lab',fromLevel:1,toLevel:1,sequence:3,command:3,
    nativeCheck:{family:row.family,reason:'compare_both_piece_returns',matched:null,observationRef:ref(4,after),boardFingerprint:fingerprint(after)}},c,before,after);
  assert.match(renderSentence(read()),/\(20, 50\).*\(15, 50\).*\(40, 50\).*\(45, 50\).*opposite directions/);
  rowPaint(after,44,0);assert.equal(read(),undefined);
  rowPaint(after,52,8);assert.equal(read(),undefined);
});
function pressure(n) {
  const f=structuredClone(coupled[n-1].facts);
  const local={field:f.field,positions:f.previous,opened:f.knownGate && f.intendedOpen?[f.changed]:[],closed:[]};
  const stop={pose:{...f.route[0].pose,positions:f.previous},remaining:f.route};
  return {...f,sites:coupledPressureClaritySites(local,f.route,0,stop)};
}
test('The obstacle causes the stop. The plate separately controls another passage',()=>{
  const f=pressure(181),why=renderSentence(heldPassage(f));
  assert.match(why,/obstacle at row 5, column 5 blocks the first piece.*may close the passage at row 8, column 4.*row 8, column 10 open/);
  delete f.sites.obstacle.heldMember;
  assert.equal(heldPassage(f),undefined);
});
test('A claimed crossing must still be in the selected route. The current command is step one',()=>{
  const f=pressure(198),why=renderSentence(heldPassage(f));
  assert.match(why,/can open.*can cross the passage on step 10 at row 8, column 5/);
  f.route[9].gateCrossings=[];
  assert.equal(heldPassage(f),undefined);
});
