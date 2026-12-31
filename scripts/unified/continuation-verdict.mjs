// Retrospective only. No restoration from a different trajectory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {settings,geometry} from './continuation-probe.mjs';
import {check,digest,read,save} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';

export const archive='docs/unified/evidence/U735c-interruption.json.gz';
const ref='docs/unified/evidence/U683o-model.json.gz';
const equal=(a,b)=>digest(a)===digest(b);
const scores=(s,key='won')=>s.map(t=>t[key]);
const account=r=>r.decisions.slice(r.cut.after).filter(d=>d.inspection.selected).length;
function counts(r){
  const after=r.cut.after;
  const d=r.decisions[after];
  const acquired=r.cut.before.map(t=>({actor:t.actor,visibleAt:
    1+r.decisions.slice(0,after).findIndex(x=>x.inspection.localRules.some(u=>u.actor===t.actor))}));
  const ss=r.steps[after];
  const visible=ss.point?[ss.point.x,ss.point.y]:ss.action;
  return {id:r.name,won:r.won,gestures:r.steps.length,cut:after,second:r.cost[1],
    first:visible,extra:account(r),acquired,kept:d.inspection.localRules.map(x=>x.actor),
    undo:r.steps.filter(s=>s.action==='undo').length,reset:r.steps.filter(s=>s.action==='reset').length,
    hash:r.hash,elapsed:r.stats.time,cpu:(r.stats.cpu.user+r.stats.cpu.system)/1000,
    memory:r.stats.peakKiB};
}
function matrix(rows,prefix,count){
  const group=Array.from({length:count},(_,i)=>rows[prefix+i]);
  const earned=scores(group);
  const minima=group.flatMap((r,i)=>!r.finished||group.some((s,j)=>s.finished&&j!==i&&(j&i)===j)?[]:[i]);
  return {earned,minima};
}
export function validate(t){
  const {data}=t,keys=Object.keys(settings),old=read(ref);
  assert.equal(t.source,digest(old));
  assert.deepEqual(Object.keys(data).sort(),keys.slice().sort());
  const {control,treatment,noRenewal,blank,base}=data;
  for(const x of [control,treatment]){
    const prev=old.runs.find(r=>r.policy==='counted-'+x.config.policy).records.find(z=>z.code===x.code);
    assert.equal(prev.hash,x.hash);
    assert.equal(prev.physical,x.proof.physical);
    assert.deepEqual(prev.reached,x.proof.reached);
  }
  for(const [name,r] of Object.entries(data)){
    openCode(r.code);check(r);
    assert.equal(r.code,control.code);
    assert.equal(name,r.name);assert.deepEqual(r.config,settings[name]);
    assert.equal(r.view,'native');
    assert.equal(r.steps.length,r.proof.count);
    assert.equal(r.steps.length,r.decisions.length);
    assert.equal(r.hash,r.proof.hash);
    assert.equal(r.won,r.proof.won);
    assert.equal(r.cost[0],r.cut.after);
    assert.equal(r.cut.opening,r.steps[r.cut.after-1].after);
    assert.equal(r.cut.opening,control.cut.opening);
    assert.equal(r.decisions[r.cut.after].left,control.decisions[control.cut.after].left);
    const parent=r.config.policy===control.config.policy?control:treatment;
    assert.deepEqual(r.cut.previous,parent.cut.previous);
    assert.deepEqual(r.cut.before,parent.cut.before);
    assert.deepEqual(r.steps.slice(0,r.cut.after),parent.steps.slice(0,parent.cut.after));
    const mask=r.config.keep;
    const alive=r.cut.before.filter((_,i)=>!r.config.blank&&!r.config.omit?.includes('confirmed')&&
      (mask==null||!!(mask&(1<<i))));
    const decision=r.decisions[r.cut.after].inspection;
    const cleared=r.config.omit?.includes('laws');
    assert.deepEqual(alive.map(x=>cleared?{...x,contrasts:0}:x),decision.localRules);
    assert.equal(r.cut.remaining.confirmed.entries,alive.length);
    for(const [field,state] of Object.entries(r.cut.previous)){
      if(field==='confirmed'&&mask!=null||r.config.blank||r.config.omit?.includes(field))continue;
      assert.deepEqual(state,r.cut.remaining[field]);
    }
    if(r.config.post==='mute')assert.equal(account(r),0);
    for(const n of r.stats.modules)assert(!n.includes('oracle')&&!n.includes('game/'));
  }
  assert.equal(data.slowKeep7.hash,control.hash);
  assert.equal(data.quickKeep1.hash,treatment.hash);
  assert.equal(data.geometry10.hash,treatment.hash);
  assert.equal(data.geometry00.hash,data.quickKeep0.hash);
  const rows=Object.values(data).map(counts),ts=Object.values(data).flatMap(r=>r.times).sort((a,b)=>a-b);
  const matrix2=[treatment,blank,noRenewal,base];
  const scores2=scores(matrix2);
  const conditions=Object.fromEntries(['slowKeep','slowClear','quickKeep','quickClear','geometry0','geometry1']
    .map(k=>[k,matrix(data,k,k.startsWith('quick')?2:8)]));
  const sameContact=Object.entries(control.cut.previous).filter(([k,v])=>
    v.seal!==treatment.cut.previous[k].seal).map(([k])=>k);
  const unique=new Set(rows.map(x=>x.hash)).size;
  const sum=k=>rows.reduce((s,t)=>s+t[k],0);
  return {rows,unique,conditions,sameContact,scores2,
    interaction:scores2[3]-scores2[2]-scores2[1]+scores2[0],
    steps:sum('gestures'),undo:sum('undo'),reset:sum('reset'),cpu:sum('cpu'),elapsed:sum('elapsed'),
    peakKiB:Math.max(...scores(rows,'memory')),latency:[.5,.95,1].map(q=>ts[Math.ceil(ts.length*q)-1])};
}
export function collect(root){
  const data={};
  for(const name of Object.keys(settings)){
    const tag=Object.hasOwn(geometry,name)?'U735b':'U735a';
    const file=root+'/'+tag+'-'+name+'.json.gz';assert(existsSync(file),file);
    data[name]=read(file);
  }
  const t={source:digest(read(ref)),data};
  return {...t,summary:validate(t)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const t=process.argv[2]?collect(process.argv[2]):read(archive);
  const {rows,...out}=validate(t);
  assert(equal(t.summary,{rows,...out}));
  if(process.argv[3]){
    assert(!existsSync(process.argv[3]));
    save(process.argv[3],t);
  }
  console.log(JSON.stringify(out));
}
