// Bounded development laboratory. This file belongs only to the examiner.
// The learner never sees coordinates, state indices, generator or sampling seed.
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const hash=obj=>createHash('sha256').update(JSON.stringify(obj)).digest('hex');
const revision=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const active={observedActions:true,invertOcclusion:true};
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const size=60;
const controls=[[5,45],[24,47],[47,43]];
const patterns=[['11','11'],['111','111'],['111','100','100']];
export const readings={
  previous:{},
  common:{...active,uniformControl:true},
  static:{...active,fixedDynamics:true},
  immediate:{...active,oneStepOnly:true},
  noRevision:{...active,withdraw:['reasoning.revision.disprove']},
  noContour:{...active,withdraw:['world.shapes.hollow']},
  whole:{...active,requireContours:true,invertOcclusion:false},
  visible:{...active,invertOcclusion:false},
  active,
  direct:{...active,direct:true}
};
const names=Object.keys(readings);
function stream(seed) {
  let x=seed>>>0;
  return n=>{
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    return Math.floor((x/4294967296)*n);
  };
}
function shuffle(values,toss){
  const a=[...values];
  for(let i=a.length-1;i>0;i--){
    const j=toss(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function step(world,x,index) {
  if(index<0)return x;
  const y=x.map((v,i)=>v+world.changes[index][i]);
  // A veto on a single endpoint holds the whole command. The learner
  // does not receive this rule. No shape can leave the public raster.
  return y.every(v=>v>=2&&v<=54)?y:x;
}
function reachable(world,initial,left,indices=world.changes.map((_,i)=>i)){
  const queue=[{state:initial,depth:0}],seen=new Set([initial.join()]);
  for(const {state,depth} of queue){
    if(depth===left)continue;
    for(const i of indices){
      const next=step(world,state,i),key=next.join();
      if(!seen.has(key)){
        seen.add(key);queue.push({state:next,depth:depth+1});
      }
    }
  }
  return queue;
}

// Independent of which experiments could be chosen. Sample uniformly
// among admissible endpoints, *not* from a desired word of controls.
export function generate(seed,id){
  const toss=stream(seed);
  const count=1+id%3,n=2+(Math.floor(id/3)%2),click=!!(Math.floor(id/6)%2);
  const front=!!(Math.floor(id/12)%2),shared=!!(Math.floor(id/24)%2);
  const lane=shuffle(patterns,toss).slice(0,count),horizon=8;
  const turn=toss(8),palette=shuffle(Array.from({length:13},(_,i)=>i),toss);
  const noise=Math.floor(id/48)%3;
  for(let attempt=0;attempt<256;attempt++){
    const start=lane.map(()=>12+toss(30));
    const changes=Array.from({length:n},()=>{
      const d=()=>toss(11)-5;
      const v=d();
      return lane.map((_,i)=>shared||!i?v:d());
    });
    if(changes.some(r=>r.every(v=>!v))||new Set(changes.map(r=>r.join())).size<n)continue;
    if(count>1&&!shared&&!changes.some(r=>r.some(t=>t!==r[0])))continue;
    const world={id,count,n,click,front,shared,turn,noise,horizon,lane,palette,start,changes};
    const possible=reachable(world,start,horizon).filter(({state,depth})=>
      depth>=3&&state.every((x,i)=>Math.abs(x-start[i])>=6));
    if(!possible.length)continue;
    const {state:goal,depth:optimum}=possible[toss(possible.length)];
    return {...world,goal,optimum};
  }
  throw Error('No finite world found for '+id);
}

function orient([x,y],turn){
  if(turn&1)[x,y]=[y,x];
  if(turn&2)x=size-1-x;
  if(turn&4)y=size-1-y;
  return [x,y];
}
function view(world,state){
  const {lane,goal,turn,palette,n,click,front,noise}=world;
  const rows=Array.from({length:size},()=>Array(size).fill(palette[0]));
  const draw=(x,y,c)=>{
    const [u,v]=orient([x,y],turn);
    rows[v][u]=palette[c];
  };
  for(const [i,shape] of lane.entries()){
    const top=6+i*12;
    function body(){
      shape.forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v==='1')draw(state[i]+x,top+y,1+i);
      }));
    }
    if(!front)body();
    for(let y=-1;y<=shape.length;y++)for(let x=-1;x<=shape[0].length;x++)
      if(shape[y]?.[x]!=='1')draw(goal[i]+x,top+y,4+i);
    if(front)body();
  }
  if(world.contrast){
    // Only the observational cues change. The locations of the controls,
    // the costs, the effect table and the attainable states are invariant.
    const mark=(u,v,side,c)=>{
      for(let i=0;i<side;i++)for(let j=0;j<side;j++)draw(u+i,v+j,c);
    };
    const {small,plain}=world.contrast;
    for(const [i,[u,v]] of controls.slice(0,n).entries())
      mark(u,v,small?1:4,plain?7:7+i);
    for(let i=0;i<6;i++)mark(3+i*9,55,small?4:1,plain?10+i:10);
    return rows;
  }
  if(click)for(const [i,[u,v]] of controls.slice(0,n).entries())
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)draw(u+x,v+y,7+i);
  if(noise)for(let x=3;x<=54;x+=9)draw(x,55,10);
  if(noise===2)for(let y=0;y<4;y++)for(let x=0;x<4;x++)draw(35+x,45+y,11);
  return rows;
}

