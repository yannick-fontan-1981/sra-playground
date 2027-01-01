// Pair every presentation with its counterfactual controls. Inputs are
// frozen worker transcripts. No policy, acquisition or decision here.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import {manifest,orders,loadRun,inventory,worldSignature,trajectory,verify} from './continuity-trials.mjs';
import {families,draw,sequences} from './continuity-draw.mjs';
import {generation,scores} from './continuity-schedule.mjs';
import {checksum,open} from './continuity-seals.mjs';

export const rootPath='docs/unified/evidence/U800';
export const verdictPath='docs/unified/evidence/U800b.json.gz';
export const reference='9c49893d56e058307278c81973b4217325de2c42';
const sum=items=>items.reduce((x,y)=>x+y,0);
const count=(items,f)=>sum(items.map(t=>Number(!!f(t))));
const num=(obj,k,n=1)=>{obj[k]=(obj[k]??0)+n};
const cpu=v=>(v.user+v.system)/1000;
const won=t=>t.report.stop==='credit';
const equal=(a,b)=>checksum(a)===checksum(b);
const pair=t=>t.every(won);
const ratios=items=>{
  const sorted=items.slice().sort((a,b)=>a-b);
  const at=q=>sorted[Math.ceil(sorted.length*q)-1]??null;
  return {n:sorted.length,sum:sum(items),median:at(.5),p95:at(.95),max:at(1)};
};
function performanceOf(rows){
  const totals={processes:0,usageCpu:0,loadCpu:0,replayMs:0,loads:0,ready:0,elapsed:0};
  const cycles=[],turns=[],loads=[],stops={},costs={},starts=[];
  let peak=0,heap=0,branches=0,queue=0;
  for(const r of rows){
    num(totals,'processes');
    num(totals,'usageCpu',cpu(r.usage.cpu));
    num(totals,'loadCpu',cpu(r.load.cpu));
    num(totals,'replayMs',r.replayMs);
    num(totals,'loads',r.load.ms);
    num(totals,'ready',r.ready);
    num(totals,'elapsed',r.totalMs);
    loads.push(r.load.ms);
    starts.push(r.ready);
    peak=Math.max(peak,r.usage.peak);
    heap=Math.max(heap,r.usage.memory);
    for(const t of r.episodes){
      const {report,cycle,actions}=t;
      num(stops,report.stop);
      cycles.push(...cycle);
      turns.push(sum(cycle));
      branches=Math.max(branches,report.cost.branches);
      queue=Math.max(queue,report.cost.peakQueue);
      for(const k of ['edges','expansions','searches','tests','comparisons','limits'])
        num(costs,k,report.cost[k]);
      num(totals,'actions',actions.length);
      num(totals,'resets',count(actions,t=>t==='reset'));
      num(totals,'empty',!actions.length?1:0);
      num(totals,'measurements',report.receipts.length);
      num(totals,'accurate',count(report.receipts,t=>t.success===t.predicted));
      for(const proposal of report.proposals){
        num(totals,'proposals');
        num(totals,'learned',+proposal.learned);
        num(totals,'applied',+proposal.applied);
        num(totals,'altered',+(proposal.applied&&!equal(proposal.inferred.ops??null,proposal.cold.ops??null)));
        num(totals,'probed',+(proposal.forecast?.rivals?.some(pred=>pred!==proposal.forecast.predicted)??false));
        num(totals,'split',proposal.inferred.splits??0);
      }
    }
  }
  return {totals,costs,peak,heap,branches,queue,stops,loads:ratios(loads),starts:ratios(starts),
    cycles:ratios(cycles),episodes:ratios(turns)};
}
export function divergence(a,b){
  let i=0;
  while(i<a.actions.length&&a.actions[i]===b.actions[i])i++;
  if(i===a.actions.length&&i===b.actions.length)return null;
  const source=report=>{
    let at=0,j=0;
    for(const r of report.receipts){
      if(at+r.cost>i)break;
      at+=r.cost;
      j++;
    }
    return report.proposals[j];
  };
  const x=source(a.report),y=source(b.report);
  const computed=!!x&&!!y&&equal(x.charge,y.charge)&&equal(x.cold,y.cold)&&equal(x.inferred,y.inferred);
  const earned=computed&&x.learned&&x.applied&&!y.applied&&equal(x.terms,y.terms);
  return {move:i+1,current:a.actions[i]??null,before:b.actions[i]??null,computed,earned,
    terms:x?.terms??[],keys:x?.keys??{},charge:x?.charge??null,
    a:x?.inferred?.properties??null,b:x?.cold?.properties??null};
}
function ledger(views){
  return {both:count(views,pair),split:count(views,t=>won(t[0])!==won(t[1])),
    credits:sum(views.map(t=>count(t,won))),actions:sum(views.flat().map(t=>t.actions.length))};
}
function changes(worlds,key,old){
  const gained=[],lost=[];
  let same=0,different=0,traced=0,better=0,worse=0,initial=0,recovered=0;
  for(const w of worlds){
    const x=w.runs[key],y=w.runs[old];
    if(pair(x)&&!pair(y))gained.push(w.name);
    if(!pair(x)&&pair(y))lost.push(w.name);
    for(const j of [0,1]){
      if(won(x[j])&&!won(y[j]))better++;
      if(!won(x[j])&&won(y[j]))worse++;
      const d=divergence(x[j],y[j]);
      if(d){
        different++;
        if(d.move===1)initial++;
        if(d.computed)same++;
        if(d.earned){
          traced++;
          if(won(x[j])&&!won(y[j]))recovered++;
        }
      }
    }
  }
  return {gained,lost,better,worse,different,same,traced,initial,recovered};
}
export function compareSubset(worlds){
  const table=Object.fromEntries(scores.map(k=>[k,ledger(worlds.map(w=>w.runs[k]))]));
  const comparisons={};
  for(const k of scores)if(k!=='kept')comparisons[k]=changes(worlds,'kept',k);
  const revisions={};
  for(const [a,b]of [['M1','M0'],['M2','M1'],['M3','M2'],['M1','M1withdraw'],['M2','M2withdraw']])
    revisions[a+'-'+b]=changes(worlds,a,b);
  const contests=worlds.map(x=>['kept','collapse','withdraw','neither'].map(k=>+pair(x.runs[k])));
  const interaction=sum(contests.map(([a,b,c,d])=>a-b-c+d));
  const exclusive=worlds.filter((w,i)=>contests[i].join('')==='1000').map(w=>w.name);
  const attributed=worlds.filter(w=>pair(w.runs.kept)&&
    !pair(w.runs.M0)&&!pair(w.runs.withdraw)&&w.runs.kept.every((v,i)=>
      won(w.runs.withdraw[i])||divergence(v,w.runs.withdraw[i])?.earned)).map(w=>w.name);
  return {n:worlds.length,possible:count(worlds,w=>w.bound.possible),
    unknown:count(worlds,w=>w.bound.possible===null),table,comparisons,revisions,
    interaction,exclusive,attributed};
}

