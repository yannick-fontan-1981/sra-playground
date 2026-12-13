// Default mode rechecks the archived data and the compact native receipt.
// --native replays four independent sessions. Only --native --write updates the receipt.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {fields,reuse} from './common.mjs';
import {inspect,support} from './ss10-adapter.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const url=path=>new URL(path,import.meta.url);
const [compressed,later]=await Promise.all([readFile(url('../temoins/ss10.jsonl.gz.b64'),'utf8'),
  readFile(url('../../sic-plan-arbitration/mesures-traversees-composees-v104.json'))]);
const archive=gunzipSync(Buffer.from(compressed,'base64'));
assert.equal(sha(archive),'600fe9f7fa1bc3d08fa46abfa9bd993ae13c419f60733383f3be646dfa48546f');
assert.equal(sha(later),'57beb2ef6f7e6681fa7518f52acf1625befbd6669a2384da28a8441f548f6ac2');
const ten=JSON.parse(archive),ts=ten.executedTickets,at=n=>ts[n-1],ref=n=>at(n).outcome.observation_ref;
const flags=ts.map(inspect),samples=[198,199,200,295,296,301,307];
assert.deepEqual(ten.levels.map(l=>l.actions),[73,114,62,40,18]);
assert.equal(ts.length,307);
assert.equal(ts.filter(t=>t.sealCount).length,115);
for(const t of ts) {
  assert.equal(t.outcomeCount,1);
  assert.equal(t.planId,t.outcome.sic_plan);
  assert.equal(t.outcome.index,t.actionIndex);
  if(t.sealCount)assert.equal(t.sealed,t.actionIndex+1);
}
assert.deepEqual(flags.filter(Boolean).length,63);
assert.deepEqual(flags.filter(f=>f?.boundary).length,31);
assert.deepEqual(flags.filter(f=>f?.trigger),[]);
assert.equal(flags.filter(f=>f?.verdicts.end==='confirmed').length,5);
assert.deepEqual(flags.slice(197,200).map(f=>[f.phase,f.verdicts.means,f.verdicts.use,f.boundary]),[
  ['build','confirmed','not-tested',true],['prepare','not-tested','not-tested',false],['reach','not-tested','confirmed',true]]);
assert.deepEqual(at(198).actorPlan.access,at(199).actorPlan.access);
assert.deepEqual(at(198).actorPlan.access,at(200).actorPlan.access);
assert.equal(flags[294].verdicts.independent,'confirmed');
assert.equal(flags[300].verdicts.end,'not-tested');
assert.equal(flags[306].verdicts.end,'confirmed');
assert.equal(at(301).outcome.experimentReturn.experimentId,at(307).outcome.experimentReturn.experimentId);
assert.notEqual(at(295).outcome.experimentReturn.experimentId,at(301).outcome.experimentReturn.experimentId);
assert.equal(at(295).outcome.controlHoldingClaim.pull.capabilityRef,ref(15));
assert.ok(at(295).actorPlan.experiment.transferred.some(f=>f.kind==='weighted_access'&&f.evidence===ref(276)));
for(const [origin,n] of [[198,199],[198,200],[295,296],[295,307],[301,307]]) {
  assert.ok(at(n).actorPlan.evidence.includes(ref(origin)));
}

// Negative controls audit the precision of the claim, never the validity of
// the observed opening from the independent experiment return.
const faults={};
for(const [name,mutate] of Object.entries({
  absent:t=>delete t.outcome.controlHoldingClaim,
  ambiguous:t=>t.actorPlan.experiment.reflectorHoldsAlone=null,
  differentSource:t=>t.outcome.controlHoldingClaim.evidenceRef=ref(276),
  sameCell:t=>t.outcome.controlHoldingClaim.holder.cell=t.outcome.controlHoldingClaim.passage,
  differentTrial:t=>t.outcome.experimentReturn.experimentId=at(276).actorPlan.experiment.id,
  commonIdentity:t=>t.outcome.sic_plan=at(276).planId
})){
  const copy=structuredClone(at(295));
  mutate(copy);
  const decision=inspect(copy);
  assert.equal(decision.trigger,'premise');
  assert.equal(decision.verdicts.independent,'suspended');
  assert.equal(decision.verdicts.effect,['commonIdentity','differentTrial'].includes(name)?'suspended':'confirmed');
  if(name==='commonIdentity')assert.ok(Object.values(decision.verdicts).every(v=>v==='suspended'));
  faults[name]={trigger:decision.trigger,verdicts:decision.verdicts};
}
const premature=structuredClone(at(301));
premature.outcome.experimentReturn.stop=true;
assert.equal(inspect(premature).trigger,'premise');

