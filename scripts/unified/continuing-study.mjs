// Experimental registry and phase coordinator. No native or historical
// data. Each evaluator starts with a fixed, reduced packet in a new worker.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sha,series} from './continuing-draw.mjs';
import {session} from './continuing-isolate.mjs';
import {apparatus} from './continuing-world.mjs';
import {summarizeDeposits,isolate,replayDeposits,validatePacket,emptyPacket}
  from '../../src/gsa/knowledge/common/deposits.mjs';
import {memoryNodes} from '../../src/gsa/knowledge/common/memory-index.mjs';
import {buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';
import {auditSeries,statistics,verifyIdentity} from './continuing-examiner.mjs';

const read=p=>readFileSync(p);
const m0=validatePacket(JSON.parse(read('docs/unified/evidence/U745a-M0.json')));
assert.deepEqual(m0,emptyPacket());
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const report=(...args)=>console.log(...args);
const clock=(cpu,at)=>{
  const d=process.cpuUsage(cpu);
  return {cpu:(d.user+d.system)/1000,ms:performance.now()-at,peak:process.resourceUsage().maxRSS};
};
export const load=path=>JSON.parse(gunzipSync(read(path)));
function keep(path,x){
  mkdirSync(dirname(path),{recursive:true});
  const v=gzipSync(JSON.stringify(x),{level:5});
  writeFileSync(path,v,{flag:'wx'});
  assert.equal(sha(load(path)),sha(x));
  return v.length;
}
export const systems=[0,1],rotations=['xy','yx'];
const slice=4;
export const stages=['first','join','revise','confirmation'];
function testSpec(packet,acquired={},other={}){
  return {packet,settings:{...other,acquired}};
}
function canonicalArchive(p){
  return {checksum:sha(p),packet:p,bytes:Buffer.byteLength(JSON.stringify(p))};
}
function recover(path){
  const v=load(path);
  assert.equal(sha(v.packet),v.checksum);
  return validatePacket(v.packet);
}
function scramble(packet){
  const keys=['echo','equal','parallel','aligned'];
  const swap=xs=>xs.map(([k,v])=>[keys.includes(k)?keys[(keys.indexOf(k)+1)%keys.length]:k,v]);
  const q=structuredClone(packet);
  for(const t of [...q.profiles,...q.ancestor?[q.ancestor]:[]]){
    t.tests=t.tests.map(swap);
    if(t.required)t.required=swap(t.required);
    if(t.refinements)t.refinements=swap(t.refinements);
  }
  return validatePacket(q);
}
// Human comparison, disclosed. One fixed conjecture from the tiny U744
// example. It never receives the realized combination of the draw.
const fixed=()=>validatePacket({version:1,profiles:[],ancestor:{
  tests:[[['echo',true]]],declared:true,delay:[1,1],groups:0,support:0,opposition:0,contexts:0,
  observedCost:[0,0],refinements:[],refutations:0
}});

function versionChain(sequence){
  const all=[],counts=[];
  const seen=new Map();
  for(const [i,packet]of sequence.entries()){
    const nodes=structuredClone(memoryNodes(packet,i+1));
    for(const t of nodes){
      const previous=seen.get(t.key);
      if(previous?.revision===t.revision)continue;
      if(previous)t.links.push({kind:'replaces',key:t.key,revision:previous.revision,roles:{}});
      seen.set(t.key,t);all.push(t);
    }
    const graph=buildLineage(all);
    counts.push({objects:graph.size,live:nodes.length,deepest:Math.max(...nodes.map(c=>graph.inspect(c).depth))});
  }
  return {cards:all,counts};
}

export async function learn(specs,prior,initial,settings={}){
  const started=performance.now();
  const memory=structuredClone(prior);
  const tape=new Map();
  return session(async ({open,configure,play})=>{
    const rows=[],batches=[];
    let packet=initial;
    let study;
    for(let j=0;j<specs.length;j+=slice){
      const {load}=await configure(packet,settings,true);
      const first=sha(packet);
      for(const spec of specs.slice(j,j+slice)){
        const r=await play(spec,tape);
        rows.push(r);memory.push(r.experience);
      }
      // No scores, names, seeds or test episodes enter the admission step.
      const cpu=process.cpuUsage(),t=performance.now();
      study=summarizeDeposits(memory);
      packet=isolate(study);
      const check=replayDeposits(study,packet);
      batches.push({first,load,check,packet,cost:clock(cpu,t),checks:study.local.map(t=>t.fit.cost),
        seen:study.events,skipped:study.rejected,status:study.local.map(t=>t.status)});
    }
    return {open,rows,batches,study,settings,summary:statistics(rows),ms:performance.now()-started,
      initial:sha(initial),final:canonicalArchive(packet)};
  });
}
export async function measure(specs,config,reference){
  const start=performance.now();
  const tape=new Map();
  return session(async ({open,play,configure})=>{
    const setup=await configure(config.packet,config.settings,false);
    const rows=[];
    for(const spec of specs)rows.push(await play(spec,tape));
    assert.equal(sha(config.packet),setup.packet);
    if(reference)assert.deepEqual(open.receipt,reference);
    return {open,settings:config.settings,setup,rows,summary:statistics(rows),ms:performance.now()-start};
  });
}

// A cache can be consulted only by an exact public opening. A cache hit
// would require a different, assisted control. Stop rather than credit it
// as a cold policy. Size and lookup cost are measured even on misses.
function exactCache(sources,specs){
  const start=performance.now(),cpu=process.cpuUsage();
  const map=new Map();
  for(const r of sources)map.set(r.opening,r.steps.map(t=>t.action));
  const inquiries=specs.map(s=>map.has(sha(apparatus(s).show())));
  assert(inquiries.every(t=>!t));
  return {entries:map.size,bytes:Buffer.byteLength(JSON.stringify([...map])),
    requests:inquiries.length,hits:0,cost:clock(cpu,start)};
}
function catalogue(phase,snapshots,study){
  const {one,two,three,last}=snapshots;
  const projected=isolate(study,'ancestor'),unshared=isolate(study,'specific');
  const now=three??two??one;
  const pool={
    cold:testSpec(m0),one:testSpec(one),
    ...two&&{two:testSpec(two)},...three&&{three:testSpec(three)},
    isolated:testSpec(unshared),right:testSpec(now,{readOnly:true}),
    detached:testSpec(now,{blocked:true}),masked:testSpec(now,{unbind:true}),
    direct:testSpec(now,{},{direct:true}),
    flat:testSpec(now,{flat:true}),
    permutation:testSpec(now,{reverse:true},{reverseSensors:true,invert:true,reverseOptions:true,repeat:true}),
    mixed:testSpec(scramble(now)),lateral:testSpec(unshared,{lateral:true}),
    cache:testSpec(m0),repeat:testSpec(m0),fixed:testSpec(fixed()),first:testSpec(m0,{},{policy:'first'})
  };
  if(last)pool.recent=testSpec(last);
  if(phase!=='first')Object.assign(pool,{
    ancestor:testSpec(projected),ancestorRight:testSpec(projected,{readOnly:true}),
    ancestorMixed:testSpec(scramble(projected)),ancestorDirect:testSpec(projected,{},{direct:true}),
    opposite:testSpec(projected,{mix:true}),
    restoreOne:testSpec(one),reloadTwo:testSpec(two)
  });
  return pool;
}

const readPhase=(root,p)=>load(root+'-'+p+'.json.gz');
export function stagesFor(phase){
  if(phase==='first')return ['early'];
  if(phase==='join')return ['retention'];
  if(phase==='revise')return ['retention','later'];
  if(phase==='confirmation')return ['final'];
  throw Error('Unknown stage');
}
const stageWorlds=(revision,system,phase)=>stagesFor(phase)
  .flatMap(s=>series(revision,system,s,null,phase==='confirmation'?2:1));
async function exercise(path,phase,system,rotation,revision){
  assert(stages.includes(phase)&&systems.includes(system)&&rotations.includes(rotation));
  const step=stages.indexOf(phase);
  const out=path+'-'+phase+'.json.gz';
  assert(!existsSync(out));
  const orientation=rotation==='xy'?[0,1,2]:[1,0,2];
  const former=stages.slice(0,step).map(k=>readPhase(path,k));
  for(const w of former)assert(w.revision===revision&&w.rotation===rotation&&w.system===system);
  const samples=former.flatMap(s=>s.training.rows);
  const prior=samples.map(t=>t.experience);
  const previous=former.map((s,i)=>recover(path+'-M'+(i+1)+'.json.gz'));
  former.forEach((s,i)=>assert.deepEqual(s.training.final.packet,previous[i]));
  const before=previous.at(-1)??m0;
  const result={phase,rotation,system,revision,initial:sha(before),format:1};
  const start=performance.now();
  if(phase!=='confirmation'){
    const sources=series(revision,system,'acquire',orientation[step]);
    const training=await learn(sources,prior,before);
    result.training=training;
    const p=path+'-M'+(step+1)+'.json.gz';
    // If the examiner stopped after a durable write, reproduce that
    // exact write and require identity without replacing the snapshot.
    result.bytes=existsSync(p)?read(p).length:keep(p,training.final);
    const packet=recover(p);
    assert.deepEqual(packet,training.final.packet);
    previous.push(packet);
    samples.push(...training.rows);
    result.training.scores=auditSeries(sources,training.rows);
    // Repetition and forgetting are not inferred from the effect of a
    // different arm. A disjoint consumer actually plays the same source.
    result.exposure=await measure(sources,testSpec(m0),training.open.receipt);
    auditSeries(sources,result.exposure.rows);
    if(step){
      result.forgotten=await learn(sources,[],m0);
      auditSeries(sources,result.forgotten.rows);
    }
  }
  const [one,two,three]=previous;
  const current=result.training??former.at(-1).training;
  const study=current.study;
  const last=(result.forgotten??former.at(-1)?.forgotten)?.final.packet;
  const options=catalogue(phase,{one,two,three,last},study);
  const worlds=stageWorlds(revision,system,phase);
  result.parents=versionChain([m0,...previous]);
  result.cache=exactCache(samples,worlds);
  result.projection=sha(worlds);
  result.packets={};
  result.runs={};
  for(const [arm,s]of Object.entries(options)){
    const packets=canonicalArchive(s.packet);
    result.packets[packets.checksum]=packets;
    const run=await measure(worlds,s,current.open.receipt);
    result.runs[arm]=run;
    run.scores=auditSeries(worlds,run.rows);
    delete run.open.receipt;
  }
  result.identity=verifyIdentity(result.runs,three?'three':two?'two':'one');
  result.elapsed=performance.now()-start;
  const size=keep(out,result);
  report(phase,system,rotation,Math.round(result.elapsed),size,...Object.entries(result.runs).map(([k,v])=>
    k+'='+v.rows.filter(t=>t.credit).length));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,phase,a,b]=process.argv.slice(2);
  assert(root&&stages.includes(phase));
  assert.equal(git('status','--porcelain','--untracked-files=no'),'','use frozen worktree');
  // The draw and decision program remain those of U745a even while
  // correcting an examiner. Refuse any mismatch instead of reseeding.
  const revision='559c38edfb84d04a8ae9caeabe8dd92e0787c3eb';
  git('diff','--exit-code',revision,'HEAD','--','src',
    ...['continuing-consumer','continuing-isolate','continuing-draw','continuing-world','detached-model']
      .map(name=>'scripts/unified/'+name+'.mjs'),'docs/unified/evidence/U745a-M0.json');
  for(const system of systems)for(const rotation of rotations){
    if(a!=null&&+a!==system||b!=null&&b!==rotation)continue;
    await exercise(root+'-'+system+'-'+rotation,phase,system,rotation,revision);
  }
}
