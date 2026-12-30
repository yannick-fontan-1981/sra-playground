// The exam question is fixed from the solved development cohort only.
// A change of the prevailing proposal is not itself a new capability.
// Never send this discovery ledger, its frequency ordering, or a chosen
// action to an independent replacement. Removal is at the catalogue.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {admitted} from './observed-repertoire.mjs';
import {successes} from './admitted-games.mjs';
import {subset} from './condition-admissions.mjs';

const source='docs/unified/evidence/U599p-development.json.gz';
export function leading(decisions){
  const family=new Map();
  let eligible=0;
  for(const [i,d]of decisions.entries()){
    const q=d.modeling?.question;
    if(!q?.relation)continue;
    const name=q.relation.toLowerCase();
    assert(/^[a-z]+$/.test(name));
    eligible++;
    if(!family.has(name))family.set(name,{name,first:i,steps:0});
    family.get(name).steps++;
  }
  const ordered=[...family.values()].sort((a,b)=>b.steps-a.steps||a.first-b.first);
  const [owner]=ordered;
  assert(owner&&eligible);
  return {owner:owner.name,first:owner.first,frequency:owner.steps,eligible,
    distinct:ordered.length,ordered};
}
export function protocol(input){
  const data=admitted(input),trial=read(source);
  const prior=trial.summaries.at(-1);
  assert.equal(data.manifest.source,trial.source);
  assert.equal(data.manifest.policy,prior.policy);
  const learning=new Set(subset('development'));
  const tasks=data.rows.map(t=>{
    assert.equal(t.hash,prior.results.find(x=>x.code===t.code).hash);
    const r=read(join(input,t.code+'.json.gz')).receipt;
    assert.equal(digest(r.steps),t.hash);
    assert.equal(r.unified.decisions.length,t.steps.length);
    return {code:t.code,part:learning.has(t.code)?'development':'confirmation',
      levels:t.levels,hash:t.hash,...leading(r.unified.decisions)};
  }).sort((a,b)=>a.code.localeCompare(b.code));
  const support=new Map();
  for(const t of tasks)support.set(t.owner,(support.get(t.owner)??0)+1);
  return {scope:'Already solved admissions. No new native win or independent score.',
    source:trial.source,policy:prior.policy,fingerprint:data.manifest.fingerprint,
    total:tasks.length,levels:sum(tasks,t=>t.levels),decisions:sum(tasks,t=>t.eligible),
    leading:sum(tasks,t=>t.frequency),unique:tasks.filter(t=>t.distinct===1).length,
    owners:support.size,recurring:[...support.values()].filter(n=>n>=2).length,tasks};
}

export function blocks(plan,part,base){
  assert(['development','confirmation'].includes(part));
  assert(/^counted-factored[a-z]+$/.test(base)&&!base.includes('without'));
  assert.deepEqual(plan.tasks.map(t=>t.code).sort(),successes);
  const list=plan.tasks.filter(t=>t.part===part);
  assert.deepEqual(list.map(t=>t.code).sort(),subset(part).sort());
  const groups=new Map();
  for(const t of list){
    assert(/^[a-z]+$/.test(t.owner));
    const policy=base+'withoutnomination'+t.owner;
    if(!groups.has(policy))groups.set(policy,[]);
    groups.get(policy).push(t.code);
  }
  return [...groups].sort((a,b)=>b[1].length-a[1].length);
}

export async function run(plan,part,base,root,workers){
  assert(!process.env.HID_VIEW);
  assert(Number.isSafeInteger(workers)&&workers>=1&&workers<=6);
  const source=name=>pathToFileURL(join(process.cwd(),'scripts/unified/'+name+'.mjs')).href;
  const {execute}=await import(source('panel'));
  const {validate}=await import(source('replay'));
  const folder=join(root,part);
  const queue=blocks(plan,part,base);
  // Serialize the largest groups. Independent smaller groups can fill
  // the same worker allocation, without opening any other population.
  const processGroup=async([policy,codes],k)=>{
    const {rows}=await execute(folder,policy,'native',codes,k);
    const receipt=await validate(rows);
    save(join(folder,'native',policy,'checked.json.gz'),receipt);
    return receipt.steps;
  };
  const steps=[];
  while(queue.length&&queue[0][1].length>=workers)steps.push(await processGroup(queue.shift(),workers));
  const next=async()=>{
    while(queue.length)steps.push(await processGroup(queue.shift(),1));
  };
  await Promise.all(Array.from({length:workers},next));
  console.log('verified',part,steps.length,sum(steps));
}

