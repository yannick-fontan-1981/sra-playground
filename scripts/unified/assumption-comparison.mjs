// Retrospective anonymous contrast exam. Only the examiner sees the
// second experiment. The proposer sees the first law, the first values
// and a histogram of editing operations from unrelated folds.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {inventChanges,primaryCapacity,commonEdits,effectsOf,changedTerms} from '../../src/gsa/factors/argument-invention.mjs';
import {retainVariants} from '../../src/gsa/factors/next-requirements.mjs';
import {investigate} from './widening-inquiry.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roles=c=>[c.from,c.to].sort().join('/');
const item=(c,s)=>digest([c.formula,s.values,s.law]);
const arms=['input','arguments','experience','regression'];
const names=['tested','invalid','unchanged','duplicates','alternatives','offered','first','hit','terms','exact','selected','comparisons'];
const sum=(a,k)=>a.reduce((s,v)=>s+Number(v[k]),0);
const count=values=>Object.fromEntries(names.map(k=>[k,sum(values,k)]));
const unique=values=>[...new Set(values)];

export function library(){
  const data=read('docs/unified/distillation/widening.json');
  const samples=read('docs/unified/distillation/widening-examples.json');
  const byOrigin=new Map(samples.map(t=>[t.origin,t]));
  const cohorts=read(evidence+'U28-bank.json.gz').cohorts;
  const groups=new Map(cohorts.flatMap(({test},i)=>test.map(c=>[c,i])));
  const rows=data.map(({origin,formula,method,from,to},i)=>{
    const {values,law,variation,expected,contrast}=byOrigin.get(origin);
    const {values:v=values,...config}=variation;
    const code=origin.split('/')[0],fold=groups.get(code);
    assert(Number.isInteger(fold));
    return {id:'W'+String(i+1).padStart(3,'0'),code,fold,c:{from,to,formula,method},
      first:{values,law},second:{values:v,law:{...law,...config}},expected,contrast};
  });
  return rows;
}

export function sources(rows,q){
  const first=item(q.c,q.first);
  return rows.filter(r=>r.fold!==q.fold&&r.code!==q.code&&roles(q.c)!==roles(r.c)&&
    item(r.c,r.first)!==first&&item(r.c,r.second)!==first);
}

export function generate(formula,first,memory,protocol,equalCalls){
  const priority=commonEdits(memory);
  const limit=equalCalls?Math.min(primaryCapacity(formula,first),protocol.trials):protocol.trials;
  const options={limit};
  const input=inventChanges(formula,first,{...options,primary:true});
  const extended=inventChanges(formula,first,options);
  const experienced=inventChanges(formula,first,{...options,priority});
  const selected=retainVariants(formula,experienced,protocol.keep);
  const firstFew=p=>({...p,kept:p.options.slice(0,protocol.keep),comparisons:0});
  return {input:firstFew(input),arguments:firstFew(extended),
    experience:firstFew(experienced),regression:{...experienced,...selected}};
}

function score(q,s){
  const base=s.baseline,items=s.kept,answer=q.contrast;
  assert.deepEqual(base,q.expected);
  const altered=changedTerms(q.first,q.second);
  const index=items.findIndex(t=>same(t.values,answer));
  const witness=items[index];
  // Only here can the original, goal-conditioned method see its
  // objective. No choice, label or feedback returns to the generator.
  const choices=[base,...items.map(t=>t.values)];
  const chosen=investigate(q.c.method,choices,base,answer,0);
  const selected=Number(chosen!=null&&same(choices[chosen],answer));
  return {tested:s.tested,invalid:s.invalid,unchanged:s.unchanged,duplicates:s.duplicates,
    alternatives:s.options.length,offered:items.length,
    first:Number(index===0),hit:Number(index>=0),
    terms:Number(!!witness&&same(changedTerms(q.first,witness.model),altered)),
    exact:Number(!!witness&&same(witness.model,q.second)),
    selected,comparisons:s.comparisons,
    proposals:digest(items),edits:items.map(t=>[t.term,t.edit])};
}
function summarize(rows){
  const totals=Object.fromEntries(arms.map(k=>[k,count(rows.map(r=>r.arms[k]))]));
  const paired={};
  for(const [first,next]of [['input','arguments'],['arguments','experience'],['experience','regression'],['input','regression']]){
    const report={};
    for(const k of ['first','hit','terms','exact','selected']){
      const diff=rows.map(r=>r.arms[next][k]-r.arms[first][k]);
      report[k]={gains:diff.filter(t=>t>0).length,losses:diff.filter(t=>t<0).length};
    }
    paired[first+'-'+next]=report;
  }
  return {n:rows.length,totals,paired};
}
export function run(rows=library(),protocol=read(evidence+'U427b-protocol.json'),equalCalls=true){
  assert.equal(rows.length,protocol.cases);assert.deepEqual(protocol.arms,arms);
  const problem=digest(rows);
  const pending=rows.map(q=>{
    const donors=sources(rows,q);
    const memory=donors.flatMap(r=>effectsOf(r.c.formula,r.first,r.second));
    assert(donors.every(t=>t.code!==q.code&&t.fold!==q.fold&&roles(t.c)!==roles(q.c)));
    const slate=generate(q.c.formula,structuredClone(q.first),memory,protocol,equalCalls);
    return {q,donors:donors.length,memory:digest(memory),slate};
  });
  const frozen=digest(pending.map(t=>t.slate));
  const results=pending.map(({q,donors,memory,slate})=>{
    const measurements=Object.fromEntries(arms.map(k=>[k,score(q,slate[k])]));
    if(equalCalls)assert.equal(unique(arms.map(k=>measurements[k].tested)).length,1);
    return {id:q.id,fold:q.fold,formula:q.c.formula,method:q.c.method,donors,memory,arms:measurements};
  });
  assert.equal(digest(rows),problem);assert.equal(digest(pending.map(t=>t.slate)),frozen);
  const groups=k=>Object.fromEntries(Object.entries(Object.groupBy(results,r=>r[k])).map(([n,t])=>
    [n,{n:t.length,totals:summarize(t).totals}]));
  return {scope:'Masked historical contrasts. Primary score uses equal interpreter calls per case. The fixed cap test includes all available edits up to the cap. No objective supplied for proposals. The secondary selection probe uses the known objective where required. No inference of native wins. Counts refer to cases except work and option counters.',
    protocol:digest(protocol),problem,equalCalls,frozen,summary:summarize(results),methods:groups('method'),
    formulas:groups('formula'),folds:groups('fold'),results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out]=process.argv.slice(2);
  const equal=run(),capped=run(undefined,undefined,false);
  save(out,{equal,capped});
  console.log(JSON.stringify(equal.summary));
  console.log(JSON.stringify(capped.summary.totals));
}
