// Audit the registered four-arm comparisons after the autonomous runs.
// Treatment names and cohort membership are used only by this evaluator.
import assert from 'node:assert/strict';
import { compare } from './contrasts.mjs';
import { baseline, evidence, digest, read, save, sum } from './harness.mjs';
import { study } from './treatments.mjs';

const [name,root]=process.argv.slice(2);
const register=study(name);
const label={inheritance:'U57h-controls',cooperation:'U58b-controls',qualified:'U59j-controls'}[name];
assert(label);
const {cases,groups,factors,reference}=register;

function describe(r){
  const cited={};
  let neutral=0,learned=0;
  for(const record of r.semantics){
    const i=Number(record.ticket.split('/').at(-1))-1;
    const decision=r.unified.decisions[i];
    assert.equal(decision.ticket,record.ticket);
    assert.equal(decision.outcome,record.outcome);
    assert.equal(record.laws.length,record.rates.length);
    for(const [k,law]of record.laws.entries()){
      cited[law]=(cited[law]??0)+1;
      if(record.rates[k]===.5)neutral++;
      else learned++;
    }
  }
  if(r.policy.startsWith('counted-default'))assert.equal(learned,0);
  const trained=r.unified.knowledge.journal.filter(v=>v.kind==='justify'&&v.source.kind==='distilled');
  assert.equal(trained.length,0);
  const signals={};
  for(const d of r.unified.decisions){
    const label=d.reference?.evidence;
    if(label)signals[label]=(signals[label]??0)+1;
  }
  return {cited,neutral,learned,signals,methods:r.methods,feedback:r.feedback};
}

await compare(label,cases,reference,groups,describe,{allTraces:true,input:root??null});

const prefix=evidence+label;
const report=read(prefix+'.json'),replay=read(prefix+'-replay.json.gz');
const packets=read(prefix+'.json.gz');
const source=new Set(packets.map(p=>p.receipt.source));
assert.deepEqual([...source],[report.source]);
const results=report.comparisons;
const pick=(code,view,policy)=>results.find(x=>x.code===code&&x.view===view&&x.policy==='counted-'+policy);
const seen=new Map(baseline.map(r=>[r.code,r.finished]));
const contrasts=report.contrasts.map(({code,view,interaction,results:arms},i)=>{
  const [c,v,pair]=factors[i];
  assert.deepEqual([code,view],[c,v]);
  const scores=arms.map(a=>pick(code,view,a.policy.slice('counted-'.length)));
  assert(scores.every(Boolean));
  const [z,a,b,ab]=scores;
  const requiresBoth=ab.finished&&!a.finished&&!b.finished&&!z.finished;
  const newJoint=requiresBoth&&!seen.get(code);
  const redundant=!z.finished&&a.finished&&b.finished&&ab.finished;
  const insufficient=ab.won<Math.max(z.won,a.won,b.won);
  const profiles=scores.map(x=>[x.won,x.gestures,scores.findIndex(y=>x.physical===y.physical)]);
  return {code,view,pair,profiles,interaction,requiresBoth,newJoint,redundant,insufficient};
});

const byView=['native','combined'].map(view=>{
  const rows=contrasts.filter(q=>q.view===view);
  const codes=flag=>[...new Set(rows.filter(a=>a[flag]).map(a=>a.code))];
  return {view,requiresBoth:codes('requiresBoth'),newJoint:codes('newJoint'),
    redundant:codes('redundant'),belowBest:codes('insufficient')};
});
const out={registration:digest(register),source:report.source,comparisons:digest(report),
  totals:{records:replay.records,distinct:replay.distinct,gestures:replay.steps,replayed:replay.executed,
    ms:sum(results,q=>q.ms),cpuMs:Math.round(sum(results,q=>q.cpuMs))},byView,contrasts};
const file=prefix+'-effects.json';
if(root&&root!=='--replay')save(file,out);
assert.deepEqual(read(file),out);
console.log(out.totals,byView);
