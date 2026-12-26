// Offline: compare executable contact programs on the same visible
// prefix, with the same obstacles, switches and planning assumptions.
// An observed success never entails the truth of all its explanations.
import {pathToFileURL} from 'node:url';
import {save,evidence,read,digest} from './harness.mjs';
import {sources} from './graduate-bench.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {transition,wins,identify,images} from '../../src/gsa/factors/processes.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';

import {Comparisons,contacts} from '../../src/gsa/factors/contact-evidence.mjs';
const subjects=['SS02','SS03','SS04','SS05','SS06','SS07','SS08'];
const motions={...contacts,vicinity:{area:1},wide:{area:2}};
const command=(g,s,d,p)=>{
  if(d!==6||!p)return d;
  const i=g.m.cells.indexOf(g.m.hit(p));
  return -1-s.agents.indexOf(i);
};
function forecast(g,s,d,p){
  const action=command(g,s,d,p);
  const rules=move(d)?motions:d===5?{idle:null,nearest:{},joint:{}}:{idle:null,selection:{}};
  const forecasts={};
  for(const [k,op] of Object.entries(rules)){
    const scene=d===5?{...g,simultaneous:k==='joint'}:g;
    forecasts[k]=(action&&op&&transition(scene,s,action,g.tones.map(()=>op)))||s;
  }
  return forecasts;
}
const shape=s=>[s.turn,s.agents,s.crates,s.bridges,s.mirrors,s.threats,s.covered??[]];
function inspect(g,s,d,p,credit,after,forecasts){
  const result={actor:s.turn,d,...p&&{p},credit};
  const r=credit?undefined:readOccupants(g,after),actual=r?.state;
  if(!credit&&!actual)return result;
  const fits=Object.keys(forecasts).filter(k=>credit?wins(g,forecasts[k]):
    !wins(g,forecasts[k])&&identify(forecasts[k])===identify(actual));
  const outcome=credit?'credit':identify(s)===identify(actual)?'unchanged':'change';
  const horizon=d===5?images(g,s,true):undefined;
  return {...result,outcome,fits,distinct:new Set(Object.values(forecasts).map(identify)).size,
    after:actual&&shape(actual),horizon};
}

// The factual branch alone updates the running counts, after both the
// chosen intervention and the alternatives have been scored. If optimal
// explanations disagree, report ambiguity, never choose the one that fit.
export function prequential(levels,rows){
  const model=new Comparisons(),hindsight=new Map();
  const tally=()=>({total:0,common:0,local:0,commonUncertain:0,localUncertain:0});
  const primary=tally(),alternative=tally(),flips=[];
  for(const r of rows){
    const tone=levels[r.l-1].tones[r.actor];
    const common=model.best(null),local=model.best(tone);
    const usable=z=>z?.fits&&!z.credit&&move(z.d);
    for(const z of [r.original,...r.branches].filter(usable)){
      const out=z===r.original?primary:alternative;
      out.total++;
      for(const [key,rules] of [['common',common],['local',local]]){
        const found=rules.filter(k=>z.fits.includes(k)).length;
        if(found===rules.length)out[key]++;
        else if(found)out[key+'Uncertain']++;
      }
      for(const key of [null,tone]){
        if(!hindsight.has(key))hindsight.set(key,Object.fromEntries(Object.keys(motions).map(k=>[k,0])));
        const hits=hindsight.get(key);
        for(const k of z.fits)hits[k]++;
      }
    }
    if(!usable(r.original))continue;
    model.record(null,r.original.fits);
    model.record(tone,r.original.fits);
    const after=model.best(tone);
    if(local.join()!==after.join())flips.push({i:r.i,tone,before:local,after});
  }
  const best=o=>Math.max(...Object.values(o));
  const local=[...hindsight].filter(([k])=>k!==null).reduce((s,[,v])=>s+best(v),0);
  return {primary,alternative,flips,post:{common:best(hindsight.get(null)),local}};
}

function measure(row,data){
  reviewCase(row,data.trace,data.audit);
  const memory=['U141','U142'].flatMap(v=>read(evidence+v+'-inferences.json.gz').folds
    .find(f=>f.test.includes(row.code)).models.inferences);
  const x=new Relative(memory),events=data.trace.events;
  const levels=[],rows=[];
  let start=true,s,l=0;
  for(const [i,t] of events.entries()){
    if(start){x.boundary();l++;s=scan(decode(t.frame,t.w))}
    x.setup(s,t.menu);
    const g=x.scene,old=x.state;
    const {d,xy:p,credit}=t;
    if(start)levels.push({level:l,i,...g&&{w:g.w,tones:g.tones,range:g.range,
      sites:g.sites,base:shape(g.base),gates:g.gates.map(v=>[v.i,v.condition?.plates]),
      water:g.water.reduce((a,b)=>a+b,0)}});
    const n=credit?undefined:scan(decode(events[i+1].frame,t.w));
    const forks=data.audit.rows[i].forks;
    const record={i,l,d,credit,actor:old?.turn,branches:[]};
    if(g){
      record.before=shape(old);
      const challenge=(kind,d,p,credit,read)=>{
        const variants=forecast(g,old,d,p);
        const t=inspect(g,old,d,p,credit,!credit&&read(),variants);
        return {kind,...t};
      };
      record.original=challenge('observed',d,p,credit,()=>n);
      for(const q of forks){
        const {action,point}=q.command;
        record.branches.push(challenge(q.kind,action,point&&[point.x,point.y],q.result.won>=l,
          ()=>scan(decode(q.frame,t.w))));
      }
      const r=x.observe(s,n,{d,p},credit);
      if(r?.revealed?.length)record.revealed=r.revealed;
      if(r?.reconstruction!=null)record.reconstruction=r.reconstruction;
    }
    rows.push(record);
    s=n;start=credit;
  }
  const summary={};
  for(const [k,opt] of [['main',false],['other',true]]){
    const xs=rows.flatMap(t=>opt?t.branches:t.original?[t.original]:[]);
    summary[k]=Object.fromEntries(Object.entries(Object.groupBy(xs,t=>move(t.d)?'movement':t.d===5?'reflection':'choose'))
      .map(([kind,a])=>{
        const checked=a.filter(t=>t.fits&&!t.credit);
        const keys=kind==='movement'?Object.keys(motions):kind==='reflection'?['idle','nearest','joint']:['idle','selection'];
        return [kind,{n:a.length,checked:checked.length,none:checked.filter(t=>!t.fits.length).length,
          distinct:checked.filter(t=>t.distinct>1).length,counts:Object.fromEntries(keys.map(k=>[k,
          checked.filter(t=>t.fits.includes(k)).length]))}];
      }));
  }
  const law=levels.every(l=>l.tones&&!l.range)?prequential(levels,rows):undefined;
  return {code:row.code,source:row.hash,levels,rows,summary,law};
}
export function analyze(){
  const {cases}=read(archive);
  const tests=subjects.map(k=>{
    const r=measure(sources.find(t=>t.code===k),cases.find(t=>t.code===k));
    console.log(k,r.rows.length,JSON.stringify(r.summary.main));
    return r;
  });
  return {tests,proof:digest(tests)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  save(process.argv[2]??evidence+'U148h-motion.json.gz',analyze());
}
