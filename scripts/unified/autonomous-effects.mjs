// Proof of application on decisions made by a frozen autonomous agent,
// including states absent even from alternative demonstration branches.
// Experimental forks happen afterwards and cannot condition its choices.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,digest,evidence,sum,matchSet} from './harness.mjs';
import {questions,audit,validate} from './graduate-bench.mjs';
import {inspect as receipt} from './panel.mjs';
import {inspect,replay,decode} from './distill-records.mjs';
import {extract} from './reply-contrasts.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {material,measure,summaryOf} from './teach-progress-signs.mjs';

const previous=read(evidence+'U215c-reuse.json.gz').views[0];
const path=evidence+'U223c-autonomous.json.gz';
const base=code=>previous.receipts.find(t=>t.proof.code===code);
function seen(trace,audit){
  const known=new Set(trace.events.map(t=>t.frame));
  for(const r of audit.rows)for(const q of r.forks)known.add(q.frame);
  return known;
}
function eligible(source,doc){
  const recorded=new Set(doc.audit.rows.map(t=>t.before.hash));
  return source.steps.some((s,i)=>s.level>1&&s.level===source.steps[i+1]?.level&&
    !recorded.has(source.steps[i-1].after));
}
function request(source,trace,doc){
  const known=seen(doc.trace,doc.audit);
  const skip=trace.events.map((t,i)=>source.steps[i].level<=1||t.credit||
    typeof t.d!=='number'||!t.changed||known.has(t.frame)||trace.events[i+1]?.frame===t.frame);
  return (b,step,last,i)=>skip[i]?[]:questions(b,step,last,i);
}
function load(folder,code){
  const raw=read(join(folder,'U215c-60','native',previous.manifest.policy,code+'.json.gz'));
  const source=receipt(raw,previous.manifest);
  assert.equal(source.hash,base(code).proof.hash);
  assert.equal(source.audit,base(code).audit);
  assert(source.finished&&source.code===code);
  return source;
}
async function run(folder,offset,stride){
  for(const [i,code]of successes.entries()){
    if(i%stride!==offset)continue;
    const source=load(folder,code);
    const doc=read(join(folder,'U211c-views',code+'.json.gz'));
    assert.equal(doc.code,code);
    if(!eligible(source,doc))continue;
    const trace=await replay(source,join(folder,'U223c-traces'));
    const file=join(folder,'U223c-physical',code+'.json.gz');
    const data=existsSync(file)?validate(source,read(file)):await audit(source,trace,request(source,trace,doc));
    assert.equal(data.events,trace.proof);
    if(!existsSync(file))save(file,data);
    console.log(code,data.rows.filter(r=>r.forks.length).length,data.costs.paid);
  }
}
if(import.meta.main&&process.argv[2]==='--run')await run(process.argv[3],+process.argv[4],+process.argv[5]);

const directions=read(evidence+'U223b-directions.json.gz');
const preference=read(evidence+'U223a-replies.json.gz');
export function lawful(article,doc){
  const {code,source,trace,audit:data}=article;
  assert.equal(source.code,code);
  assert.equal(digest(source.steps),base(code).proof.hash);
  assert.equal(source.opening,base(code).opening);
  assert.equal(source.levels,base(code).levels);
  assert.equal(source.hash,digest(source.steps));
  const relevant=eligible(source,doc);
  assert.equal(!!trace,relevant);assert.equal(!!data,relevant);
  if(!relevant)return;
  inspect(source,trace);validate(source,data);
  assert.equal(data.events,trace.proof);
  const ask=request(source,trace,doc);
  let prior;
  for(const [i,t]of trace.events.entries()){
    const q=data.rows[i];
    const choices=ask({frame:decode(t.frame,t.w),state:q.before.state,availableActionIds:t.menu},
      source.steps[i],prior,i);
    assert.deepEqual(q.forks.map(({kind,command})=>({kind,command})),choices);
    prior=t.credit?undefined:source.steps[i];
  }
  const charge=data.costs;
  assert.equal(charge.paid,source.steps.length+sum(data.rows,t=>t.forks.length)+charge.attempted+charge.repeated);
  const examples=material(extract(article),article);
  if(!examples.cases.length)return;
  const excluded=bank=>{
    const groups=bank.folds.filter(t=>t.test.includes(code));
    assert.equal(groups.length,1);
    const [group]=groups;
    assert(!group.donors.includes(code));
    assert.equal(digest(group.models),group.hash);
    return group.models;
  };
  return measure(examples,excluded(preference).all,excluded(directions).combined);
}
export function check(set=read(path),get=reference){
  matchSet(set,successes);
  const groups=set.map(r=>lawful(r,get(r.code))).filter(Boolean);
  const audits=set.flatMap(t=>t.audit??[]);
  const fees=Object.fromEntries(['paid','repeated','reset','undo','rebuild','attempted'].map(k=>[k,sum(audits,t=>t.costs[k])]));
  const counts={audits:audits.length,checked:sum(audits,t=>t.rows.filter(r=>r.forks.length).length),
    branches:sum(audits,t=>sum(t.rows,r=>r.forks.length)),fees};
  return {counts,groups,summary:summaryOf(groups)};
}
export function pack(folder,group=successes){
  assert(group.every(c=>successes.includes(c)));
  return group.map(code=>{
    const {steps,levels,hash,opening,seed}=load(folder,code);
    const source={code,steps,levels,hash,opening,seed};
    const doc=read(join(folder,'U211c-views',code+'.json.gz'));
    if(!eligible(source,doc))return {code,source};
    return {code,source,trace:read(join(folder,'U223c-traces',code+'.json.gz')),
      audit:read(join(folder,'U223c-physical',code+'.json.gz'))};
  });
}
if(import.meta.main&&process.argv[2]!=='--run'){
  const [mode,folder]=process.argv.slice(2);
  const data=mode==='--write'?pack(folder):read(path);
  const result=check(data,folder?c=>read(join(folder,'U211c-views',c+'.json.gz')):reference);
  if(mode==='--write'){
    save(path,data);save(evidence+'U223c-results.json.gz',result);
  }else assert.deepEqual(result,read(evidence+'U223c-results.json.gz'));
  console.log(result.counts,result.summary.all);
}
