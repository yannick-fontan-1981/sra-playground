// Prespecified transfer test for U717. Keep the schedule, true period
// and graph identity strictly on the examiner side.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save} from './indicator-transfer.mjs';
import {exercise} from './history-study.mjs';
import {fingerprint} from './indicator-study.mjs';
import {options} from './history-revision.mjs';
import {pair} from './history-metrics.mjs';
import {stable,timings} from './history-choice.mjs';
import {reserve,schedule,lanes,duration} from './history-reserve.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const names=Object.keys(options).filter(n=>n!=='noInertia');
const sum=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);
const source='7800ae10f09873964809fb9c570a75c052a0a100';
function head(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  assert.equal(git('diff','--name-only',source,'HEAD','--','src/gsa',
    'scripts/unified/history-study.mjs','scripts/unified/history-world.mjs','scripts/unified/history-revision.mjs'),'');
  return git('rev-parse','HEAD');
}

export function rate(world,caseRow,lane,arm,detail=false){
  const {law,kind}=caseRow,alphabet=law.split('/');
  const trial=exercise(world.m,alphabet,duration(world.d,lane),options[arm],true);
  const {log,...base}=trial;
  let motion=0,made=0,valid=0,claims=0,right=0,future=0,fruitful=0,opportunity=0,trigger=0;
  const periods=new Set();
  for(const {before:b,after:a}of log){
    if(!b.command)continue;
    const p=b.application,s=p.selected?.scope;
    const h=a.reply.history;
    if(h?.revision?.status==='reopened')trigger=b.at;
    if(s?.mode==='recurrent'){
      periods.add(s.period);
      const truth=alphabet[motion%alphabet.length];
      const covers=p.selected.live.some(t=>t.join('')===truth);
      if(covers)valid++;
      made++;
      if(h?.effect!=null&&p.prediction!=null){
        claims++;
        if(h.effect===p.prediction)right++;
      }
      if(h?.effect){
        future++;
        if(p.prediction===1&&covers)fruitful++;
      }
    }
    if(h?.effect){
      if(motion>=alphabet.length)opportunity++;
      motion++;
    }
  }
  if(trial.credit)assert(trial.commands.length>=Array.from({length:world.d},
    (_,i)=>alphabet[i%alphabet.length].length).reduce((x,y)=>x+y,0));
  const actual=kind==='shift'?null:alphabet.length;
  return {...base,trigger,motion,opportunity,periods:[...periods],hit:actual!=null&&periods.has(actual),
    made,valid,claims,right,future,fruitful,...detail&&{log}};
}

function evaluate(w){
  const rows=[];
  for(const lane of lanes)for(const row of schedule(w.d)){
    const i=rows.length%names.length,arms={};
    for(const n of [...names.slice(i),...names.slice(0,i)])arms[n]=rate(w,row,lane,n);
    rows.push({...row,lane,arms});
  }
  return {id:w.id,rows};
}

export function review(bundle){
  const {worlds,seed,results}=bundle;
  assert.deepEqual(worlds,reserve(seed));
  assert.equal(results.length,worlds.length);
  assert.equal(new Set(worlds.map(t=>t.signature)).size,worlds.length);
  let n=0,steps=0,peak=0,cuts=0;
  const flat=[];
  for(const [i,w]of worlds.entries()){
    const {rows,id}=results[i];
    assert.equal(id,w.id);
    assert.deepEqual(rows.map(({lane,kind,law})=>[lane,kind,law]),
      lanes.flatMap(l=>schedule(w.d).map(row=>[l,row.kind,row.law])));
    for(const r of rows){
      assert.deepEqual(Object.keys(r.arms).sort(),names.slice().sort());
      for(const k of ['credit','commands','spent','roles','made','valid','claims','right','periods'])
        assert.deepEqual(r.arms.full[k],r.arms.direct[k]);
      for(const t of Object.values(r.arms)){
        assert(t.peak<=32&&t.budget===duration(w.d,r.lane)&&t.commands.length<=t.budget);
        assert(t.valid<=t.made&&t.right<=t.claims&&t.fruitful<=t.future);
        n++;steps+=t.commands.length;peak=Math.max(peak,t.peak);cuts+=t.cuts;
      }
      flat.push({...r,id,signature:w.signature,family:w.family});
    }
  }
  const groups={all:flat,novel:flat.filter(t=>t.kind!=='known'&&t.kind!=='exposed')};
  for(const field of ['kind','family','lane'])for(const [k,v]of Map.groupBy(flat,t=>t[field]))groups[k]=v;
  const scores={},times={};
  for(const [k,a]of Object.entries(groups)){
    scores[k]=names.map(name=>{
      const r=a.map(t=>t.arms[name]);
      const f=g=>sum(r,g);
      return {...pair(a,name,'previous'),probes:f(t=>t.spent.probes),
        changedScope:f(t=>t.trigger>0),activated:f(t=>t.periods.length>0),hit:f(t=>t.hit),
        opportunity:f(t=>t.opportunity>0),made:f(t=>t.made),valid:f(t=>t.valid),
        claims:f(t=>t.claims),right:f(t=>t.right),future:f(t=>t.future),fruitful:f(t=>t.fruitful)};
    });
  }
  for(const name of names)times[name]=timings(flat.map(t=>t.arms[name]));
  return {n,steps,peak,cuts,scores,times};
}

function lock(dir,seed=randomBytes(16).toString('hex')){
  const sha=head();
  mkdirSync(dir);
  save(dir+'/inputs.json',{sha,seed,source,methods:fingerprint(options)});
  save(dir+'/draw.json.gz',{sha,seed,worlds:reserve(seed)});
}
function worker(dir,i,n){
  const b=read(dir+'/draw.json.gz');
  assert.equal(b.sha,head());
  assert(Number.isInteger(i)&&Number.isInteger(n)&&i>=0&&i<n);
  for(const [j,w]of b.worlds.entries())if(j%n===i){
    const part=evaluate(w);
    save(dir+'/part-'+j+'.json.gz',part);
    console.log(j,part.rows.length);
  }
}
function collect(dir,name){
  const data=read(dir+'/draw.json.gz');
  assert.equal(data.sha,head());
  const results=data.worlds.map((_,i)=>read(dir+'/part-'+i+'.json.gz'));
  const bundle={...data,results};
  const report=review(bundle);
  save(name,{...bundle,report});
  console.log(report.n,report.steps,report.peak,report.cuts);
}

export function trace(bundle,id,lane,law,arm){
  const i=bundle.worlds.findIndex(t=>t.id===id);
  const r=bundle.results[i].rows.find(t=>t.lane===lane&&t.law===law);
  const result=rate(bundle.worlds[i],r,lane,arm,true);
  assert.deepEqual(stable(result),stable(r.arms[arm]));
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,name,...args]=process.argv.slice(2);
  if(op==='lock')lock(name,args[0]);
  else if(op==='worker')worker(name,Number(args[0]),Number(args[1]));
  else if(op==='collect')collect(name,args[0]);
  else if(op==='check'){
    const b=read(name);
    assert.deepEqual(review(b),b.report);
    console.log(b.report.n,b.report.steps);
  }else{
    assert.equal(op,'trace');
    console.log(JSON.stringify(trace(read(name),...args)));
  }
}
