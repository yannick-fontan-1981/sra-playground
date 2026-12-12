import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { deliveryChoiceRationale, type DeliveryChoiceFacts } from '../src/sic/choice-oriented-delivery-rationale.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';

type Fixture = { sequence:number; level:number; facts:DeliveryChoiceFacts; evidence:string[]; palette:string[];
  capturedAt:CapturedChoiceRationale['capturedAt']; continuation?:CapturedChoiceRationale['continuation'];
  d6afComposed:{reason:string;expectation:string;result:string}; legacy:{reason:string;expectation:string;result:string} };
// Native decision-time facts from d6af9503, run 48474969792. No new facts or
// selected commands are synthesized. Counterfactual changes below are local
// test inputs, and are never presented as observations from that replay.
const rows=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-oriented-delivery-clarity-d6af.json.gz',import.meta.url))).toString()).rows as Fixture[];
const sample=(sequence:number)=>structuredClone(rows.find(row=>row.sequence===sequence)!);
const choice=(row:Fixture)=>deliveryChoiceRationale(row.facts,row.evidence);
const text=(row:Fixture,field:'clause'|'expected'='clause')=>renderSentence(choice(row)[field]!,row.palette);

test('68 native decisions preserve facts, proof refs, and explicit JSON while Why and Check validate independently',()=>{
  assert.equal(rows.length,68);
  for(const row of rows){
    const before=structuredClone(row),c=choice(row);
    assert.equal(isReasoningClause(c.clause,0,ref=>row.evidence.includes(ref)),true,`A${row.sequence} Why`);
    assert.equal(isReasoningClause(c.expected,0,ref=>row.evidence.includes(ref)),true,`A${row.sequence} Check`);
    assert.deepEqual(c.facts,row.facts);assert.deepEqual(c.evidence,[...new Set(row.evidence)]);
    assert.ok(captureChoiceRationale(c,row.capturedAt,row.continuation??undefined),`A${row.sequence} capture`);
    assert.doesNotThrow(()=>retainNativeJson(c),`A${row.sequence} native JSON`);
    assert.deepEqual(row,before);
    assert.doesNotMatch(text(row)+text(row,'expected'),/undefined|NaN/);
  }
});

test('transfer compares the full movement cost separately from the remaining movement leg',()=>{
  const row=sample(550);
  assert.match(row.legacy.reason,/3 moves left.*5 movement commands/);
  assert.match(row.d6afComposed.reason,/3 remaining moves/);assert.doesNotMatch(row.d6afComposed.reason,/5 commands/);
  assert.match(text(row),/3 remaining moves/);assert.match(text(row),/5 commands for movement/);
  row.facts.transfer!.moves=7;
  assert.match(text(row),/7 commands for movement/);assert.match(text(row),/3 remaining moves/);
  row.facts.route!.remaining=1;
  assert.match(text(row),/1 remaining move/);assert.match(text(row),/7 commands for movement/);
  row.facts.index=1;
  assert.doesNotMatch(text(row),/7 commands for movement|among 7 compared routes/);
  assert.match(text(sample(553)),/2 commands for movement/);
});

test('the shared site and uncertain second pickup survive the transfer explanation',()=>{
  const row=sample(553),why=text(row);
  assert.match(why,/Space tests the attachment/);assert.match(why,/shared site at row 4, column 12/);
  assert.match(why,/may allow the other carrier to test the pickup/);
  assert.doesNotMatch(why,/enables the pickup|delivered|completed/);
  row.facts.transfer!.handoff=false;
  assert.match(text(row),/receiver at row 4, column 12/);
  assert.doesNotMatch(text(row),/shared site|other carrier to test the pickup/);
});

test('carrying requires room for both the controlled carrier and the identified loaded part',()=>{
  const row=sample(554),why=text(row);
  assert.match(why,/has space for the controlled carrier and the piece with the white border at row 6, column 12/);
  row.facts.held=[10,5];
  assert.match(text(row),/has space for the controlled carrier and the piece with the white border at row 6, column 11/);
  row.facts.held=null;
  assert.doesNotMatch(text(row),/has space for the controlled carrier and/);
});

test('a proved turn in place prepares attachment without inventing translation',()=>{
  const row=sample(562),why=text(row);
  assert.match(why,/row 9, column 13 rotates in place toward the piece.*row 8, column 13/);
  assert.match(why,/prepare a test of attachment/);assert.doesNotMatch(why,/approaches the position at row 9, column 13/);
  row.facts.prediction!.pose=[12,7];
  assert.doesNotMatch(text(row),/rotates in place/);
  assert.match(text(sample(569)),/align the orientation toward the piece.*prepare a test of attachment/);
});

