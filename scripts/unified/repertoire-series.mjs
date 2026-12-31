// The list is retrospective and comes exclusively from the ten public
// development starts. Only a compiled repertoire is available during play.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {read,digest,save} from './harness.mjs';
import {sweep,sourceRevision,examine,policies} from './project-occasions.mjs';
import {summarize,verifyComparison} from './project-comparison.mjs';
import {varieties,profile,initialForms,cross} from './repertoire-conditions.mjs';

const archive='docs/unified/evidence/U664b-projects.json.gz';
const reference=read(archive).arms.jointRanking;
export const core=reference.metrics.terms;
const {arms,removed}=varieties(core);
const base=policies.jointRanking;
const {exchanges,controls}=cross(core,arms);

export const studies={
  size:['jointRanking',...Object.keys(arms).filter(k=>!removed[k]),'directRanking'],
  each:['allRecorded',...Object.keys(removed)],
  composition:Object.keys(controls),
  transformed:['jointRanking','onlyRecorded','coreA100','coreB300']
};
function install(){
  for(const [name,repertoire]of Object.entries({...arms,...controls})){
    const policy={...base,repertoire,recordRequests:true};
    if(policies[name])assert.deepEqual(policies[name],policy);
    else policies[name]=policy;
  }
}
function inspect(record,selected){
  const {definitions,calls}=record.audit;
  const contains=new Set(selected),appears=new Set();
  const status={},forms={},lookups={};
  let last=0,unanswered=0;
  const missing=new Set();
  for(const [i,id]of calls){
    assert(Number.isInteger(i)&&i>=1&&i>=last&&i<=record.times.total.n);
    last=i;
    assert(Number.isInteger(id)&&definitions[id]);
    const q=definitions[id];
    assert(['consider','commit','receive'].includes(q.stage));
    if(q.kind==='lookup'){
      const key=q.term??'absent';
      lookups[key]=(lookups[key]??0)+1;
      continue;
    }
    assert.equal(q.kind,'question');
    status[q.status]=(status[q.status]??0)+1;
    if(q.status!=='found')unanswered++;
    for(const k of q.used){
      assert(contains.has(k),'Unexpected call '+k);
      appears.add(k);
      forms[k]=(forms[k]??0)+1;
    }
    for(const k of q.absent??[]){
      assert(!contains.has(k));missing.add(k);
    }
  }
  for(const k of record.terms)assert(appears.has(k));
  return {status,forms,lookups,missing:[...missing].sort(),unanswered};
}
function totals(entries,key){
  const count={};
  for(const t of entries)for(const [k,v]of Object.entries(t[key]))count[k]=(count[k]??0)+v;
  return count;
}

export function verifyStudy(study){
  const pair=verifyComparison(study);
  const cases=studies[study.pack];
  assert(cases);
  assert.deepEqual(Object.keys(study.arms),cases);
  assert.deepEqual(study.selection,core);
  assert.equal(study.set,study.pack==='transformed'?'extended':'native');
  const list=Object.values(study.sources);
  assert(list.every(k=>k===list[0])&&/^[0-9a-f]{40}$/.test(list[0]));
  const measured={};
  for(const [key,t]of Object.entries(study.arms)){
    const ids=arms[key]??controls[key];
    if(!ids)continue;
    assert.deepEqual(t.configuration,{...base,repertoire:ids,recordRequests:true});
    const counters=t.records.map(r=>inspect(r,ids));
    const forms=totals(counters,'forms');
    measured[key]={profile:profile(ids),forms,questions:totals(counters,'status'),
      structural:totals(counters,'lookups'),distinct:Object.keys(forms).length,
      missing:[...new Set(counters.flatMap(c=>c.missing))].sort()};
  }
  if(study.pack==='size'||study.pack==='each'){
    const rows=study.arms.allRecorded.records;
    const initial=new Set();
    for(const [i,r]of rows.entries()){
      for(const [order,j]of r.audit.calls){
        const d=r.audit.definitions[j];
        if(order===1&&d.stage==='consider')for(const key of d.used??[])initial.add(key);
      }
      const prev=reference.records[i];
      assert.deepEqual([r.code,r.hash,r.choices,r.review],[prev.code,prev.hash,prev.choices,prev.review]);
    }
    assert.deepEqual([...initial].sort(),initialForms);
  }
  if(study.pack==='each'){
    assert.deepEqual(study.interventions,removed);
    for(const [k,omitted]of Object.entries(removed)){
      assert.equal(study.arms[k].configuration.repertoire.includes(omitted),false);
      assert(!measured[k].forms[omitted]);
      assert(pair('allRecorded',k));
    }
  }
  if(study.pack==='composition'){
    const prior=read('docs/unified/evidence/U665b-repertoires.json.gz');
    assert.deepEqual(study.exchanges,exchanges);
    for(const [k,name] of [['mixA15','initA300'],['mixB0','initB300']]){
      const controls=study.arms[k].records,old=prior.arms[name].records;
      assert.deepEqual(controls.map(t=>[t.hash,t.choices,t.review]),old.map(t=>[t.hash,t.choices,t.review]));
    }
    for(const k of cases)assert.deepEqual(measured[k].profile,profile(arms['init'+k[3]+'300']));
  }
  return {measured,pair};
}

export function combine(pack,root){
  assert(Object.hasOwn(studies,pack));
  install();
  const set=pack==='transformed'?'extended':'native';
  const report=summarize(pack,set,Object.fromEntries(studies[pack].map(k=>[k,{root}])),
    pack==='each'?['allRecorded']:pack==='composition'?['mixA0','mixB0']:['jointRanking','allRecorded']);
  if(pack==='composition')report.exchanges=exchanges;
  report.selection=core;
  if(pack==='each')report.interventions=removed;
  verifyStudy(report);
  return report;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  install();
  const [command,...args]=process.argv.slice(2);
  if(command==='run'){
    const [root,set,keys,part,total]=args;
    assert(['native','extended'].includes(set));
    const series=keys.split(',');
    assert(series.every(k=>Object.values(studies).some(t=>t.includes(k))));
    sweep(root,set,series,+part,+total,fileURLToPath(import.meta.url));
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
      console.log(removed[k]??k,v.metrics.won,v.metrics.actions,v.metrics.maxBranches);
    save(output,result);
  }else throw Error('Expected run, once or summary');
}
