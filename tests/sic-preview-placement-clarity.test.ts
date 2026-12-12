import assert from 'node:assert/strict';
import test from 'node:test';
import { previewPlacementClarityChoice, previewPlacementReturnFacts, composePreviewPlacementReturn, readPreviewPlacementReturn,
  type PreviewPlacementClarityFacts } from '../src/sic/preview-placement-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { previewPackingTransform } from '../src/logos-engine/v6-preview-packing-calculus.ts';
import { readFileSync } from 'node:fs';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { executeWorkflow } from '../src/logos-engine/interpreter.ts';
import { createSicVerifyPreviewPlacement } from '../src/sic/preview-placement.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

test('the first probe and its skipped successor survive the native state boundary', async () => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-preview-placement-probe-boundary.json', import.meta.url), 'utf8'));
  const family = createSicVerifyPreviewPlacement();
  family.restore!({ state: fixture.state, transfer: null });
  await family.attachPrograms!({ async registerProgram(workflowId, callbacks, module) {
    assert.ok(module);
    return { workflowId, async run(inputs) {
      const result = await executeWorkflow(module, workflowId, inputs, callbacks);
      const statements = result.trace.map(item => item.statementId);
      return { result: result.value, receipt: { workflow: workflowId, src_hash: module.source_hash, src_status: 'completed' as const,
        executed_statements: statements, all_executed_statements: statements, instruction_quantum: 128 as const,
        instructions: result.instructions, trace: result.trace, execution_engine: 'logos-engine.typescript' as const,
        reference_commit: fixture.sourceSha, reference_semantic_hash: module.semantic_hash } };
    } };
  } });
  const observe = (packet: any, ref: string) => measureNativeObservation({ frame_rows: packet.frame,
    frame_hash: ref.split(':frame:')[1]!, level: packet.level, levels_completed: packet.levelsCompleted,
    available_action_refs: packet.availableActionIds.map((id: number) => 'ACTION' + id), state: packet.state, palette: packet.palette },
    Number(ref.split(':revision:')[1]!.split(':')[0]), fixture.sessionId);
  const persist = (value: unknown) => {
    const graph = splitNativeState(value, 'preview-probe-regression');
    const fragments = new Map(graph.fragments.map(fragment => [fragment.id, fragment.value]));
    return hydrateNativeState(graph.root, id => fragments.get(id));
  };
  for (const row of fixture.rows) {
    const before = await observe(row.before, row.evidence.beforeRef), after = await observe(row.after, row.evidence.afterRef);
    const inputs = row.before.availableActionIds.map((id: number) => ({ action_ref: 'ACTION' + id, data: {} }));
    const proposal = await family.propose(before, row.before.frame, inputs, 20);
    assert.ok(proposal); assert.equal(proposal.strategy, 'test_preview_control');
    const facts = proposal.clarityFacts![0]!;
    assert.deepEqual(persist(facts), facts, 'facts must contain explicit JSON values before the action is acquired');
    assert.equal(facts.input, row.action === 2 ? 'ACTION1' : 'ACTION2');
    if (row.action === 2) assert.equal(Object.hasOwn(facts, 'skippedProbe'), false);
    else assert.equal(facts.skippedProbe, 'ACTION1');
    const choice = proposal.steps![0]!.resolutionExplanation!.choice!;
    assert.ok(captureChoiceRationale(choice, { observationRef: before.observation_ref, sequence: row.action - 1, level: 1, stepIndex: 0 }));
    const result = await family.record!(before, after, proposal.actions[0]!, row.before.frame, row.after.frame, proposal, 0, row.after.frames);
    assert.deepEqual(persist(result.resolutionObservation), result.resolutionObservation);
    assert.ok(readPreviewPlacementReturn(result.resolutionObservation, before.observation_ref, after.observation_ref));
    // Resume through the same lossless state boundary used by the native runtime.
    family.restore!(persist(family.state!()) as any);
  }
});

