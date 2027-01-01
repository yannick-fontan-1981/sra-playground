// C only. A new reader for each condition, a new state for each task.
// All interventions are logged before admitting their paid readings.
// The examiner alone measures intermediate learning on the next tasks.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {read,save,sum,digest} from '../harness.mjs';
import {room,leased} from './sealed-room.mjs';
import {settings,contracts,drawTasks,answers,sensor,check} from './comparison-domain.mjs';

export const path='docs/unified/evidence/U866b-comparison.json.gz';
export const arms={active:{},immediate:{immediate:true},withheld:{withheld:true},
  unpaired:{immediate:true,withheld:true},inverted:{inverted:true},
  ordinary:{ordinary:true},information:{information:true},enumerated:{enumerated:true},
  noRevision:{noRevision:true},frozen:{frozen:true}};
export const entry=()=>room('comparison-seat',['descriptive-classes','bounded-enquiry',
  'prepared-contrast','comparison-methods','deliberate-comparison']);
export const draw=source=>digest(['learning-to-replace-a-comparison-v1',source]);
const costs=['search','walks','edges','investigations','probes','tests'];
const checkpoints=[0,1,2,3,4];
const sumAt=(table,key)=>checkpoints.map(t=>sum(table,row=>row[key][t]));

async function once(g,reader){
  let v=await reader.send({input:g.input});
  const trail=[];
  let ms=v.ms;
  for(;;){
    const p=v.result;
    trail.push(p);
    if(p.chosen==null)break;
    const visible=sensor(g,g.readable[p.chosen]);
    v=await reader.send({visible});
    ms+=v.ms;
  }
  const end=await reader.send({transfer:g.transfer});
  return {trail,transfer:end.result,ms,applyMs:end.ms};
}
export async function run(cases,bundle){
  const groups={};
  for(const [k,arm]of Object.entries(arms)){
    groups[k]=await leased(bundle,{arm},async reader=>{
      const runs=[];
      for(const g of cases)runs.push(await once(g,reader));
      return runs;
    });
  }
  return groups;
}
function score(g,episode,options){
  const {trail,transfer}=episode;
  check(g,trail,transfer,options);
  // At an unspent observation budget the last available hypothesis set
  // is carried forward. There is no peeking at a later observation.
  const at=checkpoints.map(i=>trail[Math.min(i,trail.length-1)]);
  const identified=at.map(t=>Number(t.rules.length===1));
  const established=at.map(t=>answers(t.rules,g.transfer).filter(x=>x!=null).length);
  const resolved=at.map(t=>Number(t.pending===0));
  const stable=established.map((_,i)=>Number(established.slice(i).every(n=>n===16)));
  const first=stable.indexOf(1),before=trail.at(-1).before.spent;
  assert.equal(transfer.checks.filter(x=>x!=null).length,established[4]);
  assert.equal(transfer.charge.spent.probes,trail.length-1);
  assert(transfer.charge.peak<=32);
  return {identified,established,stable,resolved,first,observations:trail.length-1,
    changed:trail.some(t=>t.eliminated?.length),terminal:transfer.checks.length,
    pairs:trail.filter(t=>t.enquiry?.applied?.plan.length===2).length,
    train:before,apply:Object.fromEntries(costs.map(k=>[k,transfer.charge.spent[k]-before[k]])),
    peak:transfer.charge.peak};
}
function aggregate(xs){
  const completed=xs.filter(v=>v.first>=0);
  return {n:xs.length,observations:sum(xs,v=>v.observations),
    pairs:sum(xs,v=>v.pairs),eliminations:xs.filter(t=>t.changed).length,
    qualified:sumAt(xs,'stable'),answers:sumAt(xs,'established'),
    distinguished:sumAt(xs,'identified'),agenda:sumAt(xs,'resolved'),
    unresolved:xs.length-completed.length,
    untilCompetence:sum(completed,v=>v.first),penalized:sum(xs,v=>v.first<0?5:v.first),
    peak:Math.max(...xs.map(t=>t.peak)),
    train:Object.fromEntries(costs.map(k=>[k,sum(xs,t=>t.train[k])])),
    apply:Object.fromEntries(costs.map(k=>[k,sum(xs,t=>t.apply[k])]))};
}
function history({trail,transfer}){
  return {commands:trail.map(t=>t.chosen),methods:trail.map(t=>t.rules),
    claims:trail.map(t=>t.claims),checks:transfer.checks};
}
export function analyze(cases,groups){
  const all=Object.fromEntries(Object.keys(arms).map(k=>[k,[]]));
  const differences={prefix:0,sameCharge:0,changedFirst:0};
  for(const [i,g]of cases.entries()){
    for(const [k,arm]of Object.entries(arms))all[k].push(score(g,groups[k].result[i],arm));
    const e=k=>groups[k].result[i];
    assert.deepEqual(history(e('active')),history(e('enumerated')));
    for(const [a,b]of [['active','withheld'],['immediate','unpaired']]){
      const p=e(a).trail,q=e(b).trail;
      const j=p.findIndex((t,f)=>t.chosen!==q[f]?.chosen);
      if(j<0)continue;
      differences.prefix++;
      for(let k=0;k<=j;k++){
        assert.deepEqual(p[k].before,q[k].before);
        assert.deepEqual(p[k].rules,q[k].rules);
        assert.deepEqual(p[k].enquiry?.proposed,q[k].enquiry?.proposed);
      }
      differences.sameCharge++;
      if(!j)differences.changedFirst++;
    }
  }
  const test=fn=>Object.fromEntries(Object.entries(all).map(([k,xs])=>
    [k,aggregate(xs.filter((_,i)=>fn(cases[i])))]));
  const total=test(()=>true);
  const stratify=(values,key)=>Object.fromEntries(values.map(v=>[v,test(g=>g[key]===v)]));
  const compare=k=>{
    const gained=[],lost=[];
    for(const [i,t]of all.active.entries()){
      const u=all[k][i];
      if(t.first>=0&&u.first<0)gained.push(i);
      if(t.first<0&&u.first>=0)lost.push(i);
    }
    return {gained,lost};
  };
  return {total,conditions:stratify(settings,'setting'),consumers:stratify(contracts,'hidden'),
    changes:Object.fromEntries(Object.keys(arms).map(k=>[k,compare(k)])),
    interaction:checkpoints.map(i=>total.active.qualified[i]-total.immediate.qualified[i]-
      total.withheld.qualified[i]+total.unpaired.qualified[i]),differences};
}
function times(group){
  const vector=k=>{
    const a=group.result.map(t=>t[k]).sort((x,y)=>x-y);
    return [sum(a),a[Math.ceil(.95*a.length)-1],a.at(-1)];
  };
  return {startup:group.performance.bootMs,peak:group.performance.peak,
    measuredCpuUs:group.performance.cpu,acquire:vector('ms'),use:vector('applyMs')};
}
export const behavior=groups=>digest(Object.values(groups).map(batch=>
  batch.result.map(({trail,transfer})=>({trail,transfer}))));
