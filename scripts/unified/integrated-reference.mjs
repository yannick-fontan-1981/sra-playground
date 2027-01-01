// Read-only examiner. No ranking, best-of union or access to reserved
// runs. Every row comes from one already recorded native trajectory.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,sum,digest} from './harness.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {reviews} from './decision-account.mjs';

export const suites=[
  {id:'H',tag:'722b',key:'intact',note:'U727-cloture',
    receipt:'c315bcda0ed50801e3c656a4e4c89d905fd9b370',
    arms:{'H':'base'}},
  {id:'HP',tag:'726b',key:'passive',note:'U727-cloture',
    receipt:'803ec94b9dc5ad432a213f849e5b28b7ca26244d',
    arms:{'HP':'passive'}},
  {id:'R',tag:'723b',key:'coexistence',note:'U727-cloture',
    receipt:'01f7ad728b3d38d60441ba07d4028e32c9e83f10',
    arms:{'R':'relay'}},
  {id:'V',tag:'728b',key:'privation',note:'README#u728b--p2--dépendances-et-privation-reproduites',
    receipt:'bb36f96e722ea998b87999d9499e307b09311b96',
    arms:{'V':'reference','VP':'borrowwatch','VB':'borrow','VD':'borrowlocal','VS':'borrowalways'}},
  {id:'O',tag:'733b',key:'programmes',note:'U733-projets-fournis',
    receipt:'646e62e5470624fd7884986fcfbb52e2f406ba28',
    arms:{'O':'provided','O0':'raw','OD':'direct','OS':'first','K0':'model'}},
  {id:'K',tag:'814b',key:'native',note:'U814-resultats',
    receipt:'c81825f98f5c71af931704bd69d1bc519c5d25d5',
    arms:{'K':'model','K0term':'prior','Kwatch':'watch','Klearn':'nolearning','Krigid':'rigid','Kforget':'forget','KD':'direct','KS':'firstbinding','Kcache':'cacheonly','Korder':'permuted'}},
  {id:'F',tag:'815b',key:'relay',note:'U815-resultats',
    receipt:'af080dad3a69eec6949bb4f4cdeab2319100738b',
    arms:{'F':'either','Fmin':'guarded','Fsingle':'single','Fimm':'immediate','Flate':'late'}},
  {id:'Kunit',tag:'826b',key:'native',note:'U826-resultats',
    receipt:'03dc638963590d2960c9ea19770ba55d8b55d65a',
    arms:{'Kunit':'model','Kdelay':'prior','Krep':'simple'}}
];
const path='docs/unified/evidence/U828-integrated.json.gz';
const same=(a,b)=>digest(a)===digest(b);
const by=(names,fn)=>Object.fromEntries(names.map(n=>[n,fn(n)]));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const round=n=>Math.round(n*1000)/1000;
const total=(a,fn)=>a.every(x=>Number.isFinite(fn(x)))?round(sum(a,fn)):null;
const rate=(a,fn)=>a.filter(fn).length;
const populations=['A','B','all'];
function groups(rows,fn){
  return by(populations,k=>fn(k==='all'?rows:rows.filter(r=>r.set===k),k));
}
export function receipt(s){
  const filename='docs/unified/evidence/U'+s.tag+'-'+s.key+'.json.gz';
  const blob=git('rev-parse',s.receipt+':'+filename);
  assert.equal(blob,git('hash-object',filename),filename);
  return {filename,blob,release:s.receipt};
}