const editorial = JSON.parse(readFileSync(new URL('./fixtures/sic-preview-placement-editorial.json', import.meta.url), 'utf8'));
const recorded = (action: number) => editorial.cases.find((row: { action: number }) => row.action === action);

test('Space changes orientation at a fixed anchor and names an actual newly covered cell', () => {
  for (const [action, x, y] of [[45,18,18],[46,8,23],[75,23,8]] as const) {
    const row = recorded(action), f = row.choiceFacts as PreviewPlacementClarityFacts;
    const choice = previewPlacementClarityChoice(f, row.evidence.cited);
    const why = renderSentence(choice.clause), expected = renderSentence(choice.expected!);
    assert.match(why, /rotates by 1 quarter turn with the clockwise direction/);
    assert.match(why, /anchor of the projected outline stays in place/);
    assert.doesNotMatch(why, /reaches pixel/);
    assert.match(expected, new RegExp(`covers the cell at pixel \\(${x}, ${y}\\)`));
    assert.ok(f.measuredControl!.evidence.every(ref => choice.evidence.includes(ref)), 'the earlier control proof is cited');
    const altered = { ...f, predictedPose: { ...f.predictedPose!, mask: f.currentPose.mask } };
    assert.doesNotMatch(renderSentence(previewPlacementClarityChoice(altered, row.evidence.cited).clause), /rotates by/);
  }
});

test('ambiguous shape changes preserve their measured area, distinguishing cell and uncertainty even after a fit', () => {
  for (const [action, x, y] of [[45,18,18],[46,8,23],[75,23,8]] as const) {
    const row = recorded(action), r = row.returnFacts;
    assert.ok(readPreviewPlacementReturn(r, r.beforeRef, r.afterRef));
    assert.equal(r.learnedEffect, null);
    const text = renderSentence(composePreviewPlacementReturn(r));
    assert.match(text, /same region with 3 columns and 3 rows/);
    assert.match(text, new RegExp(`covers the cell at pixel \\(${x}, ${y}\\)`));
    assert.match(text, /exact transform of the outline remains unconfirmed/);
    assert.doesNotMatch(text, /outline rotated/);
    assert.match(text, /returned shape matched the projected shape/);
    if(action===45)assert.match(text,/SIC can continue the route of the placement/);
    if (action !== 45) {
      assert.match(text, /fills the assigned space/);
      assert.match(text, /SIC can select the next piece/);
    }
  }
});

test('an occluded placed piece remains unconfirmed while the selected outline can be measured', () => {
  const row = recorded(7), r = row.returnFacts;
  assert.equal(r.otherPiecesPreserved, null);
  assert.ok(readPreviewPlacementReturn(r, r.beforeRef, r.afterRef));
  const text = renderSentence(composePreviewPlacementReturn(r));
  assert.match(text, /moved one cell from pixel/);
  assert.match(text, /positions of the placed pieces remain unconfirmed/);
  assert.doesNotMatch(text, /placed pieces stayed in place/);
  assert.equal(readPreviewPlacementReturn({ ...r, otherPiecesPreserved: 'yes' }, r.beforeRef, r.afterRef), undefined);
});

