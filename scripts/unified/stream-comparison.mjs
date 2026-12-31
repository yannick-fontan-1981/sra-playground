// Compare proposals only once the public actions have already been
// settled. A hypothetical success here is not an autonomous credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,game,joint,read,save,sum} from './harness.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {records,profiles} from './model-stream.mjs';
import {branch,status} from './model-alternatives.mjs';

const origin='c6a64129adf2b8d5827e8d2059ffc3ad6f449de7';
const file=(dir,p,i)=>join(dir,'U678frozen-'+p+'-'+i+'.json.gz');
const has=t=>!!t.commands?.length;
const sameCommands=(x,y)=>digest(x.commands??null)===digest(y.commands??null);
const group=['updated','local'],control=['updated','algebra'];

export function verifyStream(s,row){
  assert.equal(s.code,row.code);
  assert.equal(s.source,origin);
  assert.equal(s.hash,row.hash);
  assert.equal(s.version,digest(profiles[s.profile]));
  assert.equal(s.observations.length,row.gestures);
  if(s.path)assert.equal(digest(s.path),s.hash);
  const fresh=initialEffort();
  let left={...fresh};
  for(const [i,t]of s.observations.entries()){
    const p=row.answered[i];
    assert.equal(t.at,i+1);
    assert.equal(t.level,p.level);
    assert.equal(!!t.credit,row.reached.includes(t.at));
    assert(Number.isInteger(t.branches)&&t.branches>=0&&t.branches<=32);
    assert.equal(t.why==='offered',!!t.first);
    for(const [k,v]of Object.entries(t.bill)){
      assert(Object.hasOwn(left,k)&&Number.isInteger(v)&&v>0);
      left[k]-=v;
      assert(left[k]>=0);
    }
    if(t.credit)left={...fresh};
    if(t.commands){
      assert(t.commands.length>0&&t.commands.length===t.length&&t.status==='supported'&&t.complete);
      assert.deepEqual(t.commands[0],t.first);
    }
    if(t.recovery){
      assert(t.recovery.approved&&t.recovery.matched);
      assert.deepEqual(s.observations[i-1].proof,t.recovery);
      assert(!s.observations[i-1].credit);
    }
    if(t.proof?.support){
      const {source,target,reads}=t.proof.support;
      assert(!reads.includes(source)&&!reads.includes(target));
      assert.equal(t.proof.spent,0);
    }
  }
  return s;
}

function occurrences(row,streams,pair=group){
  const [a,b]=pair.map(k=>verifyStream(streams[k],row));
  const list=[];
  assert.equal(a.opening,b.opening);
  for(const [i,x]of a.observations.entries()){
    const y=b.observations[i];
    if(sameCommands(x,y))continue;
    for(const [j,t]of [x,y].entries())if(has(t)){
      const {at,level}=t;
      const from=i?streams.path[i-1].after:a.opening;
      const remaining=game.get(row.code).budgets[level-1]-(i-(row.reached[level-2]??0));
      assert(t.commands.length<=remaining);
      const prior={from,remaining,commands:t.commands};
      list.push({at,level,profile:pair[j],both:has(x)&&has(y),prior,seal:digest(prior),
        reference:row.reached[level-1]-i});
    }
  }
  return list;
}

export async function replay(dir,index,pair=group){
  assert(pair===group||pair===control);
  const r=records()[index];
  assert(r);
  const inputs=Object.fromEntries(pair.map(k=>[k,read(file(dir,k,index))]));
  const path=inputs[pair[1]].path;
  const trials=occurrences(r,{...inputs,path},pair);
  const d=dispatcher(joint.witnesses.find(t=>t.code===r.code).joint.seed);
  try{
    for(const t of trials){
      const result=await branch(d,r,path,t);
      assert.deepEqual(await branch(d,r,path,t),result);
      t.result=result;
      t.status=status(t);
    }
  }finally{d.close()}
  return {source:origin,code:r.code,hash:r.hash,trials,runs:2};
}

