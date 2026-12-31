// Fixed U687 public histories. The reader receives no future action
// and makes no nomination. U698 comparisons belong to the examiner.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {registry,openFixed} from './discovery-roster.mjs';
import {series} from './allowed-observations.mjs';
import {save,read,digest} from './harness.mjs';
import {timings} from './history-choice.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {createBindingReader} from '../../src/gsa/knowledge/atlas/conditional-argument.mjs';

const git=(...a)=>execFileSync('git',a,{encoding:'utf8',windowsHide:true}).trim();
const pure=x=>JSON.parse(JSON.stringify(x));
const sum=(a,f)=>a.reduce((s,t)=>s+Number(f(t)),0);
const methods={
  full:{},direct:{direct:true},multiple:{allowMany:true},point:{pointOnly:true},
  changed:{anyChange:true},current:{staticOnly:true,anyChange:true},
  broadDirect:{anyChange:true,direct:true},broadRectangle:{anyChange:true,rectangle:true},
  broadPoint:{anyChange:true,pointOnly:true},many:{anyChange:true,allowMany:true},
  rectangle:{rectangle:true},cold:{clearRelation:true},without:{withdraw:['world.shapes.hollow']}
};
const roster=registry.filter(t=>t.population==='B');
const pigment=(frame,[x,y])=>frame?.[y]?.[x];
function frequent(frame){
  const counts=new Map();
  for(const row of frame)for(const c of row)counts.set(c,(counts.get(c)??0)+1);
  const r=[...counts].sort((a,b)=>b[1]-a[1]);
  if(r[0][1]>r[1]?.[1])return r[0][0];
}

function create(options){
  let charge,prepared;
  const channel=new PublicLearner(createBindingReader({...options,charge(key,t){charge[key]+=t},
    trace(t){prepared=t.prepared}}));
  const stamps=[],events=[];
  let left=initialEffort();
  function reset(host){
    channel.boundary({host});
  }
  function before(input,command){
    charge={total:0,sensors:0};
    const start=performance.now();
    assert.equal(channel.consider(input),undefined);
    const result=channel.commit(command);
    charge.total+=performance.now()-start;
    assert.deepEqual(prepared,result.cue);
    return result;
  }
  function observe(credit,frame,menu){
    const start=performance.now();
    const r=channel.receive({credit,frame,menu});
    charge.total+=performance.now()-start;
    const u=charge.total-charge.sensors;
    stamps.push([charge.total,u,u].map(t=>Math.round(t*1000)));
    const c=r.cost;
    assert(c.branches<=32);
    for(const [k,n]of Object.entries(c.spent))assert.equal(c.left[k]+n,left[k]);
    left=credit?initialEffort():c.left;
    return r;
  }
  return {before,observe,reset,stamps,events};
}