function pairRows(bundle,record,bounds){
  const problems=[...bundle.hold,...bundle.twins];
  assert.equal(worldSignature(bundle),bounds.bundle);
  const logs=record.rows.filter(x=>x.type==='evaluation');
  const answer=[];
  for(const [j,w]of problems.entries()){
    const runs=Object.fromEntries(logs.map(t=>[t.name,t.episodes.slice(2*j,2*j+2)]));
    const bound=bounds.targets[j];
    assert.equal(bound.address,w.address);
    for(const t of Object.values(runs).flat())if(won(t)){
      assert.notEqual(bound.possible,false);
      assert(t.actions.length>=bound.minimum);
    }
    if(w.reference){
      const source=answer.find(t=>t.address===w.reference);
      for(const [k,trials]of Object.entries(runs))for(const [s,item]of trials.entries()){
        const real=source.runs[k][s];
        assert.equal(item.opening,real.opening);
        const n=real.report.receipts[0]?.cost??real.actions.length;
        assert.deepEqual(item.actions.slice(0,n),real.actions.slice(0,n));
        assert.deepEqual(item.report.proposals[0],real.report.proposals[0]);
      }
    }
    answer.push({name:bundle.id+'/'+w.address,...w,runs,bound});
  }
  return answer;
}

export function matrices(root,index,check=true){
  const m=manifest(root);
  assert.equal(m.source,reference);
  const blocks=[],worlds=[],twins=[];
  for(const [id]of orders.filter(t=>t[1]===index)){
    const bundle=draw(m.seed,id),bounds=inventory(root,id),record=loadRun(root,id,index);
    assert.equal(index,record.index);
    if(check)verify(bundle,record);
    const all=pairRows(bundle,record,bounds);
    worlds.push(...all.slice(0,bundle.hold.length));
    twins.push(...all.slice(bundle.hold.length));
    blocks.push({id,record,bundle});
  }
  return {blocks,worlds,twins};
}
function summarizeKnowledge(snapshot){
  const {parent,local,log}=open(snapshot);
  const cells=x=>x.entries.flatMap(t=>t.cards);
  return {rev:parent.revision,local:cells(local).length,lessons:log.batches.flat().length,
    missed:sum(parent.entries.map(t=>t.missed)),claims:cells(parent).map(t=>({
      if:t.conditions.necessary.slice(1).map(([,k,s])=>s?k:'!'+k),
      expect:t.operation.terms,proof:t.evidence.map(t=>t.after)}))};
}

