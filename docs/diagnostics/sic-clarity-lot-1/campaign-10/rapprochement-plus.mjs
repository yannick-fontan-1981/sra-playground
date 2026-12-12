// Isolated experiment. Input: ordinary decision capture and preceding return only.
// The comparator opens the sealed review after all of a game's drafts are fixed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {symbolicDigest} from '../../../../src/logos-engine/v6-hash.ts';
import {choiceReasonClause} from '../../../../src/sic/choice-rationale.ts';
import {pullCircuitChoiceFromFacts} from '../../../../src/sic/choice-pull-circuit-rationale.ts';
import {createMovementReading} from '../../../../src/sic/movement-reading.ts';
import {createObligationReading} from '../../../../src/sic/obligation-reading.ts';
import {exactFieldDigest,explanationPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';

const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=x=>hash(JSON.stringify(x));
const read=file=>JSON.parse(readFileSync(file));
const local=name=>new URL(name,import.meta.url);
const unpack=path=>gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/'+path+'.json.gz'));
const domain='isolated-circuit-comparison.v1';
const why='reason';
const movement=createMovementReading(),obligation=createObligationReading();

// Reject a second candidate chosen on the basis of a review text. The more
// specific double-control reading wins when its geometry independently holds.
function derive(input){
  const {choice,command,prior,previousPose,rows,action,clause,knownEvidence,palette}=input;
  const {facts:f,capturedAt:at,continuation}=choice;
  assert.equal(at.sequence,action-1);
  assert.equal(at.observationRef,prior);
  assert.equal(prior.split(':frame:').at(-1),symbolicDigest(rows).slice(0,16));
  assert.equal(at.stepIndex,f.index);
  assert.deepEqual(f.before,previousPose);
  assert.equal(new Set([f.before.actor,...f.before.bodies]).size,f.before.bodies.length+1);
  assert.equal(f.step.action.action_ref,'ACTION'+command);
  assert.equal(continuation?.action,at.sequence);
  assert.equal(continuation?.observationRef,prior);
  assert.equal(continuation?.matched,true);
  assert.ok(knownEvidence.has(prior)&&choice.evidence.every(k=>knownEvidence.has(k)));
  const rebuilt=pullCircuitChoiceFromFacts(f,choice.evidence);
  for(const key of ['criterion','goal','facts','clause','expected','evidence'])
    assert.deepEqual(choice[key],rebuilt[key],'inconsistent '+key);
  assert.deepEqual(choiceReasonClause({...rebuilt,continuation}),clause,'different Why');
  // Do not hand even an empty or guessed return to a producer.
  const sample={choice,command:{id:command},palette,publicBefore:{level:at.level,frame:rows}};
  const {reason}=movement(sample);
  if(!reason)return;
  const specific=choice.criterion==='circuit.reach_gate_or_pull_stance'&&obligation(sample).reason;
  return {source:specific?'obligation':'movement',text:specific||reason};
}

const mutations={
  command:i=>i.command++,
  missingBoard:i=>i.knownEvidence.delete(i.prior),
  frame:i=>i.rows[0][0]++,
  sequence:i=>i.action++,
  brokenChain:i=>i.choice.continuation.matched=false,
  contradictoryStep:i=>i.choice.facts.step.action.action_ref='invalid',
  unrelatedClause:i=>i.clause={kind:'sentences',clauses:[]},
  contradictoryOrigin:i=>i.previousPose.actor=i.choice.facts.step.after.actor,
  displacedActor:i=>i.choice.facts.step.after.actor=i.choice.facts.before.actor
};
function challenge(input){
  for(const [name,edit] of Object.entries(mutations)){
    const copy=structuredClone(input);
    edit(copy);
    let result;
    try{result=derive(copy);}catch(error){
      // A type error or crash is not a successful rejection.
      if(!(error instanceof assert.AssertionError))throw error;
    }
    assert.equal(result,undefined,'failed to reject '+name);
  }
}

function scan(viewer){
  const {palette,code:gameCode}=viewer;
  const knownEvidence=new Set(),drafts=[],exclusions={};
  const skip=reason=>{exclusions[reason]=(exclusions[reason]??0)+1;};
  let prior,previousPose,screened=0;
  for(const s of viewer.levels.flatMap(l=>l.timeline)){
    const {choice,decisionBoard,reasoning,action,command,rationale:legacy}=s;
    if(choice&&decisionBoard)knownEvidence.add(choice.capturedAt.observationRef);
    if(choice?.criterion.startsWith('circuit.')){
      screened++;
      const clause=reasoning?.why;
      const entry={gameCode,field:why,choice,clause,legacy,palette,knownEvidence};
      const ordinary=exactFieldDigest(entry);
      if(!decisionBoard||!prior||!choice.continuation||!previousPose)skip('noLinkedContinuation');
      else if(!ordinary)skip('noOrdinaryDigest');
      else if(explanationPresentation(entry).status!=='prewritten')skip('alreadySigned');
      else{
        const input={choice,clause,prior,previousPose,command,action,rows:decisionBoard.rows,palette,knownEvidence};
        const proposal=derive(input);
        if(!proposal)skip('insufficientProjection');
        else{
          challenge(input);
          const {source,text}=proposal;
          const ordinaryText=resolutionSentence(clause,palette,choice);
          const experimental=digest([domain,ordinary,command,symbolicDigest(input.rows),source,text]);
          assert.notEqual(experimental,ordinary);
          drafts.push({gameCode,action,field:why,criterion:choice.criterion,source,ordinary,experimental,
            text,ordinaryText,negativeControls:Object.keys(mutations).length});
        }
      }
    }
    previousPose=choice?.criterion.startsWith('circuit.')?choice.facts.step.after:undefined;
    prior=reasoning?.evidenceRef;
    if(prior)knownEvidence.add(prior);
    if(s.recoveryEvents?.length)prior=undefined;
  }
  assert.equal(screened,drafts.length+Object.values(exclusions).reduce((x,y)=>x+y,0));
  return {screened,exclusions,drafts};
}

const baseline=read(local('../campaign-7/rapprochement.json'));
const seals=read('src/sic-lot-1-seventh-seals.json');
const games=read(local('../campaign-7/counts.json')).map(r=>r.game);
const scans=[],comparisons=[];
for(const game of games){
  const raw=unpack('viewer/'+game.toLowerCase()),viewer=JSON.parse(raw);
  const {screened,exclusions,drafts}=scan(viewer);
  scans.push({game,screened,exclusions,proposed:drafts.length});
  if(!drafts.length)continue;
  const patch=unpack('seventh/'+game);
  assert.equal(hash(patch),seals[game]);
  const review=applyReading(viewer,JSON.parse(patch),hash(raw),'seventh');
  for(const draft of drafts){
    const target=review.actions[draft.action-1].fields[why];
    assert.equal(target.verdict,'approved');
    const status=draft.ordinaryText===target.candidate?'alreadyIdentical':
      draft.text!==target.candidate?'different':
      baseline.cases.some(c=>c.gameCode===game&&c.action===draft.action&&c.field===why)?'previouslyStudied':'newExact';
    comparisons.push({...draft,id:target.id,c7Sha256:hash(target.candidate),status});
  }
}
const statuses=['newExact','previouslyStudied','alreadyIdentical','different'];
const totals={
  screened:scans.reduce((n,g)=>n+g.screened,0),
  proposed:comparisons.length,
  ...Object.fromEntries(statuses.map(k=>[k,comparisons.filter(d=>d.status===k).length])),
  rejectedAlterations:comparisons.reduce((n,c)=>n+c.negativeControls,0),
  newAdmissions:0
};
assert.ok(totals.newExact>0);

// Inspect only signature positions. Absent sequences are not signatures.
// Additional offline cross-branch verification requires the six pinned Git objects.
function inspect(raw){
  const slots=new Map();
  for(const [,game,fields] of raw.matchAll(/"([A-Z0-9]{4})":\{([^{}]*)\}/g)){
    for(const [,field,values] of fields.matchAll(/"(reason|expectation|result)":\[([^\]]*)\]/g)){
      values.split(',').forEach((value,sequence)=>{
        if(/^"[a-f0-9]{64}"$/.test(value))slots.set([game,field,sequence].join('.'),value);
      });
    }
  }
  assert.equal(slots.size,raw.match(/"[a-f0-9]{64}"/g).length);
  return slots;
}
const file='src/sic/exact-field-reviews.json';
const catalog=readFileSync(file,'utf8'),current=inspect(catalog);
const count=inside=>[...current.keys()].filter(k=>games.includes(k.split('.')[0])===inside).length;
const links=read('src/sic/exact-field-revalidations.json');
const bound=[...current].filter(([,token])=>Object.hasOwn(links,JSON.parse(token)));
assert.equal(new Set(bound.map(([,token])=>token)).size,Object.keys(links).length);
assert.equal(bound.length,Object.keys(links).length);
const bindings={};
for(const [key] of bound){
  const [game,field]=key.split('.');
  const group=game+'.'+field;
  bindings[group]=(bindings[group]??0)+1;
}
const integrity={bindings,slots:current.size,lot1:count(true),outsideLot1:count(false),
  sha256:Object.fromEntries([file,'src/sic/exact-field-revalidations.json',
    'src/sic/choice-rationale-reviewed.json','src/sic/resolution-explanation-migration.ts',
    'src/sic/resolution-language-en.ts'].map(path=>[path,hash(readFileSync(path))]))};
