// Evaluation of independently generated tasks in a separate, frozen cohort.
// The only child is the usual anonymous pilot. The task factory, names,
// hidden law, generator, search depths and seeds stay in this parent.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync,readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { play } from '../hid/transfer-run.mjs';
import { surface } from '../hid/public-variant.mjs';
import { catalogue,experiment,laws,horizon } from './new-surfaces.mjs';
import { inputs,environment } from './panel.mjs';
import { bankKeys,verifyIsolation } from './restrict.mjs';
import { packet } from './heritage.mjs';
import { digest,evidence,panel,read,save,sum } from './harness.mjs';
import { projectEpisodes } from '../../src/gsa/episode-memory.mjs';

const file=fileURLToPath(import.meta.url);
const data=evidence+'U59a-experiences.json';
const order=['nobanks','firsthand'];
const named=({layout,law,arm})=>[layout,law,arm].join('-');
const source=f=>digest(readFileSync(f,'utf8').replaceAll('\r\n','\n'));
function library(arm){
  const empty=packet('isolated',panel[0].code);
  if(arm==='nobanks')return empty;
  assert.equal(arm,'firsthand');
  const ledger=read(data);
  assert.equal(ledger.source.policy,'counted-nobanks-recording');
  const episodes=[];
  const families=new Map();
  for(const {events,fold}of ledger.powers){
    if(!families.has(fold))families.set(fold,families.size+1);
    episodes.push(...projectEpisodes(events,families.get(fold),episodes.length));
  }
  assert.equal(episodes.length,ledger.counts['advance-together']);
  return {...empty,[bankKeys.episodes]:episodes};
}
export function manifest(anchor,n,preset='coupledtrace',withMemory=false){
  assert(n>=1&&n<=100&&Number.isInteger(n)&&anchor);
  const set=catalogue(anchor,n);
  if(anchor!=='development'){
    const dev=catalogue('development',4);
    for(const r of set)assert(!dev.some(t=>r.layout===t.layout||r.shape===t.shape));
  }
  const assays=[];
  for(const [layout]of set.entries())for(const law of laws)for(const arm of order)
    assays.push({layout,law,arm});
  const version={...inputs(),experiment:source('scripts/unified/new-surfaces.mjs'),parent:source(file)};
  const projection=withMemory?read(evidence+'U59k-movement.json'):null;
  if(projection&&anchor!=='development'){
    const prior=read(evidence+'U59d-outside.json.gz').reg.set;
    for(const r of set)assert(!prior.some(t=>r.layout===t.layout||r.shape===t.shape));
  }
  return {version,anchor,set,horizon,preset,assays,...(projection?{
    memory:digest(projection),examples:projection.examples}:{})};
}
const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});

async function collect(reg,root,t){
  const binding=digest(reg);
  const name=named(t),path=root+'/'+name+'.json.gz';
  if(existsSync(path)){
    const record=read(path);
    assert.equal(record.binding,binding);
    assert.equal(record.hash,digest(record.run));
    assert.deepEqual(record.case,t);
    return;
  }
  const {layout,arm,law}=t;
  const {world,seed}=reg.set[layout];
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED='counted-'+arm+'-'+reg.preset;
  const priors=library(arm);
  const run=await play({code:'external',levels:1},0,[horizon],surface(),reg.examples??[],priors,
    experiment(world,law),seed);
  assert.equal(run.summary.authority,0);
  verifyIsolation(run.separation,digest(priors));
  save(path,{binding,case:t,hash:digest(run),run});
  console.log(name,run.state,run.steps.length,run.ended-run.started);
}

async function dispatch(root,anchor,n,jobs,preset,withMemory){
  const reg=manifest(anchor,n,preset,withMemory);
  const path=root+'/register.json';
  if(existsSync(path))assert.deepEqual(read(path),reg);
  else save(path,reg);
  assert(Number.isInteger(jobs)&&jobs>0&&jobs<=10);
  await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((resolve,reject)=>{
    const proc=spawn(process.execPath,[file,'--worker',root,i,jobs],{stdio:'inherit',windowsHide:true});
    proc.once('error',reject);
    proc.once('exit',s=>s===0?resolve():reject(Error('Worker '+i+' exited '+s)));
  })));
  assert.deepEqual(manifest(anchor,n,preset,withMemory),reg);
}

