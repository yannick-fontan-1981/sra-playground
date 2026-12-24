// Second sample with both a geometric and a state-conditional intervention.
// Reuse the original renderer, isolated child, optimum and verification
// routines. Freeze the two cohorts separately, including their exclusions.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync,readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { digest,read,save,sum,evidence } from './harness.mjs';
import { inputs } from './panel.mjs';
import { laws,sample,allowance } from './barrier-world.mjs';
import { registration,verify,identicalPast } from './barrier-assay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const file=fileURLToPath(import.meta.url);
const worker=fileURLToPath(new URL('./barrier-assay.mjs',import.meta.url));
const previous='f9e37663c3e935fccea1efdcbed610088521d775';
const modes=['pairedaccess','probefeature','probecontext','conditionalprobe'];
const prefix=evidence+'U59x-outside';
const key=({index,law,mode})=>[index,law,mode].join('_');

export function plan(anchor,version=inputs()){
  assert.match(anchor,/^[a-f0-9]{40}$/);
  assert.equal(version.source,anchor);
  assert.notEqual(anchor,previous);
  const dev=sample('construction',6);
  const prior=sample(previous,24,dev);
  const worlds=sample(anchor,24,[...dev,...prior]);
  const tasks=worlds.flatMap((_,index)=>laws.flatMap(law=>modes.map(mode=>({index,law,mode}))));
  const template=registration('construction',1,modes);
  const protocol=digest(readFileSync(file,'utf8').replaceAll('\r\n','\n'));
  return {...template,protocol,source:version,anchor,previous,excluded:digest([...dev,...prior]),worlds,tasks};
}

async function run(root,jobs,anchor){
  assert(Number.isSafeInteger(jobs)&&jobs>=1&&jobs<=8);
  const reg=plan(anchor);
  const path=root+'/register.json';
  if(existsSync(path))assert.deepEqual(reg,read(path));
  else save(path,reg);
  await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[worker,'--worker',root,i,jobs],{windowsHide:true,stdio:'inherit'});
    child.once('exit',code=>code===0?resolve():reject(Error('Worker stopped '+code)));
    child.once('error',reject);
  })));
  assert.deepEqual(inputs(),reg.source);
}

export function explanation(r){
  const {decisions,knowledge}=r.unified;
  const k=new Knowledge(knowledge.journal);
  const seen=new Map(),contacts=[];
  let indirect=0,context=0;
  for(const [i,d] of decisions.entries()){
    const q=d.exchange.inference,ref=d.receipt.after;
    assert(!seen.has(ref));
    const observed=d.receipt.subscribers.world?.access;
    if(q?.method==='conditional-access'&&(q.context||q.indirect)){
      assert(!(q.context&&q.indirect));
      assert.equal(q.complete,false);
      const proof={step:i+1,at:q.selected};
      if(q.indirect){
        indirect++;
        const {site,emblem,signal,path}=q.indirect;
        assert(site!==q.selected&&signal.length&&path.length);
        Object.assign(proof,{type:'feature',site,emblem});
      }
      if(q.context){
        context++;
        const {claim,negative,intervention,control,removed,remaining,rest}=q.context;
        const a=seen.get(negative),b=seen.get(intervention);
        assert(a&&b&&a.i<b.i&&b.i<i);
        assert.equal(a.observed.contact,q.selected);
        assert.equal(b.observed.contact,control);
        assert.notEqual(q.selected,control);
        assert(a.observed.claims.some(t=>t.id===claim&&!t.matched));
        assert(k.explain(claim).contradicting.proofs.some(t=>t.valid&&t.source.ref===negative));
        assert.equal(k.meaning(claim).object,removed);
        assert(b.observed.effects.some(([v])=>'material/'+v===removed));
        assert(q.evidence.includes(intervention));
        assert.deepEqual(q.remaining,remaining);
        assert(remaining.length&&rest.length);
        assert(i+q.path.length+rest.length<=allowance);
        Object.assign(proof,{type:'context',negative:a.i+1,after:b.i+1,control,claim});
      }
      if(q.contact){
        assert.equal(observed.contact,q.selected);
        assert(observed.claims.length);
        for(const t of observed.claims){
          const {when}=k.meaning(t.id);
          if(q.indirect)assert.equal(when.feature,q.indirect.emblem);
          if(q.context)assert.equal(when.after,q.context.intervention);
        }
        contacts.push({...proof,matched:observed.claims.some(c=>c.matched)});
      }
    }
    seen.set(ref,{i,observed});
  }
  return {indirect,context,tests:contacts};
}

