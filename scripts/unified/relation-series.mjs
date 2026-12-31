// Development-only withdrawals. The learner receives a compiled catalogue,
// an observation and the usual menu. It never receives the name or the
// position of a removed operator, the experiment, or a replacement recipe.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {read,save} from './harness.mjs';
import {sweep,sourceRevision,examine,policies} from './project-occasions.mjs';
import {summarize,verifyComparison} from './project-comparison.mjs';
import {allForms} from './repertoire-conditions.mjs';

const cuts=['reasoning.revision.disprove','mobilization.relevance.ambiguity',
  'world.histories.equality','reasoning.experiment.substitution'];
const factors=[['world.concurrency.serial','mobilization.protection.overlap'],
  ['mobilization.relevance.partition','reasoning.projection.actionTree'],
  ['world.concurrency.handshake','reasoning.deduction.equality']];
const linked={relateFrames:true,relateReadings:true};
const intervention=(omit=[],settings={})=>{
  assert(omit.every(id=>allForms.includes(id)));
  return {...policies.jointRanking,recordRequests:true,
    repertoire:allForms.filter(k=>!omit.includes(k)),...settings};
};
export const experiments={
  fullRelations:intervention(),
  minusTwo:intervention(cuts.slice(0,2)),minusFour:intervention(cuts),
  linkedTwo:intervention(cuts.slice(0,2),linked),linkedFour:intervention(cuts,linked),
  onlyFrame:intervention(cuts,{relateFrames:true}),
  onlyRead:intervention(cuts,{relateReadings:true}),
  flatFour:intervention(cuts,{...linked,flatRelations:true}),
  linkedAll:intervention([],linked),
  noEqual:intervention(cuts.concat(factors[0]),linked),
  noDifference:intervention(cuts.concat(factors[1]),linked),
  noJoin:intervention(cuts.concat(factors[2]),linked)
};
for(let i=0;i<8;i++){
  const extra=factors.map((p,j)=>p[1-((i>>j)&1)]);
  experiments['route'+i]=intervention(cuts.concat(extra),linked);
}
export const series={
  native:['jointRanking','directRanking',...Object.keys(experiments)],
  transformed:['jointRanking','minusFour','linkedFour','route7']
};
function install(){
  for(const [name,policy]of Object.entries(experiments)){
    if(policies[name])assert.deepEqual(policies[name],policy);
    else policies[name]=policy;
  }
}

function check(entry){
  if(entry.kind==='reading'){
    const {rows,current,seen,answer}=entry;
    if(answer.status==='found'){
      const measured=new Set(seen);
      assert.deepEqual(answer.value,rows.map(row=>current.findIndex((v,i)=>measured.has(i)&&v!==row[i])));
    }else assert.equal(answer.value,undefined);
  }else{
    const {equal,different,report,pairs}=entry;
    if(report.status==='found'){
      const expected=[];
      for(let i=0;i<report.rows;i++)for(let j=i+1;j<report.rows;j++){
        if(equal.every(c=>c[i]===c[j])&&different.every(c=>c[i]!==c[j]))expected.push([i,j]);
      }
      assert.deepEqual(pairs,expected);
      assert([1,3].includes(report.operations.length));
      assert(report.operations.every(t=>t.status==='found'));
      assert.equal(report.operations.at(-1).edges,expected.length);
    }else assert.equal(pairs,undefined);
  }
}
const add=(obj,k)=>obj[k]=(obj[k]??0)+1;
export function inspectRelations(record,selection){
  const {definitions,calls}=record.audit;
  const allowed=new Set(selection);
  const counts={status:{},sources:{},operations:{},readings:{},checks:0,lookups:0,branches:0,
    compatible:0,refutations:0,commands:0};
  const orders=new Set();
  let previous=0,unclaimed=[];
  for(const [order,index]of calls){
    assert(Number.isInteger(order)&&order>=1&&order>=previous&&order<=record.times.total.n);
    assert(Number.isInteger(index)&&definitions[index]);
    const e=definitions[index];
    if(order!==previous){assert.equal(unclaimed.length,0);previous=order}
    assert(['consider','commit','receive'].includes(e.stage));
    if(e.kind==='question'){
      for(const id of e.used)assert(allowed.has(id),'Unavailable '+id);
      if(e.source==='relation'){
        unclaimed.push({term:e.term,status:e.status});
        counts.branches+=e.branches;
      }
    }else if(e.kind==='relation'){
      check(e);
      orders.add(order);
      assert.deepEqual(unclaimed,e.report.operations.map(({term,status})=>({term,status})));
      unclaimed=[];
      const {report}=e;
      counts.checks+=report.checks??0;
      counts.lookups+=report.lookups;
      add(counts.status,report.status);
      add(counts.sources,e.stage+'/'+e.source);
      if(report.status==='found')add(counts.operations,report.operations.map(t=>t.term).join('+'));
    }else if(e.kind==='reading'){
      check(e);
      add(counts.readings,e.answer.status);
      for(const v of e.answer.value??[]){
        if(v>=0)counts.refutations++;
        else counts.compatible++;
      }
    }else assert.equal(e.kind,'lookup');
  }
  assert.equal(unclaimed.length,0);
  counts.commands=orders.size;
  return counts;
}
export function verifyRelations(data){
  const pair=verifyComparison(data);
  const keys=series[data.pack];
  assert.deepEqual(Object.keys(data.arms),keys);
  assert.equal(data.set,data.pack==='transformed'?'extended':'native');
  const list=Object.values(data.sources);
  assert(list.every(k=>k===list[0])&&/^[0-9a-f]{40}$/.test(list[0]));
  const measured={};
  for(const k of keys){
    const t=data.arms[k];
    if(!experiments[k])continue;
    assert.deepEqual(t.configuration,experiments[k]);
    measured[k]=t.records.map(r=>inspectRelations(r,t.configuration.repertoire));
  }
  if(data.pack==='native'){
    const earlier=read('docs/unified/evidence/U664b-projects.json.gz').arms.jointRanking.records;
    for(const [i,r]of data.arms.jointRanking.records.entries()){
      assert.deepEqual([r.hash,r.review,r.choices],[earlier[i].hash,earlier[i].review,earlier[i].choices]);
    }
  }
  return {measured,pair};
}

export function combine(pack,root){
  assert(Object.hasOwn(series,pack));
  install();
  const data=summarize(pack,pack==='transformed'?'extended':'native',
    Object.fromEntries(series[pack].map(k=>[k,{root}])),
    ['jointRanking','minusFour','linkedFour','minusTwo']);
  verifyRelations(data);
  return data;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  install();
  const [command,...args]=process.argv.slice(2);
  if(command==='run'){
    const [root,set,keys,part,total]=args;
    assert(['native','extended'].includes(set));
    const subset=keys.split(',');
    assert(subset.every(k=>Object.values(series).some(t=>t.includes(k))));
    sweep(root,set,subset,+part,+total,fileURLToPath(import.meta.url));
  }else if(command==='once'){
    const [code,key,view,output]=args;
    assert(output&&!existsSync(output));
    const source=sourceRevision(),data=await examine(code,key,view);
    assert.equal(sourceRevision(),source);
    save(output,{source,...data});
  }else if(command==='summary'){
    const [pack,root,output]=args;
    assert(output&&!existsSync(output));
    const result=combine(pack,root);
    for(const [k,v]of Object.entries(result.arms))
      console.log(k,v.metrics.won,v.metrics.actions,v.metrics.maxBranches);
    save(output,result);
  }else throw Error('Expected run, once or summary');
}
