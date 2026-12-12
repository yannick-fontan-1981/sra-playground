// One fresh process per native witness and mode. Authority is confined to
// the injected access fault in campaign(). No code here supplies a command.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fields,reuse} from '../iv03/common.mjs';
import {revise,removeEach} from './control.mjs';

const [game,mode,dir]=process.argv.slice(2);
assert.ok(['LIFE','SS10'].includes(game) && dir);
assert.ok(['base','observe','active','withdraw','restore','mute'].includes(mode));
const enabled=!['base','observe'].includes(mode);
const visible=mode!=='base' && mode!=='mute';
const mask=['withdraw','restore'].includes(mode);
const load=async path=>JSON.parse(await readFile(new URL(path,import.meta.url)));
const hash=x=>createHash('sha256').update(JSON.stringify(x).replace(/sra-v6-[a-f0-9-]+:epoch:/g,'session:epoch:')).digest('hex');
const round=x=>Math.round(x*1000)/1000;
const pick=x=>({keep:x.selective,drop:x.retract,pause:x.suspend,global:x.global});
const cuts=input=>Object.fromEntries(Object.entries(removeEach(input)).map(([key,check])=>[key,check.verdicts]));

// Reuse the physical inspectors, including their identity and scope checks.
// Encode their separate test results for revision, checking exact agreement
// with every original verdict before giving the ledger any authority.
function lift(result,goal,needs) {
  const premises={}, claims=[];
  for(const [id,v] of Object.entries(result.verdicts)){
    for(const key of needs[id]) {
      const present=!result.missing[id].includes(key);
      if(key in premises)assert.equal(premises[key],present);
      premises[key]=present;
    }
    claims.push({id,needs:needs[id],tested:v!=='not-tested',
      witness:v==='confirmed'?true:v==='contradicted'?false:null});
  }
  const input={goal,claims,premises}, review=revise(input);
  for(const [key,v] of Object.entries(result.verdicts))
    assert.equal(review.verdicts[key],v==='not-tested'?'untested':v);
  return {input,review};
}