export function contrast(rows,worlds){
  const byKey=new Map(rows.map(r=>[key(r),r]));
  assert.equal(byKey.size,worlds.length*laws.length*modes.length);
  const detail=worlds.flatMap((_,index)=>laws.map(law=>{
    const trials=modes.map(mode=>byKey.get(key({index,law,mode})));
    const outcomes=trials.map(t=>t.won),[z,a,b,both]=outcomes;
    return {index,law,outcomes,interaction:both-a-b+z,joint:!z&&!a&&!b&&!!both,
      changed:trials[0].path!==trials.at(-1).path};
  }));
  const reports=[...laws,'all'].map(law=>{
    const cases=detail.filter(t=>law==='all'||t.law===law);
    const arms=modes.map((mode,i)=>{
      const cohort=rows.filter(t=>t.mode===mode&&(law==='all'||t.law===law));
      const tests=cohort.flatMap(t=>t.tests);
      const count=field=>sum(cohort,t=>t[field]);
      return {mode,won:count('won'),gestures:count('gestures'),cpuUs:count('cpuUs'),ms:count('ms'),
        optimal:cohort.filter(t=>t.won&&t.optimum===t.gestures).length,
        indirect:count('indirect'),context:count('context'),
        tested:tests.length,confirmed:tests.filter(t=>t.matched).length,
        gamesWithProbe:cohort.filter(t=>t.tests.length).length,
        gains:cases.filter(t=>t.outcomes[i]>t.outcomes[0]).length,
        losses:cases.filter(t=>t.outcomes[i]<t.outcomes[0]).length};
    });
    return {law,arms,interaction:sum(cases,t=>t.interaction),joint:cases.filter(t=>t.joint).length};
  });
  return {detail,reports};
}

function check({reg,results}){
  assert.deepEqual(plan(reg.anchor,reg.source),reg);
  assert.equal(results.length,reg.tasks.length);
  const prior=new Map();
  let matched=0;
  const rows=reg.tasks.map((task,i)=>{
    const record=results[i];
    const row=verify(reg,task,record);
    const k=task.index+'/'+task.mode;
    if(!prior.has(k))prior.set(k,[]);
    for(const t of prior.get(k))matched+=identicalPast(t,record.run);
    prior.get(k).push(record.run);
    const p=explanation(record.run);
    if(!['probecontext','conditionalprobe'].includes(task.mode))assert.equal(p.context,0);
    if(!['probefeature','conditionalprobe'].includes(task.mode))assert.equal(p.indirect,0);
    return {...row,...p};
  });
  return {binding:digest(reg),source:reg.source,matched,modes,...contrast(rows,reg.worlds),rows};
}
if(process.argv[1]===file){
  const [op,root,anchor,n]=process.argv.slice(2);
  if(op==='--run')await run(root,+n,anchor);
  else{
    assert(['--verify','--write'].includes(op));
    const reg=op==='--write'?read(root+'/register.json'):undefined;
    const data=reg?{reg,results:reg.tasks.map(t=>read(root+'/'+key(t)+'.json.gz'))}:read(prefix+'.json.gz');
    const report=check(data);
    if(reg){
      save(prefix+'.json.gz',data);
      save(prefix+'.json',report);
    }
    assert.deepEqual(report,read(prefix+'.json'));
    for(const t of report.reports)console.log(t.law,t.arms.map(g=>[g.won,g.gains,g.losses]),t.interaction,t.joint);
  }
}
