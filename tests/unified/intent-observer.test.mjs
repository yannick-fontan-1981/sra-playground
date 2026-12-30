import test from 'node:test';
import assert from 'node:assert/strict';
import {IntentObserver,intentCounts,intentFields,assessCommitments,promised} from '../../src/gsa/factors/intent-observer.mjs';
import {DenialScope} from '../../src/gsa/factors/denial-scope.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {passivePolicy} from '../../scripts/unified/denial-attribution.mjs';

const s=scan(Array.from({length:8},()=>Array(8).fill(3)));
const bid=(d=1,relation='travel')=>({relation,command:{d},utility:1});
const claims=[{id:1,intended:true,projection:true,relation:'join'},{id:2,position:true,relation:'advance'}];
const answer=(a,b)=>[{id:1,matched:a},{id:2,matched:b}];
const o=(hash='one')=>({state:'NOT_FINISHED',frame_hash:hash,available_action_refs:['ACTION1','ACTION2']});
function run(settings={use:true,retest:true},active=true){
  const observer=new IntentObserver(intentCounts(),settings);
  const scope=new DenialScope(undefined,{observer,active,bind:true,one:true});
  const issue=(ref,p=bid(),answers=answer(false,true),hash='one',c=p.command,h=claims)=>{
    const denial=scope.seal(s,p,p.command,ref);
    const q=observer.begin(s,p.command,p,h,o(),ref);
    const r=observer.observe(c,p,h,answers,o(hash),s,{facts:{shifted:false,region:hash!=='one'},delta:{pairs:[]}},false);
    scope.resolve(p,c,'one',hash,h,answers,false,true,s,r);
    return {q,r,denial};
  };
  return {observer,scope,issue};
}

test('The owner states the expected relation, even when an independent observer disagrees',()=>{
  const facts=[];
  const call=promised(relation=>facts.push({id:facts.length+1,relation}),facts);
  assert.equal(call('opening'),1);
  assert.equal(facts[0].intended,true);
  assert.throws(()=>promised(()=>1,facts)('nothing'));
  const {old,state,complete,evidence}=assessCommitments(bid(),claims,answer(true,false));
  assert.equal(old,'mixed');assert.equal(state,'held');assert(complete);
  assert(evidence.kept&&evidence.secondaryFailure);
  assert.equal(assessCommitments(bid(),claims,answer(false,true)).state,'refuted');
  assert.equal(assessCommitments(bid(),claims,answer(null,true)).state,'unmeasured');
  assert.throws(()=>assessCommitments(bid(),claims,answer(false,true).reverse()));
});
test('Partial, combined and terminal commitments cannot be justified by a convenient subset',()=>{
  const both=[claims[0],{...claims[1],intended:true}];
  const x=assessCommitments(bid(),both,answer(false,null));
  assert(!x.complete);assert.equal(x.state,'unmeasured');
  assert.equal(assessCommitments(bid(),both,answer(true,false)).state,'mixed');
  const terminal=[claims[0],{...claims[1],credit:true}];
  assert.equal(assessCommitments(bid(),terminal,answer(true,false)).state,'mixed');
  const {scope,issue}=run();
  issue(0,bid(1,'join'),answer(false,null),'one',{d:1},both);
  assert(!scope.buckets.size);
});
test('A rejection of the declared prediction can change the choice when the former mixed reading could not',()=>{
  const options=[bid(),bid(2,'turn')];
  const a=run({use:false}),b=run({use:true});
  a.issue(1);b.issue(1);
  assert.equal(a.scope.rank(s,options,3),options);
  assert.equal(b.scope.rank(s,options,3)[0],options[1]);
  const {q,denial}=b.issue(2,options[1]);
  assert.equal(q.retry.authorized,false);assert.equal(q.retry.issued,false);
  assert.equal(denial.witnesses[0].ref,1);
  assert.equal(b.observer.stats.eligible,1);
});
test('One protected observation can reveal a hidden preparation and is retracted on the second rejection',()=>{
  const options=[bid(),bid(2,'turn')];
  for(const changed of [false,true]){
    const {observer,scope,issue}=run();
    issue(1);
    assert.equal(scope.rank(s,options,2),options);
    const {q,r,denial}=issue(2,bid(),answer(changed,!changed),changed?'two':'one');
    assert.equal(denial,undefined);
    assert(q.retry.issued);assert.deepEqual(q.retry.predictions,{inert:false,prepared:true});
    assert.equal(q.retry.prior,1);
    assert.equal(r.report.history.status,changed?'split':'no-contrast');
    assert.equal(observer.stats.tried,1);
    assert.equal(observer.stats.paid,+changed);
    assert.equal(observer.stats.rejected,+!changed);
    if(!changed)assert.equal(scope.rank(s,options,3)[0],options[1]);
  }
});
test('No protection across interruption, a change of nominee, a passive arm or an empty reserve',()=>{
  const options=[bid(),bid(2,'turn')];
  for(const why of ['last','passive','different','restored','redirected','visible','same','boundary']){
    const {observer,scope,issue}=run(undefined,why!=='passive');
    issue(1,bid(),undefined,why==='visible'?'two':'one',why==='redirected'?{d:2}:{d:1});
    if(why==='restored')observer.restore();
    if(why==='boundary'){observer.boundary();scope.boundary()}
    const offered=why==='different'?[bid(2),bid(1,'other')]:why==='same'?[bid(),bid(1,'other')]:options;
    scope.rank(s,offered,why==='last'?1:3);
    const {q}=issue(2);
    assert(!q.retry?.issued,why);
    assert.equal(observer.stats.tried,0);
    assert.equal(observer.stats.rejected,0);
  }
});
test('The legacy comparator, proposal attribution and right to try are independently withdrawable',()=>{
  assert(!configuration('factoredpromptdenials').readIntent);
  assert(!configuration('factoredstateddenials').useIntent);
  assert(!configuration('factoredowneddenials').retryIntent);
  assert(configuration('factoredcheckeddenials').retryIntent);
  for(const name of ['stated','owned','checked']){
    const policy='counted-factored'+name+'denials';
    assert.equal(passivePolicy(policy),policy+'withoutusedenials');
    assert(!configuration(passivePolicy(policy).slice(8)).useDenials);
  }
  assert.equal(new Set(intentFields).size,intentFields.length);
});