function decode(world,cmd){
  if(!world.click){
    assert(cmd.d>=1&&cmd.d<=world.n&&!cmd.p);
    return cmd.d-1;
  }
  assert(cmd.d===6&&Array.isArray(cmd.p)&&cmd.p.length===2&&
    cmd.p.every(i=>Number.isInteger(i)&&i>=0&&i<size));
  return controls.slice(0,world.n).findIndex(([x,y])=>{
    const side=world.contrast?.small?0:3;
    const [a,b]=orient([x,y],world.turn),[u,v]=orient([x+side,y+side],world.turn);
    return cmd.p[0]>=Math.min(a,u)&&cmd.p[0]<=Math.max(a,u)&&
      cmd.p[1]>=Math.min(b,v)&&cmd.p[1]<=Math.max(b,v);
  });
}
const timeFields=['total','sensors','projection','search','consultation','arbitration','other'];
function times(d){
  const {total,sensors,search,projection,consultation,arbitration}=d;
  return [total,sensors,projection,search,consultation,arbitration,
    total-sensors-projection-search-consultation-arbitration];
}

// Check the existence of a continuation from each *actual* prefix, even
// after an unnecessary or harmful probe. The retroactive answer is never
// given to the model. The physically known alphabet is computed separately.
export function evaluate(world,settings,detailed=false){
  const reader=createLearner(settings),seen=new Set(),activated=new Set();
  const menu=world.click?[6]:world.changes.map((_,i)=>i+1);
  const trace=[],evidence=[];
  let loss;
  let state=world.start,credit=false,cpu=0;
  function measure(call){
    const base=process.cpuUsage();
    const result=call(),end=process.cpuUsage(base);
    cpu+=end.user+end.system;
    return result;
  }
  for(let remaining=world.horizon;remaining>0;remaining--){
    const frame=view(world,state),input={frame,menu:[...menu],remaining};
    const immutable=hash(frame);
    const all=reachable(world,state,remaining);
    const distance=all.find(t=>equal(t.state,world.goal))?.depth??null;
    const available=reachable(world,state,remaining,[...seen]);
    const distanceSeen=available.find(t=>equal(t.state,world.goal))?.depth??null;
    const ordinal=trace.length;
    const next=measure(()=>reader.consider(input)),proof=next?.proof;
    assert.equal(hash(frame),immutable);
    const interpretation=proof?.displacement;
    if(!next){
      const report=reader.report();
      for(const id of report.latest.flatMap(t=>t.used))activated.add(id);
      trace.push({ordinal,distance,distanceSeen,stop:report.reason});
      break;
    }
    const {command,terminal}=next;
    const prior=measure(()=>reader.commit({command}));
    const key=decode(world,command),after=step(world,state,key);
    const probe=proof?.project?.intent==='investigate';
    const goalPlan=proof?.project?.intent==='complete';
    const path=interpretation?.search.path;
    const forecast=prior.forecast;
    if(path){
      assert.deepEqual(path[0].command,command);
      assert.equal(path.length,proof.project.length);
    }
    const projected=path?.reduce((p,k)=>step(world,p,decode(world,k.command)),state);
    const succeeds=!!projected&&equal(projected,world.goal);
    const reached=equal(after,world.goal);
    if(distance!=null&&!reached&&!reachable(world,after,remaining-1).some(t=>equal(t.state,world.goal))){
      const preserving=world.changes.flatMap((_,i)=>
        reachable(world,step(world,state,i),remaining-1).some(t=>equal(t.state,world.goal))?[i]:[]);
      assert(preserving.length>0);
      assert(!loss);
      loss={ordinal,probe,key,remaining,distance,preserving,seen:[...seen]};
    }
    const receipt=reached?{credit:true}:{credit:false,frame:view(world,after)};
    const answer=measure(()=>reader.receive(receipt));
    for(const id of [...(proof?.calculations??[]),...answer.calculations].flatMap(t=>t.used))activated.add(id);
    trace.push({ordinal,command,distance,distanceSeen,probe,goalPlan,terminal:!!terminal,succeeds,
      length:path?.length,status:answer.status,reason:interpretation?.search.gap,
      contrary:answer.witnesses?.[1]>=0,estimated:!!answer.partial,confirmed:!!answer.confirmed,
      lost:answer.status==='unmeasured-correspondence',changed:!equal(after,state),
      forecast:hash([forecast,interpretation?.search,answer.status,answer.actual,answer.witnesses])});
    if(detailed)evidence.push({ordinal,image:hash(frame),remaining,proposal:next,prior,answer,after:hash(receipt)});
    if(key>=0&&!equal(after,state))seen.add(key);
    state=after;
    if(reached){credit=true;break;}
  }
  const r=reader.report();
  const {diagnostics,budget}=r;
  assert(Object.values(budget).every(t=>t>=0));
  const branches=Math.max(...diagnostics.map(t=>t.branches));
  assert(branches<=32);
  const word=trace.filter(t=>t.command).map(t=>t.command);
  let replay=world.start;
  const images=[];
  for(const [i,c] of word.entries()){
    const image=hash(view(world,replay));
    if(detailed)assert.equal(evidence[i].image,image);
    images.push(image);
    replay=step(world,replay,decode(world,c));
  }
  assert.deepEqual(replay,state);
  assert.equal(equal(replay,world.goal),credit);
  return {credit,loss,word:hash(word),gestures:word.length,images:hash(images),branches,budget,
    forms:[...activated].sort(),trace,cpu,clocks:diagnostics.map(times),
    ...(detailed&&{evidence})};
}

