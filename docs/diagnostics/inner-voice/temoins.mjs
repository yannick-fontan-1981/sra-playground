// Historical evidence only. Never call a solver from these checks.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

async function source(path, hash){
  let raw=await readFile(new URL(path,import.meta.url));
  if(path.endsWith('.b64')) raw=gunzipSync(Buffer.from(raw.toString(),'base64'));
  assert.equal(createHash('sha256').update(raw).digest('hex'),hash,path);
  return JSON.parse(raw);
}
const [ten,hist,detail,l2]=await Promise.all([
  source('temoins/ss10.jsonl.gz.b64','600fe9f7fa1bc3d08fa46abfa9bd993ae13c419f60733383f3be646dfa48546f'),
  source('temoins/ss11.json','8775fef40e29c89736d73431c066aace58719723c38b4b5d30b3ba239f567b62'),
  source('temoins/ss11-diagnostic.json','b2a56e956fb5b9e2a712d63cac6be1ade6d365c2899b1b218c1dc1514956b933'),
  source('../sic-plan-arbitration/mesures-traversees-composees-v104.json','57beb2ef6f7e6681fa7518f52acf1625befbd6669a2384da28a8441f548f6ac2')
]);

// A citation is weaker than a change in the later command.
const tickets=ten.executedTickets, at=n=>tickets[n-1], ref=n=>at(n).outcome.observation_ref;
const cites=(n,m)=>n>m && !!at(n).actorPlan?.evidence.includes(ref(m));
assert.deepEqual([ten.code,ten.solver,ten.start,ten.finish,ten.resets,tickets.length],['SS10','sic',1,5,1,307]);
assert.deepEqual(ten.levels.map(x=>x.won && x.actions),[73,114,62,40,18]);
assert.equal(at(198).outcome.reason,'reserved_support_formed');
assert.equal(at(200).outcome.reason,'reserved_access_reached');
assert.deepEqual(at(198).actorPlan.access,at(200).actorPlan.access);
assert.ok(cites(200,198));
function provesHolding(t){
  const p=t.actorPlan.experiment,c=t.outcome.controlHoldingClaim,r=t.outcome.experimentReturn;
  return !!(c && c.holder.kind==='reflector' && c.holder.cell===c.control &&
    c.control!==c.passage && p.reflectorHoldsAlone && p.controlHeld && t.outcome.matched &&
    c.evidenceRef===t.outcome.observation_ref && r.evidenceRef===c.evidenceRef &&
    c.predicate==='sic.control.maintains_activation' && r.effect==='check_holding' &&
    r.stop && r.reason==='measured_target_effect' && r.experimentId===p.id);
}
assert.ok(provesHolding(at(295)));
assert.equal(at(295).outcome.controlHoldingClaim.pull.capabilityRef,ref(15));
assert.equal(at(15).outcome.reason,'crate_followed_retreating_actor');
assert.ok(at(295).actorPlan.experiment.transferred.some(x=>x.kind==='weighted_access' && x.evidence===ref(276)));
assert.ok(cites(296,295) && cites(307,295) && cites(307,301) && !cites(295,296));
assert.deepEqual(tickets.filter(t=>t.level===5 && t.outcome.experimentReturn.stop).map(t=>t.outcome.reason),
  ['measured_target_effect','official_progress']);
const prep=at(301).outcome.experimentReturn, end=at(307).outcome.experimentReturn;
assert.deepEqual([prep.effect,prep.stop,end.effect,end.stop],['check_transfer',false,'check_destinations',true]);
assert.equal(prep.experimentId,end.experimentId);
assert.notEqual(prep.experimentId,at(295).outcome.experimentReturn.experimentId);
for(const mutate of [t=>{t.actorPlan.experiment.reflectorHoldsAlone=false},
  t=>{t.outcome.controlHoldingClaim.evidenceRef=ref(301)},t=>{delete t.outcome.controlHoldingClaim}]){
  const t=structuredClone(at(295)); mutate(t); assert.equal(provesHolding(t),false);
}
console.log('SS10 · T198→200, T295→296, T301→307 · three invalid holding claims rejected');

// The old L1 audit contains transition counts, not the internal state at each decision.
assert.deepEqual([hist.game,hist.target,hist.won,hist.actions,hist.reason],['SS11',1,0,160,'session_action_budget']);
assert.equal(detail.hash,hist.trace);
assert.equal(detail.sha,hist.sha);
assert.deepEqual([detail.actions,detail.repeated,detail.firstRepeat],[160,39,36]);
assert.ok(detail.variants.some(v=>v.id===4 && String(v.turns)==='18,36,54'));
console.log('SS11 · historical L1 · repeated transition at 18, 36, 54. Gain unknown.');

// L2 is a different run started directly at that level.
const w=l2.SS11.withdrawPlan;
assert.deepEqual(w.built.map(x=>[x.step,w.stepped[x.site]]),[[17,31],[31,32]]);
assert.deepEqual([w.cut,w.discarded,w.recomputed,w.length,w.won],[17,18,18,35,true]);
assert.ok(l2.official.some(t=>t.game==='SS11' && t.entry===2 && t.final===w.final && t.won));
assert.deepEqual(l2.SS11.sameState.map(t=>t.step),[17,31]);
for(const t of l2.SS11.sameState){
  assert.ok(t.reference.won && t.alternatives.length===3 &&
    t.alternatives.every(x=>x.id!==t.choice && x.length===t.reference.length && !x.won));
}
console.log('SS11 · historical L2 · two supports built and used. Six alternate continuations failed.');

// New ordinary summary on the frozen build. Verify the prefix and its divergent endings.
// Compare written observations, not unobserved pixels, private state or future intent.
const ui=await source('temoins/ss11-ui.json','b6cf00e8dbf751903d7f6f9692a3a03fa59b0bbedd86bcd8c17b42deef50b057');
assert.deepEqual([ui.game,ui.mode,ui.before['action-count'],ui.errors,ui.rows.length],['SS11','sic','0',[],80]);
assert.deepEqual(ui.batches.map(s=>[+s['action-count'],+s['level-count']]),[[16,0],[32,0],[48,0],[64,0],[80,0]]);
const action=n=>ui.rows[n-1], command=n=>action(n).title.split(' · ')[1], observed=n=>action(n).fields[2][2];
for(const [i,r] of ui.rows.entries()){
  assert.equal(r.n,i+1);
  assert.deepEqual(r.fields.map(f=>f[0]),['reason','expectation','result']);
  assert.ok(r.fields.every(f=>f[1]==='prewritten' && f[2].startsWith('Prewritten explanation · ')));
}
assert.deepEqual(ui.rows.filter(r=>r.engine?.endsWith('contradicted')).map(r=>r.n),[16,61,70]);
assert.match(observed(17),/selection mark is on the purple piece/);
for(let offset=0;offset<7;offset++){
  const ns=[18,36,54].map(start=>start+offset);
  assert.ok(ns.every(n=>command(n)==='Right' && observed(n)===observed(ns[0])));
  assert.ok(observed(ns[0]).endsWith('from row 15, column '+(6+offset)+' to row 15, column '+(7+offset)+'.'));
}
assert.deepEqual([25,43,61].map(command),['Left','Right','Space']);
assert.ok([25,43,61].every(n=>action(n).fields[0][2].includes('object is within reach')));
assert.match(observed(25),/to row 15, column 12/);
assert.match(observed(43),/to row 15, column 14/);
assert.match(observed(61),/stayed at row 15, column 13/);
assert.match(observed(62),/to row 15, column 14/);
console.log('SS11 · ordinary L1 · 240 prewritten fields. Same reported approach, then Left / Right / Space.');
