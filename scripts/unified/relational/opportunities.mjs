// Exposed grid. The regular learner pays to try a check. Its "open"
// observations are incomplete proofs, not the outcome of a rival arm.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {read,save,digest} from '../harness.mjs';
import {profile,meter} from './comparison.mjs';
import {packet,histories,oracle,exercise,compact,literal} from './relevance.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {distinguish} from '../../../src/gsa/knowledge/common/conditional-distinction.mjs';

const file='docs/unified/evidence/U863b-choices.json.gz';
const ids=Array.from({length:512},(_,i)=>i);
const intro=Array.from({length:64},(_,i)=>i*73%512);
const trials=ids.filter(i=>!intro.includes(i));
const init=()=>({n:0,answers:0,checks:0,compact:0,declined:0,open:0,
  transitions:0,branches:0,peak:0,tests:0,cuts:0});
function add(count,t){
  const r=t.proposed;
  count.n++;
  count.answers+=Number(!!t.value);count.checks+=Number(!!r.revalidation);
  count.compact+=Number(t.by===compact);
  count.declined+=Number(r.reflection?.test===false);
  count.open+=Number(r.revalidation?.state==='unknown');
  count.transitions+=t.cost.spent.edges;count.branches+=t.cost.branches;
  count.peak=Math.max(count.peak,t.cost.branches);
  count.tests+=t.cost.spent.tests;count.cuts+=t.cost.cuts;
}
export function measureOpportunities(index,order=intro){
  const observations=[],spent=init();
  for(const i of order){
    const r=exercise(index,packet(histories(i)),'identical',{reflect:'sample'});
    add(spent,r);
    const {reflection,revalidation}=r.proposed;
    if(reflection?.test&&revalidation)observations.push({fields:reflection.fields,tested:true,
      established:revalidation.state==='established'});
  }
  function learn(opts){
    const bill=meter();
    const g=generation(bill,'classify-attempts');
    const experience=distinguish(observations,g,opts);
    assert.equal(g.stats.cuts.length,0);
    const receipt=bill.report();assert(receipt.branches<=30);
    return {experience,receipt,calculation:g.stats};
  }
  return {spent,observations,ordinary:learn({}),exact:learn({exact:true}),
    joint:learn({joint:true}),adapter:learn({withoutClassifier:true})};
}
function choices(fit){
  const memory=fit.ordinary.experience;
  const active={experience:memory,reflect:'available'};
  return {legacy:{},unconditional:{checkBlocks:true},adapter:{...active,experience:fit.adapter.experience},
    exact:{...active,experience:fit.exact.experience},joint:{...active,experience:fit.joint.experience},
    cold:{reflect:'available'},blind:{...active,reflect:'withheld'},
    reversed:{...active,reflect:'inverse'},careful:{...active,reflect:'conservative'},
    all:{...active,reflect:'sample'},sparing:{...active,reflect:'economical'},active};
}

export function audit(){
  const index=profile(),training=measureOpportunities(index);
  const arms=choices(training),outcomes={},matrix=[];
  const revealed=[];
  for(const [name,withdraw]of Object.entries({full:[],deprived:[literal]})){
    const totals=outcomes[name]={};
    const ids=Object.keys(arms);
    let divergence;
    for(const i of trials){
      const rows=histories(i),p=packet(rows);
      const runs={};
      for(const k of ids){
        const t=exercise(index,p,'identical',{...arms[k],withdraw});
        add(totals[k]??=init(),t);runs[k]=t;
      }
      // The examiner now evaluates correctness. Neither the exact oracle
      // nor the observation from a displaced test enters the learner.
      const expected=oracle(rows);
      for(const r of Object.values(runs))if(r.value)assert.deepEqual(r.value,expected);
      const {active,blind}=runs;
      const decision=active.proposed.reflection;
      if(decision){
        assert.deepEqual(decision.forecast,blind.proposed.reflection.forecast);
        assert.deepEqual(decision.preChoice,blind.proposed.reflection.preChoice);
        if(decision.test&&!divergence)divergence={i,past:p,active,blind,inverse:runs.reversed};
        if(name==='full'&&decision.forecast?.positive===1&&decision.forecast.open===1&&
            !revealed.some(r=>r.state===active.proposed.revalidation.state))
          revealed.push({i,rows,fields:decision.fields,state:active.proposed.revalidation.state});
      }
      matrix.push({name,i,expected,results:ids.map(k=>{
        const r=runs[k],a=r.proposed;
        return {k,selected:r.by??null,
          predicted:a.reflection?.forecast??null,check:a.revalidation?.state??null,
          edges:r.cost.spent.edges,branches:r.cost.branches};
      })});
    }
    assert.equal(totals.active.answers,totals.unconditional.answers);
    assert.equal(totals.active.compact,totals.unconditional.compact);
    assert.equal(totals.active.checks+totals.active.declined,totals.all.checks);
    assert.equal(totals.legacy.compact,totals.blind.compact);
    assert.equal(totals.adapter.compact,totals.blind.compact);
    assert.equal(totals.exact.compact,totals.blind.compact);
    assert.equal(totals.joint.compact,totals.blind.compact);
    assert.equal(totals.active.cuts,0);
    totals.first=divergence;
  }
  const {full,deprived}=outcomes;
  const interaction=(key)=>full.active[key]-full.blind[key]-deprived.active[key]+deprived.blind[key];
  assert.equal(revealed.length,2);
  return {domain:'exposed-only',intro,training,outcomes,disagreement:revealed,
    interaction:{answers:interaction('answers'),edges:interaction('transitions')},matrix};
}
if(import.meta.filename===resolve(process.argv[1]??'')){
  const result=audit();
  if(process.argv.includes('--write'))save(file,result);
  assert.equal(digest(result),digest(read(file)));
  for(const [tag,v]of Object.entries(result.outcomes))for(const [key,t]of Object.entries(v)){
    if(key!=='first')console.log(tag,key,t.answers,t.compact,t.checks,t.open,t.transitions,t.peak);
  }
  console.log(result.interaction,digest(result));
}