const idmap=w=>[w.name,w];
function errors(worlds){
  const cases={};
  for(const w of worlds){
    const {name,runs,law,family,graph,mode,bound,context,horizon,reference}=w;
    const short=Object.fromEntries(Object.entries(runs).map(([k,v])=>[k,v.map(t=>won(t)?t.actions.length:t.report.stop)]));
    const first=runs.kept.map((v,j)=>divergence(v,runs.withdraw[j]));
    cases[name]={family,mode,context,horizon,graph,reference,law,bound,short,first,
      learned:runs.kept.map(t=>t.report.proposals[0]?.terms??null)};
  }
  return cases;
}
function familiesOf(ws){
  return Object.fromEntries(families.map(f=>[f,compareSubset(ws.filter(w=>w.family===f))]));
}
function timing(blocks){
  const logs=blocks.flatMap(t=>t.record.rows);
  const measures=Object.fromEntries(scores.map(k=>[k,performanceOf(logs.filter(t=>t.name===k))]));
  const acquisition={};
  for(const method of generation){
    const costs=blocks.flatMap(t=>t.record.records.times).filter(t=>t.id.startsWith(method+'.'));
    const profiles=blocks.flatMap(t=>t.record.records.profiles).filter(t=>t.method===method);
    acquisition[method]={...performanceOf(logs.filter(t=>t.name.startsWith(method+'.'))),
      consolidationMs:sum(costs.map(t=>t.ms)),consolidationCpu:sum(costs.map(t=>cpu(t.cpu))),
      finalBytes:profiles.map(t=>t.inspector.at(-1)).map(({parentBytes,localBytes,logBytes})=>
        ({parentBytes,localBytes,logBytes}))};
  }
  return {measures,acquisition};
}
function concentration(worlds){
  const byGraph=new Map();
  for(const w of worlds){
    if(!byGraph.has(w.graph))byGraph.set(w.graph,[]);
    byGraph.get(w.graph).push(w);
  }
  return {repeated:worlds.length-byGraph.size,graphs:byGraph.size,
    sameSource:count(worlds,w=>w.bound.fromPrior),sameDry:count(worlds,w=>w.bound.fromDry),
    sameOpening:count(worlds,w=>w.bound.identical),
    all: Object.fromEntries(['M0','kept','simple','ordinary'].map(key=>[key,
      count([...byGraph.values()],group=>group.every(t=>pair(t.runs[key])))]))};
}
function filters(worlds){
  const selected={};
  for(const [k,f]of Object.entries({
    established:t=>t.context<2,exception:t=>t.context>=2,
    previous:t=>t.context>=2&&['X','Y'].includes(t.family),
    untouched:t=>t.context<2&&['X','Y'].includes(t.family),
    renewal:t=>t.family==='Z'&&t.mode!=='spent',permanent:t=>t.mode==='spent',
    long:t=>t.horizon===24,limited:t=>t.horizon!==24,
    newStructure:t=>!t.bound.fromPrior&&!t.bound.fromDry
  }))selected[k]=compareSubset(worlds.filter(f));
  return selected;
}
function analyse({blocks,worlds,twins}){
  const blocksById=[...blocks].sort((a,b)=>a.id-b.id);
  const agreements=blocksById.map(({record})=>record.comparisons);
  const knowledge=blocksById.map(({record,bundle})=>({id:bundle.id,mapping:bundle.mapping,
    stages:record.records.lessons.map(summarizeKnowledge),cache:record.records.cache,
    results:compareSubset(worlds.filter(t=>t.name.startsWith(bundle.id+'/')))}));
  return {main:compareSubset(worlds),families:familiesOf(worlds),
    twins:compareSubset(twins),twinFamilies:familiesOf(twins),sets:filters(worlds),
    concentration:concentration(worlds),cost:timing(blocks),agreements,knowledge,
    cases:errors([...worlds,...twins])};
}

