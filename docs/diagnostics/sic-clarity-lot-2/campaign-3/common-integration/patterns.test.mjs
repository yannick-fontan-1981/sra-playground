import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fieldRepairChoice } from '../../../../../src/sic/choice-spatial-rationales.ts';
import { coupledPressureClaritySites, coupledClarityRationale, heldPassage } from '../../../../../src/sic/choice-coupled-clarity.ts';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';
import { patternFinding } from '../../../../../src/sic/pattern-finding.ts';
import { trackedCheck } from '../../../../../src/sic/tracked-configuration.ts';
import { pressureCellBox, pressureOpen } from '../../../../../src/sic/pressure-coupled-route.ts';
const measure=(receipt,choice,won,boards)=>patternFinding(receipt,{family:receipt.nativeCheck.family,resolutionEvidence:{choice}},won,boards);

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
    return measure(receipt,choice,won,boards);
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
  const read=()=>measure({sessionId:'lab',fromLevel:1,toLevel:1,sequence:3,command:3,
    nativeCheck:{family:row.family,reason:'compare_both_piece_returns',matched:null,observationRef:ref(4,after),boardFingerprint:fingerprint(after)}},c,false,{before,after});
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
  assert.match(why,/obstacle at row 5, column 5 blocks the first piece.*may close the passage from row 8, column 4 to row 8, column 6.*row 8, column 10 open/);
  delete f.sites.obstacle.heldMember;
  assert.equal(heldPassage(f),undefined);
});
test('A claimed crossing must still be in the selected route. The current command is step one',()=>{
  const f=pressure(198),why=renderSentence(heldPassage(f));
  assert.match(why,/can open.*can cross the passage on step 10 at row 8, column 5/);
  f.route[9].gateCrossings=[];
  assert.equal(heldPassage(f),undefined);
});

test('The first command of the next probe retains the prior sample and the remaining test order',()=>{
  const row=coupled[2], fact={...row.facts,sites:{unit:'pixel',matchingAppearance:true,pieces:[[19,49],[39,49]],projected:null}};
  const proposal=coupledClarityRationale(fact,row.evidence);
  const choice=captureChoiceRationale(proposal,row.capturedAt);
  assert.match(renderSentence(choice.clause),/Down moved both pieces in the same direction.*Left and Right.*Test Left/);
  assert.doesNotMatch(renderSentence(choice.clause),/opposite|15, 50|45, 50/);
  assert.match(renderSentence(choice.expected),/both pieces .*20, 50.*40, 50.*displacement of each piece.*their directions/);
});

test('Predicted colour and tie-break at the retained prefix are distinct from the preceding response',()=>{
  const r=denoise[41];
  const choice=fieldRepairChoice(r.facts,r.evidence);
  const why=renderSentence(choice.clause,palette);
  assert.match(why,/predicts red for the green cell at pixel \(25, 19\)/);
  assert.match(why,/unchanged cells at pixel \(9, 19\) and pixel \(9, 35\)/);
  assert.match(why,/Column-then-row order ranks this cell first among 6 tied repairs/);
  assert.match(why,/2 of 3 independent returns showed red/);
  const altered=structuredClone(r.facts);
  altered.candidates[1].support++;
  assert.doesNotMatch(renderSentence(fieldRepairChoice(altered,r.evidence).clause,palette),/ranks this cell first/);
});

function sealed(before,after,family,criterion,facts,command,check,point) {
  const choice={criterion,facts,capturedAt:{level:1,sequence:1,observationRef:ref(2,before)}};
  const receipt={sessionId:'lab',sequence:2,command,fromLevel:1,toLevel:1,clickPosition:point,
    nativeCheck:{family,...check,observationRef:ref(3,after),boardFingerprint:fingerprint(after)}};
  return measure(receipt,choice,false,{before,after});
}

test('Check asks about the tracked sites. A completed intermediate step does not prove the final combination',()=>{
  const before=[[9,0,14,6]],after=[[10,3,14,6]];
  const factors=[{site:[0,0],values:[9,10]},{site:[2,0],values:[14,12]},{site:[3,0],values:[6,15]}];
  const trial={from:'000',expected:'100',target:'101',action:'ACTION6:0,0'};
  const config={trial,factors};
  const sites=factors.map(({site,values},i)=>({site,from:values[0],expected:values[+trial.expected[i]],
    target:values[+trial.target[i]],actual:after[0][site[0]]}));
  const run=(point=[0,0],changed=after,extra={})=>sealed(before,changed,'test_prepared','prepared.shortest_untried_configuration',config,6,{
    observationFacts:{schema:'sic.configuration-return.v1',sites,beforeRef:ref(2,before),afterRef:ref(3,changed),
      observedIn:'settled_board',combinationVerified:true,...extra}},point);
  assert.match(renderSentence(trackedCheck(config),palette),/while 2 tracked sites keep their colors/);
  assert.match(renderSentence(run(),palette),/2 tracked sites kept their colors.*intermediate combination is visible/);
  assert.equal(run([0,0],[[10,3,12,6]]),undefined);
  assert.equal(run([2,0]),undefined);
  assert.equal(run([0,0],after,{observedIn:'old_board_animation'}),undefined);
});

test('Matched control alone cannot certify the two positions, the stop and a physical opening or closure',()=>{
  for(const [n,verb] of [[181,'closed'],[198,'opened']]){
    const f=pressure(n), field=f.field, stop=f.route[0].pose.cell;
    const paint=positions=>{
      const rows=Array.from({length:64},()=>Array(64).fill(0));
      const open=pressureOpen(field,positions);
      for(const [i,ink] of field.terrain.entries()){
        if(ink===null) continue;
        const [l,t,r,b]=pressureCellBox(field,i);
        for(let y=t;y<=b;y++) for(let x=l;x<=r;x++)
          rows[y][x]=positions.includes(i)?field.paint:stop===i&&x>l&&y>t&&x<r&&y<b?1:open[field.gateOf[i]]?field.floor:ink;
      }
      return rows;
    };
    const before=paint(f.previous),after=paint(f.projected);
    const run=()=>sealed(before,after,'sic_verify_coupled_route','coupled_clarity.obstacle_holds_member',
      f,Number(f.input.slice(6)),{matched:true,reason:'verify_movable_stop_joint_positions_and_passages'});
    assert.match(renderSentence(run()),new RegExp('obstacle stayed.*'+verb+' when the second piece'));
    const [x,y]=pressureCellBox(field,field.relations[f.changed].gates[0]);
    after[y][x]=before[y][x];
    assert.equal(run(),undefined);
  }
});