test('release Why retains the resting condition and Check preserves the actual facing',()=>{
  for(const sequence of [577,608]){
    const row=sample(sequence);
    assert.match(text(row),/after the detachment/);assert.match(text(row),/resting appearance/);
    assert.match(text(row,'expected'),/controlled carrier.*stays at/);
    assert.match(text(row,'expected'),sequence===577?/downward orientation/:/leftward orientation/);
    row.facts.face=[1,0];assert.match(text(row,'expected'),/rightward orientation/);
  }
  assert.match(text(sample(556)),/occupies the shared site at row 4, column 12/);
});

test('interception retains both locations and the timed turn is linked to the predicted arrival',()=>{
  const route=sample(587);
  assert.match(text(route),/contact with the other carrier at row 12, column 4/);
  assert.match(text(route),/must have the downward orientation at row 11, column 4/);
  route.facts.goal=[1,2];assert.match(text(route),/contact of the other carrier at row 3, column 2/);
  const timed=sample(595);
  assert.match(text(timed),/arrival of the other carrier at row 6, column 5 after 1 turn/);
  assert.match(text(timed),/row 7, column 5 rotates in place toward the contact at row 6, column 5/);
  assert.match(text(timed,'expected'),/on the current turn at row 6, column 5/);
  timed.facts.interceptApproach!.forecastTurns=2;
  assert.match(text(timed),/after 2 turns/);assert.doesNotMatch(text(timed,'expected'),/on the current turn/);
});

test('carrier contact checks leaving its contact cell and keeps controlled position and facing',()=>{
  const row=sample(596),expected=text(row,'expected');
  assert.match(expected,/other carrier leaves the contact at row 6, column 5/);
  assert.match(expected,/row 7, column 5 stays at row 7, column 5/);assert.match(expected,/upward orientation/);
  assert.doesNotMatch(expected,/disappear/);
  row.facts.face=[-1,0];assert.match(text(row,'expected'),/leftward orientation/);
});

test('the wait guard does not also require observed external transport to remain motionless',()=>{
  for(const sequence of [609,611,612,613]){
    const row=sample(sequence);
    assert.equal(row.facts.partExpectation,'unchanged');
    assert.match(text(row,'expected'),/tracked piece.* moves/);
    assert.doesNotMatch(text(row,'expected'),/other pieces preserve|projected positions|projected borders/);
    row.facts.partExpectation='projected';
    assert.doesNotMatch(text(row,'expected'),/projected positions|projected borders/);
  }
  const ordinary=sample(609);delete ordinary.facts.wait;
  assert.match(text(ordinary,'expected'),/other pieces preserve the positions and the borders/);
});

test('pending means a resting piece is still needed, without asserting that the receiver is empty',()=>{
  const current=sample(609);
  assert.match(text(current),/6 unfilled receivers need resting pieces/);
  assert.doesNotMatch(text(current),/remain empty|stay empty/);
  assert.match(text(current,'expected'),/presence of the resting pieces changes among the tracked receivers/);
  assert.doesNotMatch(text(current,'expected'),/all receivers|occupy 6/);
  current.facts.pending=current.facts.pending.slice(1);
  assert.match(text(current),/5 unfilled receivers need resting pieces/);
});

test('continued waits mark frozen positions and counts as earlier observations and preserve the true witness',()=>{
  const row=sample(613),why=text(row),expected=text(row,'expected'),ref=row.facts.wait!.reserved[0]!.sources.at(-1)!;
  assert.equal(row.facts.index,2);assert.notEqual(ref,row.capturedAt.observationRef);
  assert.match(why,/earlier observation showed that the other carrier moved the tracked piece to row 8, column 8/);
  assert.match(why,/earlier observation showed before this sequence that 5 unfilled receivers needed resting pieces/);
  assert.match(expected,/tracked piece with the earlier position at row 8, column 8 moves/);
  assert.doesNotMatch(expected,/tracked piece at row 8, column 8 moves/);
  const captured=captureChoiceRationale(choice(row),row.capturedAt,row.continuation)!;
  assert.ok(JSON.stringify(captured.clause).includes('"evidenceActionRef":"'+ref+'"'));
  assert.ok(!JSON.stringify(captured.clause).includes('"kind":"reference","unit":"action","index":612'));
  assert.deepEqual(captured.evidence,[...new Set(row.evidence)]);
  row.facts.index=0;
  assert.match(text(row),/5 unfilled receivers need resting pieces/);
  assert.doesNotMatch(text(row,'expected'),/earlier position/);
});

