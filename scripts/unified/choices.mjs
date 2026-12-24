// Conditional comparisons. These are interventions only where the frozen
// control offered an experiment. Elsewhere the full panel checks for drift.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { evidence, compare, read, save, digest, sum, matchSet } from './harness.mjs';
import { pathFor, inspect, trainingPacket } from './panel.mjs';
import { validate } from './replay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
const opportunity=d=>d.exchange.expectations.world?.investigation?.opportunity;
const file=evidence+'U31-choices';
const order=['recall','internal','frequency','shuffled','fixed','adaptive'];
const arm=name=>'counted-'+name;
const inquest=d=>d.exchange.expectations.world?.analogy;
const outcome=d=>d.receipt.subscribers.world?.analogy;
const fix=n=>+n.toFixed(6);

async function project(raw) {
  const r=raw.receipt;
  const row=inspect(raw);
  const packet=await trainingPacket(r.policy,r.code);
  assert.equal(r.memoryDigest,digest(packet));
  assert.equal(r.donors,packet.length);
  const k=new Knowledge(r.unified.knowledge.journal);
  const list=r.unified.decisions.map((d,i)=>{
    const {tests,signature,claims}=inquest(d);
    const result=outcome(d);
    if(!result.censored)for(const [effect,id] of Object.entries(claims)) {
      assert.equal(k.meaning(id).relation,'transfer-test');
      assert.deepEqual(k.meaning(id).subject,signature);
      assert.equal(typeof result[effect],'boolean');
      const known=k.explain(id);
      const proofs=known[result[effect]?'supporting':'contradicting'].proofs;
      assert(proofs.some(p=>p.source.kind==='transfer-observation'&&p.source.ref===d.receipt.after&&
        p.source.before===d.exchange.source&&p.source.action===d.exchange.command));
    }
    const test=opportunity(d);
    if(test){
      assert.equal(test.selected,r.policy!==arm('recall'));
      assert.equal(test.selected?test.proposed:test.original,d.exchange.command);
    }
    return {at:i+1,source:d.exchange.source,command:d.exchange.command,ref:d.receipt.after,kind:signature.kind,
      tests,result,...(test?{test}:{}),bayes:d.calls?.K06??0};
  });
  return {...row,donors:r.donors,packet:r.memoryDigest,list};
}

function audit(row){
  assert.equal(row.list.length,row.steps.length);
  let previous;
  for(const x of row.list){
    if(x.test?.memory.witness){
      const {memory:m}=x.test;
      assert.equal(m.witness,previous?.ref);
      assert.equal(x.bayes,1);
      assert(m.alternatives>=2);
      const observed=previous.result.remote;
      const likelihood=k=>Math.min(15,Math.max(1,Math.round(16*(observed?previous.tests.remote[k]:1-previous.tests.remote[k]))));
      const p=likelihood('prior'), q=likelihood('local');
      assert(Math.abs(p/(p+q)-m.foreign)<1e-10);
    }
    if(x.bayes)assert(x.test?.memory.witness);
    if(x.result.censored)previous=undefined;
    else if(x.kind==='point')previous=x;
    if(x.test)assert.equal(x.test.selected?x.test.proposed:x.test.original,x.command);
  }
}
function stats(rows) {
  const all=rows.flatMap(r=>r.list),questions=all.filter(r=>r.test);
  const tests=all.filter(r=>!r.result.censored);
  const forecasts={};
  for(const kind of ['edit','contact','remote']){
    const xs=tests.filter(x=>Object.hasOwn(x.result,kind));
    const loss=k=>sum(xs,x=>(x.tests[kind][k]-Number(x.result[kind]))**2)/xs.length;
    const correct=xs.filter(x=>x.tests[kind].prior!==.5);
    forecasts[kind]={n:xs.length,yes:sum(xs,x=>+x.result[kind]),classified:correct.length,
      correct:sum(correct,x=>+((x.tests[kind].prior>.5)===x.result[kind])),
      brier:Object.fromEntries(['local','prior','pooled','adaptive'].map(k=>[k,fix(loss(k))]))};
  }
  return {gestures:all.length,cpuMs:Math.round(sum(rows,r=>r.cpuUs)/1000),
    trials:questions.length,changed:questions.filter(x=>x.test.memory.base!==x.test.proposed).length,
    selected:questions.filter(x=>x.test.selected).length,bayes:sum(all,x=>x.bayes),
    returned:questions.filter(x=>x.test.selected&&!x.result.censored).length,
    edited:questions.filter(x=>x.test.selected&&x.result.edit).length,
    local:questions.filter(x=>x.test.selected&&x.result.contact).length,
    distant:questions.filter(x=>x.test.selected&&x.result.remote).length,forecasts};
}
function first(a,b) {
  let i=0;
  while(i<a.steps.length&&i<b.steps.length&&digest(a.steps[i])===digest(b.steps[i]))i++;
  if(i===a.steps.length&&i===b.steps.length)return;
  const decide=row=>{
    if(!row.list[i])return null;
    const {command,test,bayes}=row.list[i];
    return {command,preferred:test?.memory.base,bayes};
  };
  return {code:a.code,at:i+1,before:decide(a),after:decide(b)};
}

