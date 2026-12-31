// Closed synthetic examiner. Only the designated, explicitly labelled
// interventions ever read the oracle before an autonomous response.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {attributeLearner} from '../../src/gsa/knowledge/atlas/attribute-learner.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digest,save} from './harness.mjs';
import {distribution,sourceRevision} from './project-occasions.mjs';
import {trials,instantiate} from './disjoint-signs.mjs';

export const variants={
  current:{previous:true},random:{sample:true},simple:{basic:true},
  forecast:{immediate:true},attribute:{},direct:{direct:true},
  noHistory:{forget:true},noTest:{fixed:true},noPurpose:{ignorePurpose:true},
  noProtection:{ignoreBudget:true},information:{instantInformation:true},
  authority:{defer:true},individual:{local:true},
  noHoles:{withdraw:['world.shapes.hollow']},
  noContrast:{withdraw:['reasoning.abduction.joint']},
  noFunds:{withdraw:['mobilization.protection.funding']},
  segments:{aid:'segments'},links:{aid:'links'},law:{aid:'law'},purpose:{aid:'goal'},
  process:{aid:'method'},more:{compute:4},substitute:{oracle:true},
  both:{aid:'both'},knownSegments:{aid:'goal+segments'},knownLinks:{aid:'goal+links'},
  defined:{aid:'goal+both'}
};

function injected(w,which){
  if(which.includes('+'))return Object.assign({},...which.split('+').map(k=>injected(w,k)));
  if(which==='method')return {method:'nearest-interior'};
  const {law,successors,rings,origins,goal}=w.diagnostic();
  if(which==='law')return {law,successors};
  if(which==='goal')return {goal};
  const data={};
  if(which==='segments'||which==='both')data.segments=rings;
  if(which==='links'||which==='both')data.links=rings.map((r,i)=>[r,origins[i]]);
  assert(Object.keys(data).length);
  return data;
}
function reader(w,options,make){
  if(options.sample||options.basic)return;
  if(options.previous)return createLearner({observedActions:true,invertOcclusion:true,scopeEffect:true,
    allocateControls:true,sharePlaces:true,reviseControls:true});
  if(options.aid)return make({...options,assistance:injected(w,options.aid)});
  return make(options);
}
function firstDifference(input){
  const scene=scan(input.frame);
  const sorted=scene.objects.filter(t=>!t.rectangular)
    .sort((a,b)=>b.scale-a.scale||a.y-b.y||a.x-b.x);
  // First largest border whose centre differs. No ground truth.
  for(const t of sorted){
    const [x,y]=t.p;
    if(t.color!==input.frame[y][x])return {d:6,p:[x,y]};
  }
}
function rstream(seed){
  const initial=seed>>>0;
  let n=initial;
  return limit=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return Math.floor((n/4294967296)*limit);
  };
}
function predicted(world,before,proposal,actual){
  const anchors=proposal?.proof?.positions;
  if(!anchors||!before?.alternatives)return;
  const {origins,contents}=world.diagnostic();
  const index=anchors.map(t=>origins.findIndex(([x,y])=>x===t.at[0]&&y===t.at[1]));
  if(index.length!==origins.length||index.includes(-1))return {unregistered:true};
  const v=index.map(j=>contents[j]);
  const cases=before.alternatives;
  const hit=cases.filter(t=>digest(v)===digest(t.values)&&t.credit===actual.credit).length;
  return {size:new Set(cases.map(t=>digest(t))).size,hit,truth:v};
}