// SS11, v104. Time of construction and first observed step are retrospective
// labels. No access to intentions, memory reads or an ordinary summary here.
const record=JSON.parse(later),l2=record.SS11,w=l2.withdrawPlan;
const direct=record.official.find(t=>t.game==='SS11'&&t.entry===2&&t.final===w.final&&t.won);
assert.ok(direct&&w.won);
const supportPairs=w.built.map(({step,site})=>{
  const first=w.stepped[site];
  const built=support({identity:Number.isSafeInteger(site),formed:true,used:null,boundary:false,handled:false});
  const stepped=support({identity:first>step,formed:null,used:true,boundary:false,handled:false});
  assert.equal(built.verdicts.use,'not-tested');
  assert.equal(stepped.verdicts.use,'confirmed');
  const contrast=l2.sameState.find(x=>x.step===step);
  assert.ok(contrast.reference.won&&contrast.alternatives.length===3&&
    contrast.alternatives.every(x=>x.id!==contrast.choice&&x.length===w.length&&!x.won));
  return {step,first,built:built.verdicts,stepped:stepped.verdicts,failedAlternatives:contrast.alternatives.length};
});
assert.deepEqual(supportPairs.map(x=>[x.step,x.first]),[[17,31],[31,32]]);
assert.deepEqual([w.cut,w.discarded,w.recomputed,w.length],[17,18,18,35]);

// Preserve the full observation references in the live observer. Only remove
// random session UUIDs for cross-run comparison AFTER all checks in that run.
const clean=value=>JSON.parse(JSON.stringify(value).replace(/sra-v6-[a-f0-9-]+:epoch:/g,'session:epoch:'));
const digest=value=>sha(JSON.stringify(clean(value)));
const reduced=rows=>clean(rows.map(({pressure,forecast,...t})=>t));
const command=t=>[t.action,t.data??null];
const rounded=n=>Math.round(n*1000)/1000;
const restore=t=>{
  const verdict=inspect(t);
  return verdict?.verdicts.independent==='confirmed'&&verdict.verdicts.effect==='confirmed'
    ?t.outcome.observation_ref:null;
};
assert.equal(restore(at(295)),ref(295));
for(const rejected of [premature,{...at(295),outcome:{...at(295).outcome,controlHoldingClaim:null}}])
  assert.equal(restore(rejected),null);

// Keep each native campaign in a separate process, including the baseline.
const modes=['off','on','remove','restore'];
if(process.argv[2]==='--one'){
  const {campaign,withdraw}=await import('./ss10-native.mjs');
  const mode=process.argv[3],obs=[],collect=t=>obs.push(inspect(t));
  assert.ok(modes.includes(mode));
  const {probes,...r}=await campaign(mode==='off'?null:collect,
    mode==='remove'?()=>null:mode==='restore'?restore:null);
  r.probes=[];
  if(mode==='on')for(const p of probes)r.probes.push(await withdraw(p));
  process.stdout.write(JSON.stringify({...r,obs}));
}else{
  const file=url('./ss10.json');
  const live=process.argv.includes('--native'),write=process.argv.includes('--write');
  const folder=process.argv.find(arg=>arg.startsWith('--join='))?.slice('--join='.length);
  assert.ok(!write||live||folder,'--write requires --native or --join');
  const receipt=folder?compile(Object.fromEntries(await Promise.all(modes.map(async mode=>
    [mode,JSON.parse(await readFile(join(folder,mode+'.json'),'utf8'))])))):
    live?compile(replay()):JSON.parse(await readFile(file,'utf8'));
  verify(receipt);
  if(write)await writeFile(file,JSON.stringify(receipt,null,2)+'\n');
  console.log('SS10 · archive and native receipt · 307 tickets, 31 reviewed boundaries, 0 objections');
  console.log('SS11 · separate cold L2 · observed support pairs 17–31 and 31–32');
}

