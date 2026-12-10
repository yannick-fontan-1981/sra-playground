import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { linePlacementRationale } from '../src/sic/choice-line-placement-rationale.ts';
import { contrastControlsChoice } from '../src/sic/choice-control-probe-rationale.ts';
import { deliveryChoiceRationale } from '../src/sic/choice-oriented-delivery-rationale.ts';
import { traceCoverageChoice } from '../src/sic/choice-trace-coverage-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

// Source F, run 48395000648. Only decision-time facts and palette are retained;
// the large trace search result is reduced to its unchanged conditional scope.
const rows=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-lot4-series07-facts.json.gz',import.meta.url))).toString());
const sample=(game:string,sequence:number)=>structuredClone(rows.find((r:any)=>r.game===game&&r.sequence===sequence));
const text=(choice:any,palette:string[],field:'clause'|'expected'='clause')=>renderSentence(choice[field],palette);

test('all retained decision facts produce valid independent Why and Check without mutation',()=>{
  for(const r of rows){
    if(r.game==='TICT'&&r.sequence<4)continue;
    const before=JSON.stringify(r.facts), fn=r.game==='TICT'?linePlacementRationale:r.game==='WA30'?deliveryChoiceRationale:traceCoverageChoice;
    const c=fn(r.facts,r.evidence);
    assert.equal(isReasoningClause(c.clause,0,()=>true),true,`${r.game} A${r.sequence} Why`);
    assert.equal(isReasoningClause(c.expected,0,()=>true),true,`${r.game} A${r.sequence} Check`);
    assert.deepEqual(c.evidence,[...new Set(r.evidence)]);
    assert.equal(JSON.stringify(r.facts),before);
    assert.doesNotMatch(text(c,r.palette)+text(c,r.palette,'expected'),/undefined|NaN/);
  }
});
test('line choice leads with immediate opposing threat and locates the correct grid',()=>{
  const r=sample('TICT',5);r.facts.gridOrigin=[40,12];r.facts.clickPoint=[46,18];
  const before=text(linePlacementRationale(r.facts,r.evidence),r.palette);
  assert.match(before,/^The placement at row 1, column 2 should prevent/);
  assert.match(before,/pixel \(41, 13\)/);
  r.facts.gridOrigin=[8,12];const after=text(linePlacementRationale(r.facts,r.evidence),r.palette);
  assert.match(after,/pixel \(9, 13\)/);assert.doesNotMatch(after,/pixel \(41, 13\)/);
});
test('new-grid mark roles remain a test, and their ink is measured',()=>{
  const r=sample('TICT',49);let c=linePlacementRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/Check whether the yellow controlled mark/);
  r.facts.markRoles.colors.own='4,8';c=linePlacementRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette,'expected'),/red controlled mark/);
  r.facts.needsConfirmation=false;c=linePlacementRationale(r.facts,r.evidence);
  assert.doesNotMatch(text(c,r.palette),/preserve the earlier roles/);
});
test('restored grid and actual trial counts govern the tied placement',()=>{
  const r=sample('TICT',10), c=linePlacementRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/0 earlier trials/);assert.match(text(c,r.palette),/1 earlier trial/);
  assert.ok(c.evidence.includes(r.facts.restoredRef));
  r.facts.selected.attempts=2;r.facts.candidates.forEach((p:any)=>p.attempts=p.point.join()===r.facts.selected.point.join()?2:3);
  const changed=text(linePlacementRationale(r.facts,r.evidence),r.palette);
  assert.match(changed,/2 earlier trials/);assert.doesNotMatch(changed,/untried|0 earlier trials/);
});
test('line count does not hide the final board-order tie between equally good corners',()=>{
  const r=sample('TICT',6), c=linePlacementRationale(r.facts,r.evidence), why=text(c,r.palette);
  assert.match(why,/3 possible lines/);assert.match(why,/2 possible lines/);
  assert.match(why,/column-then-row order/);
  assert.match(why,/among the placement at row 3, column 1 and the placement at row 3, column 3/);
  r.facts.candidates=r.facts.candidates.filter((p:any)=>p.point.join()!=='2,2');
  const oneCorner=text(linePlacementRationale(r.facts,r.evidence),r.palette);
  assert.match(oneCorner,/3 possible lines/);assert.doesNotMatch(oneCorner,/column-then-row order/);
});
test('complete line names its two earlier cells and checks game progress separately',()=>{
  const r=sample('TICT',58);r.facts.lineCells=[[0,0],[1,1],[2,2]];
  const c=linePlacementRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/2 matching marks occupy row 1, column 1 and row 2, column 2/);
  assert.match(text(c,r.palette,'expected'),/row 3, column 3/);
  assert.match(text(c,r.palette,'expected'),/Check whether the game advances/);
  assert.doesNotMatch(text(c,r.palette),/completed level/);
});
test('control probe distinguishes the clicked square, previous remote return, and next test',()=>{
  const r=sample('TICT',2),f={...r.facts,clickPoint:[40,8],sourcePoint:[8,8],changedRemotePoints:[[32,32]],receiverPoints:[[24,32],[32,32]],minimumChanges:1};
  const c=contrastControlsChoice(f,r.evidence), why=text(c,r.palette), check=text(c,r.palette,'expected');
  assert.equal(isReasoningClause(c.clause,0,()=>true),true);
  assert.equal(isReasoningClause(c.expected,0,()=>true),true);
  assert.match(why,/pixel \(9, 9\)/);assert.match(why,/pixel \(33, 33\)/);assert.match(why,/farthest/);
  assert.match(why,/changed 1 control/);
  assert.match(check,/a visible change appears among/);assert.doesNotMatch(check,/Check whether the remote squares.* change\./);
  f.distanceOrder='nearest';assert.match(text(contrastControlsChoice(f,r.evidence),r.palette),/nearest/);
});
test('delivery decrements the entire selected route, separately from the current movement leg',()=>{
  const r=sample('WA30',586), c=deliveryChoiceRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/17 remaining commands/);assert.doesNotMatch(text(c,r.palette),/25 remaining commands/);
  r.facts.index++;assert.match(text(deliveryChoiceRationale(r.facts,r.evidence),r.palette),/16 remaining commands/);
});
test('handoff preparation names its part and recipient, without claiming a delivery',()=>{
  const r=sample('WA30',553), c=deliveryChoiceRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/Space tests the attachment/);
  assert.match(text(c,r.palette),/row 4, column 12/);assert.match(text(c,r.palette),/may allow the other carrier to test the pickup/);
  assert.match(text(c,r.palette,'expected'),/on the next move/);
  assert.doesNotMatch(text(c,r.palette),/delivered|completed/);
});
test('release checks a resting part at the landing and a stationary controlled carrier',()=>{
  const r=sample('WA30',556), c=deliveryChoiceRationale(r.facts,r.evidence), check=text(c,r.palette,'expected');
  assert.match(check,/row 4, column 12/);assert.match(check,/resting appearance/);assert.match(check,/row 5, column 12 stays/);
});
test('waiting distinguishes earlier tracked positions from the next receiver return',()=>{
  const r=sample('WA30',613), c=deliveryChoiceRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/5 unfilled receivers/);assert.match(text(c,r.palette),/row 8, column 8/);
  assert.match(text(c,r.palette,'expected'),/presence of the resting pieces changes/);
  assert.doesNotMatch(text(c,r.palette,'expected'),/occupy 5|all receivers/);
  r.facts.wait.reserved[0].box=[2,3];assert.match(text(deliveryChoiceRationale(r.facts,r.evidence),r.palette),/row 4, column 3/);
});
test('contact forecast names where and how many turns without claiming its future return',()=>{
  const r=sample('WA30',595), c=deliveryChoiceRationale(r.facts,r.evidence);
  assert.match(text(c,r.palette),/row 6, column 5 after 1 turn/);
  r.facts.interceptApproach.forecastTurns=2;
  const altered=deliveryChoiceRationale(r.facts,r.evidence);
  assert.match(text(altered,r.palette),/after 2 turns/);assert.doesNotMatch(text(altered,r.palette,'expected'),/on the current turn/);
});
test('trace alternatives share a located degree witness only while their witnesses agree',()=>{
  const r=sample('ZIPP',69), c=traceCoverageChoice(r.facts,r.evidence), why=text(c,r.palette);
  assert.match(why,/trace covers 16 of 25 cells/);
  assert.match(why,/from the cell at row 3, column 2/);
  assert.match(why,/row 2, column 2 and row 3, column 1/);
  assert.match(why,/row 3, column 3 with 1 remaining connection/);
  assert.match(why,/requires an entry and an exit/);
  assert.match(text(c,r.palette,'expected'),/new connection appears between the cell at row 3, column 2 and the cell at row 3, column 3/);
  assert.equal((why.match(/needs 2 connections/g)??[]).length,1);
  r.facts.alternatives.findLast((a:any)=>a.reason==='degree').stranded=[4,3];
  assert.equal((text(traceCoverageChoice(r.facts,r.evidence),r.palette).match(/needs 2 connections/g)??[]).length,2);
});
test('early endpoint counts exclude that endpoint, while the final endpoint permits completion',()=>{
  const early=sample('ZIPP',83),final=sample('ZIPP',101);
  assert.match(text(traceCoverageChoice(early.facts,early.evidence),early.palette),/with 18 unvisited cells/);
  const c=traceCoverageChoice(final.facts,final.evidence);
  assert.match(text(c,final.palette),/after 24 covered cells/);assert.match(text(c,final.palette,'expected'),/25 connected cells/);
  assert.match(text(c,final.palette,'expected'),/official score/);
});
test('first complete route does not make the other locally possible option impossible',()=>{
  const r=sample('ZIPP',78), c=traceCoverageChoice(r.facts,r.evidence), why=text(c,r.palette);
  assert.match(why,/row 4, column 3 remains among the possible options/);assert.match(why,/found the complete route first/);
  assert.match(why,/planned test requires 1 visit/);assert.match(why,/role of the modeled endpoint .* remains unconfirmed/);
  assert.match(text(c,r.palette,'expected'),/earlier connections stay visible/);assert.doesNotMatch(why,/only route|acquired rule/);
});