export function episode(spec,variant,name,{make=attributeLearner,defs=variants,information=true}={}){
  const w=instantiate(spec,variant),settings=defs[name];
  const seed=439+variant,toss=rstream(seed);
  const started=performance.now(),cpu=process.cpuUsage();
  const model=reader(w,settings,make),agent=model&&new PublicLearner(model);
  let gained=false,lossAt,stopped,events=[];
  for(let t=0;t<spec.budget;t++){
    const input=w.draw(),origin=digest(input);
    const suggested=agent?.consider(input);
    let command=suggested?.command,owner='learner';
    if(settings.sample){
      command={d:6,p:[toss(input.frame[0].length),toss(input.frame.length)]};
      owner='random';
    }
    if(settings.basic||settings.defer){
      command=firstDifference(input);
      owner='simple';
    }
    if(settings.oracle&&!command){command=w.assist();owner='oracle'}
    if(!command){
      stopped=model?.report?.()?.at?.(-1)?.reason??'abstention';
      agent?.stop();
      break;
    }
    const chosen=agent?.commit(command,{selected:owner==='learner'});
    const prior={t,origin,remaining:input.remaining,owner,suggested:suggested?.command,
      interpretation:suggested?.proof?.hypotheses?structuredClone(suggested.proof):undefined,
      command,selected:chosen?.alternatives?structuredClone(chosen):undefined};
    const sealed=digest(prior);
    assert.equal(digest(input),origin);
    // Everything below this point is read only after the commitment.
    const retains=w.useful(command);
    const response=w.execute(command);
    const score=predicted(w,prior.selected,suggested,response);
    const result=agent?.receive(response);
    assert.equal(digest(prior),sealed);
    events.push({prior,sealed,retains,result,score,credit:response.credit,
      after:response.credit?undefined:digest(response.frame)});
    if(!retains&&lossAt===undefined)lossAt=t;
    if(response.credit){gained=true;break}
  }
  const elapsed=performance.now()-started,used=process.cpuUsage(cpu);
  const journal=agent&&!settings.previous?model.report():[];
  const entry=journal.at(-1);
  const actionHash=digest(events.map(r=>[r.prior.command,r.credit,r.after]));
  const forecastHash=digest(events.map(r=>[r.prior.selected,r.result]));
  return {pair:spec.pair,side:spec.id,variant,opening:w.opening,optimal:w.optimal.length,
    intervention:settings.aid??(settings.oracle?'oracle':settings.compute?'extra-budget':null),
    elapsed,cpuUs:used.user+used.system,gained,length:events.length,lossAt,stopped,
    actionHash,forecastHash,
    offerings:events.filter(t=>t.prior.suggested).length,
    comparisons:events.filter(t=>t.score?.size).length,
    sharp:events.filter(t=>t.score?.size===1&&t.score?.hit).length,
    shrinks:events.filter(t=>t.result?.left<t.result?.prior).length,
    failures:events.filter(t=>t.score?.hit===0).length,
    left:entry?.left,
    clocks:journal.map(t=>({total:t.total,search:t.search,sensors:t.sensors,consultation:t.consultation,
      other:Math.max(0,t.total-t.search-t.sensors)})),
    terms:[...new Set(journal.flatMap(t=>t.calls.flatMap(h=>h.used??[])))].sort(),
    peak:Math.max(0,...journal.map(t=>t.branches)),
    ...(information&&{events,last:!gained&&entry?.proof})};
}

function counts(records){
  const total=k=>records.reduce((n,r)=>n+Number(r[k]??0),0);
  const timing=records.flatMap(t=>t.clocks);
  const budget={checks:12288,expansions:6000,transitions:30000,walks:8};
  return {worlds:records.length,credits:total('gained'),actions:total('length'),cpuUs:total('cpuUs'),
    predictions:total('comparisons'),sharp:total('sharp'),losses:records.filter(r=>r.lossAt!=null).length,
    refuted:total('failures'),peak:Math.max(...records.map(r=>r.peak)),
    terms:[...new Set(records.flatMap(t=>t.terms))].sort(),
    used:Object.fromEntries(Object.entries(budget).map(([k,full])=>[k,records.reduce((n,r)=>
      n+(r.left?((r.intervention==='extra-budget'&&['expansions','transitions'].includes(k)?4:1)*full-r.left[k]):0),0)])),
    clocks:Object.fromEntries(['total','search','sensors','consultation','other'].map(k=>[k,distribution(timing.map(t=>t[k]))]))};
}
export function campaign({defs=variants,make=attributeLearner,source=sourceRevision(),situations=trials(),appearances=[0,1,2,3]}={}){
  const before=performance.now(),cpu=process.cpuUsage();
  const conditions=Object.keys(defs);
  const rows=Object.fromEntries(conditions.map(k=>[k,[]]));
  let turn=0;
  for(const variant of appearances)for(const spec of situations){
    const codes=conditions.slice(turn).concat(conditions.slice(0,turn));
    turn=(turn+1)%conditions.length;
    for(const key of codes){
      const first=episode(spec,variant,key,{make,defs});
      const second=episode(spec,variant,key,{make,defs,information:false});
      assert.equal(first.actionHash,second.actionHash);
      assert.equal(first.forecastHash,second.forecastHash);
      assert.equal(first.gained,second.gained);
      assert(first.peak<=32);
      assert(!first.gained||first.length>=first.optimal);
      rows[key].push(first);
    }
  }
  const arms={};
  for(const key of conditions){
    const records=rows[key];
    const contrasts=Object.fromEntries(Object.entries(Object.groupBy(records,r=>r.pair))
      .map(([k,r])=>[k,r.filter(t=>t.gained).length]));
    for(let i=0;i<records.length;i+=2)assert.equal(records[i].opening,records[i+1].opening);
    arms[key]={metrics:counts(records),contrasts,records};
  }
  const elapsed=performance.now()-before,used=process.cpuUsage(cpu);
  assert(elapsed<600000);
  return {source,scope:'Constructed development only. No historical jury results.',
    appearances,config:defs,situations,arms,elapsed,cpuUs:used.user+used.system,peakKiB:process.resourceUsage().maxRSS};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=campaign();
  save(process.argv[2],data);
  for(const [k,{metrics:m,contrasts}]of Object.entries(data.arms))
    console.log(k,m.credits,m.actions,m.sharp,m.refuted,m.peak,Object.values(contrasts).join('/'));
}
