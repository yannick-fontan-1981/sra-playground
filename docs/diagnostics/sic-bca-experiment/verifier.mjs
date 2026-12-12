// Re-execute the archived clicks on the unchanged game, never feed them to SIC.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createPrismesBackend} from '../../../src/runtime/prismes-backend.ts';
import {toV6PublicObservation} from '../../../src/runtime/v6-agent-protocol.ts';
import {fieldState, locateDisplays, observeLinks, reading} from '../../../src/sic/linked-displays.ts';

const source='4f77fab42b9dcc02ee7f7533954dfdd91181dbad';
const read=name=>JSON.parse(readFileSync(new URL('./preuves/'+name+'.json',import.meta.url),'utf8'));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const delta=(a,b)=>a.flat().reduce((n,v,i)=>n+Number(v!==b[Math.floor(i/b[0].length)][i%b[0].length]),0);
const family='sic_measure_and_match';
const masks=['all','without-gain','without-transfer','without-retention','without-value'];
const reference=read('reference');
const reports={};
const history={};

function review(e,board,before,after,records,mask,active) {
  const q=e.forecast, o=e.outcome;
  assert.ok(o && q.expected && q.rival && q.expected!==q.rival);
  assert.equal(e.family,family);
  assert.equal(e.index,0);
  assert.equal(q.mask,mask);
  assert.equal(e.action.join(','),q.control);
  assert.ok(e.observation.endsWith(':frame:'+hash(before.frame).slice(0,16)));
  assert.ok(o.after.endsWith(':frame:'+e.frame));
  assert.ok(e.evidence.includes(e.observation));
  assert.match(e.executionDigest,/^[0-9a-f]{64}$/);
  assert.equal(o.source,q.source);
  assert.equal(o.reason,'coherence_'+o.status);
  const scene=observeLinks(before.frame,board);
  assert.ok(scene);
  for(const fact of q.known) {
    const measured=records.get(fact.prior);
    if(active) assert.ok(measured);
    if(measured) {
      assert.equal(measured.level,e.level);
      assert.equal(measured.outcome.status,'confirmed');
      assert.equal(measured.outcome.after,fact.returned);
      assert.equal(measured.outcome.source,fact.source);
      assert.equal(measured.outcome.value,fact.value);
    }
    assert.ok(e.evidence.includes(fact.prior) && e.evidence.includes(fact.returned));
  }
  if(mask==='without-retention') assert.equal(q.known.length,0);
  if(q.prior) {
    assert.notEqual(mask,'without-transfer');
    assert.ok(e.evidence.includes(q.prior.before) && e.evidence.includes(q.prior.after));
    const remembered=records.get(q.prior.before);
    if(active) {
      assert.ok(remembered.level<e.level);
      assert.equal(remembered.outcome.after,q.prior.after);
      assert.equal(remembered.outcome.status,'confirmed');
    }
  }
  assert.equal(new Set(q.known.map(f=>f.source)).size,q.known.length);
  const value=q.known.find(f=>f.source===q.source)?.value;
  const reply=q.kind==='reply';
  for(const a of q.alternatives) {
    if(reply) {
      const choice=scene.choices.find(c=>c.control===a.control);
      assert.ok(choice);
      assert.equal(a.gain,Number(choice.value===value));
    } else {
      assert.ok(scene.links.some(l=>l.source===a.source && l.control===a.control));
      assert.equal(a.gain,Number(mask!=='without-gain' && !q.known.some(f=>f.source===a.source)));
    }
  }
  const best=q.alternatives.reduce((x,y)=>x.gain>=y.gain?x:y);
  assert.equal(best.control,q.control);
  assert.equal(best.source,q.source);
  if(reply) {
    assert.notEqual(mask,'without-value');
    assert.deepEqual(scene.requests,[q.source]);
    assert.deepEqual(scene.choices.filter(c=>c.value===value).map(c=>c.control),[q.control]);
    assert.equal(q.known.length,scene.sources.length);
    if(o.status==='credit') assert.equal(after.levelsCompleted,before.levelsCompleted+1);
    else assert.deepEqual(observeLinks(after.frame,board).requests,scene.sources.filter(s=>s!==q.source));
  }
  if(o.status==='confirmed') {
    const i=scene.sources.indexOf(q.source);
    assert.ok(i>=0);
    assert.notEqual(fieldState(after.frame,board)[i],fieldState(before.frame,board)[i]);
    assert.ok(o.value);
    assert.equal(o.value,reading(after.frame,board));
  }
  if(o.status==='contradicted') {
    assert.equal(o.matched,false);
    assert.equal(o.value,null);
  }
  records.set(e.observation,e);
}

