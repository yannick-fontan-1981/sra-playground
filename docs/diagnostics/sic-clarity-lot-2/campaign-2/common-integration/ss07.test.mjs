import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';
import { actorCompositionClarityCandidate } from '../../../../../src/sic/actor-composition-clarity-candidate.ts';
import { currentUnoccupied, immediateActorCheck } from './actor-obligations.ts';

const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url)));
const rows = Array.from({length:8},(_,i)=>read('../../ss07-review-level-'+(i+1)+'.json').actions).flat();
const {checks,palette} = read('../ss07-comparisons.json');
const row = n => structuredClone(rows[n-1]);
const proposal = ({facts,evidence}) => immediateActorCheck(facts,evidence);
const render = r => renderSentence(proposal(r),palette);
function reject(n,...changes) {
  for (const change of changes) {
    const r=row(n);
    change(r.facts,r);
    assert.equal(proposal(r),undefined,'A'+n+' '+change);
  }
}

test('Reproduce every proposed Check with the earlier decision facts, without displacing an admitted Check',()=>{
  const actual=[];
  for(const r of rows) {
    const clause=proposal(r);
    if(!clause) continue;
    assert.ok(isReasoningClause(clause));
    assert.equal(r.review.check.verdict,'orange_keep_inherited');
    actual.push({level:r.level,sequence:r.sequence,criterion:r.criterion,before:r.decisionRef,
      legacy:r.inherited.check,composed:r.composed.check,experimental:renderSentence(clause,palette)});
  }
  assert.deepEqual(actual,checks);
});

test('Selection inspects both positions even when the next contact is immediate',()=>{
  const clicks=rows.filter(r=>r.facts.select!==undefined);
  assert.equal(clicks.length,29);
  for(const r of clicks) assert.match(render(r),/selection mark moves from .* to .*stay in place/);
  assert.doesNotMatch(render(row(416)),/column 5|object/);
  assert.match(render(row(417)),/green piece moves from row 4, column 4 to row 4, column 5.*object moves from row 4, column 3 to row 4, column 4/);
  reject(416,f=>f.actors.pop(),f=>f.actors[0].cell=f.actors[1].cell,f=>f.from=[2,2],f=>f.command='ACTION4');
  reject(417,f=>f.relay.future.remaining++,f=>f.relay.future.command='ACTION1',f=>f.relay.future.objectFrom=[]);
});

test('Approach, attempted withdrawal and unknown input have distinct obligations',()=>{
  for(const n of [1,2,3,4]) assert.equal(proposal(row(n)),undefined);
  for(const n of [5,6,8]) assert.match(render(row(n)),/object at row 6, column 4 stays in place/);
  reject(5,f=>f.next.command='ACTION2',f=>f.planned++,f=>f.next.actor=14);
  reject(6,f=>f.next.command='ACTION1',f=>f.next.contact=[0,1]);
  reject(8,f=>f.next.command='ACTION1');
  assert.match(render(row(9)),/^Compare .*after Space\.$/);
  reject(9,f=>f.command='ACTION2');
  const withdrawal=row(7);
  assert.equal(withdrawal.check.matched,true);
  assert.match(withdrawal.inherited.observed,/object stayed/);
  assert.match(render(withdrawal),/Check whether the object reaches row 7, column 4/);
  assert.match(render(row(11)),/green piece.*Check whether the object reaches row 6, column 5/);
  reject(7,f=>f.command='ACTION1',(f,r)=>r.evidence=[]);
});

test('Preserve a reciprocal landing and distinguish a stationary actor from its reflected load',()=>{
  assert.match(render(row(172)),/green piece moves from row 6, column 7 to row 11, column 12.*object moves from row 11, column 12 to row 6, column 7/);
  assert.match(render(row(347)),/orange piece stays at row 5, column 16.*object moves from row 6, column 16 to row 3, column 13/);
  reject(172,f=>f.reflection.landings.pop(),f=>f.relay.swap='actor');
  reject(347,f=>f.reflection.evidence='unbound',f=>f.control.release=true,f=>f.reflection.landings.push([15,4]));
  for(const n of [371,392]) assert.equal(proposal(row(n)),undefined);
  const r=row(221);
  assert.deepEqual(actorCompositionClarityCandidate(r.facts,r.evidence).blockers.sort(),
    ['passage_transition_not_captured','reflection_origin_geometry_not_captured']);
});

test('Count destinations from the retained starting positions for this command, even when a piece is about to leave',()=>{
  for(const n of [208,320,390]){
    const f=row(n).facts;
    assert.equal(f.unoccupied.length,2);
    assert.equal(currentUnoccupied(f).length,1);
    f.forecast.actors[0].to=[55,55];
    assert.equal(currentUnoccupied(f).length,1);
    f.forecast.actors.pop();
    assert.equal(currentUnoccupied(f),undefined);
    delete f.forecast;
    assert.equal(currentUnoccupied(f),undefined);
  }
  const f=row(208).facts;
  f.forecast.actors.find(p=>p.ink!==f.actor).from=f.goals[1];
  assert.deepEqual(currentUnoccupied(f),[]);
});

test('An approach cannot assert a control effect and a release cannot request continued pressure',()=>{
  for(const n of [329,346]) assert.doesNotMatch(render(row(n)),/occupies|releases/);
  assert.match(render(row(347)),/object occupies the control/);
  assert.match(render(row(367)),/green piece occupies the control/);
  assert.match(render(row(368)),/green piece releases the control/);
  reject(367,f=>f.control.release=true,f=>f.index--);
  reject(368,f=>f.control.release=false,f=>f.control.at=[2,3]);
});

test('Hold the control through transport, then select the holder before testing the three footholds',()=>{
  assert.match(render(row(451)),/control at row 11, column 5 remains held/);
  assert.doesNotMatch(render(row(497)),/release|foothold/);
  assert.match(render(row(498)),/column 9, row 6, column 10, and row 6, column 11.*after the release.*footholds remain active/);
  reject(498,f=>f.relay.held.before=false,f=>f.relay.held.after=true,
    f=>f.relay.future.objectFrom.pop(),f=>f.relay.addedSupports.splice(0,1),f=>f.relay.future.at=[0,1]);
});