test('the real first decision names retained controls only under the existing transfer condition', async () => {
  for (const action of [20,37,104]) {
    const row = recorded(action), before = row.before;
    const observation = await measureNativeObservation({ frame_rows: before.frame,
      frame_hash: row.evidence.beforeRef.split(':frame:')[1], level: before.level, levels_completed: before.levelsCompleted,
      available_action_refs: before.availableActionIds.map((id: number) => 'ACTION' + id), state: before.state }, action, row.sessionId);
    const inputs = before.availableActionIds.map((id: number) => ({ action_ref: 'ACTION' + id, data: {} }));
    const family = createSicVerifyPreviewPlacement();
    await family.attachPrograms!({ async registerProgram(workflowId, callbacks, module) {
      assert.ok(module);
      return { workflowId, async run(inputs) {
        const result = await executeWorkflow(module, workflowId, inputs, callbacks);
        const statements = result.trace.map(item => item.statementId);
        return { result: result.value, receipt: { workflow: workflowId, src_hash: module.source_hash, src_status: 'completed' as const,
          executed_statements: statements, all_executed_statements: statements, instruction_quantum: 128 as const,
          instructions: result.instructions, trace: result.trace, execution_engine: 'logos-engine.typescript' as const,
          reference_commit: editorial.sourceSha, reference_semantic_hash: module.semantic_hash } };
      } };
    } });
    const transfer = { completed: before.levelsCompleted, controls: row.state.controls, evidence: row.state.evidence };
    family.restore!({ state: row.state, transfer });
    const proposal = await family.propose(observation, before.frame, inputs, 300);
    assert.ok(proposal);
    const choice = proposal.steps![0]!.resolutionExplanation!.choice!;
    assert.match(renderSentence(choice.clause), new RegExp(`retained controls of level ${before.levelsCompleted}`));
    assert.equal(proposal.clarityFacts![0]!.retainedControls!.count, 5);
    for (const control of Object.values(row.state.controls) as { evidence: string[] }[]) {
      assert.ok(control.evidence.every(ref => choice.evidence.includes(ref)));
    }
    family.restore!({ state: row.state, transfer: { ...transfer, completed: before.levelsCompleted - 1 } });
    const stale = await family.propose(observation, before.frame, inputs, 300);
    assert.ok(stale);
    assert.doesNotMatch(renderSentence(stale.steps![0]!.resolutionExplanation!.choice!.clause), /retained controls/);
  }
});

test('a skipped probe is tied to the same arrangement, while a repeated probe uses a different arrangement', () => {
  const first = recorded(3), repeated = recorded(4);
  const choice = previewPlacementClarityChoice({ ...first.choiceFacts, skippedProbe: 'ACTION1' }, first.evidence.cited);
  assert.match(renderSentence(choice.clause), /SIC tested Up with the same arrangement at pixel \(28, 3\)/);
  assert.match(renderSentence(choice.clause), /Down ranks first among 4 untested controls/);
  assert.match(renderSentence(previewPlacementClarityChoice(repeated.choiceFacts, repeated.evidence.cited).clause), /tested Up with the different arrangement/);
});

test('native propose and both recorded prefix steps retain their own measured facts and anchors',async()=>{
  const fixture=JSON.parse(readFileSync(new URL('./fixtures/sic-preview-placement-public-return.json',import.meta.url),'utf8'));
  const family=createSicVerifyPreviewPlacement();
  family.restore!({state:fixture.state,transfer:null});
  await family.attachPrograms!({async registerProgram(workflowId,callbacks,module){
    assert.ok(module);
    return {workflowId,async run(inputs){
      const result=await executeWorkflow(module,workflowId,inputs,callbacks);
      const statements=result.trace.map(x=>x.statementId);
      return {result:result.value,receipt:{workflow:workflowId,src_hash:module.source_hash,src_status:'completed' as const,
        executed_statements:statements,all_executed_statements:statements,instruction_quantum:128 as const,
        instructions:result.instructions,trace:result.trace,execution_engine:'logos-engine.typescript' as const,
        reference_commit:fixture.sourceSha,reference_semantic_hash:module.semantic_hash}};
    }};
  }});
  const observe=(packet:any,ref:string)=>measureNativeObservation({frame_rows:packet.frame,
    frame_hash:ref.split(':frame:')[1]!,level:packet.level,levels_completed:packet.levelsCompleted,
    available_action_refs:packet.availableActionIds.map((id:number)=>'ACTION'+id),state:packet.state,palette:packet.palette},
    Number(ref.split(':revision:')[1]!.split(':')[0]),fixture.sessionId);
  const first=fixture.rows[0],before=await observe(first.before,first.evidence.beforeRef);
  const inputs=first.before.availableActionIds.map((id:number)=>({action_ref:'ACTION'+id,data:{}}));
  const proposal=await family.propose(before,first.before.frame,inputs,100);
  assert.ok(proposal);assert.equal(proposal.strategy,'move_preview_into_partition');assert.equal(proposal.actions.length,2);
  for(const [index,row] of fixture.rows.entries()){
    const from=await observe(row.before,row.evidence.beforeRef),to=await observe(row.after,row.evidence.afterRef);
    const command=proposal.actions[index]!;
    assert.equal((await family.after(proposal,index,from,to,row.before.frame,row.after.frame)).matched,true);
    const result=await family.record(from,to,command,row.before.frame,row.after.frame,proposal,index,row.after.frames??[row.after.frame]);
    assert.ok(result.resolutionObservation,'the native runtime only carries resolutionObservation');
    const facts=readPreviewPlacementReturn(result.resolutionObservation,from.observation_ref,to.observation_ref);
    assert.ok(facts);assert.equal(facts.fitted,index===1);assert.equal(facts.choice.stepsLeft,1-index);
    assert.deepEqual(facts.pose?.anchor,index===0?[5,0]:[4,0]);
    assert.equal(readPreviewPlacementReturn(result.resolutionObservation,first.evidence.beforeRef,first.evidence.afterRef),index===0?facts:undefined);
  }
});