async function material() {
  const [{capture},{observer,assess,prepare,consumer,dialogue,hash:digest},archive,limits]=await Promise.all([
    import('../iv03/life-native.mjs'),import('../iv03/life-observe.mjs'),load('../iv03/life.json'),
    load('../../sic-choice-rationale-109/candidate-f-native-receipts/LIFE.json')]);
  const meter=observer(), records=[], reads=[], questions=[];
  let elapsed=0, pending=null, ablations=null, withdrawal=null;
  const inspect=(input,after)=>{
    const raw=assess(input,after);
    return {...raw,...lift(raw.result,'delivery',{
      turn:['piece'],fit:['piece','model'],delivery:['piece','model','request']})};
  };
  const hook={
    before(x) {
      const start=performance.now();
      try {
        if(pending) {
          const grade=reuse(pending,consumer(x));
          if(grade==='used')reads.push([pending.order,x.n]);
          pending=null;
        }
        return meter.hook.before(x);
      } finally {elapsed+=performance.now()-start;}
    },
    after(input,after) {
      const start=performance.now();
      try {
        meter.hook.after(input,after);
        if(!input || input.selection)return;
        const intact=inspect(input,after);
        let current=intact;
        // Withhold only the model premise of the first eligible match.
        // No edit to the specialist's memory, guards or native explanation.
        if(intact.fact && !ablations) {
          ablations=cuts(intact.input);
          assert.deepEqual(ablations.model,{turn:'confirmed',fit:'suspended',delivery:'suspended'});
          assert.equal(ablations.request.fit,'confirmed');
          assert.ok(Object.values(ablations.piece).every(v=>v==='suspended'));
          if(mask) {
            current=inspect({...input,model:false},after);
            assert.deepEqual(current.review.verdicts,ablations.model);
            assert.equal(current.fact,null);
            withdrawal={at:input.n,masked:pick(current.review),restored:false};
            if(mode==='restore') {
              const replay=prepare(input.x,input.initial);
              current=inspect({...input,model:replay.model},after);
              assert.deepEqual(current.review,intact.review);
              assert.deepEqual(current.fact,intact.fact);
              withdrawal.restored=true;
            }
          }
        }
        const {review,summary,fact}=current;
        if(enabled && fact && review.selective.includes('fit') && !review.suspend.length)
          pending=fact;
        records.push({at:summary.n,selected:summary.selected,credit:summary.credit,
          status:enabled?'recorded in lab':'proposed',...pick(review)});
        if(visible && current.result.trigger) {
          const {question,answer,revision}=fields(dialogue(current));
          questions.push({at:summary.n,question,answer,revision});
        }
      } finally {elapsed+=performance.now()-start;}
    }
  };
  const run=await capture(mode==='base'?null:hook);
  const {episodes,uses}=meter.report();
  assert.deepEqual(run.series,archive.series);
  assert.equal(digest(run.plans),archive.planDigest);
  assert.equal(digest(run.fields),archive.fieldDigest);
  assert.ok(run.plans.every(([family,,count,parent])=>family===archive.family&&count===1&&!parent));
  if(mode!=='base') {
    assert.deepEqual(uses,archive.uses);
    assert.equal(episodes.length,6);
    for(const [i,{summary,pre}] of episodes.entries()) {
      for(const [k,v] of Object.entries(summary))assert.deepEqual(v,archive.rows[i][k]);
      const {why,check}=run.fields[summary.n-1];
      assert.deepEqual(pre,{why,check});
    }
    assert.deepEqual(records.slice(0,2).map(r=>[r.keep,r.drop]),[[['turn'],['fit']],[['turn'],['fit']]]);
    assert.deepEqual(records.filter(r=>r.keep.includes('delivery')).map(r=>[r.at,r.credit]),[[38,false],[46,true]]);
    assert.deepEqual(reads,!enabled?[]:mode==='withdraw'?[[45,46]]:[[37,38],[45,46]]);
    assert.equal(!!withdrawal,mask);
    assert.equal(questions.length,visible?2:0);
  }
  return {caps:limits.levelStats.slice(0,3).map(l=>l.budget.actions),
    actions:run.fields.length,closures:run.plans.length,credits:run.series.length,
    levels:run.series.map(l=>l.actions),trajectory:run.series.at(-1).hash,tickets:digest(run.plans),
    summary:digest(run.fields),firstChanged:null,solverEdits:0,labReads:reads,nativeReads:uses,
    checked:records.length,quiet:episodes.filter(e=>!e.summary.trigger).length,
    questions,records,withdrawal,ablations,directMs:round(elapsed),wallMs:run.ms};
}