function command(t){
  return [t.level,t.action,t.point?[t.point.x,t.point.y]:null,t.after];
}
export function compact(r,item={}){
  const {code,levels,opening,seed,won,steps}=r,unit=openCode(code);
  assert.equal(unit.rights,'development-native');
  assert.equal(levels,unit.levels);
  assert.equal(r.view,'native');
  assert.equal(r.hash,digest(steps));
  assert.equal(r.finished,won===levels);
  const trajectory=steps.map(command);
  assert(trajectory.every(v=>typeof v[3]==='string'));
  if(item.seal)assert.equal(item.seal,digest(r));
  if(r.modelSteps!=null){
    assert.equal(steps.length,r.modelSteps+r.delegated);
    assert.equal(won,r.modelCredits+r.delegatedCredits);
  }
  const record={code,levels,opening,seed,won,complete:r.finished,set:unit.population,
    steps:steps.length,undo:rate(steps,t=>t.action==='undo'),reset:rate(steps,t=>t.action==='reset'),
    commands:digest(trajectory),raw:r.hash,
    cpuMs:r.cpuUs==null?null:round(r.cpuUs/1000),
    jobCpuMs:item.cpuUs==null?null:round(item.cpuUs/1000),
    cycleMs:r.decisionAndReturnMs??r.elapsedMs??null,jobMs:item.elapsedMs??null,
    workerKiB:item.peakKiB??null,
    fromK:r.modelCredits??null,fromH:r.delegatedCredits??null,
    stepsK:r.modelSteps??null,stepsH:r.delegated??null};
  return {record,trajectory};
}
function localView(key,result){
  if(key==='R')return result.events.map(t=>({authority:t.winner,available:Object.keys(t.offered??{})}));
  if(key!=='K')return;
  return result.events.map(({proof:p})=>({
    inputs:p.inputs,needs:p.requests.map(q=>({rel:q.rel,end:q.end,effect:q.effect})),
    offers:p.candidates.map(t=>t.first),selected:p.project?.constraint,
    continued:p.project?.revalidated,stop:p.lack
  }));
}
export function firstGap(t,k,r){
  const i=t.at-1;
  const candidate=k.views[i],control=r.views[i],command=t.right;
  const offered=!!command&&!!candidate?.offers.some(o=>o?.d===command[1]&&same(o.p??null,command[2]));
  return {code:t.code,at:t.at,delta:t.levelDelta,candidate,control,offered,
    end:k.views.at(-1).stop,creditK:k.record.won,creditR:r.record.won};
}
export function totals(rows){
  const base={games:rows.length,complete:rate(rows,t=>t.complete),first:rate(rows,t=>t.won>0),
    inactive:rate(rows,t=>!t.steps)};
  if(!rows.length)return base;
  const fields=['levels','won','steps','undo','reset','cpuMs','jobCpuMs','cycleMs','jobMs',
    'fromK','fromH','stepsK','stepsH'];
  const memory=rows.map(t=>t.workerKiB);
  return {...base,...by(fields,k=>total(rows,t=>t[k])),
    maxKiB:memory.every(Number.isFinite)?Math.max(...memory):null};
}

export function divergence(first,second){
  const a=first.record,b=second.record;
  for(const field of ['code','levels','opening','seed','set'])assert.equal(a[field],b[field],a.code+'/'+field);
  const min=Math.min(a.steps,b.steps);
  let n=0;
  while(n<min&&same(first.trajectory[n],second.trajectory[n]))n++;
  if(n<min)assert(!same(first.trajectory[n].slice(0,-1),second.trajectory[n].slice(0,-1)),
    'shared actions yielded different public states '+a.code);
  const equal=n===min&&a.steps===b.steps;
  if(equal)assert.equal(a.won,b.won);
  return {code:a.code,set:a.set,equal,prefix:n,levelDelta:a.won-b.won,
    gameDelta:Number(a.complete)-Number(b.complete),stepsDelta:a.steps-b.steps,
    ...!equal&&{at:n+1,left:first.trajectory[n]?.slice(0,-1)??null,
      right:second.trajectory[n]?.slice(0,-1)??null}};
}
function balance(xs){
  const count=(key,positive)=>sum(xs,t=>Math.max(0,(positive?1:-1)*t[key]));
  return {paired:xs.length,same:rate(xs,t=>t.equal),aligned:sum(xs,t=>t.prefix),
    more:count('levelDelta',true),less:count('levelDelta',false),
    gained:count('gameDelta',true),lost:count('gameDelta',false),stepsDelta:sum(xs,t=>t.stepsDelta),
    diverging:rate(xs,t=>!t.equal&&!!t.left&&!!t.right),
    shorter:rate(xs,t=>!t.equal&&!t.left),longer:rate(xs,t=>!t.equal&&!t.right)};
}
function compare(left,right){
  const control=new Map(right.map(t=>[t.record.code,t]));
  const items=left.map(t=>divergence(t,control.get(t.record.code)));
  return {summary:groups(items,balance),items};
}
function checkRoster(items,short){
  const codes=items.map(t=>t.record.code).sort();
  const scope=short?['AMZE','CAVA','ZIPP']:registry.map(t=>t.code).sort();
  assert.deepEqual(codes,scope);
}
function supplied(t,s){
  if(s.id==='O')return t.result.stats;
  if(s.id==='F')return t.report.stats;
  if(s.id==='K'||s.id==='Kunit')return t.report.data;
}
function details(source,arm,kind,items,table){
  const src=source?.[arm];
  if(!src)return;
  return by(populations,k=>{
    const value=src[k],stats=table[k],subset=items.filter(t=>k==='all'||openCode(t.result.code).population===k);
    assert.equal(value.won,stats.won);
    assert.equal(value.steps??value.gestures,stats.steps);
    assert.equal(value.complete??value.full,stats.complete);
    if(kind==='F'){
      assert.equal(value.modelCredits,stats.fromK);
      assert.equal(value.rescueCredits,stats.fromH);
      const {branches,offers,deferred,onlyModel,onlyH,switches,charged,initial,decision,active,live,
        job,workerCpuMs,childCpuMs,historicalMs}=value;
      return {branches,offers,deferred,onlyModel,onlyH,switches,charged,initial,decision,active,live,
        job,workerCpuMs,childCpuMs,historicalMs};
    }
    const {maxBranches,spent,partial,cuts,stops,readOpenings,events,withNeed,needs,eligible,projects,offered,admissible,
      multi,multiPlayed,continued,remobilized,verifiedMulti,actualMulti,rejected,activeForms,requested,
      revisions,duration,detail,driverCpuMs,driverMs,recordsMs}=value;
    assert(maxBranches<=32);
    const records=subset.flatMap(t=>t.result.events);
    assert.equal(records.length,events);
    const measured=reviews(records);
    assert.equal(measured.image.returns,value.visual);
    assert.equal(measured.terminal.returns,value.terminals);
    assert.equal(measured.image.measured,value.visuallyMeasured);
    assert.equal(measured.actions,stats.steps);
    return {maxBranches,spent,partial,cuts,stops,readOpenings,events,withNeed,needs,eligible,projects,offered,
      admissible,multi,multiPlayed,continued,remobilized,verifiedMulti,actualMulti,rejected,activeForms,requested,
      revisions,duration,detail,driverCpuMs,driverMs,recordsMs,measured};
  });
}

