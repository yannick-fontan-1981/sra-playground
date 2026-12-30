// Within-table comparison with a crossed control. Tables were selected
// from successful teaching paths. Quotes here are expected top-one hits,
// not estimates of new live wins.
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {assess,summarize} from './anticipate-preparations.mjs';
import {compatible} from '../../src/gsa/factors/contrast-credit.mjs';

const methods=['uniform','local','pairing','combined','broken','single'];
const mean=v=>v.reduce((s,x)=>s+x,0)/(v.length||1);
const round=x=>Math.round(x*1e5)/1e5;
export function assemble(proposals){
  const column=k=>proposals.map(t=>t.scores[k]),local=column('local');
  const {effect,scores}=compatible(local,column('joint'));
  const broken=compatible(local,column('scrambled')).scores;
  const single=compatible(local,column('single')).scores;
  return local.map((t,i)=>({scores:{uniform:0,local:t,pairing:effect[i],
    combined:scores[i],broken:broken[i],single:single[i]}}));
}
// Cluster the descriptive comparison by universe. The clusters are not
// independent prospective tests and training donors overlap across folds.
export function summary(rows){
  const record=summarize(rows,methods);
  const t=record.metrics;
  const chosen=rows.filter(t=>t.credit.some(Boolean));
  const val=(r,k)=>r.scores[k].expected;
  const gaps=Object.values(Object.groupBy(chosen,v=>v.code)).map(g=>
    mean(g.map(v=>val(v,'combined')-val(v,'local'))));
  return {...record,interaction:round(t.combined.hits-t.local.hits-t.pairing.hits+t.uniform.hits),
    individual:{gain:gaps.filter(d=>d>1e-8).length,loss:gaps.filter(d=>d< -1e-8).length,
      same:gaps.filter(d=>Math.abs(d)<=1e-8).length,meanGain:round(mean(gaps))},
    added:chosen.filter(v=>val(v,'combined')===1&&val(v,'local')===0).length,
    lost:chosen.filter(v=>val(v,'combined')===0&&val(v,'local')===1).length,
    mutual:chosen.filter(v=>val(v,'combined')===1&&val(v,'local')<1&&val(v,'pairing')<1).length};
}
export function review(data){
  assert.equal(digest(data.records),data.summary.proof);
  const groups={all:()=>true,strict:t=>t.strict,active:t=>t.strict&&t.activeAll&&t.visible,
    notRepeated:t=>t.strict&&!t.known,cold:t=>!t.lessons,warm:t=>t.lessons,
    click:t=>t.click&&!t.mixed,mixed:t=>t.mixed,other:t=>!t.click};
  const cases=data.records.map(t=>{
    const predictions=assemble(t.proposals);
    const scores=assess(predictions,t.credit,methods);
    return {...t,scores};
  });
  return {scope:'Exploratory recombination chosen after seeing aggregate performance, using the same controlled development tests. Pairing indicates a diagonal of the two by two table. Local evidence ranks the two remaining options. The two preparation responses are supplied. An averaged tie does not demonstrate a necessary collaboration.',
    inputs:data.summary.proof,proof:digest(cases),
    counts:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,summary(cases.filter(f))]))};
}
if(import.meta.main){
  const report=review(read(evidence+'U446b-transfer.json.gz'));
  save(evidence+'U446c-cooperation.json',report);
  for(const [k,q]of Object.entries(report.counts))
    console.log(k,q.pairs,...Object.values(q.metrics).map(t=>t.hits),q.interaction,q.added,q.lost);
}