async function crossing() {
  const [{campaign},{inspect},archive]=await Promise.all([
    import('../iv03/ss10-native.mjs'),import('../iv03/ss10-adapter.mjs'),load('../iv03/ss10.json')]);
  const needs={means:['identity'],use:['identity'],end:['identity'],
    effect:['identity','trial'],independent:['identity','trial','holder']};
  const checks=[];
  let ablations=null, withdrawal=null, decision=null, repairMs=0;
  function collect(t) {
    const result=inspect(t);
    checks.push(result);
    if(!result)return;
    const {input}=lift(result,'end',needs);
    if(!ablations && input.claims.some(c=>c.id==='independent')) {
      ablations=cuts(input);
      assert.equal(ablations.holder.effect,'confirmed');
      assert.equal(ablations.holder.independent,'suspended');
      assert.ok(Object.values(ablations.identity).every(v=>v==='suspended'));
    }
  }
  function decide(t) {
    const r=inspect(t);
    if(!r)return {allow:false};
    const {review}=lift(r,'end',needs);
    const allow=r.boundary && r.phase==='check_holding' && !r.trigger &&
      review.selective.includes('effect') && review.selective.includes('independent');
    return {allow,...pick(review)};
  }
  function repair(t) {
    const start=performance.now();
    try {
      // campaign() has just removed the access reference. The adjudicator
      // sees only its assigned ticket. No fallback to the observer's log.
      if(mask) {
        const copy=structuredClone(t);
        delete copy.outcome.controlHoldingClaim;
        withdrawal=decide(copy);
        assert.equal(withdrawal.allow,false);
        assert.ok(withdrawal.keep.includes('effect') && withdrawal.pause.includes('independent'));
        if(mode==='withdraw')t=copy;
      }
      decision=decide(t);
      return decision.allow?t.outcome.observation_ref:null;
    } finally {repairMs+=performance.now()-start;}
  }
  const run=await campaign(mode==='base'?null:collect,enabled?repair:null);
  const lost=mode==='withdraw', expected=archive.modes[lost?'remove':enabled?'restore':mode==='base'?'off':'on'];
  const ts=run.tickets, at=n=>ts[n-1], ref=n=>at(n).outcome.observation_ref;
  const output={actions:ts.length,credits:run.credits,resets:run.resets,prefixes:ts.filter(t=>t.sealCount).length,
    trajectory:run.trajectory,tickets:hash(ts),summary:hash(run.rows.map(({origin,...r})=>r)),edits:run.edits,
    handoffs:ts.flatMap((t,i)=>t.outcome.controlHoldingClaim?[i+1]:[]),
    commandAfterHandoff:[at(296).action,at(296).data??null],primaryAccessAtNextStep:!!run.rows[295].verified,
    citationsAtNextStep:at(296).actorPlan.evidence.includes(ref(295))};
  for(const [k,v] of Object.entries(output))assert.deepEqual(v,expected[k],k);
  // The passive replay and every restoration must reproduce all 63 checks.
  if(mode!=='base' && !lost)assert.equal(hash(checks),archive.judgements);
  assert.deepEqual([198,199,200].map(n=>inspect(at(n)).phase),['build','prepare','reach']);
  assert.ok(at(244).outcome.matched && at(245).actorPlan.evidence.includes(ref(244)));
  assert.equal(at(245).planId,'sic-plan:'+ref(244));
  assert.equal(at(254).outcome.reason,'actor_outcome_contradicted');
  assert.equal(at(254).outcome.matched,false);
  assert.equal(at(255).resets,at(254).resets+1);
  assert.equal(at(255).outcome.reason,'verified_preparation');
  assert.equal(at(296).planId,'sic-plan:'+ref(295));
  if(!lost) {
    assert.equal(run.rows[295].origin,ref(295));
    assert.equal(at(296).actorPlan.experiment.goal,'occupy_destinations');
    assert.equal(inspect(at(301)).verdicts.end,'not-tested');
    assert.equal(inspect(at(307)).verdicts.end,'confirmed');
  }
  assert.equal(!!withdrawal,mask);
  if(enabled)assert.equal(decision.allow,!lost);
  const levels=Array.from({length:5},(_,i)=>ts.filter(t=>t.level===i+1).length);
  assert.deepEqual(levels,[73,114,62,40,lost?59:18]);
  const boundaries=checks.filter(r=>r?.boundary);
  const notice=visible && enabled?fields({
    question:'The access record is missing. Can I restore it?',
    answer:decision.allow?'The opening was verified. The reflector held the mark alone when the piece left.':
      'The access test succeeded. I cannot verify what kept the passage open.',
    revision:decision.allow?'I restored the opening record from that return. The destination test remains open.':
      'Keep the access result separate. Leave the missing record unresolved.',
    usedAt:decision.allow?'T296 used the restored opening to plan the route to the destinations.':null
  }):null;
  return {...output,caps:Array(5).fill(150),levels,closures:output.prefixes,firstChanged:lost?archive.firstChanged:null,
    prefixThroughHandoff:hash(ts.slice(0,295)),checked:checks.filter(Boolean).length,boundaries:boundaries.length,
    quiet:boundaries.filter(f=>!f.trigger).length,repairDecisions:run.edits.length,
    withdrawal,decision,ablations,notice,directMs:round(run.observerMs+repairMs),wallMs:round(run.elapsed)};
}

const report={game,mode,...await (game==='LIFE'?material():crossing())};
assert.ok(report.directMs<2000,'intervention cost exceeded');
await mkdir(dir,{recursive:true});
await writeFile(join(dir,game+'-'+mode+'.json'),JSON.stringify(report)+'\n');
console.log('PROTECTED '+JSON.stringify(report));
