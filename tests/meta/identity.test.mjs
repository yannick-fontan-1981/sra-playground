import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,commands} from '../../scripts/meta/native-judge.mjs';
import {IdentityEpisode,localBook,liveBook} from '../../src/gsa/identity-episode.mjs';
import {inferIdentity,diagnoseIdentity,contrastBook,book} from '../../src/gsa/identity-inquiry.mjs';
import {examine} from '../../src/gsa/grid-inquiry.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';

function board(rows,n=0){
  return {rows,o:{frame_hash:JSON.stringify(rows),observation_ref:'frame'+n},left:6-n};
}
async function play(code,index=0,policy=localBook){
  const create=await fixture(code,index),game=create(),agent=new IdentityEpisode(policy);
  const steps=[];
  let b=board(game.frame);
  while(steps.length<6){
    const offer=agent.suggest(b,commands,'ACTION1');
    if(!offer)break;
    const next=board(game.send(+offer.command.at(-1)).frame,steps.length+1);
    const review=agent.review(b,offer.command,next,false);
    steps.push({offer,review,truth:game.position()});
    b=next;
  }
  return steps;
}
test('absence of motion alone licenses neither landmark nor blocked actor',()=>{
  const a=inferIdentity('opening',[['stationary','a'],['stable-patch','a']]);
  assert(!a.holds('blocked')&&!a.holds('landmark')&&!a.holds('misbound'));
});
test('retracting the only mobile witness suspends downstream assignments and replay agrees',()=>{
  const facts=['translated','stationary','stable-patch','independent-motion','separate-source','replicated'];
  const a=inferIdentity('opening',facts.map(f=>[f,f]));
  assert(a.holds('rebind')&&a.holds('blocked'));
  a.memory.contest(a.roots[0]);
  assert(!a.holds('rebind')&&!a.holds('blocked'));
  assert.equal(new Knowledge(a.memory.checkpoint()).status(a.claims.get('rebind')).state,'open');
  a.memory.restore(a.roots[0]);
  assert(a.holds('rebind'));
});
test('no evidence from a boundary and no duplicated intervention',async()=>{
  const create=await fixture('HDLE'),g=create(),plan=examine(g.frame,commands);
  const t={command:'ACTION1',after:g.send(1).frame,credit:true};
  assert.deepEqual(diagnoseIdentity(g.frame,plan,[t]).supported,[]);
  assert.throws(()=>diagnoseIdentity(g.frame,plan,[t,t]),/duplicate/);
});
test('partial cooperation requires an independent command to identify the actor',async()=>{
  const create=await fixture('SS03'),g=create(),plan=examine(g.frame,commands);
  const trials=commands.map((command,i)=>({command,after:create().send(i+1).frame}));
  assert(diagnoseIdentity(g.frame,plan,trials,book).conflict);
  assert.equal(diagnoseIdentity(g.frame,plan,[trials[1]],contrastBook).actor,null);
  const d=diagnoseIdentity(g.frame,plan,trials,contrastBook);
  assert.deepEqual(d.actor.centre,g.position());
  assert.deepEqual(d.blocked,['ACTION1']);
});
test('variation distinguishes a local turn from immobility',async()=>{
  const steps=await play('SS03');
  assert.equal(steps[1].offer.question.id,'C13');
  assert.deepEqual(steps[1].review.diagnosis.blocked,['ACTION1']);
  assert.deepEqual(steps[1].review.diagnosis.actor.centre,steps[0].truth);
});
test('C17 changes the attribution, withdrawal suppresses the follow-up',async()=>{
  const steps=await play('HDLE');
  assert(steps[0].review.diagnosis.supported.includes('landmark'));
  assert(steps[0].review.diagnosis.supported.includes('misbound'));
  assert.equal(steps[1].offer.question.id,'C17');
  assert.deepEqual(steps[1].review.actor,steps[1].truth);
  assert.deepEqual(steps[2].offer.prediction,steps[2].truth);
  const ablated=await play('HDLE',0,{...liveBook,rules:liveBook.rules.filter(r=>r.id!=='replace')});
  assert.equal(ablated.length,2);
  assert.equal(ablated[1].review.status,'suspended');
});
test('local return after turning allows transfer, external change prevents it',async()=>{
  const a=await play('SS06',2),b=await play('HDDM',2);
  for(const steps of [a,b]){
    const r=steps.find(t=>t.review.status==='rebound');
    assert.equal(r.review.restored,false);
    assert.deepEqual(r.review.actor,r.truth);
  }
  assert.equal(a.at(-1).offer.stage,'transfer');
  assert.deepEqual(a.at(-1).offer.prediction,a.at(-1).truth);
  assert.equal(b.at(-1).review.reuseSupport,false);
});
test('a changed command, discontinuity, boundary or missing inverse cannot authorize a return',async()=>{
  const create=await fixture('HDLE');
  for(const kind of ['override','boundary','discontinuity','missing']){
    const s=new IdentityEpisode(),g=create(),b=board(g.frame);
    s.suggest(b,commands,'ACTION1');
    const n=board(g.send(1).frame,1);
    s.review(b,kind==='override'?'ACTION3':'ACTION1',n,kind==='boundary');
    assert.equal(s.suggest(kind==='discontinuity'?b:n,kind==='missing'?['ACTION4']:commands,'ACTION4'),undefined);
  }
});
test('a failed transfer preserves the revised actor on HDDM',async()=>{
  const t=(await play('HDDM')).at(-1);
  assert.equal(t.review.status,'blocked');
  assert.deepEqual(t.review.actor,t.truth);
  assert.notDeepEqual(t.offer.prediction,t.truth);
});