for(const name of ['reference',...masks]) {
  const r=reports[name]=read(name);
  const active=name==='all';
  if(name!=='reference') {
    assert.equal(r.sha,source);
    assert.equal(r.mask,name);
  }
  assert.deepEqual(r.limits,reference.limits);
  assert.deepEqual(r.recovery,reference.recovery);
  assert.equal(r.recovery.solver,'sic');
  assert.equal(r.resets,0);
  assert.notEqual(r.outcome,'integration_error');
  for(const k of ['actions','actionCount','issuedClicks','acquired']) assert.equal(r[k],r.events.length);
  assert.equal(r.runs.reduce((n,x)=>n+x.actions,0),r.actions);
  const game=createPrismesBackend(), records=new Map(), seen=new Set();
  let obs=await game.dispatch({type:'load',code:'PRSM'}),board;
  const frames=history[name]=[obs.frame];
  const digest=createHash('sha256');
  assert.equal(hash(obs.frame),r.initial);
  digest.update(JSON.stringify(toV6PublicObservation(obs,0)));
  for(const [i,e] of r.events.entries()) {
    const before=obs;
    if(!i || r.events[i-1].level!==before.level) board=locateDisplays(before.frame);
    const [x,y]=e.action;
    obs=await game.dispatch({type:'action',actionId:6,data:{x,y}});
    frames.push(obs.frame);
    digest.update(JSON.stringify(toV6PublicObservation(obs,i+1)));
    assert.deepEqual([before.level,obs.frames.length,delta(before.frame,obs.frame),hash(obs.frame).slice(0,16),obs.levelsCompleted],
      [e.level,e.frames,e.pixels,e.frame,e.completed],name+' A'+(i+1));
    if(active) assert.equal(e.family,family);
    if(e.family===family) {
      assert.ok(e.ticket && !seen.has(e.ticket));
      seen.add(e.ticket);
      review(e,board,before,obs,records,name,active);
    }
  }
  assert.equal(digest.digest('hex'),r.trajectory);
  assert.deepEqual([obs.state,obs.levelsCompleted],[r.state,r.levelsCompleted]);
  assert.equal(r.unchanged,r.events.filter(e=>!e.pixels).length);
  console.log(name,r.levelsCompleted,r.runs.map(x=>x.actions),records.size,'predictions');
}
const a=reports.all.events;
assert.equal(reports.all.state,'WIN');
assert.deepEqual(reports.all.runs.map(r=>r.actions),[4,4,4,4,7,6]);
assert.deepEqual(a.flatMap((e,i)=>e.outcome.status==='contradicted'?[i+1]:[]),[17,18,20,24,25]);
assert.deepEqual(a.flatMap((e,i)=>e.forecast.prior?[i+1]:[]),[5,9,13,17]);
assert.equal(a.filter(e=>e.outcome.status==='confirmed').length,12);
assert.equal(a.filter(e=>e.forecast.kind==='reply').length,12);
assert.deepEqual(a.filter(e=>e.outcome.status==='credit' && new Set(e.forecast.known.map(f=>f.value)).size===1)
  .map(e=>e.level),[3,5,6]);
for(const [mask,first] of [['without-gain',2],['without-transfer',9],['without-retention',2],['without-value',3]]) {
  const b=reports[mask].events;
  assert.equal(a.findIndex((e,i)=>String(e.action)!==String(b[i]?.action))+1,first);
  assert.deepEqual(history.all.slice(0,first),history[mask].slice(0,first));
  console.log(mask,'first change A'+first,a[first-1].action,b[first-1].action);
}
for(const [r,c,n] of [[22,1,0],[24,1,35],[56,5,0],[58,5,55],[123,6,0]]) {
  const x=history.reference[r], y=history.all[c], layout=locateDisplays(history.reference[r<34?0:34]);
  assert.equal(delta(x,y),n);
  const project=f=>[observeLinks(f,layout),fieldState(f,layout),reading(f,layout)];
  assert.deepEqual(project(x),project(y));
  console.log('before A'+(r+1),'and A'+(c+1),n,'different pixels, same projection');
}

// Assertions on these archived sessions. Wall-clock time can change the
// number of fallback actions on another computer.
for(const [name,counts] of Object.entries({
  reference:[34,459],'without-transfer':[4,4,6,6,7,6],'without-gain':[5,4,5,4,7,6],
  'without-retention':[11,125,388],'without-value':[10,20,421]
})) {
  const r=reports[name];
  assert.deepEqual(r.runs.map(t=>t.actions),counts);
  assert.equal(r.reason,counts.length===6?'target_levels_completed':'level_active_time_budget');
  assert.equal(r.levelsCompleted,counts.length===6?6:counts.length-1);
}
const pairs=read('memoire');
assert.equal(pairs.length,4);
const [same,substituted,masked,maskedSub]=pairs;
assert.deepEqual(pairs.map(p=>[p.mask,p.altered]),[['all',false],['all',true],['without-value',false],['without-value',true]]);
for(const [left,right] of [[same,substituted],[masked,maskedSub]]) {
  assert.equal(left.packets[0],right.packets[0]);
  assert.notEqual(left.packets[1],right.packets[1]);
  assert.equal(left.packets[2],right.packets[2]);
  assert.equal(left.second,right.second);
  assert.notEqual(left.first,right.first);
  assert.equal(right.first,right.second);
  assert.deepEqual(left.actions.slice(0,2),right.actions.slice(0,2));
}
assert.deepEqual(same.actions,a.slice(0,3).map(e=>e.action));
assert.deepEqual(same.packets,masked.packets);
assert.deepEqual(substituted.packets,maskedSub.packets);
assert.notDeepEqual(same.actions[2],substituted.actions[2]);
assert.deepEqual(masked.actions,maskedSub.actions);
assert.equal(same.request,substituted.request);
assert.equal(same.request,a[2].forecast.source);
assert.deepEqual(substituted.actions[2],a[3].action);
console.log('Verified',Object.values(reports).reduce((s,r)=>s+r.actions,0),'actions and four paired decisions.');
