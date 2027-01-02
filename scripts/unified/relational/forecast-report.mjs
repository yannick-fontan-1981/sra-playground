// C only. Reconstruct the acquisition, partition and next request with
// the examiner present, separately from the recorded restricted processes.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {streams} from './changing-obligations.mjs';
import {courses,reserve,isolated} from './forecast-school.mjs';
import {link,receipts,futures} from './forecast-future.mjs';
import {controls} from './forecast-choices.mjs';
import {environment as limits,pupil,verify} from './useful-missions.mjs';
import {expected} from './service-workshop.mjs';
import {laboratory} from '../../../src/gsa/knowledge/common/prospective-classes.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
import {firstLook} from '../../../src/gsa/knowledge/common/prospective-inquiry.mjs';

const revision='36121e8beb88a98b4ef4f25c24cdbd5b6559feba';
const seal=['2f65fd390dd54bb9953c9e72aecbdd4e4a978221c6afc20e919a1a8b571890a1',
  '12f1c2348441c84105bd2d367c182d6401d2e9b6dd0533367d46eb7a48699fe2',
  '653bcbe1e7e9fd7d4b237d98e19ea990ebd6b4c10f13458ee81122417b557dc6'];
const dir='docs/unified/evidence/U889b-';
const entries=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const count=(a,p)=>a.filter(p).length;
const total=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const distinct=(a,f)=>new Set(a.map(x=>digest(f(x)))).size;
const clean=v=>JSON.parse(JSON.stringify(v));
const equal=(a,b)=>digest(a??null)===digest(b??null);
function effort(episodes){
  const bills=episodes.map(e=>e.at(-1).result.cost),calls=episodes.flat();
  assert(bills.every(t=>t.cuts===0&&t.peak<=32));
  return {spent:entries(Object.keys(bills[0].spent),k=>total(bills,c=>c.spent[k])),
    peak:Math.max(...bills.map(t=>t.peak)),calls:calls.length,ms:total(calls,t=>t.ms),
    cpuMicros:total(calls,t=>t.cpu),p95:calls.map(t=>t.ms).sort((a,b)=>a-b)[Math.ceil(calls.length*.95)-1]};
}
function auditInduction(a,data){
  const schedule=courses(data);
  return entries(Object.keys(schedule),arm=>{
    const lab=laboratory();
    const pairs=schedule[arm],log=a.runs[arm].result;
    for(const [i,[t,[p,q]]]of pairs.entries()){
      const ledger=session();
      const first=ledger.call(c=>firstLook(t.memory,p.sample,limits,c));
      const result=ledger.call(c=>{
        const next=firstLook(t.memory,q.sample,limits,c);
        return lab.observe(first.issue,next.issue,c);
      });
      assert.deepEqual(clean(result),log[i][1].result.change);
      assert.deepEqual(ledger.cost(),log[i][1].result.cost);
    }
    const rows=log.map(t=>t[0].result.issue.fields);
    return {contexts:distinct(rows,v=>v),cost:effort(log),rows};
  });
}