test('a single coupling witness does not become a fabricated witnessed movement',()=>{
  const row=sample(613),reserved=row.facts.wait!.reserved[0]!;
  reserved.sources=reserved.sources.slice(-1);
  assert.match(text(row),/earlier observation showed the piece at row 8, column 8/);
  assert.doesNotMatch(text(row),/other carrier moved the tracked piece/);
  reserved.box=[2,3];assert.match(text(row),/showed the piece at row 4, column 3/);
});

test('transferred attachment keeps the already-facing condition only when pose and face prove it',()=>{
  for(const sequence of [553,563]){
    const row=sample(sequence),before=structuredClone(row),why=text(row);
    assert.match(why,/is in front of the controlled carrier/);
    assert.match(why,/Space tests the attachment/);
    assert.deepEqual(row,before);
    row.facts.face=[1,0];
    assert.doesNotMatch(text(row),/is in front of/);
    assert.match(text(row),/Space tests the attachment/);
  }
});

test('interception facing belongs to the planned stance, not the current travelling orientation',()=>{
  for(const [sequence,facing] of [[587,'downward'],[589,'leftward'],[594,'upward']] as const){
    const row=sample(sequence),stance=row.facts.interceptApproach!.stance;
    const expected='must have the '+facing+' orientation at row '+(stance[1]+1)+', column '+(stance[0]+1);
    assert.ok(text(row).includes(expected));
    const required:[number,number]=[row.facts.goal![0]-stance[0],row.facts.goal![1]-stance[1]];
    row.facts.face=[-required[1],required[0]];
    assert.ok(text(row).includes(expected));
    assert.match(text(row),/prepare the contact with the other carrier/);
    row.facts.goal=stance;
    assert.doesNotMatch(text(row),/must have the .* orientation/);
  }
});

test('a selected receiving contact locates a possible future pickup without inventing the peer location',()=>{
  // The new field is injected for a causal boundary test. It is not claimed
  // as a field from d6af; the L1 replay verifies its native sector capture.
  const row=sample(550),transfer=row.facts.transfer!;
  assert.equal(transfer.receivingContact,undefined);
  assert.doesNotMatch(text(row),/pickup.* from row/);
  transfer.receivingContact=[11,2];
  const why=text(row);
  assert.match(why,/may allow the other carrier to test the pickup.*from row 3, column 12/);
  assert.doesNotMatch(why,/other carrier at row 3, column 12|other carrier occupies|other carrier will/);
  transfer.receivingContact=[12,2];
  assert.match(text(row),/pickup.*from row 3, column 13/);
  transfer.handoff=false;
  assert.doesNotMatch(text(row),/pickup.*from row|may allow the other carrier/);
});

test('the extra selected contact remains explicit native JSON and changes no command or prior fact',()=>{
  const row=sample(550),prior=structuredClone(row),contact:[number,number]=[11,2];
  row.facts.transfer!.receivingContact=contact;
  const c=choice(row);
  assert.doesNotThrow(()=>retainNativeJson(c));
  assert.equal(isReasoningClause(c.clause,0,ref=>row.evidence.includes(ref)),true);
  assert.equal(isReasoningClause(c.expected,0,ref=>row.evidence.includes(ref)),true);
  assert.ok(captureChoiceRationale(c,row.capturedAt,row.continuation??undefined));
  assert.equal(c.facts.command,prior.facts.command);
  assert.deepEqual(c.evidence,[...new Set(prior.evidence)]);
  const restored=structuredClone(c.facts) as DeliveryChoiceFacts;
  assert.deepEqual(restored.transfer!.receivingContact,contact);
  delete restored.transfer!.receivingContact;
  assert.deepEqual(restored,prior.facts);
  assert.deepEqual(row.facts.transfer!.receivingContact,contact);
  const absent=sample(550);
  assert.doesNotThrow(()=>retainNativeJson(choice(absent)));
  const invalid={...choice(absent),facts:{...absent.facts,transfer:{...absent.facts.transfer!,receivingContact:undefined}}};
  assert.throws(()=>retainNativeJson(invalid),/explicit JSON values/);
});

test('carrier contact names the verified front relation and keeps the uncertain removal test',()=>{
  const row=sample(596),before=structuredClone(row),why=text(row);
  assert.deepEqual(row.facts.pose,[4,6]);assert.deepEqual(row.facts.face,[0,-1]);assert.deepEqual(row.facts.goal,[4,5]);
  assert.match(why,/The other carrier at row 6, column 5 is in front of the controlled carrier at row 7, column 5/);
  assert.match(why,/Check whether Space clears the route of the delivery/);
  assert.doesNotMatch(why,/facing contact|disappeared|was removed/);
  assert.deepEqual(row,before);assert.doesNotThrow(()=>retainNativeJson(choice(row)));
  const expected=text(row,'expected');
  row.facts.face=[1,0];
  assert.doesNotMatch(text(row),/is in front of/);
  assert.match(text(row),/occupies the contact at row 6, column 5/);
  assert.match(text(row,'expected'),/rightward orientation/);
  row.facts.face=before.facts.face;assert.equal(text(row,'expected'),expected);
  delete row.facts.goal;assert.doesNotMatch(text(row),/is in front of|undefined|NaN/);
});

