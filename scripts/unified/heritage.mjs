// Evaluation parent only. Retrieve the original per-source counts before
// any aggregation, then fit a different library for each exclusion set.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { read,save,evidence,digest,panel,lab } from './harness.mjs';
import { combine,profile } from '../hid/distill.mjs';
import { distill,poolContexts } from '../../src/gsa/semantic-laws.mjs';
import { protocol,recall } from '../../src/sic/gsa-transfer.ts';
import { build } from './partition.mjs';
import reference from '../../src/gsa/taught-model.mjs';
import semantic from '../../src/gsa/semantic-prior.mjs';

const order=Object.values(read('docs/hid/HID-08-waves.json')).flat();
const file=evidence+'U56-profiles.json.gz';
const training=read(lab+'I9-training.json');
const frozen=read('src/sic/gsa-goal-memory.json');
const archival=path=>existsSync(path)?read(path):
  JSON.parse(execFileSync('git',['show','HEAD:'+path],{encoding:'utf8',windowsHide:true}));
const {checksum,...store}=archival(lab+'I4-memory.json');
assert.equal(digest(store),checksum);
assert.equal(digest(frozen),training.checksum);
assert.equal(store.protocol,protocol);
const {index,cells}=training;
for(const [code,fold]of Object.entries(index))assert.equal(panel.find(p=>p.code===code).fold,fold);

function goalMemory(allowed){
  const examples=store.episodes.filter(x=>allowed.has(index[x.source]));
  const history=examples.map(x=>({
    version:protocol,receipt:x.proof,prefix:x.proof,group:'source/'+index[x.source],
    role:'response',facts:x.facts,limit:1,
    attempts:['control','challenger'].map(method=>({method,expanded:1,length:x[method]===x.effect?1:null})),
  }));
  const predict=recall(history),policy={};
  for(const control of ['still','change'])for(const context of ['absent','support','challenge'])
    for(const sequence of ['absent','support','challenge']){
      if(context!=='challenge'&&sequence!=='challenge')continue;
      const challenger=control==='still'?'change':'still';
      const answer=predict({control,challenger,local:control,facts:{expected:control,context,sequence}});
      const {status,groups}=answer.result;
      if(status==='prefer'){
        assert(groups>=2);
        policy[[control,context,sequence].join('/')]=[answer.prediction,groups];
      }
    }
  const rates=cells[0].map((_,j)=>{
    const peers=cells.filter((_,i)=>allowed.has(i)).map(t=>t[j]).filter(t=>t[1]);
    return [0,1].map(i=>peers.reduce((n,p)=>n+p[i],0)).concat(peers.length);
  });
  return {horizon:frozen.horizon,tables:[{policy,rates}]};
}
function verifyHistorical(){
  for(const [i,{policy,rates}]of frozen.tables.entries()){
    const folds=new Set(cells.keys());
    folds.delete(i);
    const rebuilt=goalMemory(folds).tables[0];
    assert.deepEqual(rebuilt,{policy,rates});
  }
  return frozen.tables.length;
}

function generate(root){
  const rows=order.map(code=>[code,digest(read(root+'/'+code+'.json.gz')),profile(code,root)]);
  assert.equal(digest(combine(rows.map(x=>x[2]))),digest(reference));
  save(file,rows);
}

function collect(){
  const archive=read(file),inputs=read('docs/hid/HID-09/journal.json.gz');
  const counts=read('docs/hid/HID-09/teachers.json').stats;
  assert.deepEqual(archive.map(x=>x[0]),order);
  const lessons=new Map();
  for(const [code,hash,hid]of archive){
    assert.match(hash,/^[0-9a-f]{64}$/);
    const changes={},levels={};
    for(const [i,level]of inputs[code].entries()){
      for(const row of level.steps)for(const [law,v]of Object.entries(row.signs)){
        const d=levels[law]??={yes:0,tests:0,levels:new Set()};
        d.yes+=v;
        d.tests++;
        if(v)d.levels.add(i);
        for(const key of row.keys){
          const q=changes[key]??={};
          const t=q[law]??={yes:0,tests:0};
          t.yes+=v;
          t.tests++;
        }
      }
    }
    const original=counts.find(q=>q.code===code);
    for(const [law,d]of Object.entries(levels)){
      d.levels=d.levels.size;
      const {yes,tests,levels:n}=original.profile[law];
      assert.deepEqual(d,{yes,tests,levels:n});
    }
    lessons.set(code,{hid,levels,changes});
  }
  const all=teach(lessons,order);
  assert.equal(digest(all.taught),digest(reference));
  assert.equal(digest(all.semantic),digest(semantic));
  return lessons;
}
function teach(lessons,train){
  const selected=order.filter(c=>train.includes(c)).map(c=>lessons.get(c));
  const taught=combine(selected.map(x=>x.hid));
  const prior=distill(selected.map(x=>x.levels));
  prior.contexts=poolContexts(selected.map(x=>x.changes));
  return {taught,semantic:prior};
}

