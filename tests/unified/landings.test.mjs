import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems,signature} from '../../src/gsa/factors/marks.mjs';
import {Companions} from '../../src/gsa/factors/companion.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {proposeEntry} from '../../src/gsa/factors/landings.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {equations,reference} from '../../scripts/unified/coupling-results.mjs';
import {verify} from '../../scripts/unified/teach-landings.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';

const tree={test:'seenAtCredit',belief:.2,yes:8,no:12,then:{belief:.75,yes:6,no:2},else:{belief:.1,yes:3,no:10}};
function strip(items,goal,actor=1){
  const rows=Array.from({length:15},()=>Array(27).fill(7));
  function paint(x,tone,mask){
    for(const i of mask)rows[6+Math.floor(i/3)][3*x+i%3]=tone;
  }
  for(let x=0;x<9;x++)paint(x,0,[0,1,2,3,4,5,6,7,8]);
  for(const x of goal)paint(x,1,[0,2,6,8]);
  for(const x of items)paint(x,2,[1,3,5,7]);
  paint(actor,3,[0,1,4,7,8]);
  return scan(rows);
}
function example(){
  const old=emblems(tiles(strip([2],[6]),3,[0,0]));
  const mark=x=>signature(old,[old.at([x,2])]);
  const tag=mark(1),d=3;
  return {d,tag,h:[1,0],k:[2,0],contact:mark(2),episode:'joint',goal:mark(6),floor:[],
    entry:{d,tag,symbol:mark(6),floor:[old.at([3,2]).code],ref:'last',phase:[0,0]}};
}
function offer(s,memory,changes={},lesson=tree){
  const e=new Companions({entryEnabled:true,...changes},memory,undefined,lesson);
  const list=[];
  e.offer({tried:new Map()},s,[3,4],20,list);
  return {e,p:list[0]};
}
test('an earlier achievement can be approached with a different number of intervening objects',()=>{
  const s=strip([2,3],[5]),memory=example(),{p}=offer(s,memory);
  assert(p?.dependent?.entry);
  const a=p.dependent;
  assert.equal(a.trigger,'last');
  assert.equal(a.entry.transfer,'joint');
  assert.deepEqual(a.relays,[1,1,1,1]);
  assert.deepEqual(p.route,[4,4,4,4]);
  assert.deepEqual(a.future.at(-1)[0],a.aim[0]);
  const grid=tiles(s,a.stride,a.phase);
  assert.equal(equations(a,p.route,grid),4);
  const bad=structuredClone(a);bad.relays[0]=0;
  assert.throws(()=>equations(bad,p.route,grid));
  assert(!offer(s,memory,{noRelay:true}).p);
  assert(!offer(s,memory,{noRelayTransfer:true}).p);
  assert(!offer(s,memory,{}, {belief:.5,yes:0,no:0}).p);
  assert(!proposeEntry(strip([2],[4,6]),memory,tree));
  assert(!proposeEntry(s,{...memory,entry:{...memory.entry,tag:'unseen'}},tree));
});
test('a mobile can also reach its goal without any secondary entity',()=>{
  const s=strip([],[4]),memory=example(),{e,p}=offer(s,memory);
  assert(p?.dependent?.entry);
  const a=p.dependent;
  assert.equal(a.pattern,null);
  assert(!a.entry.transfer);
  assert.equal(equations(a,p.route,tiles(s,a.stride,a.phase)),0);
  const sources=new Map([['last',0]]);
  const decisive=[{outcome:'credit',modeling:{question:{}}}];
  assert.equal(reference(a,1,sources,[{level:1},{level:2}],decisive),0);
  e.after(s,s,{d:4},'now',p,[3,4],19);
  assert(!memory.entry);
  assert(!e.contract);
  assert.equal(memory.episode,'joint');
});
test('a repeated site is measured before the next outcome and the deployment packet contains no example',async()=>{
  const archive=read(evidence+'U116-entries.json.gz');
  verify(archive);
  const source=archive.folds[0],code=source.test[0];
  const pilot='factoredoutcome',none='factoredneutralonlyentryatoutcome';
  const [full]=await trainingPacket(pilot,code),[neutral]=await trainingPacket(none,code);
  assert.deepEqual(full.entry,source.models.entry);
  assert.deepEqual(neutral.entry,{belief:.5,yes:0,no:0});
  assert.deepEqual({...neutral,entry:full.entry},full);
  assert(!configuration('factoredoutcomewithoutentries').entryEnabled);
  assert(agent(configuration(studentPolicy(none)),[neutral]));
  const rows=Object.values(archive.records).find(t=>t.rows.some(x=>x.mask&1));
  const r=rows.rows.find(t=>t.mask&1);
  r.prior=r.i;
  rows.proof=digest(rows.rows);archive.proof=digest(archive.records);
  assert.throws(()=>verify(archive));
});
