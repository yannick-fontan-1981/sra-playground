import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {situationRoom,leased} from './situation-room.mjs';
import {drawStudy,openExamples,key,audit,release} from './reservation-cases.mjs';

export const archive='docs/unified/evidence/U919b-consultation.json.gz';
export const arms={
  flatFirst:{inherited:true,procedure:'first'},
  awareFirst:{procedure:'first'},
  flatReserve:{inherited:true},
  free:{},guided:{guided:true},joint:{procedure:'joint'},direct:{procedure:'direct'},
  changedOrder:{reverse:true},otherEnd:{reverseOffers:true},
  citations:{uniform:true},permanent:{permanent:true},exclusive:{exclusive:true},
  silent:{silent:true}
};
const full=new Set(['free','guided','joint','direct','changedOrder','otherEnd']);
export const room=()=>situationRoom('reservation-seat',
  ['proof-consultation','warrant-allocation','situated-profiles'],['exclusive-resources']);
const names=['presence','count','individual'];
const crossing=['free','awareFirst','flatReserve','flatFirst'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function summary(rows,keys,values,arm){
  const s={cases:rows.length,eligible:0,finished:0,completed:0,next:0,none:0,unused:0,
    blocked:0,wrongShortage:0,missed:0,observe:0,shortage:0,claims:0,verified:0,
    feasible:0,refused:0,edges:0,selection:0,kernel:0,calls:0,tests:0,peak:0,cuts:0};
  const proxies=Object.fromEntries(names.map(k=>[k,{falsePositive:0,falseNegative:0}]));
  assert.equal(rows.length,values.length);
  for(const [i,v] of values.entries()){
    const x=rows[i],k=keys[i];
    audit(x,v,k,full.has(arm));
    s.eligible+=Number(k.finish);
    s.feasible+=Number(k.feasible);
    s.finished+=Number(v.state!=='open');
    s.completed+=Number(v.state==='completed');
    s.next+=Number(v.state==='investigate');
    s.none+=Number(v.state==='no-single-test');
    s.claims+=v.sent.length;s.verified+=v.proofs.length;s.refused+=v.failures.length;
    s.blocked+=v.blocked.length;s.peak=Math.max(s.peak,v.branches);
    s.missed+=Number(k.finish&&v.state==='open');
    s.wrongShortage+=Number(v.status==='shortage'&&k.diagnosis!=='shortage');
    s.shortage+=Number(v.status==='shortage');s.observe+=Number(v.status==='observe');
    if(v.state==='open')s.unused+=v.proofs.length;
    s.cuts+=v.cuts;s.edges+=v.spent.edges;s.tests+=v.spent.tests;
    s.selection+=v.charge;s.kernel+=v.work.debits;s.calls+=v.work.calls;
    for(const p of names){
      if(!k.feasible&&v.counts[p])proxies[p].falsePositive++;
      if(k.feasible&&!v.counts[p])proxies[p].falseNegative++;
    }
  }
  return {...s,proxies,seal:digest(values)};
}
function compare(details){
  const row=k=>details[k].values;
  const core=row('free'),reference=row('awareFirst');
  const interaction={};
  for(const field of ['finished','next','verified','edges','claims']){
    const [ab,a,b,n]=crossing.map(name=>details[name].summary[field]);
    interaction[field]=ab-a-b+n;
  }
  const joint=core.map((v,i)=>v.state!=='open'&&
    crossing.slice(1).every(name=>row(name)[i].state==='open'));
  const comparisons={};
  for(const [name,{values}]of Object.entries(details)){
    let changed=0,first=0,added=0,lost=0,both=0,earlier=0;
    for(let i=0;i<core.length;i++){
      const a=core[i],b=values[i];
      changed+=Number(!same(a.sent,b.sent));
      first+=Number(!same(a.sent[0],b.sent[0]));
      both+=Number(a.state!=='open'&&b.state!=='open');
      added+=Number(a.state!=='open'&&b.state==='open');
      lost+=Number(a.state==='open'&&b.state!=='open');
      earlier+=Number(a.spent.edges<b.spent.edges);
      if(['guided','direct','changedOrder'].includes(name))assert.deepEqual(a.sent,b.sent);
      if(name==='silent')assert.deepEqual(reference[i].sent,b.sent);
    }
    comparisons[name]={first,changed,added,lost,both,lessEffort:earlier};
  }
  return {interaction,joint:joint.filter(Boolean).length,comparisons};
}
function results(rows,values){
  const keys=rows.map(key),details={};
  for(const arm of Object.keys(arms)){
    const summaryRow=summary(rows,keys,values[arm],arm);
    details[arm]={summary:summaryRow,values:values[arm]};
  }
  return {input:digest(rows),truth:digest(keys),details,contrast:compare(details)};
}
function corpus(seed){
  return {examples:openExamples(),...seed&&drawStudy(seed)};
}
export async function study(seed){
  const bundle=await room(),timings=[],trials={};
  const cases=corpus(seed),values={};
  for(const k of Object.keys(cases))values[k]={};
  for(const [arm,policy]of Object.entries(arms)){
    const {performance:clock}=await leased(bundle,{limit:initialEffort(),policy},async reader=>{
      for(const [name,rows] of Object.entries(cases)){
        const results=[];
        for(let i=0;i<rows.length;i+=24){
          const chunk=rows.slice(i,i+24);
          const {result:sent}=await reader.send({frames:chunk.map(t=>t.frame)});
          const receipts=sent.map((orders,j)=>release(chunk[j],orders));
          const {result}=await reader.send({receipts});
          assert.deepEqual(result.map(t=>t.sent),sent);
          results.push(...result);
        }
        values[name][arm]=results;
      }
    });
    assert.equal(clock.state.queries,Object.values(cases).reduce((s,t)=>s+t.length,0));
    timings.push({arm,...clock});
  }
  for(const [name,x]of Object.entries(cases))trials[name]=results(x,values[name]);
  return {seed:seed??null,manifest:bundle.manifest,trials,timings};
}
export function verify({seed,manifest,trials}){
  assert(manifest.listing.every(([path])=>path.startsWith('src/')||
    path==='scripts/unified/relational/reservation-seat.mjs'));
  assert(manifest.listing.some(([path])=>path==='src/gsa/exclusive-resources.ts'));
  const cases=corpus(seed);
  assert.deepEqual(Object.keys(trials),Object.keys(cases));
  for(const [name,rows]of Object.entries(cases)){
    const trial=trials[name],values=Object.fromEntries(
      Object.entries(trial.details).map(([k,t])=>[k,t.values]));
    assert.deepEqual(trial,results(rows,values));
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
      console.log(name,'ab,a,b,none',crossing.map(k=>details[k].summary.finished),
        'joint',contrast.joint,'interaction',contrast.interaction.finished);
    }
  }
}