function tally(items,key){
  const out={};
  for(const t of items){const k=key(t);out[k]=(out[k]??0)+1}
  return out;
}
export function summarize(sources,pair=group){
  const counts={};
  for(const k of Object.keys(profiles)){
    const a=sources.map(t=>t.profiles[k]),all=a.flatMap(r=>r.observations);
    const offered=all.filter(t=>t.first),verified=all.filter(has);
    const budgets=Object.fromEntries(Object.keys(initialEffort()).map(k=>[k,sum(all,t=>t.bill[k]??0)]));
    counts[k]={reasons:tally(all,t=>t.why),opportunities:all.length,
      supported:verified.length,same:verified.filter(t=>t.same).length,
      aligned:offered.filter(t=>t.same).length,continuing:offered.filter(t=>t.continuing).length,
      recovered:tally(all.filter(t=>t.recovery),t=>t.recovery.type),
      approved:all.filter(t=>t.proof?.approved).length,used:verified.filter(t=>t.recovery).length,
      maximum:Math.max(...all.map(t=>t.branches)),budgets,cpuUs:sum(a,t=>t.cpuUs),
      peakKiB:Math.max(...a.map(t=>t.peakKiB))};
  }
  const trials=sources.flatMap(x=>(pair===control?x.check:x.trials).map(t=>({...t,code:x.code})));
  const changed=new Set(trials.map(t=>t.code+'/'+t.at));
  const episodes=new Set(trials.map(t=>t.code+'/'+t.level));
  const sides={};
  for(const name of pair){
    const entries=trials.filter(t=>t.profile===name);
    const first=Object.values(Object.groupBy(entries,t=>t.code+'/'+t.level)).map(g=>g[0]);
    sides[name]={all:tally(entries,t=>t.status),
      unpaired:tally(entries.filter(t=>!t.both),t=>t.status),
      paired:tally(entries.filter(t=>t.both),t=>t.status),first:tally(first,t=>t.status),
      credits:entries.filter(t=>t.result.stop==='credit').length,
      episodes:[...new Set(entries.filter(t=>t.result.stop==='credit').map(t=>t.code+'/'+t.level))]};
  }
  return {counts,sides,changes:changed.size,episodes:episodes.size,
    trials:trials.length,returns:sum(trials,t=>2*(t.at-1+t.result.observed.length))};
}
export function verifyArchive(report){
  assert.equal(report.source,origin);
  const rows=records();
  assert.equal(report.sources.length,rows.length);
  for(const [i,w]of report.sources.entries()){
    const r=rows[i];
    assert.equal(w.code,r.code);
    assert.equal(w.hash,r.hash);
    assert.equal(digest(w.path),r.hash);
    for(const k of Object.keys(profiles)){
      const s=verifyStream(w.profiles[k],r);
      assert.equal(s.profile,k);
      assert.equal(s.opening,w.opening);
    }
    const {direct,local}=w.profiles;
    // Branches count construction work, reported separately. Remove no
    // forecast, receipt, law, proposal, action or charged resource.
    const decisions=s=>s.observations.map(({branches,...v})=>v);
    assert.deepEqual(decisions(direct),decisions(local));
    assert.equal(w.runs,2);
    for(const [items,pair]of [[w.trials,group],[w.check,control]]){
      const list=occurrences(r,{...w.profiles,path:w.path},pair);
      assert.equal(items.length,list.length);
      for(const [j,v]of items.entries()){
        const {result,prior,status:outcome,...metadata}=v;
        assert.deepEqual({...metadata,prior},list[j]);
        assert(result.observed.length<=prior.commands.length);
        assert.equal(outcome,status(v));
      }
    }
  }
  assert.deepEqual(summarize(report.sources),report.summary);
  assert.deepEqual(summarize(report.sources,control),report.secondary);
  return report.summary;
}
export function assemble(dir){
  const sources=records().map((row,i)=>{
    let path,opening;
    const data=Object.fromEntries(Object.keys(profiles).map(k=>{
      const run=verifyStream(read(file(dir,k,i)),row);
      assert.equal(run.profile,k);
      path??=run.path;opening??=run.opening;
      assert.equal(run.opening,opening);
      delete run.path;
      return [k,run];
    }));
    const a=read(file(dir,'checked',i));
    const other=read(file(dir,'additional',i));
    for(const entry of [a,other]){
      assert.equal(entry.code,row.code);assert.equal(entry.hash,row.hash);
      assert.equal(entry.source,origin);assert.equal(entry.runs,2);
    }
    return {code:a.code,hash:row.hash,opening,path,profiles:data,runs:a.runs,trials:a.trials,check:other.trials};
  });
  const report={source:origin,
    scope:'Ten public development trajectories. Fixed commands. Alternate suffixes with no replanning.',
    sources,summary:summarize(sources),secondary:summarize(sources,control)};
  verifyArchive(report);
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,dir,n]=process.argv.slice(2);
  if(mode==='replay'||mode==='additional'){
    const index=Number(n);assert(Number.isInteger(index)&&index>=0&&index<10);
    const dest=file(dir,mode==='replay'?'checked':'additional',index);
    assert(!existsSync(dest));
    const x=await replay(dir,index,mode==='replay'?group:control);
    save(dest,x);console.log(x.code,x.trials.length);
  }else{
    assert.equal(mode,'archive');assert(n&&!existsSync(n));
    const result=assemble(dir);save(n,result);
    console.log(result.summary.sides);
  }
}
