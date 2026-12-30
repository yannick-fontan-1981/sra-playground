// U546. Compare the use of a scoped conclusion with a fresh reading,
// forced blindness to circumstances, and simple recall of an entire cell.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {digest,evidence,read,save} from './harness.mjs';
import {load,compare} from './compare-witnesses.mjs';

const arms={"base":["f","projectwitness"],"learn":["b","scopewitness"],"empty":["c","nonewitness"],"require":["d","requirereading"],"recall":["e","recallreading"]};
export function run(dir){
  const cases={};
  for(const [name,[suffix,key]]of Object.entries(arms)){
    const path=join(dir,'diag-U546'+suffix,'native','counted-factored'+key);
    const current=cases[name]=load(path);
    const {facts}=current;
    const raw=read(join(path,current.fixed.code+'.json.gz'));
    const u=raw.receipt.unified;
    const stats=u.knowledge.factored.scopes;
    const forecasts=u.decisions.flatMap((step,i)=>{
      const t=step.modeling?.question?.precondition;
      return t?.scopes?.length?[{i,rows:t.scopes}]:[];
    });
    const pairs=forecasts.flatMap(t=>t.rows);
    if(stats){
      assert.equal(pairs.length,stats.asked);
      assert.equal(pairs.filter(t=>t.expected!==undefined).length,stats.predicted);
      assert(stats.right+stats.wrong<=stats.predicted);
      assert(stats.predicted<=stats.right+stats.wrong+stats.unobserved);
      assert.equal(forecasts.length,facts.witnesses.joint);
      assert(stats.conditional>=stats.unforeseen);
      facts.scopes=stats;
      facts.forecasts=forecasts;
    }else assert.equal(pairs.length,0);
    facts.unpaid=facts.witnesses.created-facts.witnesses.revealed;
    assert(facts.unpaid>=0);
  }
  const {fixed,records}=compare(cases);
  const baseline=read(evidence+'U539i-verification.json').records.infer;
  assert.equal(baseline.proof.hash,records.base.proof.hash);
  assert.equal(baseline.plans[0].orders,records.base.plans[0].orders);
  const output={protocol:digest(read(evidence+'U546a-protocol.json')),parent:baseline.proof.hash,
    proof:digest(records),fixed,records};
  if(process.argv.includes('--save'))save(evidence+'U546g-scopes.json',output);
  console.log(output.proof);
  for(const [k,r]of Object.entries(records)){
    const s=r.scopes;
    console.log(k,r.proof.won,r.proof.count,r.common,r.placement.verified,r.unpaid,r.cpuUs,
      s?.predicted,s?.right,s?.wrong,s?.aliases,s?.alternatives,s?.conditional,s?.unforeseen);
  }
}
if(import.meta.main)run(process.argv[2]);