function replay(){
  const runs={};
  for(const mode of modes){
    const result=spawnSync(process.execPath,['--max-old-space-size='+(mode==='remove'?576:448),'--max-semi-space-size=12',fileURLToPath(import.meta.url),'--one',mode],
      {encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','inherit']});
    if(result.error)throw result.error;
    assert.equal(result.status,0,mode+' stopped '+result.signal);
    runs[mode]=JSON.parse(result.stdout);
    console.log(mode,runs[mode].tickets.length,runs[mode].credits,runs[mode].trajectory);
    if(mode==='on')compare(runs.off,runs.on);
  }
  return runs;
}
// The early passive baseline predates the export of the optional primary
// reference. Compare the entire common projection, then test origins separately.
function summary(rows){return rows.map(({origin,...row})=>row)}
function credits(r){
  const observed=r.tickets.filter(t=>inspect(t)?.verdicts.end==='confirmed').length;
  if(r.credits!=null)assert.equal(r.credits,observed);
  return observed;
}
function compare(off,on){
  assert.deepEqual(reduced(off.tickets),reduced(ts));
  assert.deepEqual(clean(off.tickets),clean(on.tickets));
  assert.deepEqual(clean(summary(off.rows)),clean(summary(on.rows)));
  assert.equal(off.trajectory,ten.trajectory);
  assert.equal(off.trajectory,on.trajectory);
  assert.equal(off.resets,on.resets);
  assert.equal(credits(off),credits(on));
  assert.deepEqual(on.obs,flags);
}

// The goal change consumes a verified opening. The separate English claim
// about the holder is stronger and must not inherit that attribution.
function link(tickets,rows){
  const i=tickets.findIndex(t=>t.outcome.controlHoldingClaim);
  const source=tickets[i], next=tickets[i+1], row=rows[i+1];
  const after=source.outcome.observation_ref,before=tickets[i-1].outcome.observation_ref;
  const read=row.origin, scope=after.split(':revision:')[0];
  assert.equal(read,after);
  assert.equal(row.verified,true);
  assert.equal(next.actorPlan.experiment.goal,'occupy_destinations');
  const own=ref=>({session:ref.split(':epoch:')[0],scope:ref.split(':revision:')[0],property:'verified-access',
    version:ref,subject:'current-control-link',before,after:ref});
  const fact={...own(after),order:i+1,verdict:inspect(source).verdicts.effect};
  const choice={session:next.planId.split(':epoch:')[0].slice('sic-plan:'.length),scope,
    order:i+2,citations:next.actorPlan.evidence,reads:[own(read)]};
  assert.equal(reuse(fact,choice),'used');
  assert.equal(reuse(fact,{...choice,reads:[] }),'cited');
  assert.equal(reuse(fact,{...choice,reads:[own(before)]}),'cited');
  assert.equal(reuse(fact,{...choice,session:'other'}),'none');
  assert.equal(reuse(fact,{...choice,order:i+1}),'none');
  return {from:i+1,to:i+2,property:fact.property,grade:'used',negativeLinksRejected:4};
}

function compile(runs){
  const {off,on,remove,restore}=runs;
  compare(off,on);
  compare(off,restore);
  const use=link(on.tickets,on.rows);
  assert.deepEqual(link(restore.tickets,restore.rows),use);
  const divergence=off.tickets.findIndex((t,i)=>JSON.stringify(command(t))!==JSON.stringify(command(remove.tickets[i])));
  assert.equal(divergence,use.to-1);
  assert.deepEqual(clean(off.tickets.slice(0,divergence)),clean(remove.tickets.slice(0,divergence)));
  assert.equal(clean(off.tickets[divergence].planId),clean(remove.tickets[divergence].planId));
  assert.equal(off.tickets[divergence].resets,remove.tickets[divergence].resets);
  // The current frame is still cited in the withdrawal. Only the dedicated
  // access slot has gone, and the very next native proposal changes.
  const dropped=remove.tickets[divergence];
  assert.ok(dropped.actorPlan.evidence.includes(remove.tickets[divergence-1].outcome.observation_ref));
  assert.equal(remove.rows[divergence].verified,undefined);
  const captures=on.rows.filter(r=>samples.includes(r.at)).map(r=>{
    const t=on.tickets[r.at-1];
    const origin=on.tickets.findIndex(item=>item.outcome.observation_ref===r.origin)+1;
    if(origin)assert.ok(origin<r.at);
    assert.equal(r.check,r.expected);
    if(t.actorPlan?.experiment){
      assert.equal(r.before,r.why);
      assert.equal(t.forecast,r.experiment);
    }
    return {at:r.at,forecast:t.forecast,origin:origin||null,verifiedAccess:!!r.verified,
      why:r.before,check:r.expected,observed:r.observed,...(r.why!==r.before?{summaryWhy:r.why}:{})};
  });
  const modes=Object.fromEntries(Object.entries(runs).map(([name,r])=>[name,{
    actions:r.tickets.length,credits:credits(r),resets:r.resets,prefixes:r.tickets.filter(t=>t.sealCount).length,
    trajectory:r.trajectory,tickets:digest(r.tickets),summary:digest(summary(r.rows)),edits:r.edits??[],
    observerMs:rounded(r.observerMs),elapsedMs:rounded(r.elapsed),
    commandAfterHandoff:command(r.tickets[divergence]),decisionAfterHandoff:r.tickets[divergence].actorPlan?.strategy,
    citationsAtNextStep:r.tickets[divergence].actorPlan.evidence.includes(r.tickets[divergence-1].outcome.observation_ref),
    primaryAccessAtNextStep:!!r.rows[divergence].verified,firstOutcome:r.rows[divergence].observed,
    handoffs:r.tickets.flatMap((t,index)=>t.outcome.controlHoldingClaim?[index+1]:[]),
    transfers:r.tickets.flatMap((t,index)=>index>=divergence&&t.outcome.reason==='verified_transfer_preparation'?[index+1]:[]),
    tail:r.tickets.slice(divergence).map(t=>t.action)
  }]));
  return {source:'a8e59cd72aac0dfb507f1daad1e03ce847501caa',node:process.version,
    archive:sha(archive),judgements:digest(flags),modes,firstChanged:divergence+1,
    use,probes:on.probes,captures,faults,dialogue:render(captures,use),historicalL2:{source:sha(later),
    supportPairs,entry:direct.entry,actions:w.length,discarded:w.discarded,recomputed:w.recomputed}};
}

// Optional reading only. The audit must never be mistaken for an interruption
// by the controller, nor must a proposed change be described as an applied one.
function render(captures,use){
  const dialogue=captures.map(r=>{
    const f=flags[r.at-1],{why,check,observed}=r;
    const base={at:r.at,view:'on request',trigger:f.trigger,
      source:{plan:at(r.at).decisionRevision,step:at(r.at).actionIndex,returned:ref(r.at).split(':revision:')[1]},
      verdicts:f.verdicts};
    const text={why,check,observed};
    if(f.verdicts.means==='confirmed'&&f.verdicts.use==='not-tested'){
      text.question='Have I reached the platform yet?';
      text.answer='The foothold has formed. I still need to walk across and check the landing.';
    }else if(f.verdicts.use==='confirmed'){
      text.question='What did the crossing establish?';
      text.answer='The piece reached the other side. The game has yet to credit the level.';
    }else if(f.verdicts.independent==='confirmed'){
      text.question='Does a piece still need to stand on the mark?';
      text.answer='The reflector held the mark alone and the passage stayed open. I still need to reach the destinations.';
    }else if(f.phase==='check_transfer'&&f.verdicts.effect==='confirmed'&&f.verdicts.end!=='confirmed'){
      text.question='Did this transfer complete the level?';
      text.answer='The piece landed on the outline. This sequence ended, but the destination test is still open.';
    }else if(f.verdicts.end==='confirmed'){
      text.question='What tells me to stop?';
      text.answer='The game credited the level. That settles this attempt even though the exact winning condition is still unknown.';
    }
    if(r.at===use.from&&use.grade==='used')
      text.usedAt='T'+use.to+' used the verified opening to plan the route to the destinations.';
    return {...base,fields:fields(text)};
  });
  const holding=captures.find(r=>flags[r.at-1].verdicts.independent==='confirmed');
  const stripped=structuredClone(at(holding.at));
  delete stripped.outcome.controlHoldingClaim;
  const challenged=inspect(stripped);
  if(challenged.trigger==='premise'&&challenged.verdicts.effect==='confirmed'&&challenged.verdicts.independent==='suspended'){
    dialogue.push({at:holding.at,view:'synthetic withdrawal of the handoff witness',trigger:challenged.trigger,
      verdicts:challenged.verdicts,fields:fields({
        why:holding.why,check:holding.check,observed:'The access test succeeded.',
        question:'Can I say what kept the passage open?',
        answer:'The result confirms access. I lack a reliable observation of the reflector holding the mark on its own.',
        revision:'Proposed revision. Keep the access result and check the holder before relying on it.'
      })});
  }
  dialogue.push({at:holding.at,view:'experimental restoration after access withdrawal',timing:'before next proposal',
    fields:fields({why:holding.why,check:holding.check,observed:holding.observed,
      question:'The access record is missing. Can I restore it?',
      answer:'The last test confirmed the opening. The reflector held the mark alone when the piece left.',
      revision:'I restored the opening record from that return. The destination test remains open.',
      usedAt:'T'+use.to+' used the restored record to plan the next move.'})});
  return dialogue;
}

function verify(r){
  assert.equal(r.archive,sha(archive));
  assert.equal(r.judgements,digest(flags));
  assert.deepEqual(r.faults,faults);
  assert.equal(r.historicalL2.source,sha(later));
  assert.deepEqual(r.historicalL2.supportPairs,supportPairs);
  const {off,on,remove,restore}=r.modes;
  for(const session of [off,on,restore]){
    assert.equal(session.trajectory,ten.trajectory);
    assert.equal(session.actions,307);
    assert.equal(session.credits,5);
    assert.equal(session.resets,1);
    assert.equal(session.prefixes,115);
    assert.equal(session.tickets,off.tickets);
    assert.equal(session.summary,off.summary);
    assert.deepEqual(session.commandAfterHandoff,command(at(r.firstChanged)));
  }
  assert.equal(r.firstChanged,296);
  assert.deepEqual(remove.edits,[{after:295,restored:false}]);
  assert.deepEqual(restore.edits,[{after:295,restored:true}]);
  assert.notDeepEqual(remove.commandAfterHandoff,off.commandAfterHandoff);
  assert.deepEqual([remove.actions,remove.credits,remove.resets,remove.prefixes],[348,5,1,140]);
  assert.deepEqual(remove.handoffs,[295,332]);
  assert.ok(remove.citationsAtNextStep&&!remove.primaryAccessAtNextStep&&on.primaryAccessAtNextStep);
  assert.equal(r.use.from,295);
  assert.equal(r.use.to,296);
  assert.equal(r.use.grade,'used');
  assert.equal(r.use.negativeLinksRejected,4);
  const handoff=r.probes.find(p=>p.test==='access');
  assert.equal(handoff.at,r.use.from);
  assert.ok(handoff.changed);
  assert.deepEqual(handoff.withoutWeightedAccess,handoff.control);
  assert.equal(handoff.without.prefix[0][0],remove.commandAfterHandoff[0]);
  assert.deepEqual(r.probes.filter(p=>p.changed).map(p=>p.at),[295]);
  assert.deepEqual(r.captures.map(c=>c.at),samples);
  for(const c of r.captures)assert.equal(c.forecast,flags[c.at-1].phase);
  const next=r.captures.find(c=>c.at===r.use.to);
  assert.equal(next.origin,r.use.from);
  assert.ok(next.verifiedAccess);
  assert.deepEqual(r.dialogue,render(r.captures,r.use));
  assert.equal(r.dialogue.filter(d=>d.fields.usedAt.text).length,2);
  assert.equal(r.dialogue.filter(d=>d.trigger).length,1);
}