export async function collect(source){
  const bundle=entry(),seed=draw(source),cases=drawTasks(seed);
  const groups=await run(cases,bundle),report=analyze(cases,groups);
  const timing=Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,times(g)]));
  return {source,manifest:bundle.manifest,seed,design:digest(cases),report,
    behavior:behavior(groups),timing,groups};
}
export function inspect(record){
  const {source,seed,manifest,groups}=record;
  assert.equal(seed,draw(source));
  assert.deepEqual(manifest,entry().manifest);
  const cases=drawTasks(seed);
  assert.equal(digest(cases),record.design);
  const report=analyze(cases,groups);
  assert.deepEqual(record.report,report);
  assert.equal(record.behavior,behavior(groups));
  return {report,cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--collect'){
    assert(!existsSync(path));
    const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
    const source=git('rev-parse','HEAD');
    assert.equal(source,process.argv[3]);
    assert.equal(git('diff','--name-only','HEAD','--','src/gsa/knowledge/common','scripts/unified/relational'),'');
    save(path,await collect(source));
  }
  const record=read(path),{report}=inspect(record);
  if(process.argv[2]==='--replay'){
    const replica=await collect(record.source);
    assert.equal(replica.behavior,record.behavior);
    assert.deepEqual(replica.report,record.report);
  }
  for(const [k,t]of Object.entries(report.total))console.log(k,t.qualified.join(','),
    t.answers[4],t.observations,t.pairs,t.train.edges,t.apply.edges,t.peak);
  console.log(report.interaction,report.differences,record.behavior);
}