function ordersCompared(a,b){
  const other=new Map(b.map(idmap));
  const changes={forward:[],reverse:[],divergent:0,views:0};
  for(const w of a){
    const z=other.get(w.name);
    assert.equal(z.graph,w.graph);
    const x=w.runs.kept,y=z.runs.kept;
    if(pair(x)&&!pair(y))changes.forward.push(w.name);
    if(!pair(x)&&pair(y))changes.reverse.push(w.name);
    for(let i=0;i<2;i++){
      assert.equal(x[i].opening,y[i].opening);
      if(trajectory(x[i])!==trajectory(y[i]))changes.divergent++;
      if(won(x[i])!==won(y[i]))changes.views++;
    }
  }
  return changes;
}
export function verdict(root,check=true){
  const a=matrices(root,0,check),b=matrices(root,1,check);
  const total=[...a.blocks,...b.blocks].flatMap(t=>t.record.rows);
  return {source:reference,order:sequences,hash:checksum(manifest(root)),processes:total.length,
    acquisition:sum(total.filter(r=>r.type==='acquisition').map(t=>t.episodes.length)),
    evaluation:sum(total.filter(r=>r.type==='evaluation').map(t=>t.episodes.length)),
    actions:sum(total.map(t=>sum(t.episodes.map(e=>e.actions.length)))),
    orderEffect:ordersCompared(a.worlds,b.worlds),twinsOrder:ordersCompared(a.twins,b.twins),
    forward:analyse(a),reverse:analyse(b)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [source=rootPath,dest=verdictPath,mode]=process.argv.slice(2);
  const report=verdict(source);
  const summary=JSON.stringify(report);
  if(mode==='--write')writeFileSync(dest,gzipSync(summary,{level:9}),{flag:'wx'});
  const previous=(await import('node:zlib')).gunzipSync(readFileSync(dest)).toString('utf8');
  assert.equal(checksum(previous),checksum(summary));
  console.log('replayed',report.processes,report.actions,report.acquisition,report.evaluation);
  for(const group of ['forward','reverse']){
    const r=report[group];
    for(const [key,p]of Object.entries({...r.families,all:r.main,twins:r.twins}))
      console.log(group,key,p.n,p.possible,p.table.prior.both,p.table.kept.both,p.attributed.length,
        p.comparisons.M0.gained.length,p.comparisons.M0.lost.length);
  }
}
