// This is a parent-side experiment on presentation, never a native
// benchmark entry. Commands and post-action receipts remain physical.
// The default arms use only public stable rasters. When a lens supplies
// movie(), it must also account for every public intermediate frame.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {game,joint,digest,read,save} from './harness.mjs';
import {trainingPacket,environment,inspect,inputs} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {pulses} from '../../src/gsa/factors/tides.mjs';
import {play} from '../hid/transfer-run.mjs';
import {replay} from './replay.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';

// Stable partition of columns within each strip of ink. Permute whole
// columns of the strip including the background. No colour is added.
// Only membership of a visible pigment is used, not its meaning.
export function compact(packet){
  const g=decant(scan(packet.frame),packet.availableActionIds,true);
  if(!g)return packet;
  const frame=packet.frame.map(row=>row.slice()),pitch=g.frame.w/g.w;
  for(const box of g.boxes){
    const columns=Array.from({length:box.r-box.x-1},(_,i)=>box.x+1+i);
    const lit=y=>columns.some(x=>g.colors.has(g.rows[y][x]));
    for(let y=0;y<box.s;y++){
      if(!lit(y))continue;
      const first=y;
      while(y<box.s&&lit(y))y++;
      const hasInk=x=>g.rows.slice(first,y).some(line=>g.colors.has(line[x]));
      const out=columns.filter(hasInk).concat(columns.filter(x=>!hasInk(x)));
      for(const [i,x]of columns.entries())for(let j=first*pitch;j<y*pitch;j++)for(let u=0;u<pitch;u++){
        const [a,b]=g.frame.point([x*pitch+u,j]);
        const [r,s]=g.frame.point([out[i]*pitch+u,j]);
        frame[b][a]=packet.frame[s][r];
      }
    }
  }
  return {...packet,frame};
}

const image=(packet,turn,start)=>start!==null&&turn>=start?compact(packet):packet;
const strips={kind:'stable-strips',render:image};
function present(packet,turn,start,record,display){
  const view=display.render(packet,turn,start);
  const raw=digest(packet.frame),seen=digest(view.frame);
  record.push({turn,raw,seen});
  return view;
}

// An optional treatment remaps public intermediate frames using only
// the regions visible before the gesture. Keep native frame hashes in
// the replay and a separate sequence of hashes for the pupil's view.
function presentMovie(frame,prior,record,display){
  const mapped=display.movie(frame,prior);
  const t=record.at(-1);
  (t.movie??=[]).push({raw:digest(frame),seen:digest(mapped)});
  return mapped;
}

export async function trial(code,policy,start,view='native',display=strips){
  assert(view==='native'||projections.includes(view));
  assert(start===null||Number.isSafeInteger(start)&&start>=0);
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=policy;
  const {levels,group,fold,budgets}=game.get(code);
  const seed=joint.witnesses.find(v=>v.code===code).joint.seed;
  const examples=await trainingPacket(policy,code),record=[];
  const native=dispatcher(seed),raw=view==='native'?native:project(native,view);
  let stablePacket=false,prior,current;
  const engine={
    async send(req){
      const response=await raw.send(req);
      const {frames,...stable}=response;
      prior=current;
      current=stable;
      stablePacket=true;
      return display.movie?response:stable;
    },
    close(){raw.close()}
  };
  const lens={
    observe(packet){
      if(!stablePacket&&display.movie)return {...packet,frame:presentMovie(packet.frame,prior,record,display)};
      stablePacket=false;
      return present(packet,record.length,start,record,display);
    },
    physical(c){
      if(!display.physical)return c;
      record.at(-1).issued=structuredClone(c);
      return display.physical(c);
    }
  };
  const source=inputs();
  const result=await play({code,levels,group},fold,budgets,lens,examples,undefined,engine,seed);
  assert.equal(record.length,result.steps.length+1);
  assert.deepEqual(inputs(),source);
  const receipt=JSON.parse(JSON.stringify({...source,...result,view,policy,
    memoryDigest:digest(examples),donors:examples.length}));
  const packet={receipt,sha256:digest(receipt)};
  const row=inspect(packet);
  const proof=await physical(row,record,start,packet.receipt.unified.decisions,display);
  return {intervention:display.kind,start,record,packet,proof};
}
export async function physical(row,record,start,decisions,display=strips){
  const seen=[],forecasts=[];
  const proof=await replay(row,async(before,after,i,s,film)=>{
    if(!i)present(before,0,start,seen,display);
    if(display.physical&&!['reset','undo'].includes(s.action)){
      const issued=record[i].issued;
      const actual=display.physical(issued);
      assert.equal(actual.actionId,s.action);
      assert.deepEqual(actual.data,s.point);
      seen.at(-1).issued=issued;
    }
    present(after,i+1,start,seen,display);
    if(display.movie&&film?.length>1)for(const frame of film)presentMovie(frame,before,seen,display);
    const f=decisions[i].modeling?.question?.inference;
    if(f?.law!=='viability'||!f.projection)return;
    const g=decant(scan(before.frame),before.availableActionIds,true);
    const actual=pulses(g,film).final;
    const end=after.levelsCompleted>before.levelsCompleted;
    const matches=actual?digest(actual)===digest(f.projection):null;
    forecasts.push({at:i+1,end,expected:f.projection,actual,matches,
      split:f.used.some(v=>v.origin),movie:digest(film??[])});
  });
  assert.deepEqual(seen,record);
  return { ...proof,forecasts };
}

export function summary({intervention,start,record,packet,proof},kind=strips.kind){
  assert.equal(intervention,kind);
  const row=inspect(packet);
  assert.equal(proof.hash,row.hash);
  assert.equal(proof.count,row.steps.length);
  assert.equal(proof.won,row.won);
  assert.equal(record.length,row.steps.length+1);
  const changed=record.filter(t=>t.raw!==t.seen).map(t=>t.turn);
  assert(changed.every(n=>start!=null&&n>=start));
  const split=[],measured=[],refuted=[];
  for(const [i,d]of packet.receipt.unified.decisions.entries()){
    const q=d.modeling?.question?.inference;
    if(!q?.used?.some(t=>t.origin))continue;
    split.push(i+1);
    const check=d.modelReceipt?.inference?.phrase;
    if(check?.values)measured.push(i+1);
    if(check?.values===false||check?.retained===false)refuted.push(i+1);
  }
  return {policy:row.policy,view:row.view,start,levels:row.won,steps:row.steps.length,
    forecasts:proof.forecasts.length,correct:proof.forecasts.filter(t=>t.matches).length,
    terminal:proof.forecasts.filter(t=>t.matches&&t.end).length,
    changed:changed.length,split:split.length,verified:measured.length,refuted,
    physical:proof.physical,cpuUs:row.cpuUs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,file,code,policy,n,view]=process.argv.slice(2);
  assert(['--write','--replay'].includes(mode));
  if(mode==='--write'){
    const t=await trial(code,policy,n==='never'?null:Number(n),view);
    console.log(summary(t));save(file,t);
  }else{
    const t=read(file);
    assert.deepEqual(await physical(inspect(t.packet),t.record,t.start,t.packet.receipt.unified.decisions),t.proof);
    console.log(summary(t));
  }
}
