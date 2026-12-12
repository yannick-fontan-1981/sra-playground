// Isolated family experiment. No changes to the runtime, to the game or to the UI.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createPrismesBackend} from '../../../src/runtime/prismes-backend.ts';
import {measureNativeObservation,publicFrameHash} from '../../../src/logos-engine/v6-native-observer.ts';
import {observeLinks,portSignature,fieldState} from '../../../src/sic/linked-displays.ts';
import {createMeasureAndMatch} from '../../../src/sic/measure-and-match.ts';
import {ask,assess,review,scopeReview} from './revision.mjs';

const original=JSON.parse(await readFile(new URL('../sic-bca-experiment/preuves/all.json',import.meta.url),'utf8'));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const observe=async(frame,revision)=>measureNativeObservation({
  frame_rows:frame.frame,frame_hash:await publicFrameHash(frame.frame),level:frame.level,
  levels_completed:frame.levelsCompleted,available_action_refs:frame.availableActionIds.map(n=>'ACTION'+n),
  state:frame.state,palette:frame.palette
},revision,'inner-voice-lab');
const key=c=>[c.x,c.y].join(',');
function side(id,bank) {
  const c=bank.find(b=>key(b)===id), other=bank.find(b=>b!==c);
  assert.ok(c && other && bank.length===2);
  return c.y===other.y?(c.x<other.x?'left':'right'):(c.y<other.y?'upper':'lower');
}
function phrase(turn,row) {
  if(!turn) return null;
  if(turn.question==='already-apart') return {
    question:'Did I test the switch again?',
    answer:'The readers were already pointing to different sources before this click.',
    revision:'I kept the earlier evidence. I can test the switch when both readers point to one source.'};
  if(turn.question==='narrower-rule') return {
    question:'Does this reader always split the connections?',
    answer:'No. Both readers still point to one source. I had already recorded a reading this time.',
    revision:'I can still use this shape to break a tie when both readers point to one source and I have no readings yet.'};
  if(turn.question==='tested') return {
    question:'Did the connections split this time?',
    answer:'No. Both readers still point to one source.',
    revision:'I withdrew the preference for this shape.'};
  if(turn.question==='two-effects') return {
    question:'What did I learn from action '+turn.from+' that I can test again?',
    answer:'A reader with this shape separated the connections. I need to check the split and the reading separately.'};
  if(turn.question==='provenance') return {
    question:'Which reading answers this request?',
    answer:'Action '+turn.from+' recorded the symbol for the '+row.target+' source.'+
      (turn.equal?' The other source gave the same symbol in a separate test.':'')};
  if(turn.question==='repeat') return {
    question:'Should I use the same reader again?',
    answer:(turn.repeat?'Yes. It now points to the unread ':'No. The other reader points to the unread ')+
      row.target+' source. The '+(turn.repeat?'other':'previous')+' reader would repeat the measurement from action '+turn.from+'.'};
  if(turn.question==='extent-of-failure') return {
    question:'Did the failed reading also disprove the switch?',
    answer:'No. The readers now point to different sources. I still have no reading for the '+row.target+' source.',
    revision:row.applied?'I kept the shape as a possible switch. I still need to measure the '+row.target+' source.':
      'Keep the shape as a possible switch. Leave the '+row.target+' source unread.'};
}

