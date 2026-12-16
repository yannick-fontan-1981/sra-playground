import assert from 'node:assert/strict';
import { readFileSync,existsSync,writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { PLAYGROUND_GAMES } from '../../../../src/games/playground-catalog.ts';

const folder=process.argv[2];
const commit='35b193ad9efae49ad2121de7f3195868f2561194';
const source=path=>execFileSync('git',['show',commit+':docs/diagnostics/sic-raisonnement-symbolique/'+path],{encoding:'utf8'});
const previous=source('rs10t/jeux.csv').trim().split(/\r?\n/).slice(1).map(line=>{
  const [code,levels]=line.split(',');
  return {code,levels:Number(levels)};
});
const complement=JSON.parse(source('rs11h/compare.json')).rows.filter(r=>['SS10','SS11','PRSM'].includes(r.code));
const playable=PLAYGROUND_GAMES.filter(g=>g.availability==='playable');
const games=playable.filter(g=>![...previous,...complement].some(r=>r.code===g.code&&r.levels===g.levels))
  .sort((a,b)=>a.code.localeCompare(b.code));
assert.equal(games.length,17);
const read=file=>readFileSync(file,'utf8').trim();
const lines=file=>read(file).split('\n').map(line=>JSON.parse(line));
const digest=data=>createHash('sha256').update(data).digest('hex');
const times=[];
const interventions=['game,level,ticket,action,kind,predicted,observed,matched,frameBefore,frameAfter'];
function load(code,arm){
  const file=join(folder,arm,code);
  if(!existsSync(file+'.timing'))return;
  const r=JSON.parse(read(file)),timing=JSON.parse(read(file+'.timing'));
  assert.equal(timing.exit,0,code);
  assert.equal(r.status,'stopped',code);
  assert.equal(r.code,code);
  assert.equal(r.actions,r.authority);
  assert.ok(['level_wall_time_budget','level_action_budget','target_levels_completed'].includes(r.reason));
  const tape=lines(file+'.public');
  assert.equal(tape[0].level,1);
  assert.equal(tape.at(-1).credits,r.levels,code);
  assert.equal(r.levelStats.filter(l=>l.won).length,r.levels);
  for(const l of r.levelStats){
    assert.ok(l.actions<=l.budget.actions);
    if(l.won)assert.ok(l.prefixHash);
  }
  if(r.reason!=='level_wall_time_budget')assert.equal(r.actions,tape.length);
  const tickets=new Map(tape.map((t,i)=>[t.observationRef,{...t,i}]));
  assert.equal(tickets.size,tape.length);
  const gsa=existsSync(file+'.gsa')?lines(file+'.gsa'):[];
  const seen=gsa.filter(s=>s.id);
  for(const d of seen){
    assert.equal(tickets.get(d.ref)?.actionRef,d.id,code+' ticket '+d.ref);
    assert.ok(d.evidence.every(ref=>tickets.get(ref)?.i<=tickets.get(d.ref).i),code+' evidence');
    const pair=c=>c?.replace(',','/');
    interventions.push([code,d.level,tickets.get(d.ref).i+1,d.id,d.kind,pair(d.predicted),pair(d.actual),
      d.matched,d.ref.split(':').at(-1),d.after.split(':').at(-1)].join(','));
  }
  times.push(timing);
  const seq=tape.map(t=>digest(JSON.stringify([t.level,t.actionRef,t.data,t.frame,t.after,t.credits])));
  const last=r.levelStats.at(-1);
  return {seq,report:{
    levels:r.levels,reason:r.reason,actions:r.actions,logged:tape.length,
    cap:last.budget.actions,ms:last.budget.activeTimeMs,perLevel:r.levelStats.map(l=>l.actions),
    completedHash:r.levelStats[r.levels-1]?.prefixHash,trace:r.trace,publicHash:digest(seq.join('')),
    seconds:Math.round((timing.end-timing.start)/1000),
    ...(arm==='B'?{experiment:{tickets:seen.length,from:seen[0]?.level,stop:gsa.at(-1)?.reason,
      matched:seen.filter(d=>d.matched===true).length,contradicted:seen.filter(d=>d.matched===false).length,
      probes:seen.filter(d=>d.kind==='test_gsa_displacement').length,
      contacts:seen.filter(d=>d.kind==='test_gsa_contact').length}}:{})
  }};
}
const rows=[];
for(const {code,name,levels} of games){
  const base=load(code,'A'),test=load(code,'B');
  if(!base||!test){console.log(code,base?.report.levels??'-','pending');continue}
  const A=base.report,B=test.report;
  assert.deepEqual([A.cap,A.ms],[B.cap,B.ms]);
  const until=A.perLevel.slice(0,A.levels).reduce((a,b)=>a+b,0);
  const index=base.seq.findIndex((v,i)=>i<test.seq.length&&test.seq[i]!==v);
  assert.ok(index===-1||index>=until,code+' different prefix');
  assert.ok(test.seq.length>=until,code+' interrupted before activation');
  if(A.levels===B.levels)assert.equal(A.completedHash,B.completedHash);
  if(B.experiment.tickets)assert.equal(B.experiment.from,A.levels+1);
  if(A.levels<levels)assert.ok(B.experiment.tickets>0||B.experiment.stop,code+' no experiment');
  if(A.levels===levels)assert.equal(A.trace,B.trace,code+' reference drift');
  const firstDifference=index>=0?index+1:null;
  const gain=B.levels-A.levels;
  console.log(code,A.levels,B.levels,B.experiment.tickets,B.experiment.stop,firstDifference);
  rows.push({code,name,levels,A,B,until,firstDifference,gain});
}
if(rows.length===games.length){
  const seconds=Math.round(times.reduce((n,t)=>n+t.end-t.start,0)/1000);
  const elapsed=Math.round((Math.max(...times.map(t=>t.end))-Math.min(...times.map(t=>t.start)))/1000);
  const peak=Math.max(...times.map(t=>times.filter(s=>s.start<=t.start&&s.end>t.start).length));
  const sum=fn=>rows.reduce((n,r)=>n+fn(r),0);
  const totals={A:sum(r=>r.A.levels),B:sum(r=>r.B.levels),gain:sum(r=>r.gain),
    actions:sum(r=>r.A.actions+r.B.actions),interventions:sum(r=>r.B.experiment.tickets),
    matches:sum(r=>r.B.experiment.matched),contradictions:sum(r=>r.B.experiment.contradicted)};
  const data={commit,playable:playable.length,seconds,elapsed,peak,totals,rows};
  console.log(JSON.stringify({...totals,seconds,elapsed,peak}));
  writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
  writeFileSync(new URL('interventions.csv',import.meta.url),interventions.join('\n')+'\n');
}
