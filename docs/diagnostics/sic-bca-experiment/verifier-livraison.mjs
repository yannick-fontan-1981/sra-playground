// Compare a separately recorded native session and the ordinary browser transcript.
// This checks the selected family's timing and consistency. It does not replay
// arbitration, infer intent from prose or confer editorial approval.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createPrismesBackend} from '../../../src/runtime/prismes-backend.ts';
import {measureNativeObservation,publicFrameHash} from '../../../src/logos-engine/v6-native-observer.ts';
import {observeLinks,fieldState} from '../../../src/sic/linked-displays.ts';
import {createMeasureAndMatch} from '../../../src/sic/measure-and-match.ts';

const read=async f=>JSON.parse(await readFile(f,'utf8'));
const receipt=name=>new URL('./preuves/'+name+'.json',import.meta.url);
const [native,ui,original]=await Promise.all([
  read(process.argv[2]??receipt('integration')),read(process.argv[3]??receipt('local')),read(receipt('all'))
]);
assert.equal(ui.verified,true);
assert.deepEqual([ui.before.game,ui.before.mode,ui.before.level,ui.before.clicks,ui.before.completed],
  ['PRSM','sic',1,0,0]);
assert.deepEqual([native.state,native.resets,native.events.length,ui.rows.length,ui.after.completed,ui.after.clicks,ui.pageErrors],
  ['WIN',0,29,29,6,29,0]);
assert.match(ui.after.message,/\bWIN\b/);
assert.equal(native.trajectory,original.trajectory);
const scope=native.events[0].observation.split(':epoch:')[0];
async function observe(o,revision) {
  return measureNativeObservation({
    frame_rows:o.frame,frame_hash:await publicFrameHash(o.frame),level:o.level,
    levels_completed:o.levelsCompleted,available_action_refs:o.availableActionIds.map(n=>'ACTION'+n),
    state:o.state,palette:o.palette
  },revision,scope);
}
const plain=f=>f.text.replace(/^Prewritten explanation · /,'');
const family=createMeasureAndMatch(),game=createPrismesBackend(),history=[],counts={},labels={};
let frame=await game.dispatch({type:'load',code:'PRSM'});
let obs=await observe(frame,1), spent=0;
for(let i=0;i<29;i++) {
  const a=i+1;
  // The family sees only the current public observation and its own memory.
  const remaining=native.limits.levelActionCaps[frame.level-1]-spent;
  assert.ok(remaining>0);
  const offer=await family.propose(obs,frame.frame,[],remaining);
  const reason=structuredClone(offer.steps[0].resolutionExplanation);
  const e=native.events[i],row=ui.rows[i],cmd=offer.actions[0];
  assert.deepEqual([row.level,row.action,e.level,e.family,e.observation],[frame.level,a,frame.level,offer.kind,obs.observation_ref]);
  assert.deepEqual([cmd.data.x,cmd.data.y],e.action);
  assert.deepEqual(offer.coherenceForecast,e.forecast);
  assert.deepEqual(reason.choice.facts,e.forecast);
  assert.deepEqual(reason.choice.evidence,e.evidence);
  assert.ok(reason.primaryEvidence.every(r=>history.some(t=>t.after===r)));
  assert.deepEqual(row.fields.map(f=>f.name),['reason','expectation','result']);
  for(const f of row.fields) {
    assert.ok(f.visible && f.status!=='absent');
    labels[f.status]=(labels[f.status]??0)+1;
  }
  assert.equal(plain(row.fields[0]),reason.why,'Why A'+a);
  assert.equal(plain(row.fields[1]),reason.expected,'Check A'+a);
  assert.ok(offer.trial.known.every(f=>history.some(t=>t.after===f.returned && t.before===f.prior)));
  // No future observation was used above. The family supplies the command.
  const next=await game.dispatch({type:'action',actionId:6,data:cmd.data});
  const after=await observe(next,a+1);
  assert.equal(after.observation_ref,e.outcome.after);
  const check=await family.after(offer,0,obs,after,frame.frame,next.frame);
  const status=check.resolutionObservation.status;
  assert.equal(status,e.outcome.status);
  assert.equal(check.matched,e.outcome.matched);
  assert.equal(check.resolutionObservation.source,e.outcome.source);
  assert.equal(check.reason,e.outcome.reason);
  assert.equal(check.resolutionObservation.value,e.outcome.value);
  assert.ok(plain(row.fields[2]).includes(check.observed),'Observed A'+a);
  assert.deepEqual(offer.steps[0].resolutionExplanation,reason);
  counts[status]=(counts[status]??0)+1;
  if(a===17) {
    assert.ok(family.state().changedLink);
    assert.equal(family.state().changedLink.after,history[12].after);
    assert.equal(offer.coherenceForecast.prior.after,history[12].after);
  }
  if(a===17 || a===25) {
    const before=observeLinks(frame.frame,offer.layout), updated=observeLinks(next.frame,offer.layout);
    assert.equal(new Set(before.links.map(l=>l.source)).size,1);
    assert.equal(new Set(updated.links.map(l=>l.source)).size,2);
    assert.deepEqual(fieldState(frame.frame,offer.layout),fieldState(next.frame,offer.layout));
    assert.equal(status,'contradicted');
    assert.match(check.observed,/now point to different sources/);
  }
  await family.record(obs,after,cmd,frame.frame,next.frame,offer,0,next.frames);
  if(a===17) {
    assert.equal(family.state().changedLink,undefined);
    assert.deepEqual(family.state().local.facts,[]);
  }
  history.push({before:obs.observation_ref,after:after.observation_ref,reason,observed:check.observed,frame});
  spent=next.level===frame.level?spent+1:0;
  frame=next; obs=after;
}
assert.equal(frame.state,'WIN');
assert.deepEqual(counts,{confirmed:12,next_request:6,credit:6,contradicted:5});
assert.match(ui.rows[20].text,/return of action 20 contradicted/);
assert.match(ui.rows[20].text,/Key earlier observation Action 19/);
assert.deepEqual(history[20].reason.primaryEvidence,[history[18].after]);
assert.equal(history[20].reason.revision.observationRef,history[19].after);