function contrast(paired,alt,base='restored'){
  const up=[],down=[],otherInquiry=[];
  for(const [i,t]of paired.entries()){
    const a=t[base],b=t[alt];
    if(a.proposal&&b.proposal&&!equal(a.proposal,b.proposal))otherInquiry.push(i);
    if(a.ok&&!b.ok)up.push(i);
    if(!a.ok&&b.ok)down.push(i);
  }
  return {up,down,otherInquiry};
}
export function audit(a=read(dir+'classes.json.gz'),b=read(dir+'choices.json.gz'),c=read(dir+'future.json.gz')){
  assert.deepEqual([a,b,c].map(v=>digest(v)),seal);
  assert.equal(a.revision,revision);
  assert.equal(c.revision,revision);
  assert.deepEqual(c.manifest,pupil().manifest);
  assert.equal(c.predecessor,digest(b));
  const data=streams(),work=link(a,b,data),later=receipts(c,work);
  const teaching=auditInduction(a,data),arms=Object.keys(controls);
  const cases=data.map((t,i)=>{
    const {grace,spare,link}=t;
    const truth=t.memory.maintain.map(v=>expected(t.later.sample,t.later.origins,t.memory.allocate[0],v));
    const matters=new Set(truth.map(v=>v.state)).size>1;
    assert.equal(matters,t.matters);
    const effect=truth.map(r=>r.condition==='yes');
    const tests=entries(arms,k=>{
      const run=b.items[i].arms[k].result,q=run.entry.result;
      const receipt=verify(t.pre,t.memory,[{result:q.response}],isolated);
      assert.equal(receipt.proof,'solved');
      assert.deepEqual(q.response,b.items[i].arms.cold.result.entry.result.response);
      const prediction=q.trace.estimate;
      const targets=entries(futures,n=>{
        const out=later.find(e=>e.i===i&&e.arm===k&&e.name===n);
        assert(['solved','abstain'].includes(out.proof));
        return out.proof==='solved';
      });
      return {ok:targets.later,targets,proposal:q.proposal??null,
        state:q.response.state,claims:prediction?.useful??null,
        timing:prediction?prediction.useful===matters:null,
        aimed:prediction?.wanted?matters&&equal(effect,prediction.wanted):null,
        retained:run.reply?.result.terms.maintain.length??t.memory.maintain.length};
    });
    const issue=b.items[i].arms.restored.result.entry.result.trace.issue;
    const index=4*Number(grace)+2*Number(spare)+Number(link);
    assert(teaching['omit'+index].rows.every(v=>!equal(v,issue.fields)));
    const owed=b.items[i].arms.paid.result.entry.result,acted=b.items[i].arms.restored.result.entry.result;
    assert.deepEqual(owed.trace.withheld,acted.proposal);
    assert.deepEqual(owed.cost,{...acted.cost,spent:{...acted.cost.spent,investigations:0,probes:0}});
    return {i,grace,spare,link,unseen:reserve(t),issue:issue.fields,matters,effect,tests};
  });
  const report=entries(arms,k=>{
    const runs=b.items.map(v=>v.arms[k].result);
    const subset=cases.map(v=>v.tests[k]);
    const tally=(arr,n)=>count(arr,v=>v.tests[k].targets[n]);
    const q=cases.filter(v=>v.unseen);
    return {initial:subset.length,probes:count(subset,v=>v.proposal),
      timing:count(subset,v=>v.timing),targeted:count(subset,v=>v.aimed),
      smaller:count(subset,v=>v.retained<3),unique:count(subset,v=>v.retained===1),
      tried:count(subset,v=>v.claims!==null),
      outcomes:entries(futures,n=>tally(cases,n)),
      otherAllocations:tally(q,'later'),
      cost:effort(runs.map(v=>[v.entry,...(v.reply?[v.reply]:[])]))};
  });
  const comparisons=entries(futures,n=>{
    const byCase=cases.map(t=>entries(arms,k=>({proposal:t.tests[k].proposal,ok:t.tests[k].targets[n]})));
    return entries(arms,k=>contrast(byCase,k));
  });
  const interaction=entries(futures,n=>{
    const value=k=>report[k].outcomes[n];
    return value('restored')-value('paid')-value('always')+value('alwaysPaid');
  });
  return {revision,seal,teaching,policies:a.policies,report,comparisons,interaction,cases,
    reality:{classrooms:Object.keys(a.runs).length,episodes:total(Object.values(a.runs),r=>r.result.length),
      prepared:b.items.length*arms.length,decisions:later.length,restarts:work.requests.length,
      contexts:distinct(data,t=>t.memory),pre:distinct(data,t=>t.pre.sample),
      prePairs:distinct(data,t=>[t.memory,t.pre.sample]),
      next:distinct(work.requests,t=>t.sample),after:effort(c.results.map(t=>t.result))},
    caveat:'C only. Constructed regimes and features, inferred predicates. All rows are development.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=clean(audit()),path=dir+'transfer.json.gz';
  if(process.argv.includes('--write')){
    assert(!existsSync(path));
    save(path,report);
  }
  assert.deepEqual(report,read(path));
  console.log(report.revision,digest(report));
  console.table(Object.entries(report.report).map(([k,v])=>({
    k,probes:v.probes,...v.outcomes,otherAllocations:v.otherAllocations,
    edges:v.cost.spent.edges,peak:v.cost.peak
  })));
}
