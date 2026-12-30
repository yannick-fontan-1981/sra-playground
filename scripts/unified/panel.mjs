// Experiment parent. Neither selection, weights, names, other games' results,
// transformations, nor game seeds are in the environment of transfer-run's child.
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { treatment } from './restrict.mjs';
import {studentPolicy,removed,neutral} from './teaching-removals.mjs';
import {edition,withdrawals} from '../../src/gsa/factors/editions.mjs';
import { verifyLibrary,forPilot } from './registry.mjs';
import { lab, evidence, selected, game, digest, read, save, capture, matchSet, totals, sum } from './harness.mjs';

const file = fileURLToPath(import.meta.url);
export function environment() {
  for (const k of Object.keys(process.env)) if (/^(HID_|GSA_|.*_CONTROL$)/.test(k)) delete process.env[k];
}
const student=policy=>policy.replace(/^counted-/,'').split('without')[0];
const paired=policy=>edition(student(policy)).analogy&&!withdrawals(policy).includes('pairedprobe');
const invariant=policy=>edition(student(policy)).invariant;
const derives=policy=>edition(student(policy)).inferences;
function learned(policy,code){
  if(!derives(policy))return {};
  const files=['U138-inferences'];
  if(edition(student(policy)).relative)files.push('U141-inferences','U142-inferences');
  if(edition(student(policy)).syntax)files.push('U139-inferences');
  if(edition(student(policy)).indication)files.push('U161-inferences');
  const isolated=(file,field='models')=>{
    const held=folds(evidence+file+'.json.gz').filter(f=>f.test.includes(code));
    assert.equal(held.length,1);
    const [f]=held;
    assert(!f.donors.includes(code));
    assert.equal(digest(f[field]),f.hash);
    return f[field];
  };
  const features=edition(student(policy));
  return {
    ...features.meaningPrior&&{meaningPrior:isolated(features.contextLenses?'U413c-priors':features.functionalOrder?'U356a-order':features.functionalRoles?'U354a-branches':'U352c-branches')},
    ...features.pairedPrior&&{pairedPrior:isolated('U392b-rules')},
    ...features.effectInquiry&&{encounters:isolated('U400b-rules')},
    ...features.readPaid&&{roleMenus:isolated('U535b-lessons')},
    ...features.forecastReuse&&{reuseTrees:isolated('U527b-trees')},
    ...features.forecastParticipants&&{participantPrior:isolated('U559b-roles')},
    ...features.connectPlans&&{recipientWeights:isolated('U506b-weights')},
    ...features.compareOrderPairs&&{orderWeights:isolated('U497b-weights')},
    ...features.checkContribution&&{contributions:isolated('U447a-weights')},
    ...features.approachChoice&&{approaches:isolated('U407b-rules')},
    ...(features.receiverPaths||features.movingGoals||features.preparedVisits)&&{receiving:isolated('U396b-rules'),destinations:isolated('U397c-rules')},
    ...features.responsePrior&&{responsePrior:isolated('U350a-learning')},
    ...features.meanings&&{meanings:isolated('U225c-control')},
    ...features.branchChoices&&{directions:isolated('U224b-choices')},
    ...features.priorityVotes&&{votes:isolated('U221b-priorities')},
    ...features.peerEffects&&{peers:isolated('U220c-peers')},
    ...features.conditionalTests&&{preconditions:isolated('U218c-conditions','model')},
    ...features.targetClasses&&{classes:isolated('U216e-classes')},
    ...features.actionLessons&&{change:isolated('U216a-affordances','model').access},
    inferences:files.flatMap(file=>isolated(file).inferences)
  };
}
const estimatesIdentity=policy=>edition(student(policy)).tracking&&!withdrawals(policy).some(k=>k==='identity'||k==='dependent');
const estimatesEntry=policy=>edition(student(policy)).entries&&!withdrawals(policy).some(k=>k==='entries'||k==='dependent');
const estimatesCoupling=policy=>edition(student(policy)).coupled&&!withdrawals(policy).some(k=>k==='motionprior'||k==='dependent');
const estimatesTransport=policy=>edition(student(policy)).permutations&&!withdrawals(policy).some(k=>k==='redistribute'||k==='permutations');
const estimatesOrientation=policy=>edition(student(policy)).orientGoals&&!withdrawals(policy).some(k=>k==='orientation'||k==='goals');
const estimatesSeries=policy=>edition(student(policy)).completion&&!withdrawals(policy).some(k=>k==='credence'||k==='completion');
const estimatesScope=policy=>edition(student(policy)).regular&&!withdrawals(policy).includes('autonomy');
const discriminates=policy=>edition(student(policy)).discrimination&&!withdrawals(policy).includes('discrimination');
const contacts=policy=>edition(student(policy)).contacts&&!withdrawals(policy).includes('contacts');
const absolute=policy=>withdrawals(policy).includes('relativeunit');
const judgement=policy=>edition(student(policy)).cases&&!withdrawals(policy).some(t=>t==='cases'||t==='judges');
const comparisons=policy=>edition(student(policy)).conforms&&
  !withdrawals(policy).some(k=>k==='comparison'||k==='accord');
