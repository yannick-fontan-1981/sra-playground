import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [dir,record]=process.argv.slice(2);
const path=x=>new URL(x+'.json',import.meta.url);
const read=x=>JSON.parse(readFileSync(path(x)));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const names='base observe IC ICM shadow prediction memory narrow full position glyph outside opening release parent material permeable restore mute rollback defer once handoff'.split(' ');
const keys='why check observed question answer revision usedAt'.split(' ');
function compareAll(){
  const raw=Object.fromEntries(names.map(m=>[m,JSON.parse(readFileSync(join(dir,m+'.json')))]));
  const {base,observe,ICM,full}=raw;
  assert.deepEqual(read('commands'),{commands:full.commands,ts:full.ts});
  const diff=(a,b,f)=>a.findIndex((x,i)=>JSON.stringify(f(x))!==JSON.stringify(f(b[i])))+1||null;
  const first=(r,s,k)=>diff(r.ts,s.ts,t=>t[k]);
  const marks=[51,61,70];
  const trials=observe.contacts.filter(x=>x.fresh&&x.at>70).map(x=>x.at);
  const reports=[];
  for(const [mode,r] of Object.entries(raw)){
    const n=r.ts.length;
    assert.equal(mode,r.mode);
    assert.equal(r.commands.length,n);
    assert.ok(n===240||n<240&&r.ts.at(-1).credit);
    assert.equal(n,r.horizons.at(-1).n);
    const t=r.ts.map(x=>x.transition);
    assert.ok(r.ts.every((x,i)=>x.n===i+1&&x.plan.length<=16&&(!i||r.ts[i-1].after===x.before)));
    assert.ok(r.initial.every((x,i)=>x.why===r.triplets[i].why&&x.check===r.triplets[i].check));
    for(const row of r.rows){
      assert.deepEqual(Object.keys(row.fields),keys);
      for(const v of Object.values(row.fields))assert.equal(v.status,v.text?'orange':'missing');
      for(const k of keys.slice(0,3))assert.equal(row.fields[k].text,r.initial[row.n-1][k]);
    }
    const find=i=>t.indexOf(base.ts[i-1].transition)+1||null;
    const protectedAt=marks.map(find);
    assert.deepEqual(protectedAt,['base','observe','rollback'].includes(mode)?marks:[50,43,52]);
    const applied=r.events.filter(d=>d.used);
    for(const e of applied){
      assert.ok(e.cited&&e.ranked&&e.at>r.acquisition);
      assert.deepEqual(e.selected.offer,e.issued);
      assert.equal(e.view,r.log[e.at-1].begin);
    }
    const direct=r.cost.ranking+r.cost.observation+r.cost.text;
    assert.ok(direct<10000);
    reports.push({mode,n,trace:r.trace,source:r.source,protectedAt,
      credit:r.ts.find(t=>t.credit)?.n??null,horizons:r.horizons,firstTicket:first(r,ICM,'choice'),
      firstCommand:diff(r.commands,ICM.commands,x=>x),firstReturn:first(r,ICM,'transition'),
      changesFromICM:r.commands.filter((c,i)=>JSON.stringify(c)!==JSON.stringify(ICM.commands[i])).length,
      differentReturns:t.filter((c,i)=>c!==ICM.ts[i].transition).length,
      firstVersusFull:first(r,full,'transition'),firstVersusBase:first(r,base,'transition'),
      later:trials.map(i=>[i,find(i)]),acquisition:r.acquisition,proposed:r.events.filter(x=>x.selected).map(d=>d.at),
      issued:applied.map(d=>d.at),switches:r.changes,otherFamilies:r.ts.filter(t=>t.choice.startsWith('sic_')).map(t=>[t.n,t.choice]),
      series:r.ts.filter(t=>!t.index).map(t=>[t.n,t.plan]),first:r.events[0]?.selected,
      wide:r.events.filter(d=>d.used&&!d.selected.native).map(d=>d.at),
      steps:r.log.filter(p=>p.credit||p.n>=53&&p.n<=90).map(p=>[p.n,p.from,p.to,p.remote,p.credit]),
      enriched:r.initial.filter((x,i)=>x.observed!==r.triplets[i].observed).length,
      fields:keys.map(k=>r.rows.filter(x=>x.fields[k].text).length),
      dialogues:r.rows.filter(x=>x.fields.question.text).map(x=>x.n),
      costs:{direct,wall:r.cost.wall},proofs:{initial:hash(r.initial),final:hash(r.triplets),tickets:hash(r.ts),series:hash(r.ts.map(t=>t.plan))}});
  }
  const invariant=r=>[r.trace,r.commands,r.ts,r.initial,r.triplets,r.snapshots];
  for(const mode of ['restore','mute'])assert.deepEqual(invariant(raw[mode]),invariant(full));
  for(const mode of ['shadow','prediction','memory','position','glyph','outside','opening','release','parent'])
    assert.deepEqual(invariant(raw[mode]),invariant(ICM));
  for(const mode of ['observe','rollback'])assert.deepEqual(invariant(raw[mode]),invariant(base));
  assert.deepEqual(raw.shadow.predictions,read('passive').predictions);
  assert.equal(raw.mute.rows.length,0);
  assert.equal(full.log[52].exact,true);
  assert.equal(full.events[0].at,54);
  assert.equal(full.events[0].used,true);
  assert.deepEqual(full.ts.slice(0,53),ICM.ts.slice(0,53));
  assert.deepEqual(full.ts.slice(0,70),raw.handoff.ts.slice(0,70));
  assert.deepEqual(full.ts.slice(0,54),raw.once.ts.slice(0,54));
  for(const x of full.log.slice(61,81))assert.deepEqual(x.gate,full.log[12].gate);
  for(const x of full.log.slice(77,81))assert.deepEqual(x.pad,full.log[77].left);
  assert.deepEqual(full.predictions.map(p=>[p.n,p.position,p.motif]),[[59,true,true],[78,true,false]]);
  const c=full.log[77];
  assert.deepEqual(c.left.flatMap((v,i)=>v!==c.dst[i]?[i]:[]),[0,2,6,8]);
  assert.equal(hash(full.ts.map(t=>t.transition)),read('manual').returnDigest);
  return {reports,full};
}
const withoutTimes=data=>JSON.parse(JSON.stringify(data.map(({costs,...r})=>r)));
if(dir){
  const {reports,full}=compareAll();
  if(record==='--record'){
    writeFileSync(path('comparison'),JSON.stringify(reports)+'\n');
    writeFileSync(path('full'),JSON.stringify(full)+'\n');
  }else assert.deepEqual(withoutTimes(reports),withoutTimes(read('comparison')));
}
const data=read('comparison'),proof=read('full');
assert.deepEqual(data.map(r=>r.mode),names);
assert.deepEqual(data.map(r=>r.credit),[null,null,null,null,null,null,null,null,82,null,null,null,null,null,null,88,88,82,82,null,85,null,null]);
const summary=data.find(r=>r.mode==='full');
assert.equal(hash(proof.ts),summary.proofs.tickets);
assert.equal(hash(proof.initial),summary.proofs.initial);
assert.equal(hash(proof.triplets),summary.proofs.final);
assert.equal(hash(proof.commands),read('manual').issueDigest);
assert.equal(hash(proof.ts.map(x=>x.transition)),read('manual').returnDigest);
assert.deepEqual(proof.ts,read('commands').ts);
for(const r of data)console.log(r.mode,r.n,r.credit,r.horizons.map(h=>h.closed),r.issued.length,r.later.filter(([,n])=>!n).length,r.costs.direct.toFixed(1));