const beforeRef='preview-test:epoch:6:revision:106:frame:abc123';
const afterRef='preview-test:epoch:6:revision:107:frame:123abc';
function facts(remaining=4):PreviewPlacementClarityFacts{
  const mask:[number,number][]=[[0,0],[0,1],[0,2],[0,3],[0,4]];
  const currentPose={anchor:[5,0] as [number,number],mask}, assignedPose={anchor:[4,0] as [number,number],mask};
  return {phase:'move_preview_into_partition',cells:5,remainingPieces:remaining,selectedFits:false,predictedFits:true,
    stepsLeft:0,controls:5,eligibleProbes:0,assignedCells:[[4,0],[4,1],[4,2],[4,3],[4,4]],selectedCells:[[5,0],[5,1],[5,2],[5,3],[5,4]],
    packing:{partitions:8,costs:[45,41,49,50,50],selectedCost:41,unique:false},
    input:'ACTION1',currentPose,addressedPose:currentPose,assignedPose,predictedPose:assignedPose,
    addressedColor:9,offset:[2,2],pitch:5,originalPieces:5,placedPieces:4-remaining,probeOptions:[],repeatedControl:false,
    measuredControl:{kind:'translation',delta:[-1,0],evidence:[beforeRef]}};
}

test('a local fit and final frame fill have different reasons without repeating the original 41-command cost',()=>{
  const local=facts(), final=facts(0);
  const a=previewPlacementClarityChoice(local,[beforeRef]), b=previewPlacementClarityChoice(final,[beforeRef]);
  assert.ok(captureChoiceRationale(a,{observationRef:beforeRef,sequence:105,level:6,stepIndex:0}));
  assert.match(renderSentence(a.clause),/4 remaining placements/);
  assert.doesNotMatch(renderSentence(a.clause),/41 commands|last region/);
  assert.match(renderSentence(b.clause),/last region of the frame/);
  assert.match(renderSentence(a.expected!),/fills the assigned space/);
  assert.match(renderSentence(b.expected!),/placed pieces stay in place/);
});

