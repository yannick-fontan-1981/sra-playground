// Recompute acquisitions from pre-action receipts and public returns.
// Only the examiner imports this module. Requiring the earlier releases
// prevents a later evaluation from silently replacing its starting memory.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {sha,series} from './continuing-draw.mjs';
import {apparatus} from './continuing-world.mjs';
import {stages,stagesFor,systems,rotations,load} from './continuing-study.mjs';
import {auditSeries,difference,statistics,verifyIdentity} from './continuing-examiner.mjs';
import {emptyPacket,summarizeDeposits,isolate,validatePacket,replayDeposits}
  from '../../src/gsa/knowledge/common/deposits.mjs';
import {buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';

export const revision='559c38edfb84d04a8ae9caeabe8dd92e0787c3eb';
const control='bba1e7c094212632f0928993008870fa9a2b7131';
export const pathOf=stage=>'docs/unified/evidence/U745'+
    ({first:'b',join:'c',revise:'d',confirmation:'e'}[stage])+'-'+stage+'.json.gz';
const sum=(xs,f=x=>x)=>xs.reduce((s,x)=>s+f(x),0);
const tally=(rows,p)=>rows.filter(p).length;
const equivalent=(a,b)=>assert.equal(sha(a),sha(b));
const all=p=>systems.flatMap(s=>rotations.map(r=>p(s,r)));
const packet=x=>{
  const value=validatePacket(x.packet);
  assert.equal(sha(value),x.checksum);
  assert.equal(Buffer.byteLength(JSON.stringify(value)),x.bytes);
  return value;
};
export function checkPublic(run,rows,training,tape){
  assert.deepEqual(run.summary,statistics(run.rows));
  const result=auditSeries(rows,run.rows);
  if(run.scores)assert.deepEqual(run.scores,result);
  for(const r of run.rows){
    let key=r.opening;
    const deposit=[];
    for(const step of r.steps){
      const k=[r.packet,key].join('|');
      if(tape.has(k))equivalent(step.action,tape.get(k));
      else tape.set(k,step.action);
      const receipt=step.feedback;
      if(receipt){
        key=sha([key,step.action,receipt.after]);
        const t=receipt.result;
        if(typeof t?.signal==='boolean'){
          assert.equal(t.forecast,step.estimate);
          deposit.push(t);
        }
      }
    }
    assert.equal(r.measurements,deposit.length);
    if(training){
      assert.equal(r.stamp,sha(r.experience));
      for(const [i,t]of r.experience.measurements.entries()){
        const response=deposit[i];
        assert.equal(response.duration,t.duration);
        assert.equal(response.forecast,t.forecast);
        assert.deepEqual(t.after,[response.reading.length-1,response.reading[0]]);
        assert.equal(t.before[1]-Number(!response.signal),t.after[1]);
        assert.equal(t.before[0],t.after[0]+1);
      }
    }else assert(!Object.hasOwn(r,'experience'));
  }
  return result;
}
// The launcher waits for exit before every next fork. Windows may
// recycle a PID once that process is gone. Test for reuse of the full
// startup receipt, not uniqueness of the numerical OS handle over time.
export function checkLaunch(ids,run){
  const {pid,elapsed,cpu,startup}=run.open;
  assert(Number.isSafeInteger(pid)&&pid>0&&elapsed>0&&cpu>=0&&startup>0);
  const ticket=sha([pid,elapsed,cpu,startup]);
  assert(!ids.has(ticket),'reused startup receipt');
  ids.add(ticket);
}
export function verifyLearning(run,sources,earlier,previous,ids){
  assert.equal(run.initial,sha(previous));
  checkPublic(run,sources,true,new Map());
  checkLaunch(ids,run);
  let study,next=previous;
  const history=earlier.slice();
  for(const [j,batch]of run.batches.entries()){
    assert.equal(batch.first,sha(next));
    for(const row of run.rows.slice(j*4,j*4+4)){
      assert.equal(row.packet,batch.first);
      history.push(row.experience);
    }
    study=summarizeDeposits(history);
    next=isolate(study);
    equivalent(batch.packet,next);
    equivalent(batch.check,replayDeposits(study,next));
  }
  equivalent(study,run.study);
  equivalent(next,packet(run.final));
  return next;
}
function syntax(spec){
  return sha([spec.quantity,spec.sites.map(t=>[t.surface,t.parallel,t.aligned,t.echo,t.equal,t.lock]).sort()]);
}
function fold(row,prior){
  const {phase,system,rotation,runs}=row;
  const ids=new Set(),index=stages.indexOf(phase);
  const sequence=[0,1,2];if(rotation==='yx')sequence.splice(0,2,1,0);
  const old=prior.map(t=>t.training.final.packet);
  const original=old.at(-1)??emptyPacket();
  const source=prior.flatMap(t=>t.training.rows.map(r=>r.experience));
  assert.equal(original&&sha(original),row.initial);
  assert.equal(row.revision,revision);
  const sourceSet=sequence.slice(0,Math.min(index+1,3)).map(k=>series(revision,system,'acquire',k));
  const last=sourceSet.at(-1);
  if(row.training){
    old.push(verifyLearning(row.training,last,source,original,ids));
    checkLaunch(ids,row.exposure);
    checkPublic(row.exposure,last,false,new Map());
    if(row.forgotten){
      const f=verifyLearning(row.forgotten,last,[],emptyPacket(),ids);
      assert.equal(sha(f),runs.recent.setup.packet);
    }
  }
  const study=(row.training??prior.at(-1).training).study;
  const graph=buildLineage(row.parents.cards);
  assert.equal(graph.size,row.parents.counts.at(-1).objects);
  const expected={cold:emptyPacket(),one:old[0],two:old[1],three:old[2],isolated:isolate(study,'specific'),
    ancestor:isolate(study,'ancestor'),right:old.at(-1),ancestorRight:isolate(study,'ancestor')};
  const specs=stagesFor(phase).flatMap(p=>series(revision,system,p,null,phase==='confirmation'?2:1));
  assert.equal(row.projection,sha(specs));
  const shapes=new Set(sourceSet.flat().map(syntax));
  const overlap=specs.filter(t=>shapes.has(syntax(t)));
  assert.equal(row.cache.hits,0);
  const basis=old.at(-1);
  for(const [name,run]of Object.entries(runs)){
    const p=packet(row.packets[run.setup.packet]);
    if(expected[name])equivalent(p,expected[name]);
    if(name.startsWith('ancestor'))assert(!p.profiles.length);
    checkLaunch(ids,run);
    for(const r of run.rows)assert.equal(r.packet,sha(p));
    checkPublic(run,specs,false,new Map());
  }
  const active=index===0?'one':index===1?'two':'three';
  equivalent(basis,packet(row.packets[runs[active].setup.packet]));
  equivalent(row.identity,verifyIdentity(runs,active));
  const pairs=[];
  for(const [i,t]of specs.entries())if([9,11].includes(t.variant)){
    const left=i-(phase==='confirmation'?2:1);
    const a=apparatus(t).show(),b=apparatus(specs[left]).show();
    equivalent(a.frame,b.frame);equivalent(a.menu,b.menu);
    assert.equal(a.remaining-b.remaining,t.variant===9?0:3);
    pairs.push({at:i,other:left,kind:t.stratum});
  }
  const inventory=Object.values(runs).concat([row.training,row.exposure,row.forgotten].filter(Boolean));
  assert.equal(inventory.length,ids.size);
  const all=inventory.flatMap(t=>t.rows);
  return {program:sha((row.training??prior.at(-1).training).open.receipt),
    sample:specs.length,bases:new Set(specs.map(t=>t.base)).size,overlap:overlap.length,
    paired:pairs,processes:inventory.length,episodes:all.length,commands:sum(all,t=>t.commands),
    reachable:tally(runs.cold.scores,t=>t.reachable),cuts:sum(all,t=>t.totals.cuts),
    peak:Math.max(...all.map(t=>t.totals.branches))};
}

const cases=(data,k)=>data.flatMap(q=>{
  const t=q.runs[k];
  return t.rows.map((r,i)=>({...r,...t.scores[i],source:q.rotation==='xy'?'pressure':'observation',
    id:q.system+'/'+q.rotation+'/'+r.base+'/'+r.view}));
});
function first(changes,x,y){
  return changes.map(t=>({path:x[t.i].id,step:t.j,was:t.left,now:t.right,
    equal:t.price&&t.projects&&t.preference,old:t.from,credit:t.to}));
}
function compare(rows,a,b){
  const x=cases(rows,a),y=cases(rows,b);
  const {changes,gains,losses}=difference({rows:x},{rows:y});
  return {changes:first(changes,x,y),gains:gains.map(i=>x[i].id),losses:losses.map(i=>x[i].id)};
}
function factorial(rows,phase){
  if(phase==='first'||phase==='revise'||phase==='confirmation')return;
  const arms=['cold','one','recent','two'];
  const [base,x,y,xy]=arms.map(k=>cases(rows,k));
  const patterns={};
  const wins=[base,x,y,xy].map(seq=>tally(seq,t=>t.credit));
  for(const [i,r]of base.entries()){
    const k=[r,x[i],y[i],xy[i]].map(t=>Number(t.credit)).join('');
    (patterns[k]??=[]).push(r.id);
  }
  return {arms,wins,interaction:wins[3]-wins[1]-wins[2]+wins[0],patterns};
}
const byGroup=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f))
  .map(([k,xs])=>[k,{n:xs.length,credits:tally(xs,t=>t.credit),reachable:tally(xs,t=>t.reachable),
    wins:xs.filter(t=>t.credit).map(t=>t.id),losses:xs.filter(t=>!t.credit).map(t=>t.id)}]));
