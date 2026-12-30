// Compare a learned premise against the very same premise allowed to
// depend on one more condition. Never ask the evaluator for a winner
// before issuing the scores for that table.
import assert from 'node:assert/strict';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {result} from './transfer-conditions.mjs';
import {learnClauses,clauseScore} from '../../src/gsa/factors/qualified-preference.mjs';

const round=n=>Math.round(n*1e6)/1e6;
const lenses=['role','first','chain','sweep'];
const variants=['single','joint'];
const input=(t,k)=>k==='role'?t.prior.first.filter(s=>s.startsWith('prior/')):t.prior[k];
const trials=(cases,k)=>cases.map(q=>q.rows.map(r=>({win:r.win,conditions:input(r,k)})));
export function learn(sources,limits){
  const models={};
  for(const lens of lenses)for(const variant of variants){
    const joint=variant==='joint';
    models[lens+variant]=learnClauses(sources.map(g=>trials(g.cases,lens)),{...limits,joint});
  }
  return models;
}
export const compile=models=>Object.fromEntries(Object.entries(models).map(([k,m])=>[k,clauseScore(m)]));
export function rank(lookup,rows){
  const scores={uniform:rows.map(()=>0),repeat:rows.map(r=>+r.repeat)};
  for(const lens of lenses)for(const v of variants){
    const name=lens+v;
    scores[name]=rows.map(t=>lookup[name](input(t,lens)));
  }
  return scores;
}
export function choices(lookup,q,filter=t=>t.offered){
  const rows=q.rows.filter(filter);
  const scores=rank(lookup,rows);
  const selected=Object.fromEntries(Object.entries(scores).map(([k,v])=>[k,result(v,rows)]));
  return {i:q.i,depth:q.depth,possible:rows.some(t=>t.win),offers:rows.length,
    original:rows.some(t=>t.teacher),alternate:rows.some(t=>t.win&&!t.teacher),selected};
}
export function summarize(rows){
  const names=Object.keys(rows[0].selected);
  const rate=(a,k)=>sum(a,q=>q.selected[k].credit);
  const report=rr=>{
    const games=Object.values(Object.groupBy(rr,t=>t.code));
    const tally=f=>round(sum(rr,f));
    const methods={};
    for(const k of names){
      const difference=q=>q.selected[k].credit-q.selected.repeat.credit;
      const better=q=>q.selected[k].credit-q.selected[k.replace('joint','single')].credit;
      const by=games.map(g=>rate(g,k)-rate(g,'repeat'));
      methods[k]={earned:tally(t=>t.selected[k].credit),other:tally(t=>t.selected[k].other),
        unique:tally(t=>t.selected[k].distinct),hits:tally(t=>t.selected[k].earned),
        gain:tally(t=>Math.max(0,difference(t))),loss:tally(t=>Math.max(0,-difference(t))),
        qualifierGain:tally(t=>Math.max(0,better(t))),qualifierLoss:tally(t=>Math.max(0,-better(t))),
        better:by.filter(x=>x>1e-8).length,worse:by.filter(x=>x< -1e-8).length};
    }
    const interaction=tally(q=>q.selected.sweepjoint.credit-q.selected.sweepsingle.credit-
      q.selected.firstjoint.credit+q.selected.firstsingle.credit);
    return {cases:rr.length,offers:tally(t=>t.offers),games:games.length,attainable:rr.filter(t=>t.possible).length,
      interaction,methods};
  };
  return {all:report(rows),absent:report(rows.filter(t=>!t.original)),alternate:report(rows.filter(t=>t.alternate)),
    longer:report(rows.filter(t=>t.depth>1)),initial:report(rows.filter(t=>t.level===1)),
    byFold:Object.values(Object.groupBy(rows,t=>t.fold)).map(report)};
}
export function fit(list,limits,bank){
  const {sets}=exclusions(bank.identities);
  const models=[],records=[];
  for(const [fold,{test,train}]of bank.cohorts.entries()){
    const sources=list.filter(t=>train.includes(t.code));
    const targets=list.filter(t=>test.includes(t.code));
    assert.equal(targets.length+sources.length,list.length);
    for(const g of targets)assert(sources.every(t=>!sets.get(g.code).has(t.code)));
    const rules=learn(sources,limits),lookup=compile(rules);
    models.push({fold,sources:sources.map(t=>t.code),rules});
    for(const {code,cases}of targets)for(const t of cases)
      records.push({code,level:t.level,fold,...choices(lookup,t)});
    console.log(fold,sources.length,records.length);
  }
  return {models,records};
}
export function display(t){
  console.log(Object.keys(t.all.methods).join(' '));
  for(const [k,q]of Object.entries(t))if(q?.methods)
    console.log(k,q.cases,q.attainable,...Object.values(q.methods).map(v=>v.earned.toFixed(2)));
}
if(import.meta.main){
  const config=read(evidence+'U458a-protocol.json'),parent=read(evidence+'U453b-conditions.json.gz');
  const bank=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(parent.list),parent.summary.proof);
  const {models,records}=fit(parent.list,config.limits,bank);
  const summary={protocol:digest(config),source:parent.summary.proof,proof:digest(records),
    modelProof:digest(models),...summarize(records)};
  assert.equal(summary.all.methods.repeat.earned,parent.summary.prior.all.by.repeat.hits);
  save(evidence+'U458b-order.json.gz',{models,records,summary});
  save(evidence+'U458b-order.json',summary);
  display(summary);
}
