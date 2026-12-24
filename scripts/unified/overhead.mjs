// Paired CPU time of the exchange alone on real measured observations.
// No policy or game logic runs inside the timed region.
import assert from 'node:assert/strict';
import { measureNativeObservation, publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';
import { observedCommandKey } from '../../src/sic/observed-command-frontier.ts';
import { EvidenceExchange } from '../../src/gsa/evidence-exchange.mjs';
import { dispatcher } from '../hid/native.mjs';
import { selected, read, save, evidence, digest } from './harness.mjs';

const [dest] = process.argv.slice(2);
const samples=[];
async function board(b,revision) {
  const packet={frame_rows:b.frame,frame_hash:await publicFrameHash(b.frame),level:b.level,
    levels_completed:b.levelsCompleted,state:b.state,
    available_action_refs:b.availableActionIds.map(i=>'ACTION'+i)};
  return {o:await measureNativeObservation(packet,revision,'isolated'),rows:b.frame,left:10-revision};
}
const source=read(evidence+'U15-active-runs.json.gz').rows;
for(const row of source){
  const game=dispatcher(row.seed);
  try{
    const b=await game.send({type:'load',code:row.code,level:1});
    const first=row.steps[0];
    const n=await game.send({type:'action',actionId:first.action,...(first.point?{data:first.point}:{})});
    const before=await board(b,1),next=await board(n,2);
    const action={action_ref:'ACTION'+first.action,data:first.point??{}};
    const vote={source:before.o.observation_ref,command:observedCommandKey(action),action,strategy:'measure'};
    const verdict=n.levelsCompleted?'credit':row.decisions[0].outcome;
    samples.push({before,next,vote,verdict});
  }finally{game.close()}
}
const rounds=5, repeats=4;
async function run(eager,active) {
  const bus=new EvidenceExchange('shared',{eager});
  let delivered=0;
  bus.subscribe('observer',{ready:()=>active,observe({before,after}){
    assert(Object.isFrozen(before.rows[0])&&Object.isFrozen(after.o.entities));
    delivered++;
  }});
  const receipts=[],start=process.cpuUsage(),open=process.hrtime.bigint();
  for(let i=0;i<repeats;i++)for(const {before,next,vote,verdict} of samples) {
    bus.boundary();
    bus.submit(before,'pilot',vote);
    receipts.push(await bus.settle(next,verdict));
  }
  const wallUs=Number(process.hrtime.bigint()-open)/1000;
  const {user,system}=process.cpuUsage(start);
  assert.equal(delivered,active?receipts.length:0);
  return {hash:digest(receipts),cpuUs:user+system,wallUs};
}
const timings=[];
const median=xs=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)];
for (const active of [false,true]) {
  const eager=[],lazy=[],wallEager=[],wallLazy=[];
  for(let i=-1;i<rounds;i++) {
    const a=await run(i%2===0,active),b=await run(i%2!==0,active);
    assert.equal(a.hash,b.hash);
    if (i<0) continue;
    eager.push((i%2===0?a:b).cpuUs);
    lazy.push((i%2===0?b:a).cpuUs);
    wallEager.push(Math.round((i%2===0?a:b).wallUs));
    wallLazy.push(Math.round((i%2===0?b:a).wallUs));
  }
  timings.push({active,eager,lazy,medianEager:median(eager),medianLazy:median(lazy),wallEager,wallLazy,medianWallEager:median(wallEager),medianWallLazy:median(wallLazy)});
}
const result={node:process.version,samples:source.map(x=>x.code),gesturesPerRound:repeats*samples.length,
  rounds,timings};
if(dest)save(dest,result);
console.log(result);