test('selection tests and reports its color while keeping outline movement separate',()=>{
  const f={...facts(),phase:'select_piece_for_partition' as const,input:'ACTION6',predictedPose:null,predictedFits:false};
  const c=previewPlacementClarityChoice(f,[beforeRef]);
  assert.match(renderSentence(c.clause),/initial plan of 5 pieces.*41 commands/);
  assert.match(renderSentence(c.expected!),/selection color/);
  const result=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:f.addressedPose,selectionColor:14},true,null,null);
  assert.equal(readPreviewPlacementReturn(result,beforeRef,afterRef),result);
  const text=renderSentence(composePreviewPlacementReturn(result));
  assert.match(text,/selection color/);assert.match(text,/selected piece stayed in place/);
  assert.doesNotMatch(text,/moved|fills the assigned space/);
  const partial=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:null,selectionColor:14},true,null,null);
  assert.match(renderSentence(composePreviewPlacementReturn(partial)),/shape of the outline remains unconfirmed/);
  assert.doesNotMatch(renderSentence(composePreviewPlacementReturn(partial)),/stayed in place/);
});

test('the returned fit enables the next piece; property order does not change physical pose equality',()=>{
  const f=facts();
  const observed={mask:f.assignedPose.mask,anchor:f.assignedPose.anchor};
  // The earlier control informed the choice. Only the actual pair of frames can certify the returned translation.
  const prior=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:observed,learnedEffect:f.measuredControl},true,1,null);
  assert.equal(readPreviewPlacementReturn(prior,beforeRef,afterRef),undefined);
  const learnedEffect={...f.measuredControl!,evidence:[beforeRef,afterRef]};
  const r=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:observed,learnedEffect},true,1,null);
  assert.equal(r.fitted,true);assert.equal(readPreviewPlacementReturn(r,beforeRef,afterRef),r);
  const text=renderSentence(composePreviewPlacementReturn(r));
  assert.match(text,/from pixel \(3, 28\) to pixel \(3, 23\)/);
  assert.match(text,/shape of the outline remained unchanged/);
  assert.match(text,/4 remaining placements/);assert.match(text,/SIC can select the next piece/);
  const movedFacts={...f,offset:[7,12] as const};
  const shifted=previewPlacementReturnFacts(movedFacts,beforeRef,afterRef,{pose:observed},true,null,null);
  assert.match(renderSentence(composePreviewPlacementReturn(shifted)),/from pixel \(13, 33\) to pixel \(13, 28\)/);
});

test('completion requires the final outline and preserved other pieces on a real frame',()=>{
  const f=facts(0);
  const missing=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:null},false,null,6);
  assert.match(renderSentence(composePreviewPlacementReturn(missing)),/fit of the frame remains unconfirmed/);
  assert.doesNotMatch(renderSentence(composePreviewPlacementReturn(missing)),/last region|placed pieces stayed/);
  const r=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:f.assignedPose,otherPiecesPreserved:true},true,4,6);
  assert.equal(readPreviewPlacementReturn(r,beforeRef,afterRef),r);
  assert.match(renderSentence(composePreviewPlacementReturn(r)),/last region of the frame at frame 5/);
  assert.match(renderSentence(composePreviewPlacementReturn(r)),/placed pieces stayed in place/);
  assert.equal(readPreviewPlacementReturn({...r,otherPiecesPreserved:false},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn({...r,frameIndex:null},beforeRef,afterRef),undefined);
});

test('incomplete or mismatched proofs cannot become a fit or a selected outline',()=>{
  const f=facts(),r=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:f.assignedPose},true,null,null);
  assert.equal(readPreviewPlacementReturn({...r,choice:{...f,pitch:0}},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn({...r,pose:{anchor:[NaN,0],mask:[[0,0]]}},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn({...r,fitted:false},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn(r,beforeRef,'other:epoch:6:revision:107:frame:123abc'),undefined);
  assert.equal(readPreviewPlacementReturn({...r,learnedEffect:{kind:'translation',delta:[1,0],evidence:[beforeRef,afterRef]}},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn({...r,observed:'selection',selectionColor:14},beforeRef,afterRef),undefined);
  assert.equal(readPreviewPlacementReturn({...r,observed:'completion',frameIndex:2,completedLevel:6,otherPiecesPreserved:true},beforeRef,afterRef),undefined);
});

test('switching pieces requires preservation of the fitted piece and does not claim a new fit',()=>{
  const f={...facts(),phase:'switch_to_complementary_piece' as const,input:'ACTION6',selectedFits:true,predictedFits:false,predictedPose:null};
  const r=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:f.addressedPose,selectionColor:14,otherPiecesPreserved:true},true,null,null);
  assert.equal(readPreviewPlacementReturn(r,beforeRef,afterRef),r);
  const text=renderSentence(composePreviewPlacementReturn(r));
  assert.match(text,/fitted piece stayed in place/);
  assert.doesNotMatch(text,/fills the assigned space|completed level/);
  assert.equal(readPreviewPlacementReturn({...r,otherPiecesPreserved:false},beforeRef,afterRef),undefined);
});