export function verify(reg,packet,trial){
  assert.deepEqual(packet.case,trial);
  const {layout,arm,law}=trial;
  const {world,seed,opening}=reg.set[layout];
  const run=packet.run;
  assert.equal(packet.hash,digest(run));
  assert.equal(packet.binding,digest(reg));
  assert.equal(run.seed,seed);
  assert.equal(run.summary.authority,0);
  assert.deepEqual(run.budgets,[horizon]);
  assert(run.steps.length<=horizon);
  verifyIsolation(run.separation,digest(library(arm)));
  const engine=experiment(world,law);
  let b=engine.send({type:'load'});
  assert.equal(digest(b.frame),opening);
  assert.equal(digest(expose(b)),run.opening);
  const {decisions,cpu,knowledge}=run.unified;
  assert.equal(decisions.length,run.steps.length);
  assert.equal(run.summary.actions,run.steps.length);
  assert.equal(knowledge.journal.filter(q=>q.source?.kind==='distilled').length,0);
  for(const [i,s]of run.steps.entries()){
    const d=decisions[i];
    assert.equal(d.ticket,'solo/'+(i+1));
    assert.equal(d.exchange.seq,i+1);
    assert.equal(d.receipt.seq,d.exchange.seq);
    assert.equal(s.level,1);
    assert.equal(b.state,'NOT_FINISHED');
    const prev=b;
    b=engine.send({type:'action',actionId:s.action});
    assert.equal(s.changed,digest(b.frame)!==digest(prev.frame));
    assert.equal(s.after,digest(expose(b)));
    assert.equal(d.receipt.credit,b.state==='WIN');
  }
  assert.equal(b.state,run.state);
  assert.equal(b.levelsCompleted,run.summary.levels);
  const exposure=decisions.findIndex(d=>d.strategy.endsWith('push-test'));
  const projections=decisions.filter(d=>d.analogy?.effect==='push');
  const trials=projections.filter(d=>d.analogy.distance===1);
  if(arm==='nobanks')assert(!projections.length);
  const shortest=world.lengths[laws.indexOf(law)];
  if(b.levelsCompleted)assert(run.steps.length>=shortest);
  return {...trial,won:b.levelsCompleted,shortest,length:run.steps.length,path:digest(run.steps),
    first:decisions[0]?.strategy??null,projections:projections.length,tests:trials.length,
    optimal:Number(run.steps.length===shortest&&b.levelsCompleted===1),
    forecastBeforeContact:Number(exposure>=0&&decisions.slice(0,exposure+1).some(d=>d.analogy?.effect==='push')),
    mistaken:decisions.filter(d=>d.outcome==='refuted').length,
    confirmed:trials.filter(d=>d.outcome==='confirmed'||d.outcome==='credit').length,
    refuted:trials.filter(d=>d.outcome==='refuted').length,
    ms:run.ended-run.started,cpuUs:cpu.user+cpu.system};
}

const total=(rows,k)=>sum(rows,r=>r[k]);
export function analysis(reg,packets){
  const {assays,set,anchor}=reg;
  if(reg.memory){
    const bank=read(evidence+'U59k-movement.json');
    assert.equal(reg.memory,digest(bank));
    assert.deepEqual(reg.examples,bank.examples);
  }
  assert.equal(packets.length,assays.length);
  assert.deepEqual(set,catalogue(anchor,set.length));
  const rows=assays.map((t,i)=>verify(reg,packets[i],t));
  const reports=[];
  for(const law of [...laws,'all']){
    const group=rows.filter(r=>law==='all'||law===r.law);
    const arms=order.map(arm=>{
      const matches=group.filter(t=>t.arm===arm);
      const totals=Object.fromEntries(['won','length','optimal','forecastBeforeContact','projections','tests','confirmed','refuted','mistaken','ms','cpuUs']
        .map(k=>[k,total(matches,k)]));
      return {arm,n:matches.length,...totals};
    });
    const gains=[],losses=[];
    let changed=0;
    for(const a of group.filter(x=>x.arm==='nobanks')){
      const b=group.find(x=>x.arm==='firsthand'&&x.layout===a.layout&&x.law===a.law);
      if(b.won>a.won)gains.push([a.layout,a.law]);
      if(b.won<a.won)losses.push([a.layout,a.law]);
      if(b.path!==a.path)changed++;
    }
    reports.push({law,arms,gains,losses,changed});
  }
  // Require identical responses while an observation history is identical.
  let matched=0;
  for(const [i,t]of assays.entries())for(let j=0;j<i;j++){
    const u=assays[j];
    if(u.layout!==t.layout||t.arm!==u.arm)continue;
    const a=packets[i].run.steps,b=packets[j].run.steps;
    for(let k=0;k<Math.max(a.length,b.length);k++){
      assert(a[k]&&b[k]);
      assert.equal(a[k].action,b[k].action);
      matched++;
      if(a[k].after!==b[k].after)break;
    }
  }
  const effects=order.map(arm=>{
    const series=laws.map(law=>reports.find(t=>t.law===law).arms.find(t=>t.arm===arm));
    return {arm,interaction:series[3].won-series[2].won-series[1].won+series[0].won};
  });
  return {source:reg.version,anchor,binding:digest(reg),reports,effects,matched,rows};
}
if(process.argv[1]===file){
  const [mode,root,a,b,c,d,condition]=process.argv.slice(2);
  if(mode==='--worker'){
    const reg=read(root+'/register.json');
    for(const [i,t]of reg.assays.entries())if(i%(+b)===+a)await collect(reg,root,t);
  }else if(mode==='--run')await dispatch(root,a,+b,+c,d,condition==='trained');
  else if(mode==='--smoke'){
    const reg=manifest('development',4);
    await collect(reg,root,reg.assays[0]);
    const r=read(root+'/'+named(reg.assays[0])+'.json.gz');
    console.log(verify(reg,r,reg.assays[0]));
  }else{
    assert(mode==='--write'||mode==='--verify');
    const label=evidence+(mode==='--write'?a:root);
    const raw=mode==='--write'?read(root+'/register.json'):null;
    const {reg,packets}=raw?{reg:raw,packets:raw.assays.map(t=>read(root+'/'+named(t)+'.json.gz'))}:
      read(label+'.json.gz');
    const out=analysis(reg,packets);
    if(raw){
      save(label+'.json.gz',{reg,packets});
      save(label+'.json',out);
    }
    assert.deepEqual(read(label+'.json'),out);
    for(const r of out.reports)console.log(r.law,r.arms.map(a=>[a.won,a.n,a.length]),r.changed,r.gains.length,r.losses.length);
    console.log(out.matched);
  }
}
