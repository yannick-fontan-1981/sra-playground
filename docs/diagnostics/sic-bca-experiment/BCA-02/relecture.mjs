// Offline analysis only. Replays the target, never supplies moves to a solver.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {stripTypeScriptTypes} from 'node:module';
import {gel,digest,sha} from './session.mjs';
import {createGame} from './reserve/cible.mjs';
import {toV6PublicObservation} from '../../../../src/runtime/v6-agent-protocol.ts';
import {measureNativeObservation} from '../../../../src/logos-engine/v6-native-observer.ts';
import {locateDisplays,observeLinks} from '../../../../src/sic/linked-displays.ts';
import {createMeasureAndMatch,measurementId} from '../../../../src/sic/measure-and-match.ts';

const read=path=>readFileSync(new URL(path,import.meta.url));
const code=read('../../../../src/sic/linked-displays.ts').toString();
const js=stripTypeScriptTypes(code+'\nexport {dominant,wells,layouts,edge};');
const detail=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const manifest=JSON.parse(read('recus/index.json'));
const {meta,runs}=manifest;
for(const [key,path] of Object.entries({seal:'sceau.sha256',gel:'gel.json',runner:'essai.mjs',session:'session.mjs'}))
  assert.equal(sha(read(path)),meta[key]);
for(const line of read('sceau.sha256').toString().trim().split('\n')) {
  const [hash,path]=line.split('  ');
  assert.equal(sha(read('reserve/'+path)),hash);
}
assert.deepEqual(runs.map(r=>r.label),gel.order.map(t=>t.join('-')));
const sessions=new Set();
export const data={};
for(const [i,run] of runs.entries()){
  const [variant,mask]=gel.order[i];
  const zip=read('recus/'+run.label+'.jsonl.gz'),raw=gunzipSync(zip);
  assert.equal(sha(zip),run.sha256);
  assert.equal(sha(raw),run.raw);
  const log=raw.toString().trim().split('\n').map(line=>JSON.parse(line));
  const init=log.shift(),end=log.pop();
  assert.equal(init.type,'init');
  assert.ok(!sessions.has(init.sessionId));
  sessions.add(init.sessionId);
  assert.deepEqual(init.memory,{});
  assert.deepEqual(init.budgets,gel.budgets);
  assert.deepEqual(init.recovery,gel.recovery);
  assert.equal(init.mask,mask);
  assert.equal(init.reference,gel.reference);
  assert.equal(init.sourceDigest,gel.sourceDigest[mask]);
  assert.deepEqual(end,run.end);
  assert.equal(end.error,false);
  assert.equal(run.status,0);
  assert.ok(end.sent<=gel.budgets.levelActionCaps[0]);
  assert.equal(end.sent,end.acquired);
  assert.equal(end.actions,end.sent);
  const game=createGame(variant);
  const steps=[],views=[],acts=[];
  const tickets=new Set();
  function view(o,k){
    const v=log.shift(),p=toV6PublicObservation({...o,gameCode:'BLND'},k);
    assert.equal(v.type,'view');
    assert.deepEqual(p,v.packet);
    assert.equal(v.hash,digest(p));
    assert.equal(v.image,digest(p.frame));
    views.push(v);
    return v;
  }
  let prev=view(game.initial(),0),memory=init.memory;
  for(let n=1;n<=end.sent;n++){
    const t=log.shift(),d=log.shift(),q=t.ticket;
    assert.deepEqual([t.type,t.n,t.phase,d.type,d.n,d.id],['ticket',n,'authorised_not_executed','dispatch',n,q.id]);
    assert.ok(!tickets.has(q.id));
    tickets.add(q.id);
    assert.equal(q.sessionId,init.sessionId);
    assert.equal(q.sourceDigest,init.sourceDigest);
    assert.equal(t.hash,prev.hash);
    assert.equal(q.frameHash,prev.image.slice(0,16));
    assert.match(q.nativeExecutionDigest,/^[a-f0-9]{64}$/);
    assert.equal(t.guard.observation_ref,q.observationRef);
    assert.ok(t.guard.admitted&&t.guard.point_bound);
    assert.equal(t.guard.family,t.family);
    assert.equal(t.plan.family,t.family);
    assert.equal(t.plan.authority,'sicOnly');
    assert.equal(q.actionRef,'ACTION6');
    assert.deepEqual(d.action,{id:6,data:q.data});
    assert.deepEqual(t.plan.commands[q.actionIndex],{action_ref:q.actionRef,data:q.data});
    assert.deepEqual(t.step.action,t.plan.commands[q.actionIndex]);
    assert.deepEqual(t.memory,memory);
    const p=prev.packet, rows=p.frame;
    const obs=await measureNativeObservation({frame_rows:rows,frame_hash:q.frameHash,level:p.level,
      levels_completed:p.levelsCompleted,available_action_refs:p.availableActionIds.map(id=>'ACTION'+id),
      state:p.state,palette:p.palette},n,init.sessionId);
    assert.equal(obs.observation_ref,q.observationRef);
    const cold=locateDisplays(rows),bg=detail.dominant(rows.flat());
    assert.deepEqual(cold,detail.locateDisplays(rows));
    const cells=bg<0?[]:detail.wells(rows,bg);
    const layout=memory.local?.layout??cold;
    const scene=layout?observeLinks(rows,layout):null;
    const family=createMeasureAndMatch(mask);
    family.restore(memory);
    const offer=await family.propose(obs,rows,[],gel.budgets.levelActionCaps[0]-n+1);
    if(t.family===measurementId) assert.deepEqual(offer.coherenceForecast,t.plan.coherenceForecast);
    const xy=[q.data.x,q.data.y];
    acts.push(xy);
    const post=view(game.click(...xy),n),r=log.shift();
    assert.deepEqual([r.type,r.n,r.ticket,r.hash],['return',n,q.id,post.hash]);
    assert.equal(r.outcome.family,t.family);
    assert.equal(r.outcome.sic_plan,t.plan.id);
    assert.equal(r.outcome.action,n);
    assert.ok(r.outcome.observation_ref.endsWith(':frame:'+post.image.slice(0,16)));
    const changes=[];
    for(let y=0;y<64;y++) for(let x=0;x<64;x++)
      if(rows[y][x]!==post.packet.frame[y][x])changes.push([x,y]);
    steps.push({n,xy,t,r,prev,post,changes,objects:obs.entities.length,bg,cells,layout,scene,
      candidate:offer?.coherenceForecast??null});
    memory=r.memory;
    prev=post;
  }
  assert.equal(log.length,0);
  assert.equal(end.finalHash,prev.hash);
  assert.equal(end.credit,prev.packet.levelsCompleted);
  assert.equal(end.state,prev.packet.state);
  const calls=Object.fromEntries(Object.values(run.coverage).flat().map(f=>[f.name,f.ranges[0].count]));
  data[run.label]={variant,mask,views,acts,steps,init,end,calls};
}
