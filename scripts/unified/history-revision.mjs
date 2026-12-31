// U715 is now exposed. Repeat the whole grid in the treatment, cold
// grammar and direct arms. Apply mechanism controls to all the previously
// introduced four-step and alternating laws, including short budgets.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fingerprint} from './indicator-study.mjs';
import {save,read} from './indicator-transfer.mjs';
import {exercise} from './history-study.mjs';
import {stable,timings} from './history-choice.mjs';
import {budget} from './history-population.mjs';
import {pair} from './history-metrics.mjs';

const source='docs/unified/evidence/U715b-crossings.json.gz';
const generated={historyBank:[],enumerateHistory:true};
const full={...generated,reinterpretHistory:true};
export const options={
  previous:generated,full,direct:{...full,direct:true},
  noSpan:{...full,noSpan:true},noPhase:{...full,noPhase:true},
  noCover:{...full,separate:true},recent:{...full,lastOnly:true},
  fresh:{...full,noPhase:true,forgetSuccess:true},
  countCommands:{...full,countCommands:true},onlyRepeated:{...full,onlyRepeated:true},
  noInertia:{...full,noReuse:true}
};
const keys=Object.keys(options);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
function revision(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  return git('rev-parse','HEAD');
}
const sum=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);
const rich=t=>['changing','longer'].includes(t.kind);
const names=t=>rich(t)?keys:keys.slice(0,3);
export function run(world,row,arm,detail=false){
  const steps=budget(world.d,row.lane);
  const v=exercise(world.m,row.law.split('/'),steps,options[arm],true);
  const {log,...trial}=v;
  const projects=log.filter(t=>t.before.application?.selected?.scope);
  const scopes=projects.map(t=>t.before.application.selected.scope);
  const started=log.find(t=>t.after?.reply?.history?.revision?.status==='reopened');
  const rhythmic=projects.filter(t=>t.before.application.selected.scope.mode==='recurrent');
  const forecast=rhythmic.filter(t=>t.before.application.prediction!=null&&t.after?.reply?.history?.effect!=null);
  const record={...trial,modes:[...new Set(scopes.map(t=>t.mode))],
    revised:started?.before.at??0,repeated:rhythmic.length,checked:forecast.length,
    correct:sum(forecast,t=>t.before.application.prediction===t.after.reply.history.effect)};
  if(arm==='previous'){
    const ref=row.arms.generated;
    for(const k of ['witness','commands','credit','spent'])assert.deepEqual(record[k],ref[k]);
  }
  return detail?{...record,log}:record;
}
function matched(a,b){
  for(const k of ['roles','commands','credit','spent','modes','revised','checked','correct'])
    assert.deepEqual(a[k],b[k]);
}
export function evaluate(world,source){
  return source.rows.map((r,i)=>{
    const a=names(r),start=i%a.length;
    const arms=Object.fromEntries([...a.slice(start),...a.slice(0,start)].map(k=>[k,run(world,r,k)]));
    matched(arms.full,arms.direct);
    const {law,kind,lane,feasible}=r;
    return {law,kind,lane,feasible,arms};
  });
}
function load(){
  const base=read(source);
  assert.equal(base.sha,'5b0ad7419525967049846e53df0d1ee7f6eff12f');
  return base;
}
function open(dir){
  const meta=read(dir+'/lock.json');
  assert.equal(meta.sha,revision());
  const data=load();
  assert.equal(meta.ref,fingerprint([data.worlds,options]));
  return data;
}
export function review(bundle){
  const base=load();
  assert.deepEqual(bundle.worlds,base.worlds);
  assert.equal(bundle.results.length,bundle.worlds.length);
  const flat=[];
  let n=0,steps=0,peak=0,cuts=0;
  for(const [i,r]of bundle.results.entries()){
    const {id,signature,d,overlap,family}=base.worlds[i];
    assert.equal(r.id,id);
    assert.equal(r.rows.length,base.results[i].rows.length);
    for(const [j,v]of r.rows.entries()){
      const t=base.results[i].rows[j];
      for(const k of ['law','kind','lane','feasible'])assert.equal(t[k],v[k]);
      assert.deepEqual(Object.keys(v.arms).sort(),names(t).slice().sort());
      matched(v.arms.full,v.arms.direct);
      assert.equal(t.arms.generated.witness,v.arms.previous.witness);
      for(const result of Object.values(v.arms)){
        assert(result.budget===budget(d,v.lane)&&result.commands.length<=result.budget);
        assert(result.peak<=32&&(!result.credit||v.feasible));
        assert(result.correct<=result.checked);
        steps+=result.commands.length;n++;
        peak=Math.max(peak,result.peak);cuts+=result.cuts;
      }
      flat.push({id,signature,d,overlap,family,...v});
    }
  }
  const score=a=>keys.map(k=>pair(a,k,'previous')).filter(Boolean);
  const groups={total:flat,other:flat.filter(t=>!rich(t)),changing:flat.filter(t=>t.kind==='changing'),
    longer:flat.filter(t=>t.kind==='longer'),feasible:flat.filter(t=>t.kind==='longer'&&t.feasible)};
  const by=Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,score(a)]));
  const costs=Object.fromEntries(keys.map(k=>{
    const a=flat.filter(t=>rich(t)).map(t=>t.arms[k]);
    return [k,{timeUs:timings(a),steps:sum(a,x=>x.commands.length),branches:Math.max(...a.map(x=>x.peak)),
      cuts:sum(a,x=>x.cuts),revised:sum(a,x=>x.revised>0),probes:sum(a,x=>x.spent.probes),
      recurrent:sum(a,x=>x.repeated>0),tested:sum(a,x=>x.checked),correct:sum(a,x=>x.correct)}];
  }));
  return {n,steps,peak,cuts,by,costs};
}
function worker(dir,index,n){
  const data=open(dir);
  assert(Number.isInteger(n)&&Number.isInteger(index)&&index>=0&&index<n);
  for(const [i,w]of data.worlds.entries())if(i%n===index){
    const rows=evaluate(w,data.results[i]);
    save(dir+'/part-'+i+'.json.gz',{id:w.id,rows});
    console.log(i,rows.length);
  }
}
function combine(dir,name){
  const {worlds}=open(dir);
  const results=worlds.map((_,i)=>read(dir+'/part-'+i+'.json.gz'));
  const bundle={sha:revision(),worlds,results};
  const report=review(bundle);
  save(name,{...bundle,report});
  console.log(report.n,report.steps,report.peak,report.cuts);
}
export function trace(bundle,id,lane,law,k){
  const base=load();
  const i=base.worlds.findIndex(t=>t.id===id);
  const j=base.results[i].rows.findIndex(t=>t.law===law&&t.lane===lane);
  const result=run(base.worlds[i],base.results[i].rows[j],k,true);
  assert.deepEqual(stable(result),stable(bundle.results[i].rows[j].arms[k]));
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,name,...args]=process.argv.slice(2);
  if(op==='lock'){
    mkdirSync(name);
    save(name+'/lock.json',{sha:revision(),ref:fingerprint([load().worlds,options])});
  }else if(op==='worker')worker(name,Number(args[0]),Number(args[1]));
  else if(op==='collect')combine(name,args[0]);
  else if(op==='check'){
    const b=read(name);
    assert.deepEqual(review(b),b.report);
    console.log(b.report.n,b.report.steps);
  }else{
    assert.equal(op,'trace');
    console.log(JSON.stringify(trace(read(name),...args)));
  }
}
