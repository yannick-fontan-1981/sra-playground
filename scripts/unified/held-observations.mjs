// First sealed composition. This script alone sees the private sample,
// the generator and the unlimited comparator. All options are fixed
// before sampling. A method is never given a case name or a seed.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {createEpisodeReader} from '../../src/gsa/knowledge/atlas/episode-reader.mjs';
import {series,conditions,laboratory,exactFirst} from './measurement-world.mjs';

// Preserve the failed first draw, including the order of every sample.
export const seed='463509cb2540a934760a9ba737099a54346fb298';
export const controls=Object.freeze({
  model:{},direct:{direct:true},single:{single:true},noExpiry:{ignoreLoss:true},
  neither:{single:true,ignoreLoss:true},longer:{single:true,extra:true},
  noCover:{withdraw:['reasoning.constraints.hitting']},noLink:{detach:['samePlacement']},
  greedy:{greedy:true},allFields:{raw:true},sham:{withdraw:['world.goal.links']},
  cold:{}
});
export const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const one=(xs,i)=>xs[Math.min(xs.length-1,Math.floor(i*xs.length))]??0;
const distribution=times=>{
  const xs=times.toSorted((a,b)=>a-b);
  return [one(xs,.5),one(xs,.95),one(xs,1)];
};

function acquire(reader,world) {
  const trace=[];
  for(const k of world.rows)for(let n=0;n<world.menu.length;n++){
    reader.boundary();
    const before={frame:world.opening(k,true),menu:world.menu.slice(),remaining:1};
    const action=reader.consider(structuredClone(before));
    if(!action)throw Error('No first experiment');
    const {command}=action;
    const commit=reader.commit(command);
    const response=world.step(k,command,before.menu);
    const receipt=reader.receive(structuredClone(response));
    trace.push({before,command,commit,response,receipt});
  }
  return {seal:digest(trace),actions:trace.length,learned:reader.coverage()};
}

function trial(reader,w,i,clock){
  reader.boundary();
  let frame=w.opening(i,false), menu=w.menu.slice(),credit=false;
  const choices=[],observations=[],proofs=[],receipts=[];
  for(let remaining=w.remaining;remaining>0&&menu.length&&!credit;remaining--){
    const state={frame,menu,remaining},clone=structuredClone(state);
    const now=performance.now();
    const offered=reader.consider(clone);
    const proof=offered?.proof??reader.proof();
    const command=offered?.command;
    const commit=offered&&reader.commit(command);
    clock.before.push(performance.now()-now);
    const forecast={state,proof,command,commit};
    const seal=digest(forecast);
    proofs.push({forecast,seal});
    if(!offered)break;
    const feedback=w.step(i,command,menu);
    const returned=structuredClone(feedback),start=performance.now();
    const receipt=reader.receive(returned);
    clock.review.push(performance.now()-start);
    assert.equal(seal,digest(forecast));
    choices.push(command);
    observations.push(feedback);
    receipts.push(receipt);
    ({frame,menu,credit}=feedback);
  }
  return {choices,observations,proofs,receipts,credit};
}
const max=(xs,f)=>Math.max(0,...xs.map(f));
const total=(xs,f)=>xs.reduce((n,t)=>n+f(t),0);
function compressed(t) {
  const reps=t.proofs.map(p=>p.forecast.proof);
  const first=reps[0];
  return {commands:t.choices,won:t.credit,
    status:reps.map(x=>x.status),pre:t.proofs.map(p=>p.seal),after:digest(t.observations),
    receipts:t.receipts.map(x=>[x.status,x.after?.length??null,x.availability??null]),
    peak:max(reps,x=>x.total??0),work:total(reps,x=>x.total??0),
    tests:total(reps,x=>x.spend?.tests??0),projections:total(reps,x=>x.spend?.projections??0),
    newPlan:first?.status==='reconstructed',
    opportunities:reps.length,expirations:total(reps,x=>total(x.rounds??[],r=>r.expirations.length)),
    cut:reps.some(x=>x.status==='limit'),used:[...new Set(reps.flatMap(x=>x.calls?.flatMap(t=>t.used)??[]))]};
}
function control(world,arm,library,capture) {
  const reader=createEpisodeReader({...controls[arm],library});
  const start=process.cpuUsage(),elapsed=performance.now();
  const training=arm==='cold'?{actions:0,learned:reader.coverage()}:acquire(reader,world);
  const learned=process.cpuUsage(start);
  const wall=performance.now()-elapsed;
  const clock={before:[],review:[]},runs=[];
  const startTests=process.cpuUsage(),earlier=performance.now();
  for(const x of world.sample){
    // The cold control has no previous episode, even if the reader
    // initiates an experiment in an unfamiliar incomplete context.
    const device=arm==='cold'?createEpisodeReader({library}):reader;
    const result=trial(device,world,x,clock);
    if(!runs.length&&capture)capture(result,training);
    runs.push(compressed(result));
    assert.deepEqual(reader.coverage(),training.learned);
  }
  const cpu=process.cpuUsage(startTests);
  return {training,runs,cost:{acquireMs:wall,acquireUs:learned.user+learned.system,
    wallMs:performance.now()-earlier,cpuUs:cpu.user+cpu.system,
    before:clock.before,review:clock.review,rss:process.memoryUsage.rss()}};
}

