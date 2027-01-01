// Independent examination after acquisition and application are complete.
// This report may inspect receipts. No receipt goes to any learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from '../harness.mjs';
import {totals,restore,archive,tasks,path,seed,cohorts} from './retained-study.mjs';
import {series} from './condition-training.mjs';

const done=x=>Number(x.answer.checks.every(v=>v!==null));
const total=(xs,k)=>sum(xs,t=>t[k]);
const merge=xs=>Object.fromEntries(Object.keys(xs[0]).map(k=>[k,total(xs,k)]));
const compact=x=>x.trail.map(t=>[t.index,t.choice,t.expected,t.visible,t.rules.length]);
function cacheEvidence(source,i,h){
  const offers=new Set(),singles=new Map();
  for(const [k,mode,key]of [['X','point','first'],['Y','band','second']]){
    for(const [j,t]of series(seed(source,i,'school'),mode,key,'plain').entries()){
      const list=t.info.offers;
      const {choice,reply}=h[k].samples[j];
      const v=list[choice.choice].join('/');
      if(singles.has(v))assert.equal(singles.get(v),reply.visible);
      singles.set(v,reply.visible);
      offers.add(JSON.stringify(list));
    }
  }
  // Favour an exact cache by pooling domains and validation examples.
  return function focus(s,row,first){
    const menu=s.offers.map(t=>t.slice());
    let hit=0,blocks=0,benefit=0,newBefore=0,paid=0;
    for(const [j,t]of row.trail.entries()){
      const options=menu[t.index];
      const v=options[t.choice].join('/');
      hit+=Number(singles.has(v));
      benefit+=Number(singles.get(v)===true);
      blocks+=Number(offers.has(JSON.stringify(options)));
      if(j===first)newBefore=Number(options.every(w=>!singles.has(w.join('/'))));
      options.splice(t.choice,1);
      paid++;
    }
    return {hit,blocks,benefit,newBefore,paid};
  };
}
export function result(){
  const {source,states}=restore();
  const h=read(path+'formation.json.gz');
  assert.equal(source,h.source);
  const logs=cohorts.map(i=>read(archive(i)));
  const report=totals(logs.map(t=>t.report));
  const timing={},examples={},cache={},earliest={},pairing={},joint={},equal={};
  const courses={};
  const learn=h.schools;
  for(const k of Object.keys(states[0]).filter(k=>k!=='S0')){
    const t=learn.map(a=>a[k]);
    courses[k]={spent:merge(t.map(a=>a.cost.spent)),peak:Math.max(...t.map(a=>a.cost.peak)),
      revised:sum(t,a=>Number(a.state.verified)),chosen:sum(t,a=>sum(a.samples,b=>Number(b.choice.choice!==0))),
      ms:sum(t,a=>a.time.ms),cpu:sum(t,a=>a.time.cpu)};
  }
  for(const k of Object.keys(logs[0].groups)){
    const a=logs.map(t=>t.times[k]);
    timing[k]={...merge(a),peak:Math.max(...a.map(v=>v.peak))};
  }
  for(const [i,log]of logs.entries()){
    const test=cacheEvidence(source,i,learn[i]),tasksNow=tasks(source,i);
    for(const [j,s]of tasksNow.entries()){
      const name=s.mode+'-'+s.change;
      const get=k=>log.groups[k].result[j];
      const x=get('XY'),y=get('shadow'),succeeded=done(x),delta=succeeded-done(y);
      const at=x.trail.findIndex((t,n)=>t.choice!==y.trail[n]?.choice);
      const evidence=test(s,x,at);
      const status=(cache[name]??={});
      const list=(earliest[name]??=[0,0,0,0,0]);
      list[at<0?4:at]++;
      const signatures=(equal[name]??={});
      for(const k of ['X','Y','YX','parent','ordinary','explicit','recovered','restore']){
        const identical=a=>a.trail.map(t=>[t.index,t.choice,t.visible]);
        const same=digest(identical(x))===digest(identical(get(k)));
        signatures[k]=(signatures[k]??0)+Number(!same);
      }
      for(const [k,v]of Object.entries({...evidence,newGain:Number(evidence.newBefore&&delta>0),
        noMatchGain:Number(!evidence.hit&&delta>0)}))status[k]=(status[k]??0)+v;
      const a=(pairing[name]??={});
      const store=(k,value)=>{a[k]=(a[k]??0)+Number(value)};
      store('improved',delta>0);store('lost',delta<0);
      store('repaired',done(get('revise'))>succeeded);
      store('hurt',done(get('revise'))<succeeded);
      const p=['cold','XY','informationCold','information'].map(k=>done(get(k))).join('');
      const counts=(joint[name]??={});
      counts[p]=(counts[p]??0)+1;
      function add(label){
        const id=name+'/'+label;
        if(examples[id])return;
        const t=x.trail[at];
        const before=t?s.offers[t.index].slice():[];
        if(t)for(const a of x.trail.slice(0,at))if(a.index===t.index)before.splice(a.choice,1);
        examples[id]={i,j,at,setting:s.g.setting,consumer:s.g.hidden,
          seen:t?.rules??[],offered:before,key:p,cache:evidence,
          paths:Object.fromEntries(['cold','XY','shadow','revise','informationCold','information'].map(k=>{
            const u=get(k);
            return [k,{sequence:compact(u),remaining:u.answer.rules,score:done(u)}];
          }))};
      }
      if(delta>0&&evidence.newBefore)add('gain');
      if(delta<0)add('loss');
      if(p==='0001')add('complement');
      if(p==='1110')add('interference');
      if(done(get('revise'))>succeeded)add('rescue');
    }
  }
  return {source,courses,timing,report,earliest,equal,cache,pairing,joint,examples};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const p=path+'exam.json.gz',r=result();
  if(process.argv.includes('--write'))save(p,r);
  assert.deepEqual(read(p),r);
  console.log(digest(r));
  for(const [k,w]of Object.entries(r.report))
    console.log(k,w.sums.cold.score,w.sums.XY.score,r.pairing[k],r.joint[k]['0001']??0);
}