const output=JSON.stringify({domain,reference:'C7',integrity,totals,mutations:Object.keys(mutations),scans,comparisons},null,2)+'\n';
const path=local('rapprochement-plus.json');
if(process.argv.includes('--check'))assert.equal(hash(readFileSync(path)),hash(output));
else writeFileSync(path,output);
console.log(totals,integrity.slots,integrity.outsideLot1);

if(process.argv.includes('--branches')){
  const refs={
    "1": "3fb4aed9aa52b4869b35ea8947478cd1f92ee634",
    "2": "69491465ac3511f0f5d14b43fdd1098a4f01bf69",
    "3": "d90c0070fbdb11ccd77b2f83d10480498b1c036e",
    "4": "d74f659ae1e18bb2f40b314f3fff7dafbfd32ed0",
    "5": "fe48882abacf72fed9b34939049522afc14bfc0b",
    "main": "1e48ce6c03513fe87ef14be3f751fe5031a7fd01",
    "integration": "68e774ac756073ea03e71441072f0e1adb42fbdd"
};
  const catalogs={};
  for(const [branch,ref] of Object.entries(refs)){
    const raw=execFileSync('git',['show',ref+':'+file],{encoding:'utf8',maxBuffer:4*1024**2});
    catalogs[branch]=inspect(raw);
  }
  const base=catalogs[1],changes={};
  for(const [branch,c] of Object.entries(catalogs)){
    const added=[...c.keys()].filter(k=>!base.has(k));
    const renewed=[...c.keys()].filter(k=>base.has(k)&&base.get(k)!==c.get(k));
    const removed=[...base.keys()].filter(k=>!c.has(k));
    changes[branch]=new Set([...added,...renewed,...removed]);
    const overlap=[...changes[branch]].filter(k=>games.includes(k.split('.')[0]));
    console.log({branch,signed:c.size,added:added.length,renewed:renewed.length,removed:removed.length,overlap:overlap.length});
  }
  for(const a of Object.keys(changes))for(const b of Object.keys(changes))if(a<b){
    const both=[...changes[a]].filter(k=>changes[b].has(k));
    if(both.length)console.log({a,b,games:[...new Set(both.map(k=>k.split('.')[0]))],
      count:both.length,conflicts:both.filter(k=>catalogs[a].get(k)!==catalogs[b].get(k)).length});
  }
}

