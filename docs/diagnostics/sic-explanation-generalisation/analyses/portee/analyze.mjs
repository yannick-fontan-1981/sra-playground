/** Read-only analysis of public C snapshots and isolated original C producers.
 * No game kernel, native campaign, victory, or sealed level is executed.
 * Factories are evaluated unchanged after import/export/type erasure; called
 * dependencies are the fetched original functions, verified by Git blob SHA.
 * Synthetic returns below are diagnostics, not observed episode outcomes.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';
const root = dirname(fileURLToPath(import.meta.url));
const cache = resolve(process.argv[3] ?? resolve(root, 'cache'));
const out = resolve(process.argv[4] ?? root);
const fixturePath = process.argv[2] ?? resolve(root, '../../pilot-audit/sic-scope-choice-public.json.gz');
const fixtureBytes = readFileSync(fixturePath);
const fixture = JSON.parse(gunzipSync(fixtureBytes));
const manifest = JSON.parse(readFileSync(resolve(root, 'source-manifest.json')));
for (const item of manifest) {
  const data = readFileSync(resolve(cache, item.path));
  assert.equal(createHash('sha1').update(Buffer.from(`blob ${data.length}\0`)).update(data).digest('hex'), item.sha, item.path);
}
const from = path => import(pathToFileURL(resolve(cache, path)).href);
const [observer, support, hash, partition, agenda, needs, exhaustion, navigation, visuals] = await Promise.all([
  from('src/logos-engine/v6-native-observer.ts'), from('src/logos-engine/v6-support-measurements.ts'),
  from('src/logos-engine/v6-hash.ts'), from('src/sic/discriminating-experiment.ts'),
  from('src/sic/strategy-agenda.ts'), from('src/sic/need-identity.ts'),
  from('src/sic/group-test-exhaustion.ts'), from('src/sic/navigation-primitives.ts'),
  from('src/logos-engine/v6-public-return-visuals.ts'),
]);
function evaluate(source, context, names) {
  const withoutImports = source.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');
  const js = stripTypeScriptTypes(withoutImports, { mode: 'strip' });
  return new Function(...Object.keys(context), js + '\nreturn {' + names.join(',') + '};')(...Object.values(context));
}
const sceneSource = readFileSync(resolve(cache, 'src/logos-engine/v6-subset-diagnosis.ts'), 'utf8').split('export class SubsetDiagnosis')[0];
const scene = evaluate(sceneSource, { digest: hash.symbolicDigest, components: support.supportParts,
  bounds: support.supportBox, compare: support.supportCompare, same: support.supportSame,
  assessHypothesisPartition: partition.assessHypothesisPartition }, ['measureSubsetScene', 'subsetFeedback']);
const context = { ...scene, ...observer, ...agenda, ...needs, ...exhaustion, ...navigation, ...partition, ...visuals };
const sub = evaluate(readFileSync(resolve(cache, 'source-c/src/sic/subset-experiment.ts'), 'utf8'), context,
  ['createSicSubsetExperiment']);
const learn = evaluate(readFileSync(resolve(cache, 'source-c/src/sic/learn-scope-effects.ts'), 'utf8'), context,
  ['createSicLearnScopeEffects']);
function localOf(row) { return row.memory.memory ?? row.memory; }
function basis(row, proposal) {
  const mem = localOf(row), choice = proposal.choice;
  if (!choice.shape) return mem.possible.length === 1 ? 'single_candidate' : 'first_candidate';
  if (proposal.sicLocalDecision?.strategy === 'separate_candidates' || choice.mode === 'test') return 'known_split';
  if (proposal.sicLocalDecision?.strategy === 'learn_group_control' || choice.selection === 'dense_probe') return 'dense_probe';
  return choice.mode === 'navigate' || mem.navigation?.[choice.shape] ? 'known_navigation' : 'unknown_access';
}
async function observationFor(row, rows = row.before.frame, revision = row.sequence) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref);
  return observer.measureNativeObservation({ frame_rows: rows, frame_hash: await observer.publicFrameHash(rows),
    level: row.before.level, levels_completed: row.before.levelsCompleted, state: row.before.state,
    palette: row.before.palette, available_action_refs: row.before.availableActionIds.map(id => 'ACTION' + id)
  }, revision, parts[1]);
}
const counters = {}, details = [], replay = { decisions: 0, exactCommands: 0, exactNativeChoices: 0, exactObservationRefs: 0 };
const analyses = new Map();
for (const row of fixture.observations) {
  assert.ok(['DICO', 'LP85'].includes(row.code));
  const measured = scene.measureSubsetScene(row.before.frame);
  assert.ok(measured);
  const obs = await observationFor(row);
  const family = row.family === 'sic_subset_experiment' ? sub.createSicSubsetExperiment() : learn.createSicLearnScopeEffects();
  family.restore(structuredClone(row.memory));
  const proposal = await family.propose(obs, row.before.frame, [], 1000);
  assert.ok(proposal, `${row.code}:${row.sequence}`);
  replay.decisions++;
  assert.deepEqual(proposal.actions, row.actions); replay.exactCommands++;
  assert.deepEqual(proposal.choice, row.nativeChoice); replay.exactNativeChoices++;
  assert.equal(obs.observation_ref, row.ref); replay.exactObservationRefs++;
  const mem = localOf(row), criterion = basis(row, proposal), group = proposal.choice.group;
  const facts = { code: row.code, level: row.level, sequence: row.sequence, family: row.family,
    observationRef: row.ref, universe: measured.universe_ref, focus: measured.focus,
    trackedBoxes: measured.boxes, palette: measured.palette,
    candidates: mem.possible, candidateCount: mem.possible.length, priorAttemptCount: mem.tried.length,
    learnedTestShapes: Object.keys(mem.press ?? Object.fromEntries(Object.entries(mem.effects ?? {}).filter(([,e]) => e.mode === 'test'))),
    learnedNavigationShapes: Object.keys(mem.navigation ?? Object.fromEntries(Object.entries(mem.effects ?? {}).filter(([,e]) => e.mode === 'navigate'))),
    basis: criterion, action: row.actions[0], group, groupOverlap: mem.possible.filter(i => group.includes(i)).length,
    shape: proposal.choice.shape ?? null, goal: proposal.sicLocalDecision?.need ?? null,
    posteriorRef: mem.posteriorRef ?? null, narrowing: mem.narrowing ?? null,
    lastAttemptRef: mem.lastAttemptRef ?? null, refs: mem.refs ?? null,
    controls: measured.controls.map(c => ({ point: [Math.floor((c.bbox[0]+c.bbox[2])/2),Math.floor((c.bbox[1]+c.bbox[3])/2)],
      color: c.color, group: measured.scope_members[c.color], shape: JSON.stringify(c.shape), density: c.area/c.shape[0] })),
    historicalLocation: row.location, executedLocation: row.executedLocation };
  details.push(facts); analyses.set(row.code + ':' + row.sequence, { row, facts, obs, family, proposal, measured });
  for (const key of [row.code, row.code + ':L' + row.level, row.code + ':' + row.family]) {
    const c = counters[key] ??= { total: 0, criteria: {} }; c.total++; c.criteria[criterion] = (c.criteria[criterion] ?? 0) + 1;
  }
}
const duplicatePairs = [];
for (let n = 108; n <= 142; n++) {
  const a = analyses.get('LP85:' + n), b = analyses.get('LP85:' + (n + 35));
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const compared = {
    command: eq(a.row.actions, b.row.actions), frame: eq(a.row.before.frame, b.row.before.frame),
    stateAndLevel: eq({...a.row.before,frame:null}, {...b.row.before,frame:null}),
    universe: a.facts.universe === b.facts.universe, focus: eq(a.facts.focus, b.facts.focus),
    candidates: eq(a.facts.candidates,b.facts.candidates), group: eq(a.facts.group,b.facts.group),
    shape: a.facts.shape===b.facts.shape, criterion: a.facts.basis===b.facts.basis,
    knownTests: eq(a.facts.learnedTestShapes,b.facts.learnedTestShapes),
    knownNavigation: eq(a.facts.learnedNavigationShapes,b.facts.learnedNavigationShapes),
    relativeTried: eq(localOf(a.row).tried,localOf(b.row).tried)
  };
  assert.ok(Object.values(compared).every(Boolean));
  duplicatePairs.push({first:n,second:n+35,compared,firstRef:a.row.ref,secondRef:b.row.ref,
    firstLastAttempt:a.facts.lastAttemptRef,secondLastAttempt:b.facts.lastAttemptRef});
}
// Diagnostic: an actual public DICO pre-decision with an explicitly artificial
// response local to a group containing EVERY remaining candidate. No game runs.
const test = analyses.get('DICO:36');
const altered = structuredClone(test.row.before.frame);
const alternateInk = test.row.before.palette.findIndex((_,i) => i !== test.measured.palette
  && i !== 4 && i !== test.measured.palette);
for (const member of test.proposal.choice.group) {
  const [left,top,right,bottom] = test.measured.boxes[member];
  for (let y=top;y<=bottom;y++) for(let x=left;x<=right;x++) altered[y][x]=alternateInk;
}
const feedback = scene.subsetFeedback(test.row.before.frame,[altered],test.measured);
assert.equal(feedback?.label, 'LOCAL');
assert.ok(localOf(test.row).possible.every(i=>feedback.tested.includes(i)));
// The reaction is transient; the settled public view returns to the original
// arrangement, as allowed by the real record(rows, returned, frames) interface.
const after = await observationFor(test.row, test.row.before.frame, test.row.sequence+1);
const subRecord = test.family.record(test.obs,after,test.row.actions[0],test.row.before.frame,test.row.before.frame,test.proposal,0,[altered]);
const subMemory = test.family.state();
const nextSub = await test.family.propose(after,test.row.before.frame,[],1000);
const originalLocal = localOf(test.row);
const equivalentLocal = {epoch:originalLocal.epoch,universe:originalLocal.universe,possible:originalLocal.possible,
  tried:originalLocal.tried,effects:Object.fromEntries([
    ...Object.entries(originalLocal.press).map(([s,ref])=>[s,{mode:'test',ref}]),
    ...Object.entries(originalLocal.navigation).map(([s,ref])=>[s,{mode:'navigate',ref}])]),
  refs:[],hypothesisRefuted:false};
const other = learn.createSicLearnScopeEffects();
other.restore({memory:equivalentLocal});
const otherProposal = await other.propose(test.obs,test.row.before.frame,[],1000);
assert.deepEqual(otherProposal.actions,test.proposal.actions);
const learnRecord = other.record(test.obs,after,test.row.actions[0],test.row.before.frame,test.row.before.frame,otherProposal,0,[altered]);
const learnMemory = other.state().memory;
const nextLearn = await other.propose(after,test.row.before.frame,[],1000);
const diagnostic = {
  label:'synthetic_public_return_not_a_game_result',sourceCase:'DICO:L6:36',assumption:'one_member_causes_global_response',
  beforeCandidates:originalLocal.possible.length,returnedLabel:feedback.label,returnedTestedCount:feedback.tested.length,
  subset:{candidates:subMemory.possible.length,event:subRecord.events[0],hypothesisRefuted:subMemory.hypothesisRefuted??null,
    nextProposalExists:!!nextSub,nextCommand:nextSub?.actions[0]??null},
  learnScope:{candidates:learnMemory.possible.length,event:learnRecord.events[0],hypothesisRefuted:learnMemory.hypothesisRefuted,
    nextProposalExists:!!nextLearn}
};
assert.equal(diagnostic.subset.candidates,180);
assert.equal(diagnostic.subset.event.modelRefuted,true);
assert.equal(diagnostic.subset.nextProposalExists,true);
assert.equal(diagnostic.learnScope.candidates,0);
assert.equal(diagnostic.learnScope.hypothesisRefuted,true);
assert.equal(diagnostic.learnScope.nextProposalExists,false);
const metrics = {
  schema:'sra.scope-composition-analysis.v1',currentSource:'6f7c4cda8648ab2e91ac9b6a4273764de80da0fc',
  fixtureSource:fixture.sourceSha,fixtureRun:fixture.runId,fixtureSha256:createHash('sha256').update(fixtureBytes).digest('hex'),
  scope:'historical C public pre-decision snapshots; isolated C producers; no native campaign or new victory',
  replay,counters,lp85:{observations:70,uniquePublicFrames:1,firstSequence:108,lastSequence:177,
    candidateCounts:[12],knownEffectsAtEverySnapshot:0,duplicatePairs},syntheticContradiction:diagnostic,
  limitations:['No transient return frames in this fixture','No full game or arbiter replay',
    'The last action outcome is not provided by a following snapshot','Native G behavior not inferred from C'],
};
const recordBody = text => text.slice(text.indexOf('    record('), text.indexOf('    state:'));
metrics.sourceComparison = ['subset-experiment.ts','learn-scope-effects.ts'].map(name => ({
  name, reference: fixture.sourceSha, current: metrics.currentSource,
  recordBodyIdentical: recordBody(readFileSync(resolve(cache,'source-c/src/sic',name),'utf8'))
    === recordBody(readFileSync(resolve(cache,'src/sic',name),'utf8')),
  inspectedChanges:'Choice certificate construction, captured ranked offers, typed metadata. Selection thresholds, ordering, guards and memory updates unchanged in the inspected diff.'
}));
const nativeF = JSON.parse(readFileSync(resolve(cache,'LP85-F-native-receipt.json'),'utf8'));
const suffix = nativeF.effects.slice(177).map((e,i)=>({sequence:i+178,action:{id:e[0],data:e[1]},
  changedPixels:e[2],levelsCompletedAfter:e[5],primitive:e[6],family:e[7],purpose:e[8],decisionIndex:e[9]}));
metrics.nativeF = {
  sourceSha:nativeF.sourceSha,sourceDirty:nativeF.sourceDirty,sourceTreeFingerprint:nativeF.sourceTreeFingerprint,
  receiptBlob:'60f430079ce212d075ff7b0baf479022831f92ef',actions:nativeF.actions,completedLevels:nativeF.levels,
  level8:{actions:nativeF.levelStats[7].actions,budget:nativeF.levelStats[7].budget,
    scopeActions:70,scopeZeroChangedPixels:nativeF.effects.slice(107,177).every(e=>e[2]===0),
    winningSuffixActions:12,winningSuffixFamily:'sic_verify_slot_permutation',suffix},
  audit:{unreviewed:nativeF.rationaleAudit.unreviewed,qualified:nativeF.rationaleAudit.qualified},
  scope:'Independent archived F receipt; not a replay performed by this analysis and not G.'
};
const picked = details.filter(d => d.code==='DICO' ? d.sequence<=11||d.sequence===36
  : [108,109,130,131,142,143,144,165,166,177].includes(d.sequence)).map(d=>{
    const {controls,trackedBoxes,learnedTestShapes,learnedNavigationShapes,...rest}=d;
    return {...rest,trackedBoxes,measuredControlCount:controls.length,
      knownTestShapeCount:learnedTestShapes.length,knownNavigationShapeCount:learnedNavigationShapes.length};
  });
writeFileSync(resolve(out,'metrics.json'),JSON.stringify(metrics,null,2)+'\n');
writeFileSync(resolve(out,'episodes.json'),JSON.stringify({schema:'sra.scope-episodes.v1',source:fixture.sourceSha,
  selection:'DICO L1-L2 and contradiction seed; LP85 duplicate sequence boundaries. Full public pixels remain in the cited source fixture.',observations:picked},null,2)+'\n');
console.log(JSON.stringify({replay,counters,duplicatePairs:duplicatePairs.length,syntheticContradiction:diagnostic},null,2));