export function evaluate(sha,first) {
  const library=compileAtlas(),cases=[],examples=[];
  for(let rep=0;rep<series;rep++)for(const condition of conditions){
    const world=laboratory(seed,rep,condition);
    const data={rep,condition,controls:{}};
    const order=Object.keys(controls);
    const offset=rep%order.length;
    for(const arm of [...order.slice(offset),...order.slice(0,offset)]){
      const capture=rep===0&&['model','single','noExpiry','allFields'].includes(arm)?
        (result,training)=>{
          const example={rep,condition,arm,training,result};
          if(!examples.length)first(example);
          examples.push(example);
        }:undefined;
      data.controls[arm]=control(world,arm,library,capture);
    }
    // The exact solver is never consulted before decision or action.
    data.exact=exactFirst(world);
    data.indices=world.sample;
    cases.push(data);
  }
  return {sha,seed,version:2,node:process.version,platform:process.platform,arch:process.arch,
    conditions,series,controls,cases,examples};
}

export function resultTable(archive){
  const rows={};
  for(const arm of Object.keys(archive.controls)){
    const all=archive.cases.map(c=>c.controls[arm]);
    const a=all.flatMap(x=>x.runs);
    const first=[...archive.conditions].map(condition=>archive.cases.filter(x=>x.condition===condition)
      .flatMap(x=>x.controls[arm].runs).filter(x=>x.won).length);
    let lost=0,extra=0,changed=0,unsafe=0,passed=0;
    for(const c of archive.cases)for(const [j,x]of c.controls[arm].runs.entries()){
      const base=c.controls.model.runs[j];
      if(x.won&&!base.won)extra++;
      if(!x.won&&base.won)lost++;
      if(digest(x.commands)!==digest(base.commands))changed++;
      const opt=c.exact.choices.find(e=>e.xs.includes(c.indices[j])).actions;
      if(x.commands.length&&!opt.includes(x.commands[0]))unsafe++;
      if(!x.commands.length&&opt.length)passed++;
    }
    rows[arm]={byCondition:first,n:a.length,won:a.filter(t=>t.won).length,
      commands:total(a,t=>t.commands.length),lost,extra,changed,unsafe,missed:passed,
      opportunities:total(a,t=>t.opportunities),reconstructed:a.filter(t=>t.newPlan).length,
      cut:a.filter(t=>t.cut).length,peak:max(a,t=>t.peak),branches:total(a,t=>t.work),
      projections:total(a,t=>t.projections),tests:total(a,t=>t.tests),
      commandsToLearn:total(all,t=>t.training.actions),
      acquisitionCpuMs:total(all,t=>t.cost.acquireUs)/1000,cpuMs:total(all,t=>t.cost.cpuUs)/1000,
      before:distribution(all.flatMap(t=>t.cost.before)),review:distribution(all.flatMap(t=>t.cost.review)),
      maxRss:max(all,t=>t.cost.rss)};
  }
  return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, , sha,filename]=process.argv;
  assert.match(sha,/^[0-9a-f]{40}$/);
  assert(filename.endsWith('.json.gz')&&!existsSync(filename)&&!existsSync(filename+'.first'));
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  assert.equal(git('rev-parse','HEAD'),sha);
  git('diff','--exit-code',sha,'--','src/gsa/knowledge','scripts/unified/held-observations.mjs',
    'scripts/unified/measurement-world.mjs');
  const archive=evaluate(sha,example=>{
    writeFileSync(filename+'.first',JSON.stringify({sha,example}),{flag:'wx'});
    console.log('first',example.condition,example.result.choices,example.result.credit);
  });
  archive.stats=resultTable(archive);
  writeFileSync(filename,gzipSync(JSON.stringify(archive)),{flag:'wx'});
  for(const [arm,t] of Object.entries(archive.stats))
    console.log(arm,t.byCondition.join('/'),t.won,t.commands,t.peak,t.cut,t.unsafe,t.missed,t.cpuMs);
}