const comparable=t=>digest([t.code,t.levels,t.view,t.opening,t.seed,t.memoryDigest]);
const local=step=>({level:step.level,action:step.action,point:step.point});
export function summarizeLoss(rows){
  const kept=rows.filter(t=>t.to===t.levels);
  return {total:rows.length,levels:sum(rows,t=>t.levels),finished:kept.length,
    won:sum(rows,t=>t.to),lost:sum(rows,t=>t.levels-t.to),
    divergent:rows.filter(t=>t.first).length,
    fullReplacement:kept.filter(t=>t.exposed===0&&t.executed>0).length,
    exposed:sum(rows,t=>t.exposed),commands:sum(rows,t=>t.commands),
    previously:sum(rows,t=>t.previously),cpuUs:sum(rows,t=>t.cpuUs),
    undo:sum(rows,t=>t.undo),reset:sum(rows,t=>t.reset)};
}
export function assess(plan,part,base,root,control){
  const src=read(join(control,'panel.json.gz'));
  assert.equal(src.manifest.policy,base);
  assert.deepEqual(src.rows.map(t=>t.code).sort(),successes);
  const prior=collect(control);
  const records=[],checks=[];
  for(const [policy,list] of blocks(plan,part,base)){
    const folder=join(root,part,'native',policy);
    const v=read(join(folder,'panel.json.gz'));
    assert.deepEqual(v.rows.map(t=>t.code).sort(),list.slice().sort());
    const a=collect(folder);
    assert.equal(a.manifest.policy,policy);
    assert.equal(a.manifest.view,'native');
    for(const k of ['source','fingerprint'])assert.equal(a.manifest[k],prior.manifest[k]);
    checks.push({policy,proof:a.proof});
    for(const t of a.rows){
      const before=prior.rows.find(x=>x.code===t.code),task=plan.tasks.find(x=>x.code===t.code);
      assert.equal(comparable(t),comparable(before));
      assert.equal(before.won,before.levels);
      assert.equal(t.hash,digest(t.steps));
      const same=(x,y)=>digest(local(x))===digest(local(y));
      let i=0;
      const n=Math.min(before.steps.length,t.steps.length);
      while(i<n&&same(before.steps[i],t.steps[i])){
        assert.equal(digest(before.steps[i]),digest(t.steps[i]));i++;
      }
      const first=i===n&&before.steps.length===t.steps.length?null:i+1;
      const relation=x=>x?.relation?.toLowerCase();
      const change=first&&{old:relation(before.intents[i]),now:relation(t.intents[i]),
        prior:before.steps[i]&&local(before.steps[i]),actual:t.steps[i]&&local(t.steps[i])};
      const selected=t.intents.filter(x=>x.relation);
      const exposed=selected.filter(x=>relation(x)===task.owner).length;
      const executed=before.intents.filter(x=>relation(x)===task.owner).length;
      const recipients=[...new Set(selected.map(relation))].sort();
      const hosts=key=>t.steps.filter(x=>x.action===key).length;
      records.push({code:t.code,levels:t.levels,owner:task.owner,executed,exposed,recipients,
        first,change,to:t.won,previously:before.steps.length,commands:t.steps.length,cpuUs:t.cpuUs,
        undo:hosts('undo'),reset:hosts('reset'),hash:t.hash,baseline:before.hash,input:comparable(t)});
    }
  }
  assert.deepEqual(records.map(t=>t.code).sort(),subset(part).sort());
  return {scope:plan.scope,source:prior.manifest.source,policy:base,part,roster:digest(plan),
    prior:prior.proof,checks,summary:summarizeLoss(records),records};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,input,...args]=process.argv.slice(2);
  if(mode==='freeze'){
    const plan=protocol(input);save(args[0],plan);
    const {tasks,...report}=plan;console.log(report);
  }else{
    const [part,base,root,extra,target]=args;
    const plan=read(input);
    if(mode==='run')await run(plan,part,base,root,Number(extra));
    else{
      assert.equal(mode,'audit');
      const result=assess(plan,part,base,root,extra);save(target,result);console.log(result.summary);
    }
  }
}
