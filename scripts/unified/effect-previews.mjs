// Historical development commands only. Reconstruct public inputs from
// U687's hash-checked replay. A sealed forecast precedes the next frame.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openFixed} from './discovery-roster.mjs';
import {series} from './allowed-observations.mjs';
import {read,save,digest,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {createEffectReader} from '../../src/gsa/knowledge/atlas/effect-reader.mjs';

export const controls=Object.freeze({
  historical:{old:true},address:{addressOnly:true},full:{},direct:{direct:true},
  withoutTravel:{noTransport:true},withoutArrival:{noArrival:true},
  withoutDrift:{noDrift:true},withoutRevision:{noRevision:true},exact:{matchShape:true}
});
const roster=registry.filter(t=>t.population==='B');
const names=Object.keys(controls);
const total=(xs,k)=>sum(xs,r=>r[k]??0);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const now=()=>performance.now();
const us=t=>Math.round(t*1000);
const all=(xs,f)=>xs.reduce((n,t)=>n+Number(!!f(t)),0);
const percentiles=xs=>{
  xs.sort((a,b)=>a-b);
  return [0.5,0.95,1].map(p=>xs[Math.ceil(xs.length*p)-1]);
};

function legacy(charge){
  const prior=new RelativeEdits();
  let last,scene,advice,actual;
  const sense=frame=>{
    if(last?.rows===frame)return last;
    const t=now(),s=scan(frame);
    charge('sensors',now()-t);
    return s;
  };
  return {
    consider({frame}){scene=sense(frame)},
    commit({command}){
      actual=command;
      const old=prior.counts.tested;
      advice=prior.predict(scene,command);
      const cost={attempts:prior.counts.tested-old};
      const predictions=advice?[{hypothesis:{changes:advice.changes},source:{type:advice.op}}]:[];
      return {predictions,reason:advice?'forecast':'none',selected:advice?0:-1,cost};
    },
    receive({credit,frame}){
      last=credit?null:sense(frame);
      prior.update(scene,last,actual,credit,advice);
      return {credit};
    },
    boundary(){last=null;prior.boundary()}
  };
}

function create(options){
  let sensor=0;
  const charge=(k,ms)=>{if(k==='sensors')sensor+=ms};
  const body=options.old?legacy(charge):createEffectReader({...options,charge});
  return {body,reset(){sensor=0},spent(){return sensor}};
}
function actualEdits(s,n){
  let changes=0;
  for(const [i,row]of n.entries())
    for(const [j,v]of row.entries())if(s[i]?.[j]!==v)changes++;
  return changes;
}
export function runOne({code,fold},files){
  const steps=series(files,code),ref=openFixed(code);
  const units=Object.fromEntries(names.map(k=>[k,create(controls[k])]));
  const events=[];
  for(const [i,t]of steps.entries()){
    const {input,command,host}=t;
    const {level}=ref.steps[i];
    if(host||command.host){
      for(const {body}of Object.values(units))body.boundary({host:command.host??'reset'});
      events.push({level,command,skipped:true});
      continue;
    }
    // Keep identities, level and feedback entirely outside the reader.
    const from=i%names.length,order=names.slice(from).concat(names.slice(0,from));
    const before={at:i+1,level,menu:input.menu,remaining:input.remaining,command,image:digest(input.frame)};
    const readings={};
    for(const k of order){
      const unit=units[k];
      unit.reset();
      const start=now();
      unit.body.consider(input);
      const pre=unit.body.commit({command});
      const time=now()-start;
      readings[k]={pre,seal:digest([before,pre]),time};
    }
    const credit=t.credit;
    const frame=credit?undefined:steps[i+1].input.frame;
    const after={credit,...frame&&{image:digest(frame),edits:actualEdits(input.frame,frame)}};
    for(const k of order){
      const unit=units[k],u=readings[k];
      const start=now(),post=unit.body.receive({credit,frame}),ms=now()-start;
      assert.equal(digest([before,u.pre]),u.seal);
      u.time=us(ms+u.time);
      u.sensor=us(unit.spent());
      u.post=post;
      const h=u.pre.predictions[u.pre.selected]?.hypothesis;
      if(h&&frame){
        assert(h.changes.length>0);
        const exact=h.changes.every(([x,y,v])=>frame[y][x]===v);
        const hits=all(h.changes,([x,y,v])=>frame[y][x]===v);
        const fresh=h.changes.every(([x,y,v])=>input.frame[y][x]!==v);
        assert(fresh);
        u.evaluation={hits,exact,all:exact&&after.edits===hits};
        if(!controls[k].old)assert.equal(post.test?.pixels,exact);
      }
      if(credit)unit.body.boundary();
    }
    events.push({before,after,readings});
  }
  return {code,fold,hash:ref.hash,events};
}

export function analyze(data){
  assert.deepEqual(data.map(t=>t.code),roster.map(t=>t.code));
  const allSteps=data.flatMap(t=>t.events);
  const events=allSteps.filter(t=>!t.skipped);
  assert.equal(allSteps.length,2913);
  for(const {before,after,readings}of events){
    const {full,direct}=readings;
    assert.deepEqual(full.pre.predictions,direct.pre.predictions);
    assert.equal(full.pre.selected,direct.pre.selected);
    assert.deepEqual(full.post.outcomes,direct.post.outcomes);
    for(const k of names){
      const {pre,seal,post,time,sensor,evaluation:e}=readings[k];
      assert.equal(seal,digest([before,pre]));
      if(!controls[k].old)assert(post.cost.branches<=32);
      assert(sensor<=time+1);
      if(e){
        assert(!after.credit);
        assert.equal(e.exact,e.hits===pre.predictions[pre.selected].hypothesis.changes.length);
        if(post.test)assert.equal(post.test.pixels,e.exact);
      }
    }
  }
  return Object.fromEntries(names.map(k=>{
    const steps=events.map(t=>t.readings[k]);
    const measured=steps.filter(t=>t.evaluation);
    const body=measured.filter(t=>t.post.test?.arrival!=null);
    const distant=measured.filter(t=>t.pre.predictions[t.pre.selected].hypothesis.separate);
    const strict=t=>t.post.test?.result??t.evaluation.exact;
    const budget=steps.flatMap(t=>t.post.cost?[t.post.cost]:[]);
    const effects=steps.filter(t=>t.pre.selected>=0);
    const different=events.filter(t=>t.readings[k].evaluation&&
      t.readings[k].pre.predictions[t.readings[k].pre.selected].source.at<t.readings[k].pre.at);
    return [k,{steps:events.length,known:all(events,t=>!t.after.credit),
      offers:effects.length,measured:measured.length,exact:all(measured,t=>t.evaluation.exact),
      strict:all(measured,strict),all:all(measured,t=>t.evaluation.all),
      wrong:all(measured,t=>!strict(t)),matched:sum(measured,t=>t.evaluation.hits),
      pixels:sum(measured,t=>t.pre.predictions[t.pre.selected].hypothesis.changes.length),
      earlier:different.length,body:body.length,arrival:all(body,t=>t.post.test.arrival),
      released:all(body,t=>t.post.test.released),both:all(body,strict),
      distant:distant.length,remote:all(distant,strict),
      attempted:sum(steps,t=>t.pre.cost.attempts??0),branches:Math.max(0,...budget.map(t=>t.branches)),
      cuts:all(budget,t=>t.cuts),laws:total(budget,'created'),edges:total(budget,'edges'),
      tests:total(budget,'tests'),us:total(steps,'time'),
      decision:percentiles(steps.map(t=>t.time)),without:percentiles(steps.map(t=>t.time-t.sensor))}];
  }));
}
export function run(files,output){
  assert(!existsSync(output)&&!git('status','--porcelain'));
  const source=git('rev-parse','HEAD');
  const start=process.cpuUsage(),data=roster.map(t=>runOne(t,files)),cpu=process.cpuUsage(start);
  const summary=analyze(data);
  assert.equal(git('rev-parse','HEAD'),source);
  save(output,{source,cpu,summary,data});
  return summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,path]=process.argv.slice(2);
  let report;
  if(root==='check'){
    const {data,summary}=read(path);
    assert.deepEqual(analyze(data),summary);
    report=summary;
  }else report=run(root,path);
  for(const [k,v]of Object.entries(report))
    console.log(k,v.offers,v.measured,v.strict,v.wrong,v.all,v.body,v.both,v.remote,v.cuts,v.us);
}
