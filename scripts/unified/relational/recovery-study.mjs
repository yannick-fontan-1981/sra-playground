import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {situationRoom,leased} from './situation-room.mjs';
import {corpus} from './recovery-cases.mjs';
import {audit} from './recovery-audit.mjs';

export const archive='docs/unified/evidence/U921b-recovery.json.gz';
export const arms={
  neither:{immediate:true,quick:true},prepare:{quick:true},reserve:{immediate:true},free:{},
  silent:{withhold:true},ledger:{ignoreLoss:true},emission:{skipReception:true},
  strict:{strict:true},rebuild:{rebuild:true},direct:{direct:true},reverse:{reverse:true},
  first:{fixed:true},deduce:{noTest:true}
};
const crossing=['free','prepare','reserve','neither'];
export const room=()=>situationRoom('recovery-seat',['conditional-recovery']);
function summarize(rows,key,trails){
  const verdicts=rows.map((x,i)=>audit(x,trails[i],initialEffort(),arms[key]));
  const scores=verdicts.map(t=>t.result);
  const summary={n:scores.length};
  for(const k of Object.keys(scores[0])){
    const v=scores.map(t=>Number(t[k]));
    summary[k]=['peak','width'].includes(k)?Math.max(...v):v.reduce((a,b)=>a+b,0);
  }
  summary.firstPaid=trails.reduce((s,u)=>s+u[0].issued.before.edges-u[0].issued.afterSearch.edges,0);
  summary.missed=scores.filter(t=>t.known&&!t.certified).length;
  summary.needed=scores.filter(t=>t.known&&!t.solved).length;
  summary.risky=scores.filter(t=>!t.known&&t.solved).length;
  summary.seal=digest(trails);
  for(let i=1;i<rows.length;i+=2){
    if(digest(rows[i].frame)!==digest(rows[i-1].frame))continue;
    // The two private events must have no effect on a pre-event promise.
    assert.deepEqual(trails[i][0].issued,trails[i-1][0].issued);
  }
  return {trails,summary,verdicts};
}
function contrast(details){
  const compare={};
  const free=details.free;
  for(const [k,v] of Object.entries(details)){
    const changes=[];
    for(const [i,t]of free.verdicts.entries()){
      const z=v.verdicts[i];
      const a=free.trails[i],b=v.trails[i];
      const j=Array.from({length:Math.max(a.length,b.length)},(_,j)=>j)
        .findIndex(m=>digest(a[m]?.issued.decision??null)!==digest(b[m]?.issued.decision??null));
      if(k==='silent'){
        assert.deepEqual(a[0].issued.afterSearch,b[0].issued.afterSearch);
        assert.deepEqual(a[0].issued.log?.recommended,b[0].issued.log?.recommended);
      }
      if(t.result.solved!==z.result.solved||j>=0)
        changes.push({i,at:j<0?null:j,ours:a[j]?.issued.decision??null,
          theirs:b[j]?.issued.decision??null,delta:Number(t.result.solved)-Number(z.result.solved)});
    }
    compare[k]={added:changes.filter(e=>e.delta>0).length,lost:changes.filter(e=>e.delta<0).length,
      first:changes.filter(e=>e.at===0).length,changes};
  }
  const interaction={};
  for(const k of ['solved','certified','continued','edges','questions']){
    const [ab,a,b,x]=crossing.map(name=>details[name].summary[k]);
    interaction[k]=ab-a-b+x;
  }
  const joint=free.verdicts.filter((q,i)=>q.result.solved&&crossing.slice(1)
    .every(k=>!details[k].verdicts[i].result.solved)).length;
  return {interaction,joint,compare};
}
function evaluate(rows,values){
  const details=Object.fromEntries(Object.keys(arms).map(k=>[k,summarize(rows,k,values[k])]));
  return {input:digest(rows),details,contrast:contrast(details)};
}
async function experiment(reader,rows){
  const trails=rows.map(()=>[]);
  let {result}=await reader.send({frames:rows.map(t=>t.frame)});
  for(let at=0;;at++){
    assert(at<8);assert.equal(result.length,rows.length);
    for(const [i,u]of result.entries()){
      const t=trails[i];
      if(u.review)t.at(-1).review=u.review;
      // Seal the entire contingent response before reading even the
      // first private return in this batch.
      if(u.issued)t.push({issued:u.issued,seal:digest(u.issued)});
    }
    if(result.every(t=>t.done))break;
    const outcomes=result.map((t,i)=>t.done?null:rows[i].responses[t.issued.decision.use]);
    assert(outcomes.every(t=>t===null||Number.isInteger(t)));
    ({result}=await reader.send({outcomes}));
  }
  return trails;
}
export async function study(seed){
  const bundle=await room(),timings=[],trials={};
  const all=corpus(seed),values=Object.fromEntries(Object.keys(all).map(k=>[k,{}]));
  for(const [arm,policy]of Object.entries(arms)){
    const {performance:clock}=await leased(bundle,{limit:initialEffort(),policy},async reader=>{
      for(const [name,rows] of Object.entries(all)){
        const results=[];
        for(let i=0;i<rows.length;i+=8)results.push(...await experiment(reader,rows.slice(i,i+8)));
        values[name][arm]=results;
      }
    });
    assert.equal(clock.state.queries,Object.values(all).reduce((s,t)=>s+t.length,0));
    timings.push({arm,...clock});
  }
  for(const [name,x]of Object.entries(all))trials[name]=evaluate(x,values[name]);
  return {seed:seed??null,manifest:bundle.manifest,trials,timings};
}
export function verify({seed,manifest,trials}){
  assert(manifest.listing.every(([path])=>path.startsWith('src/')||
    path==='scripts/unified/relational/recovery-seat.mjs'));
  const data=corpus(seed);
  assert.deepEqual(Object.keys(trials),Object.keys(data));
  for(const [name,rows] of Object.entries(data)){
    const trial=trials[name],values=Object.fromEntries(
      Object.entries(trial.details).map(([k,t])=>[k,t.trails]));
    assert.deepEqual(trial,evaluate(rows,values));
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,seed]=process.argv.slice(2);
  if(mode==='--review'){
    verify(read(archive));console.log('checked',archive);
  }else{
    const input=mode==='--dev'?null:mode==='--write'?seed:read(archive).seed;
    if(mode!=='--dev')assert.match(input,/^[0-9a-f]{40}$/);
    const report=JSON.parse(JSON.stringify(await study(input)));
    verify(report);
    if(mode==='--write'){
      assert(!existsSync(archive));save(archive,report);
    }
    if(mode!=='--dev'){
      const old=read(archive);
      assert.deepEqual(old.trials,report.trials);assert.deepEqual(old.manifest,report.manifest);
    }
    console.log(report.manifest.seal,digest(report.trials));
    for(const [name,{details,contrast}]of Object.entries(report.trials)){
      console.log(name,'ab,a,b,none',crossing.map(k=>details[k].summary.solved),
        'joint',contrast.joint,'interaction',contrast.interaction.solved);
    }
  }
}
