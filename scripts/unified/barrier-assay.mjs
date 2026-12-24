// Blind, paired evaluation. Only play's child process decides. Every task
// starts a fresh pilot with an empty library and no previous task's data.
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
import { accessHistory } from './access-audit.mjs';
import { laws,allowance,sample,scene } from './barrier-world.mjs';

const file=fileURLToPath(import.meta.url);
const source=p=>digest(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const library=()=>packet('isolated',panel[0].code);
const expose=({frame,state,level,levelsCompleted,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const name=({index,law,mode})=>[index,law,mode].join('_');
export const standard=['alternateframes','nomapnorules','noaccesslogic',
  'noconsequence','noabduction','analogicalaccess'];
const construction='construction';
export function cohort(anchor,n){
  if(anchor===construction){
    assert(n<=6);
    return sample(anchor,n);
  }
  assert.match(anchor,/^[a-f0-9]{40}$/);
  return sample(anchor,n,sample(construction,6));
}
export function registration(anchor,n,modes=standard){
  assert(modes.length&&modes.every(t=>/^[a-z]+$/.test(t))&&new Set(modes).size===modes.length);
  if(anchor!==construction){
    assert.equal(n,24);
    assert.deepEqual(modes,standard);
  }
  const worlds=cohort(anchor,n);
  const tasks=worlds.flatMap((_,index)=>laws.flatMap(law=>modes.map(mode=>({index,law,mode}))));
  return {source:inputs(),environment:source('scripts/unified/barrier-world.mjs'),assay:source(file),
    anchor,worlds,tasks,modes,limit:allowance,bank:digest(library())};
}

async function collect(root,reg,task){
  const destination=root+'/'+name(task)+'.json.gz';
  if(existsSync(destination)){
    const record=read(destination);
    assert.equal(record.binding,digest(reg));
    assert.deepEqual(record.task,task);
    assert.equal(digest(record.run),record.hash);
    return;
  }
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED='counted-nobanks-'+task.mode;
  const {seed,w}=reg.worlds[task.index];
  const run=await play({code:'external',levels:1},0,[allowance],surface(),[],library(),scene(w,task.law),seed);
  verifyIsolation(run.separation,reg.bank);
  assert.equal(run.summary.authority,0);
  save(destination,{task,run,binding:digest(reg),hash:digest(run)});
  console.log(name(task),run.state,run.steps.length,run.ended-run.started);
}
async function launch(root,anchor,n,jobs,modes){
  assert(Number.isSafeInteger(jobs)&&jobs>=1&&jobs<=8);
  const reg=registration(anchor,n,modes);
  if(anchor!==construction)assert.equal(reg.source.source,anchor);
  const manifest=root+'/register.json';
  if(existsSync(manifest))assert.deepEqual(read(manifest),reg);
  else save(manifest,reg);
  await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[file,'--worker',root,i,jobs],{windowsHide:true,stdio:'inherit'});
    child.once('exit',code=>code===0?resolve():reject(Error('Worker failed '+code)));
    child.once('error',reject);
  })));
  assert.deepEqual(registration(anchor,n,modes),reg);
}

function priorActionAllowed(board,step){
  return board.availableActionIds.includes(step.action)&&Object.keys(step.point??{}).length===0;
}

export function verify(reg,task,record){
  assert.deepEqual(task,record.task);
  assert.equal(record.binding,digest(reg));
  const r=record.run;
  assert.equal(record.hash,digest(r));
  const {seed,depths,w,opening}=reg.worlds[task.index];
  assert.deepEqual([r.seed,r.budgets,r.summary.authority,r.summary.actions],[seed,[allowance],0,r.steps.length]);
  verifyIsolation(r.separation,reg.bank);
  const {decisions,knowledge,cpu}=r.unified;
  assert(!knowledge.journal.some(t=>t.source?.kind==='distilled'));
  assert.equal(decisions.length,r.steps.length);
  assert(r.steps.length<=allowance);
  const env=scene(w,task.law);
  let b=env.send({type:'load'});
  assert.equal(digest(b.frame),opening);
  assert.equal(digest(expose(b)),r.opening);
  for(const [i,s]of r.steps.entries()){
    assert(priorActionAllowed(b,s));
    const prior=b,d=decisions[i];
    assert.equal(d.ticket,'solo/'+(i+1));
    assert.equal(d.exchange.seq,i+1);
    assert.equal(d.receipt.seq,d.exchange.seq);
    assert.equal(s.level,1);
    assert.equal(prior.state,'NOT_FINISHED');
    b=env.send({type:'action',actionId:s.action});
    assert.equal(s.after,digest(expose(b)));
    assert.equal(s.changed,digest(prior.frame)!==digest(b.frame));
    assert.equal(d.receipt.credit,b.state==='WIN');
  }
  assert.equal(b.state,r.state);
  const won=Number(b.state==='WIN'),optimum=depths[laws.indexOf(task.law)];
  assert.equal(won,r.summary.levels);
  if(won)assert(r.steps.length>=optimum);
  const history=accessHistory(r);
  const level=history.levels[0];
  return {...task,won,optimum,gestures:r.steps.length,cpuUs:cpu.user+cpu.system,ms:r.ended-r.started,
    contacts:level?.contact??0,confirmed:level?.confirmed??0,rejected:level?.rejected??0,
    proposals:level?.proposals??0,forecast:level?.finalForecast??0,calls:level?.calls??{},
    audit:history.audit,path:digest(r.steps)};
}