test('a measured rotation retains its direction and stable anchor, while a repeated probe remains contextual',()=>{
  const f={...facts(),phase:'test_preview_control' as const,input:'ACTION5',predictedPose:null,predictedFits:false,
    repeatedControl:true,probeOptions:['ACTION5'],measuredControl:null};
  const observed={anchor:f.currentPose.anchor,mask:previewPackingTransform(f.currentPose.mask,'rotate_cw')};
  const r=previewPlacementReturnFacts(f,beforeRef,afterRef,{pose:observed,
    learnedEffect:{kind:'transform',transform:'rotate_cw',evidence:[beforeRef,afterRef]}},true,null,null);
  assert.equal(readPreviewPlacementReturn(r,beforeRef,afterRef),r);
  assert.match(renderSentence(composePreviewPlacementReturn(r)),/rotated by 1 quarter turn with the clockwise direction/);
  assert.match(renderSentence(composePreviewPlacementReturn(r)),/anchor of the outline stayed in place/);
  assert.match(renderSentence(previewPlacementClarityChoice(f,[beforeRef]).clause),/tested Space with the different arrangement/);
});

test('a predicted intermediate anchor and the assigned space have distinct addresses', () => {
  const f=facts();
  const step=previewPlacementClarityChoice({...f, predictedFits:false, stepsLeft:1,
    assignedPose:{...f.assignedPose,anchor:[3,0]}},[beforeRef]);
  const text=renderSentence(step.clause);
  assert.match(text,/reaches pixel .*shortest route leads to the assigned space at pixel .*1 input remains after Up/);
  assert.doesNotMatch(text,/fills the assigned/);
});

test('a prefix translation requires the full outline, even where it changes ink across a slot', async () => {
  const { measurePreviewTranslation } = await import('../src/sic/preview-placement-clarity.ts');
  const mask = [[0,0],[0,1]];
  const choice = { phase:'move_preview_into_partition', input:'ACTION2', predictedFits:false,
    currentPose:{anchor:[0,0],mask}, predictedPose:{anchor:[1,0],mask}, offset:[0,1], pitch:2,
    measuredControl:{kind:'translation',delta:[1,0]} };
  const draw = (y:number) => Array.from({length:5},(_,row)=>Array.from({length:6},(_,col)=>
    row >= y && row < y+2 && col >= 1 && col <= 4 ? col < 3 ? 7 : 9 : 3));
  const first = draw(0), second = draw(2);
  const result = measurePreviewTranslation(choice,2,first,second);
  assert.ok(result);
  assert.match(renderSentence(result), /Down moved the selected outline one cell from pixel \(2, 1\) to pixel \(2, 3\).*shape stayed unchanged/);
  assert.equal(measurePreviewTranslation(choice,3,first,second),undefined);
  assert.equal(measurePreviewTranslation(choice,2,first,first),undefined);
  second[2][1] = 3;
  assert.equal(measurePreviewTranslation(choice,2,first,second),undefined);
  first[4][5] = 7;
  assert.equal(measurePreviewTranslation(choice,2,first,draw(2)),undefined);
});
