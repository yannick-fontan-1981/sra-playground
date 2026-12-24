// Prequential evaluation on source probes. The model is fixed, even for
// later observations. It is fitted exclusively to the authorised partition.
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { Analogy } from '../../src/gsa/analogy.mjs';
import { digest, evidence, read, save, sum } from './harness.mjs';
import { inspectSources, file as sources } from './sources.mjs';
import { file as bank, build } from './partition.mjs';

export function placebo(baskets,seed) {
  // Shuffle the tuple of effects, preserving correlations between effects
  // and the global frequency conditional on the type of gesture.
  const result=structuredClone(baskets);
  let state=seed;
  for(const examples of Object.values(Object.groupBy(result.flat(),e=>e.signature.kind))){
    for(let i=examples.length-1;i>0;i--) {
      state=(1664525*state+1013904223)>>>0;
      const j=Math.floor(state*(i+1)/4294967296);
      [examples[i].outcome,examples[j].outcome]=[examples[j].outcome,examples[i].outcome];
    }
  }
  return result;
}

const loss=(x,k)=>(x.p[k]-Number(x.observed))**2;
const mean=(rows,f)=>rows.length?sum(rows,f)/rows.length:null;
const fix=n=>n===null?null:+n.toFixed(6);
const each=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const scorers=['neutral','pooled','relational','structural','transfer'];
export function score(rows) {
  if(!rows.length)return {n:0};
  const m=rows[0].shuffled.length;
  const groups=Object.values(Object.groupBy(rows,e=>e.code));
  const byGame=f=>mean(groups,x=>mean(x,f));
  const relative=k=>groups.map(g=>mean(g,r=>loss(r,k)-loss(r,'transfer')));
  const shuffled=Array.from({length:m},(_,i)=>byGame(x=>(x.shuffled[i]-Number(x.observed))**2));
  const confident=rows.filter(r=>r.p.transfer!==0.5);
  const macro=each(scorers,k=>fix(byGame(x=>loss(x,k))));
  return {n:rows.length,games:groups.length,positives:sum(rows,r=>+r.observed),
    macro,pooledByObservation:each(scorers,k=>fix(mean(rows,x=>loss(x,k)))),
    versusPooled:{improved:relative('pooled').filter(x=>x>1e-10).length,
      worsened:relative('pooled').filter(x=>x< -1e-10).length},
    classified:confident.length,correct:sum(confident,x=>+((x.p.transfer>.5)===x.observed)),
    shuffled:{mean:fix(mean(shuffled,x=>x)),runs:shuffled.map(fix)}};
}

export function forecast(baskets,test,fold,m=16){
  const model=new Analogy(baskets);
  const alternatives=Array.from({length:m},(_,i)=>new Analogy(placebo(baskets,3917*(i+1))));
  const rows=[];
  for(const {code,examples} of test){
    for(const [i,example] of examples.entries()){
      const {signature}=example;
      const {forecasts,sources,near,closest,differences}=model.predict(signature);
      const controls=alternatives.map(a=>a.predict(signature).forecasts);
      for(const [name,f] of Object.entries(forecasts)){
        const p={neutral:.5,pooled:f.pooled,relational:f.relational,structural:f.structural,transfer:f.transfer};
        const shuffled=controls.map(z=>z[name].transfer);
        assert([...shuffled,...Object.values(p)].every(x=>x>=0&&x<=1));
        const observed=example.outcome[name];
        assert.equal(typeof observed,'boolean');
        rows.push({code,step:i+1,fold,kind:signature.kind,name,observed,p,shuffled,sources,near,
          closest,differences,support:f.for,opposition:f.against,state:f.state});
      }
    }
  }
  return rows;
}
const file=evidence+'U29-predictions';
export function study(records){
  const evaluate=rows=>each(['edit','contact','remote'],name=>score(rows.filter(r=>r.name===name)));
  const first=records.filter(r=>r.step===1);
  return {first:evaluate(first),frozen:evaluate(records),
    byKind:each(['axis','pulse','point'],kind=>score(records.filter(r=>r.kind===kind&&r.name==='edit'))),
    byPartition:Object.values(Object.groupBy(records,r=>r.fold)).map(evaluate),
    firstPerPartition:Object.values(Object.groupBy(first,r=>r.fold)).map(evaluate)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const data=build();
  assert.deepEqual(data,read(bank));
  const rows=inspectSources(read(sources));
  const records=[];
  for(const [i,block] of data.cohorts.entries()){
    const test=rows.filter(r=>block.test.includes(r.code));
    const blockRows=forecast(block.baskets,test,i);
    console.log('held out',i,block.test.length,blockRows.length);
    records.push(...blockRows);
  }
  const report={sources:data.sources,hash:digest(records),...study(records)};
  if(process.argv.includes('--write')) {
    save(file+'.json.gz',records);
    save(file+'.json',report);
  }
  assert.deepEqual(report,read(file+'.json'));
  assert.deepEqual(records,read(file+'.json.gz'));
  for(const s of ['first','frozen','byKind'])for(const [k,r] of Object.entries(report[s]))
    console.log(s,k,r.n,...scorers.map(key=>r.macro[key]),r.shuffled.mean);
}
