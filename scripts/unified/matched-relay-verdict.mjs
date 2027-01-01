// Offline verification of both sides of the prefix. The decision
// process has exited before any fingerprints are compared.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {frozenBatch} from './open-batches.mjs';
import {openCode} from './discovery-roster.mjs';
import {arms,settings,profiles} from './matched-relay.mjs';
import {codes} from './motion-relay.mjs';
import {asset as previous} from './realization-relay-verdict.mjs';
import {asset as isolated} from './motion-disclosures-verdict.mjs';
import {read,save,digest,check,game,sum} from './harness.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {tailBudget} from './rescue.mjs';

export const source='04804bd0e41e2bc473815a25a79fcaaff5ad44ba';
export const asset='docs/unified/evidence/U789b-matched.json.gz';
export const specification={arms,settings,profiles,codes,source};
const request=t=>typeof t.action==='string'?{type:t.action}:
  {type:'action',actionId:t.action,...t.point&&{data:t.point}};
function same(r,c){
  assert.equal(r.hash,c.hash);
  assert.deepEqual(r.steps,c.steps);
  assert.equal(r.history.questions,c.history.questions);
  assert.equal(r.history.decisions,c.history.decisions);
}
export function attest(r,cold,k,options){
  check(r);
  const {steps,hand,modelSteps:n,modelCredits:m,history:h}=r;
  const {budgets}=game.get(r.code);
  const p=h.preparation;
  assert(n>0&&m>0&&m===k.won&&hand.used===0);
  assert.equal(n,k.steps.length);
  assert.equal(r.linkage,k.linkage);
  assert.equal(r.opening,k.opening);
  assert.equal(r.proof.hash,r.hash);
  assert.equal(r.proof.count,steps.length);
  assert.equal(n,r.counts.selected);
  assert.equal(m+r.delegatedCredits,r.won);
  assert.equal(r.delegatedCredits,h.won);
  assert.equal(r.delegated,h.notes.length);
  assert.equal(r.delegated,steps.length-n);
  assert.equal(h.memoryDigest,cold.history.memoryDigest);
  assert.equal(h.input,cold.history.input);
  assert.equal(h.allow,false);
  assert.deepEqual(r.retention,cold.retention);
  assert.deepEqual(steps.slice(0,n),cold.steps.slice(0,n));
  assert.deepEqual(steps.slice(0,n).map(({film,images,...v})=>v),k.steps);
  assert.deepEqual(hand,cold.hand);
  assert.deepEqual(hand.remaining,tailBudget(budgets,m,0));
  assert.equal(hand.received,steps[n-1].after);
  assert.equal(p.captured,n);
  assert.equal(p.full,!p.rejected&&!!options.complete);
  assert.deepEqual(r.decisions,steps.map((_,i)=>i<n?'model':'history'));
  for(const [j,e]of k.events.entries()){
    assert.equal(r.events[j].before,digest(e.proof));
    if(j<n)assert.equal(r.events[j].receipt,digest([e.applied,e.review]));
  }
  assert(r.events.every(t=>t.branches<=32&&Object.values(t.bill).every(v=>Number.isSafeInteger(v)&&v>=0)));
  const left=budgets.slice();
  for(const [j,t]of p.observations.entries()){
    assert(j<n);
    const q=steps[j];
    assert.deepEqual(t.choice.request,request(q));
    assert.equal(t.opening,j?steps[j-1].after:r.opening);
    assert.equal(t.received,q.after);
    assert.equal(t.left,left[q.level-1]--);
    assert.equal(t.credit,steps[j+1].level>q.level);
  }
  const agreed=p.observations.length;
  if(p.rejected){
    assert(agreed<n);
    assert.equal(p.intervention,'discard');
    assert(p.rejected.abstain||!isDeepStrictEqual(p.rejected.request,request(steps[agreed])));
    assert.equal(!!p.stats.discarded,!p.rejected.abstain);
    same(r,cold);
  }else{
    assert.equal(agreed,n);
    assert(p.observations.at(-1).credit);
    assert.deepEqual(p.intervention,options.intervention);
    if(options.intervention==='fresh'&&!options.complete)same(r,cold);
  }
  const charged=hand.remaining.slice();
  for(const [j,t]of h.notes.entries()){
    const q=steps[n+j];
    assert.deepEqual(t.request,request(q));
    assert(--charged[q.level-1-m]>=0);
  }
  assert.equal(h.notes[0].revision,p.full?n+m+1:1);
  assert.equal(h.decisions,digest(h.notes));
  assert.equal(h.questions,digest(h.notes.map(t=>t.question)));
  return {agreed,conflict:p.rejected?agreed+1:null,changes:divergence(r,cold),
    questions:h.notes.findIndex((v,i)=>v.question!==cold.history.notes[i]?.question)+1||null,
    bills:{observed:agreed,attempted:agreed+Number(!!p.rejected),ms:p.setupMs,
      cpuUs:sum([h.stats,...p.stats?[p.stats]:[]],x=>x.cpu.user+x.cpu.system),
      peakKiB:Math.max(h.stats.peakKiB,p.stats?.peakKiB??0)}};
}
export function results({index,items},protocol=specification){
  const {source,arms,codes,profiles,settings}=protocol;
  const prior=read(previous),solo=read(isolated),baseline=read('docs/unified/evidence/U722b-intact.json.gz');
  assert.deepEqual(index.arms,arms);
  assert.equal(index.policy,digest(settings));
  assert.equal(index.source,source);
  for(const t of [items,index.plan,index.receipts])assert.equal(t.length,arms.length*codes.length);
  const cases=Object.fromEntries(codes.map(k=>[k,{}]));
  const agreement=new Map();
  for(const [i,item]of items.entries()){
    const {arm,origin,result:r}=item,{code}=origin;
    assert(arms.includes(arm)&&codes.includes(code)&&!cases[code][arm]);
    assert.deepEqual(index.plan[i],{arm,code});
    assert.deepEqual(origin,openCode(r.code));
    for(const k of ['node','source','policy'])assert.equal(item[k],index[k]);
    assert.equal(item.seal,digest(r));
    assert.equal(item.seal,index.receipts[i]);
    const ref=data=>{
      const v=data.items.find(t=>t.arm==='model'&&t.origin.code===code);
      assert.equal(v.seal,digest(v.result));return v.result;
    };
    const v=attest(r,ref(prior),ref(solo),profiles[arm]);
    const p=r.history.preparation;
    const stamps=digest([p.observations,p.rejected]);
    if(!agreement.has(code))agreement.set(code,stamps);
    assert.equal(agreement.get(code),stamps);
    const historical=baseline.run.records.find(t=>t.code===code);
    cases[code][arm]={...v,versusH:divergence(r,historical),won:r.won,steps:r.steps.length,
      undo:r.steps.filter(t=>t.action==='undo').length,reset:r.steps.filter(t=>t.action==='reset').length,
      elapsedMs:item.elapsedMs,workerCpuMs:item.cpuUs/1000,workerKiB:item.peakKiB,
      modelCredits:r.modelCredits,modelSteps:r.modelSteps,peakBranches:Math.max(...r.events.map(t=>t.branches))};
  }
  const summary=Object.fromEntries(arms.map(a=>{
    const rows=codes.map(c=>cases[c][a]);
    return [a,{games:rows.filter((r,i)=>r.won===openCode(codes[i]).levels).length,
      levels:sum(rows,r=>r.won),steps:sum(rows,r=>r.steps),workerCpuMs:sum(rows,r=>r.workerCpuMs),
      childCpuMs:sum(rows,r=>r.bills.cpuUs)/1000,setupMs:sum(rows,r=>r.bills.ms),
      observed:sum(rows,r=>r.agreed),attempted:sum(rows,r=>r.bills.attempted)}];
  }));
  return JSON.parse(JSON.stringify({cases,summary}));
}
export function run(protocol=specification,target=asset){
  const [out=target,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,protocol.arms,protocol.codes):read(out);
  const report=results(data,protocol);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [c,arms]of Object.entries(report.cases))for(const [name,t]of Object.entries(arms))
    console.log(c,name,t.agreed,t.conflict,t.won,t.steps,t.changes?.at,t.versusH?.at);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run();