export function assemble(s,t){
  const roster={},results={};
  let revision;
  for(const [key,arm]of Object.entries(s.arms)){
    const old=s.id==='V'?t.runs.find(r=>r.arm===arm):t.run;
    const items=old?old.records.map(result=>({result})):t.items.filter(i=>i.arm===arm);
    const records=items.map(item=>{
      const rev=item.source??item.result.source;
      if(!revision)revision=rev;
      assert.equal(rev,revision);
      if(item.origin)assert.equal(item.origin.code,item.result.code);
      if(t.index)assert.equal(rev,t.index.source);
      return {...compact(item.result,item),views:localView(key,item.result)};
    });
    assert.match(revision,/^[0-9a-f]{40}$/);
    checkRoster(records,s.id==='V');
    const list=records.map(r=>r.record),table=groups(list,totals);
    results[key]={suite:s.id,arm,table,more:details(supplied(t,s),arm,s.id,items,table),list};
    roster[key]=records;
  }
  return {revision,roster,results};
}

export function integrated(){
  const matrix={},roster={},sources={};
  for(const s of suites){
    const check=receipt(s);
    const {results,revision,roster:part}=assemble(s,read(check.filename));
    Object.assign(matrix,results);
    Object.assign(roster,part);
    sources[s.id]={...check,revision,document:s.note};
    console.log(s.id,revision,Object.keys(part).length);
    global.gc?.();
  }
  const versus={};
  for(const [name,rows]of Object.entries(roster)){
    const baselines=matrix[name].suite==='V'?['V','H']:['H','K'];
    for(const k of baselines)if(name!==k)versus[name+'/'+k]=compare(rows,roster[k]);
  }
  for(const [left,right]of [['K','R'],['K','O'],['K','KD'],['K','KS'],['K','K0'],
    ['K0','O'],['O','OS'],['O','O0'],['F','Flate'],['F','Fmin'],['F','Fsingle'],['F','Fimm'],
    ['Kunit','Kdelay'],['Kunit','Krep'],['Kunit','KD'],['VB','VS'],['VB','VD']])
    versus[left+'/'+right]=compare(roster[left],roster[right]);
  assert.equal(versus['HP/H'].summary.all.same,40);
  assert.equal(versus['KD/K'].summary.all.same,40);
  assert.equal(versus['Kunit/K'].summary.all.same,40);
  const controls={H:matrix.H.table.all,HP:matrix.HP.table.all,V:matrix.V.table.all,
    K:matrix.K.table.all,F:matrix.F.table.all};
  for(const [name,t]of Object.entries(controls))
    console.log(name,t.games,t.complete,t.won,t.steps,t.fromK??'-',t.fromH??'-');
  const lookup=(name,code)=>roster[name].find(t=>t.record.code===code);
  const gaps=versus['K/R'].items.filter(t=>t.levelDelta<0)
    .map(t=>firstGap(t,lookup('K',t.code),lookup('R',t.code)));
  return JSON.parse(JSON.stringify({sources,matrix,versus,gaps}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const out=process.argv[2]??path;
  const data=integrated();
  if(process.argv[2]){assert(!existsSync(out));save(out,data)}
  assert.deepEqual(read(out),data);
  console.log('verified',digest(data));
}