const original=read(evidence+'U27-native-runs.json.gz').rows;
const cohort=original.filter(r=>r.decisions.some(opportunity));
const active=read(evidence+'U26-native-runs.json.gz').rows.filter(r=>cohort.some(x=>x.code===r.code));
export async function collect(root,names=order) {
  const data={};
  for(const policy of names){
    const rows=[];
    for(const {code} of cohort){
      const row=await project(read(pathFor(root,arm(policy),'native',code)));
      assert.equal(row.code,code);
      assert.equal(row.policy,arm(policy));
      audit(row);
      rows.push(row);
    }
    console.log(policy,rows.length,stats(rows).trials);
    data[policy]=rows;
  }
  return data;
}
export function review(data){
  assert.deepEqual(Object.keys(data),order);
  const all=Object.values(data).flat();
  assert.equal(new Set(all.map(r=>r.fingerprint)).size,1);
  for(const [name,rows] of Object.entries(data)){
    matchSet(rows,cohort.map(r=>r.code));
    for(const r of rows){
      assert.equal(r.policy,arm(name));audit(r);
    }
  }
  assert.deepEqual(compare(cohort,data.recall).changedPaths,[]);
  const comparisons={};
  for(const [name,rows] of Object.entries(data)){
    const pairs=rows.map((r,i)=>first(r,data.adaptive[i])).filter(Boolean);
    comparisons[name]={
      stats:stats(rows),againstSilent:compare(cohort,rows),againstInquiry:compare(active,rows),
      toAdaptive:compare(rows,data.adaptive),first:pairs,
    };
  }
  return {hash:digest(data),games:cohort.map(r=>r.code),comparisons};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [dir]=process.argv.slice(2);
  const regenerating=dir&&dir!=='--replay';
  const data=regenerating?await collect(dir):read(file+'.json.gz');
  const result=review(data);
  const rows=Object.values(data).flat();
  const replay=dir?await validate(rows,true):read(file+'-replay.json.gz');
  for(const [i,r] of rows.entries()){
    assert.equal(r.hash,replay.runs[i].hash);
    assert.equal(r.won,replay.runs[i].won);
    assert.equal(r.steps.length,replay.runs[i].count);
  }
  if(regenerating){
    save(file+'.json.gz',data);
    save(file+'.json',result);
    save(file+'-replay.json.gz',replay);
  }
  assert.deepEqual(result,read(file+'.json'));
  assert.deepEqual(replay,read(file+'-replay.json.gz'));
  console.log(replay.records,replay.distinct,replay.executed);
  for(const [k,v] of Object.entries(result.comparisons))
    console.log(k,v.stats.bayes,v.stats.edited,v.stats.distant,v.first.length,v.againstSilent.changes);
}