const distribution=a=>{
  const s=[...a].sort((a,b)=>a-b);
  const q=f=>s[Math.max(0,Math.ceil(s.length*f)-1)]??0;
  return {n:s.length,median:q(.5),p95:q(.95),max:q(1),total:s.reduce((m,v)=>m+v,0)};
};
export function summary(rows,k){
  const results=rows.map(r=>r.arms[k]),steps=results.flatMap(t=>t.trace);
  const total=f=>results.reduce((m,r)=>m+Number(f(r)),0);
  const clocks=results.flatMap(t=>t.clocks);
  return {wins:total(t=>t.credit),gestures:total(t=>t.gestures),
    lostToChoice:total(t=>!!t.loss),
    stoppedWithKnownRoute:total(t=>t.trace.some(e=>e.stop&&e.distanceSeen!=null)),
    plans:steps.filter(t=>t.goalPlan).length,falsePlans:steps.filter(t=>t.goalPlan&&!t.succeeds).length,
    probes:steps.filter(t=>t.probe).length,lost:steps.filter(t=>t.lost).length,
    confirmed:steps.filter(t=>t.confirmed).length,estimated:steps.filter(t=>t.estimated).length,
    optimum:rows.filter(r=>r.arms[k].credit&&r.arms[k].gestures===r.world.optimum).length,
    branches:Math.max(...results.map(t=>t.branches)),
    nodes:total(t=>60000-t.budget.search),edges:total(t=>300000-t.budget.edges),
    tests:total(t=>12288-t.budget.tests),cpu:total(t=>t.cpu),
    clocks:Object.fromEntries(timeFields.map((name,i)=>[name,distribution(clocks.map(r=>r[i]))]))};
}

export function collect(seed,n){
  const streamSeed=stream(seed),rows=[];
  for(let id=0;id<n;id++){
    const world=generate(streamSeed(2**32),id),arms={};
    const sequence=names.map((_,j)=>names[(id+j)%names.length]);
    for(const k of sequence)arms[k]=evaluate(world,readings[k],false);
    const {active:a,direct:d}=arms;
    assert.deepEqual([a.word,a.images,a.budget,a.credit,a.trace],[d.word,d.images,d.budget,d.credit,d.trace]);
    rows.push({world,arms});
  }
  const example=rows.find(r=>r.arms.active.credit&&
    !r.arms.common.credit&&!r.arms.immediate.credit&&!r.arms.whole.credit);
  let witness;
  if(example){
    witness=evaluate(example.world,readings.active,true);
    assert.deepEqual(witness.trace,example.arms.active.trace);
    witness.id=example.world.id;
  }
  return {seed,n,readings,summary:Object.fromEntries(names.map(k=>[k,summary(rows,k)])),witness,rows};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const source=revision(),[mode,output]=process.argv.slice(2);
  assert(['pilot','reserved'].includes(mode));
  if(mode==='reserved')assert.equal(source,process.argv[4]);
  const r=mode==='pilot'?collect(98431,24):collect(parseInt(source.slice(0,8),16),144);
  const data={source,mode,node:process.version,peakKiB:process.resourceUsage().maxRSS,...r};
  if(output)writeFileSync(output,gzipSync(JSON.stringify(data)),{flag:'wx'});
  console.table(Object.fromEntries(Object.entries(r.summary).map(([k,{clocks,...m}])=>[k,m])));
}