export function identicalPast(a,b){
  assert.equal(a.opening,b.opening);
  let matches=0;
  for(let k=0;k<Math.max(a.steps.length,b.steps.length);k++){
    const x=a.steps[k],y=b.steps[k];
    assert(x&&y);
    assert.equal(x.action,y.action);
    assert.deepEqual(x.point,y.point);
    matches++;
    if(x.after!==y.after)break;
  }
  return matches;
}

function totals(rows,modes){
  return modes.map(mode=>{
    const list=rows.filter(t=>t.mode===mode);
    const complete=rows.filter(t=>t.mode===modes.at(-1));
    assert.equal(list.length,complete.length);
    const wins=[],losses=[];
    let changed=0;
    for(const [i,t]of list.entries()){
      const b=complete[i],task=[t.index,t.law];
      assert.deepEqual([b.index,b.law],task);
      if(t.won<b.won)wins.push(task);
      if(t.won>b.won)losses.push(task);
      if(t.path!==b.path)changed++;
    }
    const fields=['won','gestures','contacts','confirmed','rejected','proposals','forecast','ms','cpuUs'];
    return {mode,trials:list.length,...Object.fromEntries(fields.map(k=>[k,sum(list,t=>t[k])])),
      optimal:list.filter(t=>t.won&&t.gestures===t.optimum).length,
      changed,wins,losses,engaged:list.filter(t=>t.proposals>0).length};
  });
}
export function summarize({reg,results}){
  assert.equal(reg.assay,source(file));
  assert.equal(reg.environment,source('scripts/unified/barrier-world.mjs'));
  assert.equal(reg.bank,digest(library()));
  assert.equal(reg.limit,allowance);
  if(reg.anchor!==construction){
    assert.equal(reg.worlds.length,24);
    assert.equal(reg.source.source,reg.anchor);
    assert.deepEqual(reg.modes,standard);
  }
  const worlds=cohort(reg.anchor,reg.worlds.length);
  assert.deepEqual(worlds,reg.worlds);
  const {modes,tasks}=reg;
  assert.deepEqual(tasks,worlds.flatMap((_,index)=>laws.flatMap(law=>modes.map(mode=>({index,law,mode})))));
  assert.equal(results.length,tasks.length);
  const rows=tasks.map((task,i)=>verify(reg,task,results[i]));
  let matched=0;
  const prior=new Map();
  for(const {task:{index,mode},run}of results){
    const k=index+'/'+mode;
    if(!prior.has(k))prior.set(k,[]);
    for(const earlier of prior.get(k))matched+=identicalPast(run,earlier);
    prior.get(k).push(run);
  }
  const reports=[...laws,'all'].map(law=>{
    const cases=rows.filter(t=>t.law===law||law==='all');
    return {law,arms:totals(cases,modes)};
  });
  const layout=worlds.map((_,i)=>modes.map(m=>sum(rows.filter(t=>t.index===i&&t.mode===m),t=>t.won)));
  const result={source:reg.source,anchor:reg.anchor,binding:digest(reg),matched,layout,reports,rows};
  if(standard.every(k=>modes.includes(k))){
    const effects=worlds.flatMap((_,index)=>laws.map(law=>{
      const outcomes=standard.slice(2).map(mode=>rows.find(t=>t.index===index&&t.mode===mode&&t.law===law).won);
      const [base,a,b,both]=outcomes;
      return {index,law,outcomes,interaction:both-a-b+base,joint:!base&&!a&&!b&&!!both};
    }));
    result.effects={order:standard.slice(2),interaction:sum(effects,t=>t.interaction),
      joint:effects.filter(t=>t.joint).length,details:effects};
  }
  return result;
}

if(process.argv[1]===file){
  const [op,root,a,b,c,d]=process.argv.slice(2);
  if(op==='--worker'){
    const reg=read(root+'/register.json');
    assert.deepEqual(reg.source,inputs());
    for(const [i,t]of reg.tasks.entries())if(i%(+b)===+a)await collect(root,reg,t);
  }else if(op==='--run')await launch(root,a,+b,+c,d?.split(','));
  else{
    assert(['--write','--verify','--dev'].includes(op));
    const label=evidence+(a??root);
    const reg=op==='--verify'?undefined:read(root+'/register.json');
    const data=reg?{reg,results:reg.tasks.map(t=>read(root+'/'+name(t)+'.json.gz'))}:read(label+'.json.gz');
    const report=summarize(data);
    if(op==='--write'){
      save(label+'.json.gz',data);
      save(label+'.json',report);
    }
    if(op!=='--dev')assert.deepEqual(read(label+'.json'),report);
    for(const q of report.reports)console.log(q.law,q.arms.map(t=>[t.mode,t.won,t.gestures]));
    console.log(report.matched,report.effects?.interaction,report.effects?.joint);
  }
}
