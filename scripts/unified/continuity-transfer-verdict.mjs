// Score the predeclared paired comparisons. No worker or policy selection.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {token} from './continuity-trials.mjs';
import {read,manifest,verify} from './continuity-transfer-trials.mjs';
import {transfer,kinds,conditions,excluded} from './continuity-transfer-draw.mjs';
import {arms,primary} from './continuity-transfer-schedule.mjs';
import {menus,sequences} from './continuity-draw.mjs';
import {checksum} from './continuity-seals.mjs';

export const root='docs/unified/evidence/U805';
export const destination='docs/unified/evidence/U805b.json.gz';
export const revision='395e7e4d9abc97bde2d69917f5fae1bf3552a9d3';
const sum=xs=>xs.reduce((s,v)=>s+v,0);
const count=(xs,f)=>sum(xs.map(t=>+!!f(t)));
const plus=(obj,k,v=1)=>{obj[k]=(obj[k]??0)+v};
const equal=(a,b)=>checksum(a)===checksum(b);
const won=t=>t.report.stop==='credit';
const cpu=t=>(t.user+t.system)/1000;
const names=Object.keys(arms);
export const tests={robust:15,usual:3,inverted:12,outside:48,all:63};
const hit=(x,mask)=>(x&mask)===mask;
const bits=xs=>xs.reduce((a,t,i)=>t?a|(1<<i):a,0);
const length=2*conditions.length;
function stats(values){
  const order=values.slice().sort((a,b)=>a-b);
  const at=p=>order[Math.ceil(p*order.length)-1]??null;
  return {n:order.length,sum:sum(values),median:at(.5),p95:at(.95),max:at(1)};
}
function paid(){
  return {episodes:0,commands:0,resets:0,firstAttempts:0,firstWins:0,correct:0,attempts:0,
    forecastSuccess:0,learned:0,claimed:0,limits:0,validated:0,recovered:0,forecast:{},stops:{},
    shortcuts:{},work:{},sessions:0,totalMs:0,loadMs:0,replayMs:0,cpu:0,loadCpu:0,peakKiB:0,
    cycle:[],call:[],receipt:[]};
}
function promised(t,preview){
  const first=t.report.proposals[0];
  if(!preview||!first?.preview?.ready)return 'absent';
  if(first.preview.shortcut)return 'shortened';
  const choice=first.preview.options[preview];
  assert.deepEqual(choice.candidate.ops,t.actions.slice(0,t.report.receipts[0].cost));
  if(t.report.receipts[0].success)return 'accepted';
  const f=choice.follow,g=t.report.proposals[1];
  if(!f&&!g?.inferred?.ops)return 'blocked';
  if(!f)return 'unplanned';
  return equal([f.restart,f.ops],[g?.restart,g?.inferred?.ops])?'matched':'missed';
}
function charge(cost,row){
  cost.sessions++;
  cost.cpu+=cpu(row.usage.cpu);cost.loadCpu+=cpu(row.load.cpu);
  cost.loadMs+=row.ready;cost.totalMs+=row.totalMs;cost.replayMs+=row.replayMs;
  cost.peakKiB=Math.max(cost.peakKiB,row.usage.peak);
  for(const t of row.episodes){
    const {report,actions}=t;
    const {receipts,proposals}=report;
    cost.episodes++;
    cost.commands+=actions.length;
    cost.resets+=count(actions,a=>a==='reset');
    cost.firstAttempts+=+!!receipts.length;
    cost.firstWins+=+!!receipts[0]?.success;
    cost.attempts+=receipts.length;
    cost.correct+=count(receipts,r=>r.predicted===r.success);
    cost.forecastSuccess+=count(receipts,r=>r.predicted);
    cost.claimed+=+won(t);
    cost.recovered+=+!!(won(t)&&receipts.length>1);
    cost.learned+=+!!proposals[0]?.learned;
    cost.validated+=count(proposals,x=>x.recourse?.validated);
    cost.limits+=+!!report.cost.limits;
    plus(cost.forecast,promised(t,row.options.preview));
    plus(cost.shortcuts,proposals[0]?.preview?.shortcut??'none');
    plus(cost.stops,report.stop);
    for(const [k,n]of Object.entries(report.cost)){
      if(k==='branches'||k==='peakQueue')cost.work[k]=Math.max(cost.work[k]??0,n);
      else plus(cost.work,k,n);
    }
    cost.cycle.push(sum(t.cycle));cost.call.push(...t.cycle);cost.receipt.push(t.receiptMs);
  }
}
function finish(cost){
  for(const k of ['cycle','call','receipt'])cost[k]=stats(cost[k]);
  return cost;
}
export function difference(x,y){
  // First changed command, including an early stop as a distinction.
  let n=0;
  while(n<x.actions.length&&x.actions[n]===y.actions[n])n++;
  if(n===x.actions.length&&n===y.actions.length)return null;
  const first=t=>t.report.receipts[0]?.cost??t.actions.length+1;
  return {at:n+1,before:x.actions[n]??null,after:y.actions[n]??null,
    beforeOutcome:n<Math.min(first(x),first(y))};
}
function compare(cost,from,to,key,cell,required){
  const diff=difference(from,to);
  const a=from.report,b=to.report;
  if(!diff){
    assert.equal(from.returns,to.returns);
    assert.equal(won(from),won(to));
    if(a.stop!==b.stop)cost.otherStops++;
    if(!equal(a.receipts,b.receipts))cost.otherPredictions++;
    return;
  }
  cost.changed++;
  if(diff.at===1)cost.first++;
  if(diff.beforeOutcome)cost.before++;
  if(required)assert(diff.beforeOutcome);
  if(won(from)!==won(to))cost.effects.push({key,cell,...diff,won:won(to)});
}
const comparisons=[
  ...names.filter(k=>k!=='defer').map(k=>[k,'defer']),
  ['original','reactive'],['accelerate','economyDirect'],['restored','M2']
];
function attributions(){
  return Object.fromEntries(comparisons.map(([a,b])=>[a+'-'+b,{
    changed:0,before:0,first:0,otherStops:0,otherPredictions:0,effects:[]
  }]));
}
export function report(cases){
  const outcome={};
  for(const [test,mask]of Object.entries(tests)){
    const amount=fn=>count(cases,w=>hit(fn(w),mask));
    const credits=name=>amount(w=>w.scores[name]);
    const paired=Object.fromEntries(names.map(name=>[name,{
      won:credits(name),gain:count(cases,t=>hit(t.scores.defer,mask)&&!hit(t.scores[name],mask)),
      loss:count(cases,t=>!hit(t.scores.defer,mask)&&hit(t.scores[name],mask))
    }]));
    const exclusive=count(cases,t=>hit(t.scores.defer,mask)&&
      !hit(t.scores.original,mask)&&!hit(t.scores.agree,mask));
    const allSimple=count(cases,t=>hit(t.scores.defer,mask)&&
      ['original','agree','always','permanent','blind'].every(k=>!hit(t.scores[k],mask)));
    const opposite=count(cases,t=>!hit(t.scores.defer,mask)&&
      hit(t.scores.original,mask)&&hit(t.scores.agree,mask));
    const interaction=credits('shared')-credits('insured')-credits('agree')+credits('original');
    outcome[test]={n:cases.length,possible:amount(t=>t.possible),
      unknown:count(cases,t=>t.unknown&mask),exclusive,opposite,allSimple,interaction,paired};
  }
  return outcome;
}
function breakdown(cases){
  const selection={total:cases,novel:cases.filter(c=>c.context===excluded),
    seen:cases.filter(c=>c.context!==excluded)};
  for(const kind of kinds)selection[kind]=cases.filter(c=>c.kind===kind);
  for(const id of menus.keys())selection['dictionary'+id]=cases.filter(c=>c.id===id);
  const unique=new Set();
  selection.distinct=cases.filter(t=>{
    if(unique.has(t.graph))return false;
    unique.add(t.graph);
    return true;
  });
  return Object.fromEntries(Object.entries(selection).map(([name,group])=>[name,report(group)]));
}
function combine(bundle,record,bounds,cost,changes,cases){
  const {id,bases}=bundle;
  const measured=verify(bundle,record);
  assert.equal(record.bundle,bounds.signature);
  for(const row of record.rows)charge(cost[row.type==='acquisition'?'training':row.name],row);
  for(const [i,w]of bases.entries()){
    const offset=i*length;
    const chunk=v=>v.slice(offset,offset+length);
    const physical=chunk(bounds.cases);
    const possible=bits(physical.map(t=>t.possible===true));
    const unknown=bits(physical.map(t=>t.possible==null));
    const scores={},first={},cut={};
    for(const name of names){
      const group=chunk(measured[name].episodes);
      scores[name]=bits(group.map(won));
      first[name]=bits(group.map(t=>t.report.receipts[0]?.success));
      cut[name]=bits(group.map(t=>t.report.cost.limits));
      assert.equal(scores[name]&~(possible|unknown),0);
      for(const [j,t]of group.entries())if(won(t)&&physical[j].possible)
        assert(physical[j].minimum<=t.actions.length);
    }
    const key=id+'/'+w.address;
    for(const [a,b]of comparisons)for(let j=0;j<length;j++)
      compare(changes[a+'-'+b],measured[a].episodes[offset+j],
        measured[b].episodes[offset+j],key,j,primary.includes(a)&&primary.includes(b));
    cases.push({key,id,kind:w.kind,context:w.context,graph:w.graph,horizon:w.horizon,laws:w.laws,
      possible,unknown,scores,first,cut});
  }
  return {cache:record.records.cache,ms:record.ms,
    consolidation:stats(record.records.times.map(t=>t.ms)),
    cpu:sum(record.records.times.map(t=>cpu(t.cpu))),
    stages:record.records.stages.map(t=>t.data.parent.entries.map(e=>({
      scope:e.scope,missed:e.missed,evidence:e.counts,
      clauses:e.cards.map(c=>({when:c.conditions.necessary,use:c.operation.terms}))
    })))};
}
export function score(base=root){
  const state=manifest(base);
  assert.equal(state.source,revision);
  const audit=read(base,'audit'),runs=[];
  for(const [index,order]of sequences.entries()){
    const cost=Object.fromEntries(['training',...names].map(k=>[k,paid()]));
    const changes=attributions(),cases=[],dictionaries=[];
    for(const id of menus.keys()){
      const record=read(base,token(id,index));
      assert.equal(record.index,index);
      dictionaries.push(combine(transfer(state.seed,id),record,audit.bounds[id],cost,changes,cases));
    }
    for(const cell of Object.values(cost))finish(cell);
    runs.push({order,cost,changes,cases,dictionaries,groups:breakdown(cases)});
  }
  const catalog=audit.bounds.flatMap(t=>t.catalog);
  const structure={previous:audit.prior,source:audit.training,distinct:audit.distinct,
    fromPrevious:count(catalog,t=>t.prior),fromSource:count(catalog,t=>t.training),
    sameViews:count(catalog,t=>t.identical),shared:count(catalog,t=>t.same>1)};
  return {manifest:checksum(state),structure,runs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input=root,output=destination,mode]=process.argv.slice(2);
  const x=score(input);
  if(mode==='--write')writeFileSync(output,gzipSync(JSON.stringify(x),{level:8}),{flag:'wx'});
  assert(equal(x,JSON.parse(gunzipSync(readFileSync(output)))));
  console.log('structure',x.structure);
  for(const run of x.runs){
    const all=run.groups.total;
    console.log(run.order.join(''),Object.keys(tests).join(' '),'actions limits');
    for(const name of names){
      console.log(name,...Object.values(all).map(t=>t.paired[name].won),run.cost[name].commands,run.cost[name].limits);
    }
    console.log('total actions',sum(Object.values(run.cost).map(x=>x.commands)));
  }
}