const motion=policy=>edition(student(policy)).motion&&!withdrawals(policy).includes('mobility');
const effects=policy=>edition(student(policy)).motion&&!withdrawals(policy).includes('impact');
const objective=policy=>withdrawals(policy).includes('choice')?'selected':
  withdrawals(policy).includes('changed')?'different':'stationary';
const partners=policy=>edition(student(policy)).chains&&!withdrawals(policy).includes('partners');
const partnerModel=policy=>withdrawals(policy).includes('linkshape')?'bare':'full';
const layouts=policy=>edition(student(policy)).analogy&&!withdrawals(policy).includes('layout');
const recurs=policy=>edition(student(policy)).recurrence&&!withdrawals(policy).includes('recurrence');
const repetitionSource=policy=>withdrawals(policy).includes('passive')?'passive':withdrawals(policy).includes('streak')?'control':'models';
const rewrite=policy=>edition(student(policy)).rewrite&&!withdrawals(policy).includes('rewrite');
const delivery=policy=>edition(student(policy)).delivery&&!withdrawals(policy).includes('delivery');
const sequence=policy=>edition(student(policy)).precedence&&!withdrawals(policy).includes('order');
const seek=policy=>edition(student(policy)).purpose&&!withdrawals(policy).includes('priors');
const lesson=policy=>edition(student(policy)).spatial&&!withdrawals(policy).includes('bare');
function rulesFor(policy,teacher,images){
  const name=student(policy);
  if(edition(name).shared||['factoredraw','factoredlocal','factoredroles','factoredverbs'].includes(name))return {};
  return {conditions:name==='factoredteach'?[teacher]:name==='factoredbroad'?[images]:[teacher,images]};
}
// A panel inspects each game more than once. Cache only immutable
// offline input, never a learner, a game state or a checked result.
const checkedFiles=new Map();
function folds(path){
  const {mtimeNs,ctimeNs,size,ino}=statSync(path,{bigint:true});
  const stamp=[mtimeNs,ctimeNs,size,ino].join('/');
  let t=checkedFiles.get(path);
  if(t?.stamp!==stamp){
    t={stamp,folds:read(path).folds};
    checkedFiles.set(path,t);
  }
  return t.folds;
}
export function checkPacket(r){
  const term=removed(r.policy);
  if(term)r={...r,policy:studentPolicy(r.policy)};
  verifyLibrary(r);
  if(/^(?:counted-)?factored/.test(r.policy)){
    assert(r.factorModules?.includes('gsa/factors/agent.mjs'));
    assert.equal(r.modules,digest(r.factorModules));
    assert(!r.landingLoaded);
    const fold=folds(evidence+'U61-role-priors.json.gz').find(t=>t.test.includes(r.code));
    assert(fold&&!fold.donors.includes(r.code));
    const method=folds(evidence+'U62-operations.json.gz').find(t=>t.test.includes(r.code));
    assert(method&&!method.donors.includes(r.code));
    const rules=folds(evidence+'U64-conditions.json.gz').find(t=>t.test.includes(r.code));
    assert(rules&&!rules.donors.includes(r.code)&&!rules.controls.exposure.includes(r.code));
    const base=student(r.policy);
    const space=lesson(r.policy)&&folds(evidence+'U68-sites.json.gz').find(t=>t.test.includes(r.code));
    if(lesson(r.policy))assert(space&&!space.donors.includes(r.code)&&digest(space.models)===space.hash);
    const roles=seek(r.policy)&&folds(evidence+'U72-purposes.json.gz').find(t=>t.test.includes(r.code));
    if(seek(r.policy))assert(roles&&!roles.donors.includes(r.code)&&digest(roles.models)===roles.hash);
    let precedence;
    if(sequence(r.policy)){
      const order=folds(evidence+'U73-precedence.json.gz').find(t=>t.test.includes(r.code));
      assert(order&&!order.donors.includes(r.code));
      const comparison=withdrawals(r.policy).includes('contrast');
      precedence=comparison?order.control:order.models;
      assert.equal(digest(precedence),comparison?order.comparison:order.hash);
    }
    let transport;
    if(delivery(r.policy)){
      const f=folds(evidence+'U75-delivery.json.gz').find(t=>t.test.includes(r.code));
      assert(f&&!f.donors.includes(r.code));
      const control=withdrawals(r.policy).includes('receiver');
      transport=control?f.control:f.models;
      assert.equal(digest(transport),control?f.comparison:f.hash);
    }
    let rewritten;
    if(rewrite(r.policy)){
      const f=folds(evidence+'U77-rewrite.json.gz').find(t=>t.test.includes(r.code));
      assert(f&&!f.donors.includes(r.code));
      const control=withdrawals(r.policy).includes('chronology');
      rewritten=control?f.control:f.models;
      assert.equal(digest(rewritten),control?f.comparison:f.hash);
    }
    let recurrence;
    if(recurs(r.policy)){
      const f=folds(evidence+'U81-recurrence.json.gz').find(t=>t.test.includes(r.code));
      assert(f&&!f.donors.includes(r.code));
      const key=repetitionSource(r.policy);
      recurrence=f[key];
      const checksum={passive:f.observedHash,control:f.comparison,models:f.hash};
      assert.equal(digest(recurrence),checksum[key]);
    }
    const relation=(file,field)=>{
      const candidates=folds(evidence+file+'.json.gz').filter(t=>t.test.includes(r.code));
      assert.equal(candidates.length,1);
      const [f]=candidates;
      assert(!f.donors.includes(r.code));
      assert.equal(digest(f.models),f.hash);
      return field?f.models[field]:f.models;
    };
    // Only the three historical controls omit these inputs. A suffix
    // of another edition's name must never alter the independent audit.
    const memory=base==='factoredraw'?[]:[{
      ...base!=='factoredverbs'&&{roles:fold.models},
      ...base!=='factoredroles'&&{methods:method.methods},
      ...space&&{sites:space.models},
      ...roles&&{purposes:roles.models},
      ...precedence&&{precedence},
      ...transport&&{delivery:transport},
      ...rewritten&&{rewrite:rewritten},
      ...recurrence&&{recurrence},
      ...paired(r.policy)&&{pair:relation('U83-analogy')},
      ...motion(r.policy)&&{mobility:relation('U89-passages','all')},
      ...comparisons(r.policy)&&{relationship:relation('U91-relations','match')},
      ...judgement(r.policy)&&{judges:relation('U99-judges')},
      ...estimatesScope(r.policy)&&{autonomy:relation('U105-scopes','scope')},
      ...estimatesSeries(r.policy)&&{credence:relation('U106-credence','credence')},
      ...estimatesOrientation(r.policy)&&{orientation:relation('U108-orientation','orientation')},
      ...learned(r.policy,r.code),
      ...estimatesIdentity(r.policy)&&{identity:relation('U120-identity','identity')},
      ...estimatesEntry(r.policy)&&{entry:relation('U116-selection','entry')},
      ...estimatesCoupling(r.policy)&&{coupling:relation('U115-selection','coupling')},
      ...estimatesTransport(r.policy)&&{transport:relation('U109-selection','transport')},
      ...discriminates(r.policy)&&{discrimination:relation('U104-weights','conditional')},
      ...contacts(r.policy)&&{contacts:relation(absolute(r.policy)?'U102-contacts':'U102-normalized')},
      ...effects(r.policy)&&{effects:relation('U90-contrasts',objective(r.policy))},
      ...partners(r.policy)&&{partners:relation('U88-dyads',partnerModel(r.policy))},
      ...layouts(r.policy)&&{layout:invariant(r.policy)?
        relation('U86-invariance',withdrawals(r.policy).includes('ink')?'withoutInk':'invariant'):relation('U83-transfer','live')},
      ...rulesFor(r.policy,rules.rules,rules.controls.broad)}];
    assert.equal(r.memoryDigest,digest(neutral(memory,term)));
  }
  if(!r.separation)return;
  assert.equal(r.donors,0);
  assert.equal(r.memoryDigest,digest([]));
}
export function inputs() {
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  const code=git('ls-files','--cached','--others','--exclude-standard','--',
    'src/gsa','src/logos-engine','src/sic',
    'scripts/unified/algebra-source.mjs','scripts/hid/transfer-run.mjs','scripts/hid/native.mjs','scripts/hid/strategy-views.mjs',
    'scripts/hid/public-variant.mjs','scripts/unified/meter.mjs','scripts/unified/operations.mjs',
    'scripts/unified/family-meter.mjs','scripts/unified/family-spans.json',
    lab+'i16-solo.mjs','scripts/unified/partition.mjs','scripts/unified/transfer.mjs',
    'scripts/unified/sources.mjs','scripts/unified/panel.mjs','scripts/unified/restrict.mjs',
    'scripts/unified/registry.mjs','scripts/unified/teaching-removals.mjs','scripts/unified/refit.mjs','scripts/unified/reliability.mjs','scripts/unified/self-training.mjs',
    'scripts/unified/experience-bank.mjs','scripts/unified/heritage.mjs','scripts/unified/withdrawals.mjs','scripts/unified/teach-relations.mjs','scripts/unified/teach-operations.mjs',
    'scripts/unified/teach-forecasts.mjs','scripts/unified/teach-conditions.mjs','scripts/unified/teach-sites.mjs','scripts/unified/teach-purposes.mjs',
    'scripts/unified/teach-precedence.mjs','scripts/unified/precedence-probes.mjs','scripts/unified/interventions.mjs',
    'scripts/unified/relation-experiment.mjs','scripts/unified/teach-delivery.mjs','scripts/unified/teach-rewrite.mjs','scripts/unified/teach-recurrence.mjs',
    'scripts/unified/teach-analogy.mjs','scripts/unified/analogy-transfer.mjs','scripts/unified/teach-invariance.mjs','scripts/unified/teach-dyads.mjs',
    'scripts/unified/teach-permission.mjs','scripts/unified/teach-reactions.mjs','scripts/unified/teach-correspondences.mjs','scripts/unified/teach-cases.mjs','scripts/unified/teach-comparisons.mjs','scripts/unified/teach-discrimination.mjs','scripts/unified/teach-locality.mjs','scripts/unified/teach-series.mjs','scripts/unified/teach-action-evidence.mjs','scripts/unified/teach-target-classes.mjs','scripts/unified/teach-preconditions.mjs','scripts/unified/teach-peer-effects.mjs','scripts/unified/teach-control.mjs','scripts/unified/teach-response-learning.mjs','scripts/unified/teach-meaning-branches.mjs','scripts/unified/teach-branches.mjs','scripts/unified/forecast-branches.mjs','scripts/unified/forecast-effects.mjs','scripts/unified/forecast-menus.mjs','scripts/unified/teach-motion-order.mjs','scripts/unified/teach-choice-history.mjs','scripts/unified/choice-scenes.mjs','scripts/unified/fit-choices.mjs','scripts/unified/teach-reference.mjs','scripts/unified/teach-transport.mjs','scripts/unified/teach-couplings.mjs','scripts/unified/teach-landings.mjs','scripts/unified/teach-tracking.mjs','scripts/unified/teach-arrangements.mjs','scripts/unified/teach-syntax.mjs','scripts/unified/teach-relative.mjs','scripts/unified/teach-cohorts.mjs','scripts/unified/teach-references.mjs','scripts/unified/forecast-appraisal.mjs',
    'scripts/unified/distill-records.mjs','scripts/unified/harness.mjs','scripts/hid/distill.mjs')
    .split('\n').sort();
  const hashes=code.map(p=>[p,digest(readFileSync(p,'utf8').replaceAll('\r\n','\n'))]);
  for(const p of [evidence+'U56-profiles.json.gz',evidence+'U56-separation.json',evidence+'U56-withdrawals.json',evidence+'U57-gates.json'])
    hashes.push([p,digest(read(p))]);
  for(const p of [evidence+'U61-role-priors.json.gz',evidence+'U62-operations.json.gz',
                  evidence+'U63-grounding.json.gz',evidence+'U64-conditions.json.gz',evidence+'U68-sites.json.gz',evidence+'U72-purposes.json.gz',
                  evidence+'U73-precedence.json.gz',evidence+'U75-delivery.json.gz',evidence+'U77-rewrite.json.gz',evidence+'U81-recurrence.json.gz',
                  evidence+'U83-analogy.json.gz',evidence+'U83-transfer.json.gz',evidence+'U86-invariance.json.gz',evidence+'U88-dyads.json.gz',
                  evidence+'U89-passages.json.gz',evidence+'U90-contrasts.json.gz',evidence+'U91-relations.json.gz',evidence+'U99-judges.json.gz',evidence+'U102-normalized.json.gz',evidence+'U104-weights.json.gz',evidence+'U105-scopes.json.gz',evidence+'U106-credence.json.gz',evidence+'U108-orientation.json.gz',evidence+'U109-selection.json.gz',evidence+'U115-selection.json.gz',evidence+'U116-selection.json.gz',evidence+'U120-identity.json.gz',evidence+'U138-inferences.json.gz',evidence+'U139-inferences.json.gz',evidence+'U141-inferences.json.gz',evidence+'U142-inferences.json.gz',evidence+'U161-inferences.json.gz',evidence+'U216a-affordances.json.gz',evidence+'U216e-classes.json.gz',evidence+'U218c-conditions.json.gz',evidence+'U220c-peers.json.gz',evidence+'U225c-control.json.gz',evidence+'U350a-learning.json.gz',evidence+'U392b-rules.json.gz',evidence+'U396b-rules.json.gz',evidence+'U397c-rules.json.gz',evidence+'U400b-rules.json.gz',evidence+'U407b-rules.json.gz',evidence+'U352c-branches.json.gz',evidence+'U354a-branches.json.gz',evidence+'U413c-priors.json.gz',evidence+'U447a-weights.json.gz',evidence+'U497b-weights.json.gz',evidence+'U506b-weights.json.gz',evidence+'U527b-trees.json.gz',evidence+'U535b-lessons.json.gz',evidence+'U559b-roles.json.gz',evidence+'U356a-order.json.gz',evidence+'U224b-choices.json.gz',evidence+'U221b-priorities.json.gz',evidence+'U102-contacts.json.gz',evidence+'U59a-experiences.json',evidence+'U59b-register.json',
                  evidence+'U59e-register.json',evidence+'U59e-public.json.gz',evidence+'U59h-register.json'])
    if(existsSync(p))hashes.push([p,digest(read(p))]);
  const fingerprint=digest(hashes);
  return {source:git('rev-parse','HEAD'),fingerprint,node:process.version};
}
export function select(name) {
  const list=Object.hasOwn(selected,name)?selected[name]:name.split(',');
  assert(list.length&&new Set(list).size===list.length&&list.every(c=>game.has(c)),'unknown cohort');
  return list.slice();
}
export function balanced(list,count) {
  assert(Number.isInteger(count)&&count>=1&&count<=16);
  const bins=Array.from({length:Math.min(count,list.length)},()=>({codes:[],weight:0}));
  const weights=new Map(read(evidence+'U05-runs.json.gz').rows.filter(r=>r.view==='native'&&r.policy==='dense')
    .map(r=>[r.code,Math.max(r.ms,r.firstMs)]));
  for (const code of list.slice().sort((a,b)=>weights.get(b)-weights.get(a))) {
    const bin=bins.reduce((a,b)=>a.weight<=b.weight?a:b);
    bin.codes.push(code);
    bin.weight+=weights.get(code);
  }
  return bins.map(b=>b.codes);
}
export function pathFor(root,policy,view,code) {
  return join(root,view,policy,code+'.json.gz');
}
export function inspect(raw,manifest) {
  const {receipt:r,sha256}=raw;
  assert.equal(digest(r),sha256);
  if(manifest) for(const k of ['fingerprint','node','policy','view']) assert.equal(r[k],manifest[k],k);
  const row=capture(r,r.view,r.policy);
  const {decisions,cpu,peakKiB}=r.unified;
  assert.equal(decisions.length,row.steps.length);
  for (const [i,d] of decisions.entries()) {
    assert.equal(d.ticket,'solo/'+(i+1));
    assert(d.after&&d.source&&d.outcome);
    assert.equal(['credit','unexpected-credit'].includes(d.outcome),i<decisions.length-1?row.steps[i].level<row.steps[i+1].level:row.finished ||
      row.steps[i].level<=row.won);
  }
  const audit=digest(decisions);
  checkPacket(r);
  return {...row,...(r.separation?{separation:r.separation}:{}),source:r.source,fingerprint:r.fingerprint,cpuUs:cpu.user+cpu.system,peakKiB,audit,receipt:sha256};
}
// No game, group label or choice of other partitions enters the child.
export async function trainingPacket(policy,code) {
  const term=removed(policy);
  if(term)return neutral(await trainingPacket(studentPolicy(policy),code),term);
  const name=policy.replace(/^counted-/,'');
  if(/^factored[a-z]*$/.test(name)){
    const base=student(name);
    if(base==='factoredraw')return [];
    const {priorFor}=await import('./teach-relations.mjs');
    const {operationsFor}=await import('./teach-operations.mjs');
    const {sitesFor}=await import('./teach-sites.mjs');
    const {purposesFor}=await import('./teach-purposes.mjs');
    const {orderFor}=await import('./teach-precedence.mjs');
    const {transferFor}=await import('./teach-delivery.mjs');
    const {rewriteFor}=await import('./teach-rewrite.mjs');
    const {recurrenceFor}=await import('./teach-recurrence.mjs');
    const {analogyFor}=await import('./teach-analogy.mjs');
    const {layoutFor}=await import('./analogy-transfer.mjs');
    const {invariantFor}=await import('./teach-invariance.mjs');
    const {dyadsFor}=await import('./teach-dyads.mjs');
    const {mobilityFor}=await import('./teach-permission.mjs');
    const {prioritiesFor}=await import('./teach-reactions.mjs');
    const {relationshipFor}=await import('./teach-correspondences.mjs');
    const {judgesFor}=await import('./teach-cases.mjs');
    const {contactFor}=await import('./teach-comparisons.mjs');
    const {scopeFor}=await import('./teach-locality.mjs');
    const {credenceFor}=await import('./teach-series.mjs');
    const {identityFor}=estimatesIdentity(name)?await import('./teach-tracking.mjs'):{};
    const {entryFor}=estimatesEntry(name)?await import('./teach-landings.mjs'):{};
    const {couplingFor}=estimatesCoupling(name)?await import('./teach-couplings.mjs'):{};
    const {transportFor}=estimatesTransport(name)?await import('./teach-transport.mjs'):{};
    const {orientationFor}=estimatesOrientation(name)?await import('./teach-reference.mjs'):{};
    // A teacher may request its own precursor without awaiting its active module.
    const {discriminationFor}=discriminates(name)?await import('./teach-discrimination.mjs'):{};
    const source=repetitionSource(name);
    const {conditionsFor}=await import('./teach-conditions.mjs');
    return [{...base!=='factoredverbs'&&{roles:priorFor(code)},
             ...base!=='factoredroles'&&{methods:operationsFor(code)},
             ...lesson(name)&&{sites:sitesFor(code)},
             ...seek(name)&&{purposes:purposesFor(code)},
             ...sequence(name)&&{precedence:orderFor(code,withdrawals(name).includes('contrast'))},
             ...delivery(name)&&{delivery:transferFor(code,withdrawals(name).includes('receiver'))},
             ...rewrite(name)&&{rewrite:rewriteFor(code,withdrawals(name).includes('chronology'))},
             ...recurs(name)&&{recurrence:recurrenceFor(code,source==='passive'?source:source==='control')},
             ...paired(name)&&{pair:analogyFor(code)},
             ...motion(name)&&{mobility:mobilityFor(code)},
             ...comparisons(name)&&{relationship:relationshipFor(code)},
             ...judgement(name)&&{judges:judgesFor(code)},
             ...estimatesScope(name)&&{autonomy:scopeFor(code)},
             ...estimatesSeries(name)&&{credence:credenceFor(code)},
             ...estimatesOrientation(name)&&{orientation:orientationFor(code)},
             ...learned(name,code),
             ...estimatesIdentity(name)&&{identity:identityFor(code)},
             ...estimatesEntry(name)&&{entry:entryFor(code)},
             ...estimatesCoupling(name)&&{coupling:couplingFor(code)},
             ...estimatesTransport(name)&&{transport:transportFor(code)},
             ...discriminates(name)&&{discrimination:discriminationFor(code)},
             ...contacts(name)&&{contacts:contactFor(code,absolute(name))},
             ...effects(name)&&{effects:prioritiesFor(code,objective(name))},
             ...partners(name)&&{partners:dyadsFor(code,partnerModel(name))},
             ...layouts(name)&&{layout:invariant(name)?invariantFor(code,withdrawals(name).includes('ink')):layoutFor(code)},
             ...rulesFor(name,conditionsFor(code),conditionsFor(code,'broad'))}];
  }
  if(treatment(policy))return [];
  if(['circulation','forwardflow','onehop','onewayhop','visibleload','literalflow','elementaryflow','elementaryhop'].includes(name))return [];
  if(['conserving','nojoin','nosplit','unchangedsize','oneproduct','unsharedsplit','immediate','immediatesingle','fixedcatalogue'].includes(name))return [];
  if(['functional','freshfunctional','lexical','exactsigns','directwords','frozenwords','literalwords','freshcycle','freshfrozen','freshdirect'].includes(name))return [];
  if(['interacting','nocoupling','noexposure','isolatedmotion','nocontactpeer','nomemorymotion','noprobesmotion','nomemoryprobe','noattraction','nopairs','norepel'].includes(name))return [];
  if(['internal','learned','collective','reciprocal','coordinated','diagnostic','evolving','staticorigin','rawextent','rawmass','rawcount','rawemergence','firstedit',
    'distilled','nohint','noassembly','nocut','nofill','noformula','directonly','unobserved','nocountertest',
    'revised','fixedsupports','nocarry','norebind','noinvalidate','onlyredirect','onlycarry','repaired','nofaces','noprepare','noorder','nochain','nobends','noimpulse','noclosure','nomasks','nostages','noswitches','nosites','noshape','nodistant','noproven','noexchange','nojoint','nosharedreturn','neither','noonline','noreserve','noestimates','noroute','nostructure',
    'nolocks','norelease','noapproach','noroster','nopolar','nofinal','unbound','untrained','untracked','uncoupled','unsupported','unlinked'].includes(name))return [];
  if(!['adaptive','recall','shuffled','frequency','fixed'].includes(name))return;
  const {outside}=await import('./partition.mjs');
  const examples=outside(code);
  return name==='shuffled'?(await import('./transfer.mjs')).placebo(examples,3917):examples;
}
export async function worker(folder,manifest,codes,replace) {
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=studentPolicy(manifest.policy);
  if(manifest.view!=='native')process.env.HID_VIEW=manifest.view;
  const {recognized}=await import('../hid/strategy-views.mjs');
  assert(manifest.view==='native'||recognized(manifest.view));
  const {run}=await import('../hid/transfer-run.mjs');
  for(const code of codes){
    const path=pathFor(folder,manifest.policy,manifest.view,code);
    if(!replace&&existsSync(path)){inspect(read(path),manifest);console.log('checked',code);continue}
    const {levels,group,fold,budgets}=game.get(code);
    const examples=await trainingPacket(manifest.policy,code);
    const arm=treatment(studentPolicy(manifest.policy));
    const priors=await forPilot(arm,code);
    const result=await run({code,levels,group},fold,budgets,'native',examples,priors);
    if(priors)assert.equal(result.separation.digest,digest(priors));
    const packet=examples?{memoryDigest:digest(examples),donors:examples.length}:{};
    const receipt=JSON.parse(JSON.stringify({...manifest,...result,...packet}));
    const raw={receipt,sha256:digest(receipt)};
    const row=inspect(raw,manifest);
    save(path,raw);
    console.log(manifest.view,manifest.policy,code,row.won+'/'+levels,row.steps.length,
      Math.round(row.ms/100)/10+'s',Math.round(row.cpuUs/1000)+'ms cpu');
  }
}
export async function execute(folder,policy,view,list,count=4,replace=false) {
  assert(/^[a-z][A-Za-z0-9_-]*$/.test(policy)&&/^[a-z]+$/.test(view));
  const manifest={...inputs(),policy,view};
  const bins=balanced(list,count);
  const start=Date.now();
  const results=await Promise.all(bins.map(codes=>new Promise((resolve,reject)=>{
    const p=spawn(process.execPath,[file,'--worker',folder,JSON.stringify(manifest),codes.join(','),String(+replace)],
      {stdio:['ignore','inherit','inherit'],windowsHide:true});
    p.once('exit',code=>resolve({code,codes}));p.once('error',reject);
  })));
  assert.deepEqual(results.filter(r=>r.code!==0),[]);
  assert.equal(inputs().fingerprint,manifest.fingerprint,'Code changed during experiment');
  const rows=matchSet(list.map(c=>inspect(read(pathFor(folder,policy,view,c)),manifest)),list);
  const summary={...totals(rows),pilotCpuMs:Math.round(sum(rows,x=>x.cpuUs)/1000),peakKiB:Math.max(...rows.map(r=>r.peakKiB))};
  const archive={manifest,summary,rows,workers:bins.length,elapsedMs:Date.now()-start};
  save(join(folder,view,policy,'panel.json.gz'),archive);
  console.log(summary);
  return archive;
}
if(process.argv[1]===file){
  const [a,b,c,d='all',e='4',flag]=process.argv.slice(2);
  if(a==='--worker')await worker(b,JSON.parse(c),select(d),e==='1');
  else {
    assert(a&&b&&c,'panel.mjs output_directory policy view [cohort|codes] [workers] [--replace]');
    await execute(a,b,c,select(d),Number(e),flag==='--replace');
  }
}