const samples=name=>read('src/gsa/'+name+'.json');
const memories={
  covariance:samples('covariance'),methods:samples('methods'),witnesses:samples('witnesses'),
  inquiry:samples('inquiry-sources').records,relations:samples('relational-sources').records,
};
// Source identity is used only to reject records and preserve the grouping
// of agreements. The child receives neither a name nor an exclusion index.
export function compileMemories(allowed){
  const families=new Map([...allowed].sort((a,b)=>a-b).map((v,i)=>[v,i+1]));
  const accept=t=>{
    assert.equal(t.group,index[t.code??t.source]);
    return families.has(t.group);
  };
  const accepted=rows=>rows.filter(([,g])=>families.has(g))
    .map(([pattern,g,...values])=>[pattern,families.get(g),...values]);
  const methods=memories.methods.filter(accept).map(({counts,group})=>({counts,group:families.get(group)}));
  const origins=new Map();
  const covariance=memories.covariance.filter(accept).map(({code,group,level,size,axis,parity},i)=>{
    const key=[code,level,size].join('/');
    if(!origins.has(key))origins.set(key,origins.size+1);
    return {code:origins.get(key),level:1,size,axis,parity,group:families.get(group),
      pre:'before/'+i,post:'after/'+i};
  });
  const witnesses=memories.witnesses.filter(accept).map((t,i)=>{
    const id={ticket:i,from:'before/'+i,to:'after/'+i,kind:t.kind,group:families.get(t.group)};
    if(t.kind==='pair')return {...id,entry:0,exit:1,carrier:t.carrier};
    // Preserve adjacency and axis but remove absolute positions.
    const relative=k=>t[k]-t.actor;
    return {...id,actor:0,end:relative('end'),body:relative('body'),dest:relative('dest')};
  });
  return {
    'gsa/covariance.json':covariance,
    'gsa/methods.json':methods,
    'gsa/witnesses.json':witnesses,
    'gsa/inquiry-sources.json':{records:accepted(memories.inquiry)},
    'gsa/relational-sources.json':{records:accepted(memories.relations)},
    'sic/gsa-goal-memory.json':goalMemory(allowed),
  };
}

// Keep the geometry and arithmetic families that the public card reader
// actually uses. Pass neither an executable workflow nor a SIC strategy.
function measurementConfig(){
  const file='agents/yf_arc3_v6/morphology_policy/visual_sequences/visual_sequences.drm';
  const source=read('src/logos-engine/v6/programs.json').sources[file];
  const {configuration}=JSON.parse(source.text).declarations[0];
  assert(configuration.geometry_families.length&&configuration.numeric_families.length);
  return {programs:{},strategy:{},sources:{[file]:{text:JSON.stringify({declarations:[{configuration}]})}}};
}

const modes={
  isolated:[false,false],filtered:[true,true],filteredhid:[true,false],filteredan:[false,true],
};
let library;
const cache=new Map();
function corpus(){
  if(!library){
    const {cohorts,identities,collisions}=build();
    const groups=cohorts.map(({test,train})=>{
      const allowed=new Set(identities.filter(t=>train.includes(t.code)).map(t=>t.fold));
      const forbidden=new Set(identities.filter(t=>test.includes(t.code)).map(t=>t.fold));
      assert([...allowed].every(id=>!forbidden.has(id)));
      for(const [c,id]of Object.entries(index))assert.equal(allowed.has(id),train.includes(c));
      return {test,train,allowed};
    });
    library={groups,collisions,lessons:collect()};
  }
  return library;
}
export function packet(name,code){
  assert(Object.hasOwn(modes,name));
  const {groups,lessons}=corpus();
  const bucket=groups.findIndex(g=>g.test.includes(code));
  assert(bucket>=0);
  const id=name+'/'+bucket;
  if(cache.has(id))return cache.get(id);
  const {train,allowed}=groups[bucket];
  const [hid,an]=modes[name];
  const {semantic,taught}=teach(lessons,hid?train:[]);
  const data={...compileMemories(an?allowed:new Set()),
    'gsa/taught-model.mjs':taught,'gsa/semantic-prior.mjs':semantic,
    'sic/choice-rationale-reviewed.json':{criteria:{}},
    'logos-engine/v6/frontier-policy.json':{},
    'logos-engine/v6/programs.json':measurementConfig()};
  const serialized=JSON.parse(JSON.stringify(data));
  cache.set(id,serialized);
  return serialized;
}

export function ledger(){
  const {groups,collisions}=corpus();
  const summaries=groups.map(({test,train,allowed})=>{
    const arms={};
    for(const name of Object.keys(modes)){
      const data=packet(name,test[0]);
      for(const c of test)assert.equal(data,packet(name,c));
      const facts=data['gsa/semantic-prior.mjs'];
      arms[name]={digest:digest(data),counts:{
        covariance:data['gsa/covariance.json'].length,
        witnesses:data['gsa/witnesses.json'].length,
        methods:data['gsa/methods.json'].length,
        inquiries:data['gsa/inquiry-sources.json'].records.length,
        relations:data['gsa/relational-sources.json'].records.length,
        preferences:Object.keys(data['sic/gsa-goal-memory.json'].tables[0].policy).length,
        contexts:Object.keys(data['gsa/taught-model.mjs'].effects).length,
        predicates:Object.values(facts).filter(x=>x.admitted).length,
      }};
    }
    return {test,train,folds:[...allowed].sort((a,b)=>a-b),arms};
  });
  assert.equal(new Set(summaries.map(x=>x.arms.isolated.digest)).size,1);
  return {legacy:{goals:verifyHistorical(),hid08:digest(reference),hid09:digest(semantic),
    examples:order.length,profiles:digest(read(file))},collisions,summaries};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const root=process.argv.indexOf('--from');
  if(root!==-1)generate(process.argv[root+1]);
  const out=evidence+'U56-separation.json',report=ledger();
  if(process.argv.includes('--write'))save(out,report);
  assert.deepEqual(report,read(out));
  console.log(report.legacy);
  for(const q of report.summaries)console.log(q.test.length,q.train.length,q.arms.filtered.counts);
}