function record(code,inputs,old){
  const data=series(inputs,code),prior=openFixed(code),group=Object.keys(methods);
  assert.equal(old.hash,prior.hash);
  const models=group.map(k=>create(methods[k]));
  const now=process.cpuUsage();
  for(const [i,t]of data.entries()){
    const {input,command,credit}=t,original=old.events[i];
    if(t.host||command.host){
      for(const x of models)x.reset(command.host??'reset');
      continue;
    }
    assert.deepEqual(command,original.before.command);
    const image=digest(input.frame);
    assert.equal(original.before.image,image);
    const f=i%group.length,order=models.slice(f).concat(models.slice(0,f));
    const sealed=order.map(x=>{
      const pre=x.before(input,command);
      const before=pure({at:i+1,image,command,remaining:input.remaining,menu:input.menu,pre});
      return {before,digest:digest(before)};
    });
    assert.equal(original.after.credit,credit);
    const next=!credit?data[i+1].input:undefined;
    const visible=next?digest(next.frame):undefined;
    if(next)assert.equal(visible,original.after.image);
    for(const [j,x]of order.entries()){
      const {before,digest:seal}=sealed[j];
      const observed=x.observe(credit,next?.frame,next?.menu);
      assert.equal(digest(before),seal);
      const event={before,seal,after:{visible,observed}};
      const forecast=before.pre.forecast;
      if(forecast&&next){
        const {from,to,carried,receiver}=forecast;
        const y=pigment(next.frame,to),a=pigment(next.frame,from);
        const background=frequent(input.frame),old=original.readings.full.pre;
        const changes=old.predictions[old.selected]?.hypothesis.changes??[];
        const match=changes.find(([u,v])=>u===to[0]&&v===to[1]);
        event.test={a,y,deposit:y===carried,retained:a===carried,swapped:a===receiver,
          constant:y===receiver,background,competing:match?.[2]};
        assert.equal(observed.result.applied,event.test.deposit);
        assert.equal(pigment(input.frame,from),carried);
        assert.equal(pigment(input.frame,to),receiver);
        assert.notEqual(carried,receiver);
      }
      x.events.push(pure(event));
    }
  }
  const cpu=process.cpuUsage(now);
  return {code,hash:prior.hash,cpu:cpu.system+cpu.user,arms:Object.fromEntries(group.map((n,i)=>[
    n,{stamps:models[i].stamps,events:models[i].events}
  ]))};
}
export function analyze(data){
  assert.deepEqual(data.map(t=>t.code),roster.map(t=>t.code));
  const out={};
  for(const [i,game]of data.entries()){
    assert.equal(game.hash,openFixed(roster[i].code).hash);
    for(const row of Object.values(game.arms))for(const e of row.events){
      assert.equal(digest(e.before),e.seal);
      assert(e.after.observed.cost.branches<=32);
      assert.equal(!!e.test,!!e.before.pre.forecast&&!e.after.observed.credit);
    }
    const signature=k=>game.arms[k].events.map(({before,after})=>
      [before.pre.cue,before.pre.forecast,after.observed.result,after.observed.holder]);
    assert.deepEqual(signature('full'),signature('direct'));
    assert.deepEqual(signature('changed'),signature('broadDirect'));
  }
  for(const arm of Object.keys(methods)){
    const records=data.map(t=>t.arms[arm]);
    const events=records.flatMap(t=>t.events),made=events.filter(e=>e.before.pre.forecast);
    const checked=made.filter(t=>t.test),source=checked.filter(t=>t.before.pre.forecast.origin!=null);
    const costs=events.map(e=>e.after.observed.cost);
    out[arm]={steps:events.length,candidates:sum(events,e=>!!e.before.pre.cue),made:made.length,
      checked:checked.length,applied:sum(checked,t=>t.test.deposit),
      fixed:sum(checked,t=>t.test.constant),background:sum(checked,t=>t.test.background===t.test.y),
      competing:sum(checked,t=>t.test.competing!=null),
      correct:sum(checked,t=>t.test.competing===t.test.y),
      both:source.length,predicted:sum(source,t=>t.before.pre.forecast.origin===t.test.a),
      keep:sum(source,t=>t.test.retained),swap:sum(source,t=>t.test.swapped),
      peak:Math.max(...costs.map(t=>t.branches)),cuts:sum(costs,t=>t.cuts),
      terms:[...new Set(costs.flatMap(t=>t.calls.flatMap(c=>c.used??[])))],
      timeUs:timings(records)};
  }
  return out;
}

export function produce(inputs){
  const past=read('docs/unified/evidence/U698b-previews.json.gz');
  return roster.map(t=>record(t.code,inputs,past.data.find(r=>r.code===t.code)));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,inputs,name]=process.argv.slice(2);
  assert(['run','check'].includes(op));
  if(op==='run')assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  const data=produce(inputs),report=analyze(data);
  if(op==='check'){
    const prior=read(name);
    assert.deepEqual(prior.report,analyze(prior.data));
    for(const [i,t]of data.entries())for(const [k,v]of Object.entries(t.arms))
      assert.deepEqual(v.events,prior.data[i].arms[k].events);
  }else save(name,{sha:git('rev-parse','HEAD'),data,report});
  console.table(Object.entries(report).map(([arm,{timeUs,terms,...r}])=>({arm,...r})));
}