test('part refutations render only retained cell and border tuples from the already received return',()=>{
  for(const sequence of [558,559]){
    const row=sample(sequence),before=structuredClone(row),revision=row.facts.revision!;
    assert.equal(revision.cause,'parts');assert.ok(row.evidence.includes(revision.observationRef));
    assert.deepEqual(revision.expected,sequence===558?[[[11,3],3]]:[[[12,3],null]]);
    assert.deepEqual(revision.actual,sequence===558?[[[11,3],5]]:[[[12,3],5]]);
    const why=text(row),c=choice(row);
    assert.match(why,/earlier route expected/);
    assert.match(why,/return of the earlier action showed/);
    assert.match(why,sequence===558?/expected a piece with the .* border at row 4, column 12/:/expected no piece at row 4, column 13/);
    assert.match(why,sequence===558?/showed a piece with the .* border at row 4, column 12/:/showed a piece with the .* border at row 4, column 13/);
    assert.doesNotMatch(why,/empty receiver|will show|will contradict/);
    assert.ok(JSON.stringify(c.clause).includes('"evidenceActionRef":"'+revision.observationRef+'"'));
    const captured=captureChoiceRationale(c,row.capturedAt,row.continuation??undefined)!;
    assert.ok(captured);assert.equal(revision.observationRef,row.capturedAt.observationRef);
    assert.ok(renderSentence(captured.clause,row.palette).includes('return of action '+row.capturedAt.sequence+' showed'));
    assert.doesNotThrow(()=>retainNativeJson(c));assert.doesNotThrow(()=>retainNativeJson(captured));
    assert.deepEqual(c.facts,row.facts);assert.deepEqual(c.evidence,[...new Set(row.evidence)]);assert.deepEqual(row,before);
    const changed=sample(sequence);changed.facts.revision!.actual=[[(sequence===558?[11,3]:[12,3]),null]];
    if(sequence===558)assert.match(text(changed),/showed no piece at row 4, column 12/);
    else assert.doesNotMatch(text(changed),/earlier route expected|showed no piece/);
  }
});

test('refutation tuple boundaries do not invent an absent cell, empty receiver or historical action',()=>{
  const scalar=sample(570);
  assert.equal(scalar.facts.revision!.expected,4);assert.equal(scalar.facts.revision!.actual,4);
  assert.match(text(scalar),/earlier return contradicted the projected placement/);
  assert.doesNotMatch(text(scalar),/earlier route expected|return of the earlier action showed/);
  for(const invalid of [undefined,4,[],[[[11,3]]],[[[11,3],null],[[11,3],5]],[[[11,-1],3]]] as unknown[]){
    const row=sample(558);
    if(invalid===undefined)delete row.facts.revision!.expected;else row.facts.revision!.expected=invalid;
    assert.match(text(row),/earlier return contradicted the projected placement/);
    assert.doesNotMatch(text(row),/earlier route expected|return of the earlier action showed/);
    assert.doesNotThrow(()=>retainNativeJson(choice(row)));
  }
  const otherCell=sample(558);otherCell.facts.revision!.actual=[[[12,3],5]];
  assert.doesNotMatch(text(otherCell),/earlier route expected|return of the earlier action showed/);
  const missingProof=sample(558),ref=missingProof.facts.revision!.observationRef;
  missingProof.evidence=missingProof.evidence.filter(item=>item!==ref);
  assert.doesNotMatch(text(missingProof),/earlier route expected|return of the earlier action showed/);
  const historical=sample(558),earlier=historical.evidence.find(item=>item!==historical.capturedAt.observationRef)!;
  assert.ok(earlier);historical.facts.revision!.observationRef=earlier;
  const captured=captureChoiceRationale(choice(historical),historical.capturedAt,historical.continuation??undefined)!;
  assert.ok(captured);assert.ok(JSON.stringify(captured.clause).includes('"evidenceActionRef":"'+earlier+'"'));
  assert.doesNotMatch(renderSentence(captured.clause,historical.palette),new RegExp('return of action '+historical.capturedAt.sequence+' showed'));
});
