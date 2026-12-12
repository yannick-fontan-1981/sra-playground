import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {createReadStream, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {createGunzip} from 'node:zlib';
import {conciseChoice} from '../../../../src/sic/concise-choice-en.ts';
import {orderedContactChoice} from '../../../../src/sic/choice-ordered-contact-rationale.ts';
import {planReading} from '../../../../src/sic/resolution-explanation-migration.ts';

const ref = 'shift:epoch:1:revision:2:frame:0123456789abcdef';
function crossing() {
  const fixed = {axis:1,root:[12,1],tip:[12,10],reference:[14,23],referenceColors:[2,2]};
  const rail = y => ({axis:0,root:[1,y],tip:[9,y],reference:[5,23],referenceColors:[2,1]});
  const progress = [{matched:2,total:2},{matched:1,total:2}];
  const source = orderedContactChoice({
    phase:'compose_stocked_order', command:'ACTION2', predicted:true, measured:['ACTION2'],
    guides:0,receivers:false,transferred:[],counterexample:[],omission:{result:'blocked',remaining:4},
    crossed:{axis:0, active:0, select:false, knownSelection:true, possible:1, progressBefore:progress,
      progressAfter:progress, nextContact:{axis:0,after:1,moved:3}},
  }, {
    before:[rail(3),fixed],after:[rail(7),fixed],activeBefore:0,activeAfter:0,remaining:5,
    landings:[{point:[9,7],ink:1},{point:[5,7],ink:2},{point:[12,7],ink:2}],
    selectionPoint:null,crossesLink:true,
    later:{after:1,landing:[5,11],motion:{before:rail(7),command:'ACTION2'},support:rail(11)},
  }, [ref]);
  return {...source,capturedAt:{observationRef:ref,sequence:1,level:1,stepIndex:0}};
}

test('A crossed shift has distinct landing and reference counts. Check remains per-piece.', () => {
  const read = c => conciseChoice(c, [], 'reason');
  const c = crossing();
  assert.match(read(c), /^Down.*horizontal.*3 pieces should move.*order of 2 pieces.*next contact.*blocked/);
  assert.equal(conciseChoice(c, [], 'expectation'), undefined);
  const duplicate = crossing();
  duplicate.facts.display.landings[2].point = [9,7];
  assert.equal(read(duplicate),undefined);
  c.facts.display.later.motion.before.root = [7,2];
  assert.equal(read(c),undefined);
});

// On the release runner the native archives have already passed their hash
// and chronology checks. Read them in order. No new simulation is necessary.
const root = process.env.P;
const digest = s => createHash('sha256').update(s).digest('hex');
const previous = JSON.parse(readFileSync(new URL('../campaign-6/verdicts.json',import.meta.url)));
async function inspect(game, actions, check) {
  const pending = new Set(actions);
  const reader = createInterface({input:createReadStream(join(root,'fresh',game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip())});
  for await (const line of reader) {
    const row = JSON.parse(line);
    if (row.kind !== 'action' || !pending.delete(row.sequence)) continue;
    const s = row.summary, choice = s.choice;
    const read = (field='reason', c=choice) => planReading({gameCode:game, field, choice:c, palette:row.publicBefore.palette,
      knownEvidence:new Set([row.decisionRef,...choice.evidence]),
      clause:field === 'reason' ? s.reasoning.why : s.reasoning.expected, legacy:field === 'reason' ? s.rationale : s.expected});
    check(row.sequence,read,choice);
    if (!pending.size) break;
  }
  assert.equal(pending.size,0,game);
}

if (root) {
  const cases = {
    SK48:[[286,293],/^\w+ should shift.*4 pieces should move.*order of 3 pieces.*next contact.*mismatch/,
      f => {f.crossed.knownSelection=false;}],
    RECR:[[26,95],/^\d+ tied plans agree on Space.*would remove.*next stage.*next reinforcement.*final encounter/,
      f => {f.candidates[0].kind='other'; f.forecast.enemy.push(0);}],
    RE86:[[412,496],/^\w+ can change.*next contact.*temporary width.*source.*later contact.*assigned marks/,
      f => {f.display.temporaryFit.restoreIn=f.contactIn;}],
    COLM:[[68,78],/^\w+ .*column.*should clear no cells.*lowest forecast.*measured rule/i,
      f => {f.alternativeRank[0] = f.rank[0]+1;}],
    CGWL:[[128,129],/^\w+ should move.*approach.*extends 20 pixels from the carrier along each axis.*within this square.*both pairs/,
      f => {f.guarded.afterHeld=f.display.nextPickup;}],
  };
  for (const [game,[actions,pattern,contradict]] of Object.entries(cases)) {
    test(game+' reuses the pre-command choice and rejects a conflicting certificate', async () => {
      await inspect(game,actions,(n,read,choice) => {
        const approved = read();
        assert.match(approved.text,pattern);
        assert.ok(approved.text.split(/\s+/).length < 100);
        const conflict = structuredClone(choice);
        contradict(conflict.facts);
        assert.equal(read('reason',conflict),undefined,n+' contradiction');
        assert.equal(read('reason',{...choice,expected:undefined}),undefined,n+' missing prediction');
        assert.equal(read('reason',{...choice,evidence:[]}),undefined,n+' missing evidence');
        assert.deepEqual(read('reason',{...choice, result:'unavailable until after command'})?.text,approved.text);
        if (game==='COLM') assert.equal(approved.text.includes('average'),choice.facts.rank[0]===choice.facts.alternativeRank[0]);
        if (game==='CGWL') assert.doesNotMatch(approved.text,/carri(?:ed|es)|pickup|transported/);
      });
    });
  }
  test('All 46 button fields and both earlier crossed-support fields retain their exact text and token',async () => {
    let seen = 0;
    for (const [game,actions] of [['LOGI',Array.from({length:23},(_,i)=>8+i)],['SK48',[220]]]) {
      await inspect(game,actions,(n,read) => {
        for (const field of ['reason','expectation']) {
          const old = previous.find(x => x.game===game && x.sequence===n && x.channel===field);
          const plan = read(field);
          assert.equal(plan.signature,old.signature);
          assert.equal(digest(plan.text),old.composedHash);
          if (game==='SK48') assert.equal(plan.text.split(/\s+/).length,field==='reason' ? 75 : 63);
          seen++;
        }
      });
    }
    assert.equal(seen,48);
  });
}
