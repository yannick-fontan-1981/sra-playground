// Compare only after termination. The verifier never participates in planning.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {labels} from '../iv03/common.mjs';
const local=f=>new URL(f,import.meta.url);
const read=f=>JSON.parse(readFileSync(f));
const old=read(local('../iv05/ss11.json')).summaries,guards=read(local('../iv05/protected.json'));
const modes='base observe I C M IC IM CM full entry outside return obligation restore mute rollback'.split(' ');
const folder=process.argv[2];
const src=f=>read(join(folder,f+'.json'));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const first=(xs,ys)=>xs.findIndex((x,i)=>!eq(x,ys[i]))+1||null;
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const dir=local('comparison.json');
const round=n=>+n.toFixed(3);
function collect(){
  const byMode=Object.fromEntries(modes.map(m=>[m,src(m)])),base=byMode.base;
  const runs=modes.map(mode=>{
    const r=byMode[mode];
    assert.equal(r.mode,mode);
    for(const k of ['actions','initial','triplets','transitions'])assert.equal(r[k].length,240);
    for(const [i,x] of r.initial.entries()){
      for(const k of ['why','check'])assert.equal(x[k],r.triplets[i][k]);
      if(r.rows.length){
        const fields=r.rows[i].fields;
        assert.deepEqual(Object.keys(fields),labels);
        for(const k of labels){
          assert.equal(fields[k].status,fields[k].text?'orange':'missing');
          if(Object.hasOwn(x,k))assert.equal(fields[k].text,x[k]);
        }
      }
    }
    assert.equal(r.rows.length,['mute','base','rollback'].includes(mode)?0:240);
    const changes=r.initial.flatMap((x,i)=>x.observed===r.triplets[i].observed?[]:[i+1]);
    const delayed=byMode.observe.contacts.filter(c=>c.novel).flatMap(c=>{
      const j=r.transitions.indexOf(base.transitions[c.n-1]);
      return j<0||j+1>c.n?[[c.n,j<0?null:j+1]]:[];
    });
    const tests=[51,61,70].map(n=>r.transitions.indexOf(base.transitions[n-1])+1||null);
    const protectedDelay=[51,61,70].flatMap((n,i)=>tests[i]===null||tests[i]>n?[[n,tests[i]]]:[]);
    const alerts=r.rows.filter(x=>x.fields.question.text);
    const uses=r.rows.filter(x=>x.fields.usedAt.text).map(x=>[x.n,x.fields.usedAt.text]);
    const fields=Object.fromEntries(labels.map(k=>[k,r.rows.filter(x=>x.fields[k].text).length]));
    const relevant=r.events.map(d=>{
      const {at,original,alternative,taken,observedAt,rule,sources,comparison,outcome,next,applied=false}=d;
      const reoffered=r.decisions.find(x=>x.at>at&&original.test&&x.taken.test===original.test);
      const completed=r.contacts.find(x=>x.n>at&&x.target===original.target&&x.command===original.terminal&&x.from?.join(',')===original.stance);
      return {at,rule,applied,sources,original,alternative,taken,comparison,observedAt,outcome,next,
        returnedOffer:reoffered?.at??null,returnedTest:original.test?completed?.n??null:null};
    });
    const firstPlan=r.series.find((x,i)=>!eq(x,base.series[i]))?.[0]??null;
    const costs={wall:round(r.wall),direct:round(r.monitor+r.elapsed+r.projectionMs),
      monitor:round(r.monitor),planning:round(r.elapsed),acquisitionText:round(r.projectionMs)};
    const summaries=r.horizons.map(({objections,...h})=>({...h,questions:alerts.length?objections.length:null}));
    return {mode,trace:r.trace,source:r.source,firstCredit:r.firstCredit,costs,
      horizons:summaries,events:relevant,firstPlan,firstCommand:first(base.actions,r.actions),
      changedCommands:r.actions.filter((a,i)=>!eq(a,base.actions[i])).length,
      changedReturns:r.transitions.filter((a,i)=>a!==base.transitions[i]).length,
      tests,protectedDelay,firstOtherMissingOrLate:delayed[0]??null,fields,uses,
      silent:r.rows.length?r.rows.length-alerts.length:null,changes:changes.length,
      inputs:hash(r.actions),physical:hash(r.transitions),series:hash(r.series),
      alertAt:alerts.map(x=>x.n)};
  });
  for(const m of ['observe','full']){
    const r=byMode[m];
    const archive=r.initial.map(({why,check,observed},i)=>{
      const changed=r.triplets[i].observed!==observed;
      const enriched=changed?r.triplets[i].observed:null;
      const when=changed?r.snapshots.find(s=>s.changed.some(([n,x])=>n===i+1&&x===enriched))?.when:null;
      if(changed)assert.ok(when>i+1);
      return [why,check,observed,enriched,when];
    });
    const dest=local(m+'-fields.json');
    if(process.argv.includes('--write'))writeFileSync(dest,JSON.stringify(archive)+'\n');
    else assert.deepEqual(archive,read(dest));
  }
  const protectedRuns=guards.map(({game,mode})=>src(game+'-'+mode));
  const result={runs,protectedRuns};
  const sample=Object.fromEntries(['observe','full','IC'].map(m=>{
    const r=byMode[m];
    const windows=[13,14,16,17,18,25,27,35,36,43,44,50,51,52,53,54,55,56,61,62,63,70,71,80,95,97,107];
    return [m,{events:r.events.filter(d=>d.applied||d.at===36),series:r.series.filter(([n])=>n<=80),
      contacts:r.contacts,rows:windows.map(n=>({n,atReturn:r.rows[n-1],atClosure:r.triplets[n-1].observed}))}];
  }));
  if(process.argv.includes('--write')){
    writeFileSync(dir,JSON.stringify(result)+'\n');
    for(const [m,x] of Object.entries(sample))writeFileSync(local(m+'.json'),JSON.stringify(x)+'\n');
  }else for(const [m,x] of Object.entries(sample))assert.deepEqual(x,read(local(m+'.json')));
  return result;
}
const {runs,protectedRuns}=folder?collect():read(dir);
if(folder&&!process.argv.includes('--write'))assert.deepEqual(JSON.parse(JSON.stringify({runs,protectedRuns})),read(dir));
for(const m of ['observe','full']){
  const run=runs.find(x=>x.mode===m);
  const rows=read(local(m+'-fields.json'));
  for(const h of run.horizons){
    const slice=rows.slice(0,h.n),text=at=>slice.map(([why,check,initial,final,when])=>
      ({why,check,observed:when&&when<=at?final:initial}));
    assert.equal(hash(text(0)),h.initial);
    assert.equal(hash(text(240)),h.enriched);
    assert.equal(hash(text(h.n)),h.fields);
  }
}
const all=Object.fromEntries(runs.map(x=>[x.mode,x]));
assert.deepEqual(runs.map(r=>r.mode),modes);
for(const r of runs){
  assert.equal(r.source,old[0].source);
  assert.equal(r.firstCredit,null);
  assert.ok(r.costs.direct<10000);
  assert.deepEqual(r.horizons.map(x=>x.returns),[80,160,240]);
  console.log(r.mode,r.tests,r.firstPlan,r.firstCommand,r.horizons.map(x=>x.closed),r.costs.direct,r.costs.wall);
}
for(const [a,b] of Object.entries({observe:'base',entry:'M',outside:'M',return:'IM',obligation:'IC',
  mute:'full',restore:'full',rollback:'base'})){
  for(const k of ['trace','inputs','physical','series'])assert.equal(all[a][k],all[b][k],a+' '+k);
  for(const [i,h] of all[a].horizons.entries())for(const k of ['fields','tickets','initial','enriched'])
    assert.equal(h[k],all[b].horizons[i][k]);
}
for(const [m,arm] of [['observe','observe'],['I','active']]){
  const original=old.find(o=>o.mode===arm);
  assert.equal(all[m].trace,original.trace);
  for(const [i,k] of ['at80','at160','final'].entries())for(const key of ['commands','tickets','fields','closed'])
    assert.equal(all[m].horizons[i][key],original[k][key]);
}
assert.deepEqual(all.full.tests,[50,43,52]);
assert.deepEqual(all.full.events.map(d=>[d.at,d.observedAt??null]),[[36,43],[44,50],[51,52],[53,null]]);
assert.deepEqual(all.full.events[0].returnedTest,63);
assert.deepEqual(all.full.events[0].returnedOffer,56);
assert.deepEqual(all.full.protectedDelay,[]);
assert.deepEqual(all.I.protectedDelay,[[51,52]]);
assert.deepEqual(all.C.protectedDelay,[[61,62]]);
assert.equal(protectedRuns.length,12);
for(const [i,run] of protectedRuns.entries()){
  const stable=({wallMs,directMs,...r})=>r;
  assert.deepEqual(stable(run),stable(guards[i]));
  assert.ok(run.directMs<2000);
}
console.log('All 16 cold sessions, 12 native safeguards, 2 archived paths and targeted withdrawals verified');
