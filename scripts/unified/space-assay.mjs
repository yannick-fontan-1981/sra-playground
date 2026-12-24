// Counterfactual public experiments. The ordinary anonymous worker never
// imports the renderer, transition law, generator or the shortest paths.
import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { surface } from '../hid/public-variant.mjs';
import { play } from '../hid/transfer-run.mjs';
import { digest,read,save,sum,panel,evidence } from './harness.mjs';
import { inputs,environment } from './panel.mjs';
import { verifyIsolation } from './restrict.mjs';
import { packet } from './heritage.mjs';
import { tracePassages } from './passage-audit.mjs';
import { variants,limit,landscapes,universe } from './space-trials.mjs';

const file=fileURLToPath(import.meta.url);
const source=p=>digest(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const taskName=({index,law,mode})=>[index,law,mode].join('-');
const library=()=>packet('isolated',panel[0].code);
const prior=anchor=>anchor==='development'?[]:landscapes('development',6);

export function registration(anchor,n,modes){
  assert(anchor&&n>=1&&n<=64&&new Set(modes).size===modes.length);
  if(anchor==='development')assert(n<=6);
  const worlds=landscapes(anchor,n,prior(anchor));
  const tasks=[];
  for(const [index]of worlds.entries())for(const law of variants)for(const mode of modes)
    tasks.push({index,law,mode});
  return {version:{...inputs(),test:source(file),engine:source('scripts/unified/space-trials.mjs')},
    anchor,limit,worlds,modes,tasks};
}
async function collect(root,reg,t){
  const path=root+'/'+taskName(t)+'.json.gz';
  if(existsSync(path)){
    const q=read(path);
    assert.deepEqual(q.task,t);
    assert.equal(q.reg,digest(reg));
    assert.equal(q.hash,digest(q.run));
    return;
  }
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED='counted-nobanks-'+t.mode;
  const {seed,w}=reg.worlds[t.index];
  const run=await play({code:'external',levels:1},0,[limit],surface(),[],library(),universe(w,t.law),seed);
  verifyIsolation(run.separation,digest(library()));
  assert.equal(run.summary.authority,0);
  const rec={reg:digest(reg),task:t,run,hash:digest(run)};
  save(path,rec);
  console.log(taskName(t),run.state,run.steps.length,run.ended-run.started);
}
async function dispatch(root,anchor,n,jobs,policies){
  const modes=policies.split(',');
  const reg=registration(anchor,n,modes);
  const path=root+'/register.json';
  if(existsSync(path))assert.deepEqual(read(path),reg);
  else save(path,reg);
  assert(Number.isInteger(jobs)&&jobs>0&&jobs<=12);
  await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((resolve,reject)=>{
    const p=spawn(process.execPath,[file,'--worker',root,i,jobs],{stdio:'inherit',windowsHide:true});
    p.on('error',reject);
    p.once('exit',c=>c===0?resolve():reject(Error('Assay failed '+c)));
  })));
  assert.deepEqual(registration(anchor,n,modes),reg);
}
export function verify(reg,t,q){
  assert.equal(q.reg,digest(reg));
  assert.deepEqual(q.task,t);
  assert.equal(q.hash,digest(q.run));
  const {run:r}=q;
  const {w,seed,depths,opening}=reg.worlds[t.index];
  const env=universe(w,t.law);
  verifyIsolation(r.separation,digest(library()));
  assert.equal(r.seed,seed);
  assert.equal(r.summary.authority,0);
  assert.equal(r.summary.actions,r.steps.length);
  assert.deepEqual(r.budgets,[limit]);
  assert(r.steps.length<=limit);
  const {decisions,knowledge,cpu}=r.unified;
  assert(!knowledge.journal.some(x=>x.source?.kind==='distilled'));
  assert.equal(decisions.length,r.steps.length);
  let b=env.send({type:'load'});
  assert.equal(digest(b.frame),opening);
  assert.equal(digest(expose(b)),r.opening);
  for(const [i,s]of r.steps.entries()){
    const d=decisions[i],before=b;
    assert.equal(d.ticket,'solo/'+(i+1));
    assert.equal(d.exchange.seq,i+1);
    assert.equal(d.receipt.seq,d.exchange.seq);
    assert.equal(s.level,1);
    assert.equal(b.state,'NOT_FINISHED');
    b=env.send({type:'action',actionId:s.action});
    assert.equal(s.changed,digest(before.frame)!==digest(b.frame));
    assert.equal(s.after,digest(expose(b)));
    assert.equal(d.receipt.credit,b.state==='WIN');
  }
  assert.equal(b.state,r.state);
  const optimum=depths[variants.indexOf(t.law)];
  const won=Number(r.state==='WIN');
  assert.equal(r.summary.levels,won);
  if(won)assert(r.steps.length>=optimum);
  const a=tracePassages(r);
  return {...t,won,optimum,gestures:r.steps.length,ms:r.ended-r.started,cpuUs:cpu.user+cpu.system,
    path:digest(r.steps),references:a.uses.length,calls:a.calls,audit:a.audit,chart:a.levels[0]??null};
}
export function summarize(reg,results){
  assert.equal(reg.version.engine,source('scripts/unified/space-trials.mjs'));
  assert.deepEqual(landscapes(reg.anchor,reg.worlds.length,prior(reg.anchor)),reg.worlds);
  assert.equal(reg.tasks.length,results.length);
  assert.deepEqual(reg.tasks,reg.worlds.flatMap((_,index)=>variants.flatMap(law=>reg.modes.map(mode=>({index,law,mode})))));
  const rows=reg.tasks.map((t,i)=>verify(reg,t,results[i]));
  let matched=0;
  for(const [i,t]of reg.tasks.entries())for(let j=0;j<i;j++){
    const u=reg.tasks[j];
    if(t.mode!==u.mode||t.index!==u.index)continue;
    const a=results[i].run,b=results[j].run;
    assert.equal(a.opening,b.opening);
    for(let k=0;k<Math.max(a.steps.length,b.steps.length);k++){
      const x=a.steps[k],y=b.steps[k];
      assert(x&&y);
      assert.equal(x.action,y.action);
      matched++;
      if(x.after!==y.after)break;
    }
  }
  const reports=[];
  for(const law of [...variants,'all']){
    const series=rows.filter(t=>law==='all'||t.law===law);
    const arms=reg.modes.map(mode=>{
      const s=series.filter(r=>r.mode===mode);
      const after=series.filter(r=>r.mode===reg.modes.at(-1));
      const gains=[],losses=[];
      for(const [i,q]of s.entries()){
        const target=after[i];
        assert.deepEqual([target.index,target.law],[q.index,q.law]);
        if(target.won>q.won)gains.push([q.index,q.law]);
        if(target.won<q.won)losses.push([q.index,q.law]);
      }
      return {mode,n:s.length,won:sum(s,r=>r.won),gestures:sum(s,r=>r.gestures),
        shortest:s.filter(x=>x.won&&x.gestures===x.optimum).length,
        matchedEnds:sum(s,r=>r.chart?.verifiedSuffix??0),gains,losses,
        ms:sum(s,r=>r.ms),cpuUs:sum(s,r=>r.cpuUs)};
    });
    reports.push({law,arms});
  }
  return {source:reg.version,anchor:reg.anchor,reg:digest(reg),reports,matched,rows};
}

if(process.argv[1]===file){
  const [mode,root,a,b,c,d]=process.argv.slice(2);
  if(mode==='--worker'){
    const reg=read(root+'/register.json');
    for(const [i,t]of reg.tasks.entries())if(i%(+b)===+a)await collect(root,reg,t);
  }else if(mode==='--run')await dispatch(root,a,+b,+c,d);
  else{
    assert(mode==='--write'||mode==='--verify'||mode==='--dev');
    const label=evidence+(a??root);
    const raw=mode==='--verify'?undefined:read(root+'/register.json');
    const {reg,results}=raw?{reg:raw,results:raw.tasks.map(t=>read(root+'/'+taskName(t)+'.json.gz'))}:
      read(label+'.json.gz');
    const report=summarize(reg,results);
    if(mode==='--write'){
      save(label+'.json.gz',{reg,results});
      save(label+'.json',report);
    }
    if(mode!=='--dev')assert.deepEqual(read(label+'.json'),report);
    for(const s of report.reports)console.log(s.law,s.arms.map(t=>[t.mode,t.won,t.n,t.gestures]));
    console.log(report.matched);
  }
}