export function review(rows,phase,previous){
  const n=stages.indexOf(phase);
  assert.equal(rows.length,systems.length*rotations.length);
  const inspected=all((s,r)=>{
    const find=w=>w.find(t=>t.system===s&&t.rotation===r);
    const run=find(rows);assert.equal(run.phase,phase);
    return fold(run,previous.map(find));
  });
  assert.equal(new Set(inspected.map(t=>t.program)).size,1);
  const counts=Object.fromEntries(['epochs','processes','episodes','commands','overlap','cuts'].slice(1)
    .map(k=>[k,sum(inspected,t=>t[k])]));
  counts.peak=Math.max(...inspected.map(t=>t.peak));
  const winner=['one','two','three','three'][n];
  const a=n===0?rows:rows.filter(t=>t.rotation==='xy');
  const estimates={};
  for(const k of Object.keys(a[0].runs)){
    const trials=cases(a,k);
    const fresh=a.map(r=>r.runs[k].open);
    estimates[k]={summary:statistics(trials),
      runtime:{boot:fresh.map(t=>t.startup),cpu:fresh.map(t=>t.cpu),ms:a.map(t=>t.runs[k].ms)},
      families:byGroup(trials,t=>n===0?t.family===t.source?'same':'other':t.family),
      strata:byGroup(trials,t=>t.family+'/'+t.stratum),
      views:byGroup(trials,t=>String(t.view))};
  }
  const comparisons={};
  for(const [x,y]of [['cold',winner],['right',winner],['masked',winner],['mixed',winner],['isolated',winner],
    ['one','two'],['recent','two'],['two','three'],['ancestorRight','ancestor'],
    ['ancestorMixed','ancestor'],['cold','ancestor'],['cold','lateral']]){
    if(estimates[x]&&estimates[y])comparisons[x+'-'+y]=compare(a,x,y);
  }
  const reversal=systems.map(s=>{
    const [f,g]=rotations.map(r=>rows.find(t=>t.system===s&&t.rotation===r));
    return {forward:f.runs[winner].summary.credits,inverse:g.runs[winner].summary.credits,
      deviations:difference(f.runs[winner],g.runs[winner])};
  });
  return {inspected,counts,winner,estimates,comparisons,reversal,...phase==='join'&&{factorial:factorial(a,phase)}};
}

export function verify(stage,raw,out){
  const n=stages.indexOf(stage);assert(n>=0);
  const target=out??pathOf(stage);
  if(raw)assert(!existsSync(target));
  const records=raw?all((m,r)=>load(raw+'-'+m+'-'+r+'-'+stage+'.json.gz')):load(target).records;
  const previous=stages.slice(0,n).map(p=>load(pathOf(p)).records);
  const verdict=review(records,stage,previous);
  const report={revision,examiner:control,records,verdict};
  if(raw)writeFileSync(target,gzipSync(JSON.stringify(report),{level:9}),{flag:'wx'});
  equivalent(load(target),report);
  for(const [k,x]of Object.entries(verdict.estimates)){
    const t=x.summary;
    console.log(k,t.credits,t.episodes,t.actions,...Object.values(x.families).map(t=>t.credits));
  }
  console.log(verdict.counts);
  return verdict;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  verify(...process.argv.slice(2));
}