export async function run(mode, capture=false) {
  const scoped=['no-explanation-link','broad','initial','initial-without-proof','initial-silent'].includes(mode);
  assert.ok(scoped || ['base','observe','active','without-proof','silent'].includes(mode));
  const mute=mode.endsWith('silent'), mask=mode.endsWith('without-proof');
  let tracked=null;
  const family=createMeasureAndMatch(), game=createPrismesBackend(), rows=[], costs=[];
  let frame=await game.dispatch({type:'load',code:'PRSM'}), obs=await observe(frame,1);
  let stop='win';
  while(frame.state!=='WIN') {
    const n=rows.length+1, k=frame.level-1, remaining=original.limits.levelActionCaps[k]-(costs[k]??0);
    if(!(remaining>0)) { stop='budget'; break; }
    const p=await family.propose(obs,frame.frame,[],remaining);
    if(!p || p.status!=='proposed') { stop='no proposal'; break; }
    const pass=await family.before(p,0,{},obs);
    if(!pass.admitted) { stop='refused'; break; }
    const cmd=p.actions[0], m=p.layout, reason=structuredClone(p.steps[0].resolutionExplanation);
    const q=reason.choice.facts;
    assert.deepEqual(q,p.coherenceForecast);
    assert.equal(q.control,[cmd.data.x,cmd.data.y].join(','));
    const before=obs.observation_ref;
    const scene=observeLinks(frame.frame,m);
    // Remove only the explanatory link in the reviewer. SIC still has every fact.
    const cited=mode==='no-explanation-link' && q.prior
      ?reason.primaryEvidence.filter(r=>r!==q.prior.after):reason.primaryEvidence;
    const turn=mode==='base'?null:ask(q,rows,obs.level_epoch,cited);
    const signature=q.kind==='measure'?portSignature(frame.frame,m,q.control):null;
    const row={n,remaining,epoch:obs.level_epoch,before,kind:q.kind,control:q.control,source:q.source,
      target:side(q.source,m.fields),signature,turn,why:reason.why,check:reason.expected};
    const existing=structuredClone(family.state().changedLink);
    if(capture) row.image=frame.frame.map(line=>line.map(v=>v.toString(16)).join('')).join('');
    if(!mute) row.pre=phrase(turn,row);
    if(scoped && tracked && turn?.recalled?.after===tracked.after) {
      // Same input, same facts and budget. The alternate command is never issued.
      const twin=createMeasureAndMatch();
      const copy=structuredClone(family.state());
      delete copy.changedLink;
      twin.restore(copy);
      const alternative=await twin.propose(obs,frame.frame,[],remaining);
      assert.ok(alternative?.trial);
      row.withdrawal={before,remaining,from:turn.from,control:alternative.trial.control,why:alternative.steps[0].resolutionExplanation.why};
    }
    // Only now can the game reveal a result.
    const next=await game.dispatch({type:'action',actionId:6,data:cmd.data}), a=await observe(next,n+1);
    const after=a.observation_ref, sameScope=a.level_epoch===obs.level_epoch && a.levels_completed===obs.levels_completed;
    const checked=await family.after(p,0,obs,a,frame.frame,next.frame);
    const {status,value}=checked.resolutionObservation;
    const second=sameScope?observeLinks(next.frame,m):null;
    const separation=assess(scene,second);
    const identity=!!signature && signature===existing?.signature &&
      portSignature(next.frame,m,q.control)===signature &&
      m.ports.filter(c=>portSignature(frame.frame,m,key(c))===signature).length===1 &&
      m.ports.filter(c=>portSignature(next.frame,m,key(c))===signature).length===1 &&
      !fieldState(frame.frame,m).includes(-1) && !fieldState(next.frame,m).includes(-1);
    const decision=mode==='base' || signature!==turn?.recalled?.signature?null:review({recalled:turn?.recalled,before,after,sameScope,identity,
      primary:status,secondary:mask?'unknown':separation});
    await family.record(obs,a,cmd,frame.frame,next.frame,p,0,next.frames);
    const ordinary=structuredClone(family.state());
    const scope=scoped?scopeReview({tracked,existing,ordinary:ordinary.changedLink,identity,sameScope,
      primary:status,secondary:separation,known:q.known.length,initialOnly:mode!=='broad'}):null;
    const applied=!!decision && (scoped || mode==='active'||mode==='silent');
    if(applied || scope?.retain) {
      family.restore({...ordinary,changedLink:applied?decision.proposal:tracked});
      assert.deepEqual(family.state().local,ordinary.local);
    }
    if(scope?.retain===false && ordinary.changedLink) {
      const {changedLink,...other}=ordinary;
      family.restore(other);
      assert.deepEqual(family.state().local,ordinary.local);
    }
    if(scoped && applied) tracked=decision.proposal;
    if(tracked && family.state().changedLink?.after!==tracked.after) tracked=null;
    if(scope) row.scope=scope;
    Object.assign(row,{after,status,value,separation,observed:checked.observed,decision,applied,
      role:family.state().changedLink?.after??null,memory:digest(family.state())});
    if(!mute) row.post=phrase(decision??scope,row);
    assert.deepEqual(p.steps[0].resolutionExplanation,reason);
    rows.push(row); costs[k]=(costs[k]??0)+1;
    frame=next; obs=a;
  }
  const final=capture?frame.frame.map(line=>line.map(v=>v.toString(16)).join('')).join(''):undefined;
  return {mode,stop,completed:frame.levelsCompleted,costs,rows,final,palette:capture?frame.palette:undefined};
}

export function verifyReference({rows,stop}) {
  assert.equal(stop,'win');
  assert.equal(rows.length,original.events.length);
  for(const [i,t] of rows.entries()) {
    const ref=original.events[i];
    assert.deepEqual([t.epoch,t.control,t.source,t.status,t.value],
      [ref.level,ref.action.join(','),ref.forecast.source,ref.outcome.status,ref.outcome.value]);
    for(const [local,remote] of [[t.before,ref.observation],[t.after,ref.outcome.after]]) {
      assert.equal(local.slice(local.indexOf(':epoch:')),remote.slice(remote.indexOf(':epoch:')));
    }
  }
}
export function trajectory(session) {
  return session.rows.map(({before,control,after,source,value,status,memory,why,check,observed})=>
    ({before,control,after,source,value,status,memory,why,check,observed}));
}
export async function compare(capture=false) {
  const base=await run('base',capture); verifyReference(base);
  const observer=await run('observe'), active=await run('active');
  const withdrawn=await run('without-proof'), silent=await run('silent');
  for(const x of [observer,withdrawn]) assert.deepEqual(trajectory(x),trajectory(base));
  assert.deepEqual(trajectory(silent),trajectory(active));
  const broad=await run('broad'), initial=await run('initial',capture);
  const masked=await run('initial-without-proof'), muted=await run('initial-silent');
  assert.deepEqual(trajectory(masked),trajectory(base));
  assert.deepEqual(trajectory(muted),trajectory(initial));
  const unlinked=await run('no-explanation-link');
  assert.deepEqual(trajectory(unlinked),trajectory(base));
  const report=[base,observer,active,withdrawn,silent,broad,initial,masked,muted,unlinked].map(s=>({
    mode:s.mode,stop:s.stop,levels:s.completed,actions:s.rows.length,costs:s.costs,
    proposed:s.rows.filter(r=>r.decision).map(r=>r.n),applied:s.rows.filter(r=>r.applied).map(r=>r.n),
    scope:s.rows.filter(r=>r.scope).map(r=>[r.n,r.scope.question,r.scope.retain]),
    recalled:s.rows.filter(r=>r.turn?.recalled).map(r=>[r.turn.from,r.n]),
    memoryChange:s.rows.find((r,i)=>r.memory!==base.rows[i]?.memory)?.n??null,
    firstChoiceChange:s.rows.find((r,i)=>r.control!==base.rows[i]?.control)?.n??null,
    trace:digest(trajectory(s))
  }));
  return {report,base,observer,active,withdrawn,silent,broad,initial,masked,muted,unlinked};
}