// Two controlled histories. No game credit is claimed for the construction.
// Change only the earlier readout. The entire screen used for replying is held fixed.
async function paired(replace) {
  const f=createMeasureAndMatch(),out=[];
  let previous,first,p;
  for(let i=0;i<3;i++) {
    const b=structuredClone(history[i].frame);
    if(i===1 && replace) {
      const {display:{x,y},radius:r}=p.layout;
      for(let j=y-r;j<=y+r;j++)for(let k=x-r;k<=x+r;k++) b.frame[j][k]=history[2].frame.frame[j][k];
    }
    const now=await observe(b,i+1);
    if(i) {
      const checked=await f.after(p,0,previous,now,first,b.frame);
      out[i-1].observed=checked.observed;
      await f.record(previous,now,p.actions[0],first,b.frame,p,0,[b.frame]);
    }
    p=await f.propose(now,b.frame,[],600-i);
    const {why,expected}=p.steps[0].resolutionExplanation;
    out.push({screen:createHash('sha256').update(JSON.stringify(b.frame)).digest('hex'),why,expected,control:p.trial.control});
    previous=now;first=b.frame;
  }
  return out;
}
const [left,right]=await Promise.all([paired(false),paired(true)]);
for(const key of ['screen','why','expected','control']) assert.equal(left[0][key],right[0][key]);
assert.notEqual(left[0].observed,right[0].observed);
assert.equal(left[1].control,right[1].control);
assert.equal(left[2].screen,right[2].screen);
assert.notEqual(left[2].control,right[2].control);
assert.notEqual(left[2].why,right[2].why);
console.log(JSON.stringify({source:native.sha,origin:ui.origin,counts,labels,
  compared:{why:29,check:29,observedIncluded:29},paired:[left[2],right[2]]},null,2));
