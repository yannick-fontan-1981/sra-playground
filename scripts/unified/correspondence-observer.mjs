// Examiner. Play the intact historical trajectory once. No game name,
// phase, arbitrator, public gesture or feedback enters the observer
// before its own reading. The observer has no nomination capability.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {prepare,anticipate,receive,finish} from '../../src/gsa/knowledge/common/conditional-field.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {reference} from './distillation-sources.mjs';
import {verifyIntact} from './intact-seals.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {read,save,digest} from './harness.mjs';
import {replay} from './replay.mjs';

export const controls={
  model:{},direct:{direct:true},cold:{cold:true},absolute:{absolute:true},
  relative:{relative:true},reverse:{reverseMeaning:true},local:{local:true},
  scale:{noScale:true},symbol:{noToken:true},pooled:{pooled:true},
  induction:{withdraw:['reasoning.induction.mode']}
};
const requireState=(got,expected)=>{if(got!==expected)throw Error('out of sequence')};
export function observer(options={}){
  let v,forecast,spent,saved,start=true,budget=initialEffort(),state='opening',opening;
  return {
    consider({frame,menu}){
      if(state==='measured')return structuredClone(opening);
      requireState(state,'opening');
      state='measured';opening=undefined;
      if(start){
        start=false;
        spent=measure(budget,options);
        const field=prepare(menu.includes(6)?scan(frame):null,menu,spent,saved,options);
        v=field.v;
        const t=v?.model;
        opening=t?{log:t.log,sites:v.values.length,defects:t.pending.length,targets:t.targets,
          rules:t.rules,fresh:t.fresh,revised:t.revised}:{reason:field.reason,...field.log&&{log:field.log}};
      }else if(v)spent=measure(budget,options);
      return structuredClone(opening);
    },
    commit(command){
      requireState(state,'measured');state='fixed';
      if(!v)return;
      forecast=anticipate(v,command,spent);
      return structuredClone(forecast?.view);
    },
    observe({credit,frame}){
      requireState(state,'fixed');state='opening';
      const out={};
      if(v){
        if(!forecast)out.stop='outside-projection';
        else if(credit){
          saved=finish(v,forecast);
          out.review={closed:v.checks.closed,retained:saved};
        }else{
          const result=receive(v,frame,forecast,spent);
          out.review=result;
          if(result.stop)out.stop=result.stop;
        }
        if(out.stop){v=undefined;saved=undefined}
      }
      if(spent)out.cost=spent.report();
      if(credit){
        if(!v)saved=undefined;
        start=true;budget=initialEffort();v=undefined;
      }
      forecast=spent=undefined;
      return structuredClone(out);
    },
    interrupt(){
      requireState(state,'opening');
      v=saved=undefined;start=true;
    }
  };
}
function clock(){
  const flows=[];
  let elapsed=0,user=0,system=0;
  return {
    pay(f){
      const a=process.cpuUsage(),t=performance.now();
      const x=f();
      const ms=performance.now()-t,cpu=process.cpuUsage(a);
      elapsed+=ms;user+=cpu.user;system+=cpu.system;
      flows.push(ms);
      return x;
    },
    finish(){
      const sorted=flows.toSorted((x,y)=>x-y);
      const q=p=>sorted[Math.ceil(sorted.length*p)-1]??0;
      return {user,system,elapsed,n:flows.length,first:flows[0],median:q(.5),p95:q(.95),max:q(1),
        samplesUs:flows.map(t=>Math.round(t*1000))};
    }
  };
}
function witness(path,options){
  const timer=clock();
  const w=observer(options),notes=[];
  for(const [i,p]of path.entries()){
    if(p.host){w.interrupt();notes.push({at:i+1,host:p.host});continue}
    const receipt=timer.pay(()=>{
      const open=w.consider(p.see);
      const projection=w.commit(p.command);
      const out=w.observe(p.returned);
      return {open,projection,...out};
    });
    if(receipt.open||receipt.projection||receipt.stop||receipt.cost)notes.push({at:i+1,...receipt});
  }
  return {notes:JSON.parse(JSON.stringify(notes)),timing:timer.finish()};
}
export async function study(){
  const baseline=read(reference);
  const frozen=verifyIntact(baseline);
  const result=[];
  const start=performance.now(),begin=process.cpuUsage();
  for(const {code}of registry){
    assert.equal(openCode(code).rights,'development-native');
    const r=baseline.run.records.find(t=>t.code===code);
    const path=[];
    const proof=await replay(r,(a,b,i,s)=>{
      if(typeof s.action==='string'){path.push({host:s.action});return}
      const command={d:s.action,...s.point&&{p:[s.point.x,s.point.y]}};
      const credit=b.levelsCompleted>a.levelsCompleted;
      path.push({see:{frame:a.frame,menu:a.availableActionIds},command,
        returned:credit?{credit:true}:{credit:false,frame:b.frame}});
    });
    assert.equal(r.hash,proof.hash);
    assert.equal(r.physical,proof.physical);
    assert.equal(path.length,proof.count);
    const order=Object.entries(controls);
    if(result.length%2)order.reverse();
    const seal=digest(path);
    const observations={};
    for(const [arm,policy]of order)observations[arm]=witness(path,policy);
    assert.equal(digest(path),seal);
    result.push({code,proof,seal,observations});
  }
  const cpu=process.cpuUsage(begin);
  return {version:1,controls,frozen:frozen.hash,result,cpu,elapsed:performance.now()-start,
    peakKiB:process.resourceUsage().maxRSS,node:process.version};
}
const total=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
function content(arm){
  return arm.notes.map(({cost,...x})=>x);
}
export function verify(data){
  const prior=read(reference);
  assert.equal(data.version,1);
  assert.equal(data.frozen,verifyIntact(prior).hash);
  assert.deepEqual(data.controls,controls);
  assert.deepEqual(data.result.map(t=>t.code),registry.map(t=>t.code));
  for(const {code,proof,observations}of data.result){
    assert.equal(openCode(code).rights,'development-native');
    const {steps,hash,reached,physical,won,state}=prior.run.records.find(t=>t.code===code);
    assert.deepEqual(proof,{code,view:'native',hash,count:steps.length,physical,reached,won,state});
    assert.deepEqual(new Set(Object.keys(observations)),new Set(Object.keys(controls)));
    assert.deepEqual(content(observations.model),content(observations.direct));
    const starts=steps.flatMap((s,i)=>typeof s.action==='number'&&
      (!i||reached.includes(i)||typeof steps[i-1].action==='string')?[i+1]:[]);
    for(const {notes,timing}of Object.values(observations)){
      assert.equal(timing.samplesUs.length,timing.n);
      assert(timing.samplesUs.every(x=>Number.isInteger(x)&&x>=0));
      assert.equal(timing.n,steps.filter(t=>typeof t.action==='number').length);
      assert.deepEqual(notes.filter(t=>t.open).map(t=>t.at),starts);
      const spent=initialEffort();
      let prior=0;
      for(const {at,open,host,cost,review,projection,stop}of notes){
        assert(Number.isInteger(at)&&at>prior&&at<=steps.length);
        const s=steps[at-1];
        if(!prior||steps[prior-1].level!==s.level)Object.assign(spent,initialEffort());
        prior=at;
        if(host){assert.equal(s.action,host);assert(!cost&&!projection&&!open&&!review);continue}
        assert(cost.branches>=0&&cost.branches<=32);
        assert(total(cost.calls,t=>t.branches)<=cost.branches);
        for(const k of Object.keys(spent)){
          assert(Number.isInteger(cost.spent[k])&&cost.spent[k]>=0);
          spent[k]-=cost.spent[k];
          assert.equal(spent[k],cost.left[k]);assert(spent[k]>=0);
        }
        if(projection)assert.equal(s.action,6);
        if(review){
          assert(projection);
          if(reached.includes(at)){
            assert(!review.status&&!review.changed);
            if(review.retained){
              assert(review.closed&&review.retained.evidence.observations>0);
              for(const z of review.retained.rules)assert.deepEqual(Object.keys(z),['relation','attribute','relative','pieces']);
            }
          }else{
            assert(!review.retained&&review.status);
            if(review.status==='unmeasured')assert(stop);
          }
        }
      }
    }
  }
  const counts={};
  for(const arm of Object.keys(controls)){
    const xs=data.result.map(t=>t.observations[arm]),notes=xs.flatMap(t=>t.notes);
    const opens=notes.map(t=>t.open).filter(Boolean),models=opens.filter(t=>!t.reason);
    const costs=notes.map(t=>t.cost).filter(Boolean);
    const latency=xs.flatMap(t=>t.timing.samplesUs).sort((a,b)=>a-b);
    const q=p=>latency[Math.ceil(latency.length*p)-1];
    const activations=notes.filter(t=>t.open).length;
    const during=xs.flatMap(t=>t.notes.filter(n=>n.open).map(n=>{
      const host=t.notes.filter(m=>m.at<n.at&&m.host).length;
      return t.timing.samplesUs[n.at-host-1];
    })).sort((a,b)=>a-b);
    assert.equal(during.length,activations);
    counts[arm]={
      perStepUs:[q(.5),q(.95),q(1)],openingUs:[.5,.95,1].map(p=>during[Math.ceil(during.length*p)-1]),
      seen:total(xs,t=>t.timing.n),open:opens.length,models:models.length,
      games:data.result.filter(t=>t.observations[arm].notes.some(z=>z.open&&!z.open.reason)).map(t=>t.code),
      fresh:models.filter(t=>t.fresh).length,applied:models.filter(t=>!t.fresh).length,
      projected:notes.filter(t=>t.projection).length,
      confirmed:notes.filter(t=>t.review?.status==='confirmed').length,
      contradicted:notes.filter(t=>t.review?.status==='contradicted').length,
      unknown:notes.filter(t=>t.review?.status==='unmeasured').length,
      corrected:notes.filter(t=>t.review?.helped?.length).length,
      closed:notes.filter(t=>t.review?.closed).length,
      kept:notes.filter(t=>t.review?.retained).length,stop:notes.filter(t=>t.stop).length,
      revisions:notes.filter(t=>t.review?.revision).length,
      branches:Math.max(...costs.map(t=>t.branches)),cuts:total(costs,t=>t.cuts),
      calls:total(costs,t=>t.calls.length),edges:total(costs,t=>t.spent.edges),
      tests:total(costs,t=>t.spent.tests),ms:Math.round(total(xs,t=>t.timing.elapsed)),
      cpuMs:Math.round(total(xs,t=>t.timing.user+t.timing.system)/1000)
    };
  }
  return counts;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,path]=process.argv.slice(2);
  const data=mode==='run'?await study():read(path);
  const counts=verify(data);
  if(mode==='run')save(path,data);
  console.log(digest(data),JSON.stringify(counts));
}