if(process.argv.includes('--current')){
  // Preserve the original experimental ledger. Recompare its drafts without
  // recomposing them in response to a later change in the reviewed wording.
  const seals=read('src/sic-lot-1-tenth-seals.json');
  const current={stableExact:0,reworded:0,newMatches:0,stillDifferent:0,rewordedIds:[]};
  for(const game of games){
    const drafts=comparisons.filter(d=>d.gameCode===game);
    if(!drafts.length)continue;
    const raw=unpack('viewer/'+game.toLowerCase()),patch=unpack('tenth/'+game);
    assert.equal(hash(patch),seals[game]);
    const review=applyReading(JSON.parse(raw),JSON.parse(patch),hash(raw),'tenth');
    for(const draft of drafts){
      const field=review.actions[draft.action-1].fields[draft.field];
      assert.equal(field.verdict,'approved');
      assert.equal(field.id,draft.id);
      const now=draft.text===field.candidate;
      if(draft.status==='alreadyIdentical')continue;
      if(draft.status==='different')current[now?'newMatches':'stillDifferent']++;
      else if(now)current.stableExact++;
      else {current.reworded++;current.rewordedIds.push(field.id);}
    }
  }
  assert.equal(current.stableExact+current.reworded,totals.newExact+totals.previouslyStudied);
  assert.equal(current.newMatches+current.stillDifferent,totals.different);
  assert.equal(current.reworded,0);
  console.log('C10',current);
}
