import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { renderSentence, isReasoningClause, action } from '../../../../../src/sic/reasoning-english.ts';
import { currentUnoccupied, withImmediateActorObligations } from '../../../../../src/sic/choice-actor-obligations.ts';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';

const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url)));
const rows = Array.from({length:8},(_,i)=>read('../../ss07-review-level-'+(i+1)+'.json').actions).flat();
const {checks,palette} = read('../../campaign-2/ss07-comparisons.json');
const row = n => structuredClone(rows[n-1]);
const initial = action('test');
const changedReason = c=>JSON.stringify(c.clause)!==JSON.stringify(initial);
function assemble({criterion,facts,evidence,capturedAt}) {
  const base={schema:'sic.choice.v1',criterion,clause:initial,facts,evidence};
  const result=withImmediateActorObligations(base);
  // Reprojection of sealed pre-command data matches the native key order.
  assert.equal(JSON.stringify({...result,capturedAt}),JSON.stringify(withImmediateActorObligations({...base,capturedAt})));
  return result;
}
const why = r => !changedReason(assemble(r)) ? undefined : renderSentence(assemble(r).clause,palette);
const check = r => assemble(r).expected && renderSentence(assemble(r).expected,palette);
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);

test('Exact decision sets, unchanged certified route checks and capture before the return',()=>{
  const requested=[...range(5,11),41,42,53,54,58,59,112,113,129,130,140,141,207,208,213,214,233,320,321,327,328,347,390,391,414,415,416,...range(445,498),543,549];
  const retained=[...new Set([...checks.map(r=>r.sequence),...range(446,496)])].sort((a,b)=>a-b);
  const whys=[],expectations=[];
  for (const r of rows){
    const c=assemble(r);
    assert.ok(captureChoiceRationale(c,r.capturedAt),'capture '+r.sequence);
    if(changedReason(c)){
      assert.ok(isReasoningClause(c.clause));
      whys.push(r.sequence);
    }
    if(c.expected){
      assert.ok(isReasoningClause(c.expected));
      assert.equal(r.review.check.verdict,'orange_keep_inherited');
      expectations.push(r.sequence);
    }
  }
  assert.deepEqual(whys,requested);
  assert.deepEqual(expectations,retained);
});

test('Approach, test and selection have separate immediate checks',()=>{
  assert.match(why(row(5)),/3 commands/);
  assert.match(why(row(6)),/2 commands/);
  assert.equal(row(7).check.matched,true);
  assert.match(row(7).inherited.observed,/object stayed/);
  assert.match(check(row(7)),/whether the object reaches row 7, column 4/);
  assert.match(check(row(9)),/after Space/);
  assert.match(why(row(11)),/earlier click selected the green piece/);
  assert.match(why(row(416)),/Right would move the green piece.*can pull the load/);
  assert.doesNotMatch(check(row(416)),/load|column 5/);
  assert.match(check(row(417)),/load moves from row 4, column 3 to row 4, column 4/);
  const changed=row(416);
  changed.facts.next.actor=changed.facts.actor;
  assert.equal(why(changed),undefined);
  assert.equal(check(changed),check(row(416)));
});

test('No future transfer attributed to the active actor. Positions come from the current pose.',()=>{
  assert.match(why(row(41)),/Down would move the green piece.*row 15, column 16.*orange piece.*row 15, column 14/);
  assert.doesNotMatch(why(row(41)),/Space|alignment/);
  for(const n of [208,320,390]){
    const r=row(n);
    assert.equal(r.facts.unoccupied.length,2);
    assert.equal(currentUnoccupied(r.facts).length,1);
    assert.match(why(r),/would free the marked destination/);
    r.facts.forecast.actors.pop();
    assert.equal(why(r),undefined);
  }
  const r=row(41);
  r.facts.relay.future.remaining=0;
  r.facts.relay.future.command='ACTION3';
  assert.equal(why(r),why(row(41)));
  r.facts.next.to=[2,3];
  assert.equal(why(r),undefined);
  for(const n of [371,392])assert.equal(check(row(n)),undefined);
});

test('A stationary piece can project a different subject. A forecast is not a landing.',()=>{
  assert.match(check(row(172)),/green piece moves from row 6, column 7 to row 11, column 12.*object moves from row 11, column 12 to row 6, column 7/);
  assert.match(why(row(347)),/Space may move the load at row 6, column 16 onto the control/);
  assert.match(check(row(347)),/orange piece stays at row 5, column 16.*object moves from row 6, column 16/);
  assert.match(row(347).inherited.observed,/remains unverified/);
  const changed=row(347);
  changed.facts.reflection.evidence='unbound';
  assert.equal(check(changed),undefined);
  assert.equal(why(changed),undefined);
  assert.match(check(row(367)),/occupies the control/);
  assert.match(check(row(368)),/releases the control/);
});

test('Keep pressure during preparation. Test support persistence only on release.',()=>{
  assert.equal(check(row(445)),undefined); // passage change remains a separate question
  for (const n of range(445,496)){
    assert.match(why(row(n)),/green piece must hold the control at row 11, column 5 to keep the temporary crossing open/);
    if(n>445)assert.match(check(row(n)),/green piece holds the control at row 11, column 5/);
  }
  assert.doesNotMatch(check(row(450)),/load/);
  assert.match(check(row(451)),/load moves from row 6, column 11 to row 6, column 10/);
  assert.match(why(row(497)),/Up would release/);
  assert.doesNotMatch(check(row(497)),/release|foothold/);
  assert.match(why(row(498)),/3 loads.*Check whether.*permanent footholds/);
  assert.match(check(row(498)),/footholds remain active/);
  for (const adjust of [
    f=>f.relay.held.after=false, f=>f.actors.find(a=>a.ink!==f.actor).cell=[1,2],
    f=>f.relay.future.command='ACTION2', f=>f.next.actor=f.actors.find(a=>a.ink!==f.actor).ink,
    f=>f.relay.movedLoads=[[1,2]]
  ]) {
    const r=row(450);
    adjust(r.facts);
    assert.equal(why(r),undefined);
    assert.equal(check(r),undefined);
  }
});

test('Different selection colors, locations, movement axis and contradictory calibration',()=>{
  const r=row(416), f=r.facts;
  f.actor=9; f.select=8; f.from=[0,0]; f.actors=[{ink:8,cell:[2,4]},{ink:9,cell:[0,0]}];
  f.next={actor:8,from:[2,4],to:[2,3],command:'ACTION1'};
  Object.assign(f.relay.future,{at:[2,4],target:[2,3],objectFrom:[[2,5]],objectTo:[[2,4]],command:'ACTION1'});
  f.relay.movedLoads=[[2,4]];
  assert.match(why(r),/Up would move the red piece.*load at row 6, column 3/);
  assert.match(check(r),/blue piece at row 1, column 1 to the red piece at row 5, column 3/);
  f.directions.find(d=>d.action==='ACTION1').axis=[1,0];
  assert.equal(why(r),undefined);
  f.actors[0].cell=[0,0];
  assert.equal(check(r),undefined);
});
