// Matched interventions on a public opportunity. Reports are built offline
// after the player has stopped. No example is fed back to the solver.
import assert from 'node:assert/strict';
import { read,save,evidence,digest } from './harness.mjs';
import { pathFor,inspect } from './panel.mjs';
import { validate } from './replay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const root=process.argv[2]==='--replay'?undefined:process.argv[2];
const key=evidence+'U35-controls';
const reference=read(evidence+'U31-internal-runs.json.gz').rows.find(r=>r.code==='SS07');
const cases=['unbound','uncoupled','untrained','learned','untracked','unsupported','unlinked']
  .map(n=>[n,'native']).concat([['learned','combined']]);
const packets=root?cases.map(([n,v])=>read(pathFor(root,'counted-'+n,v,reference.code))):read(key+'.json.gz');
assert.equal(packets.length,cases.length);
const rows=packets.map((raw,i)=>{
  const r=inspect(raw);
  assert.equal(r.code,reference.code);
  assert.deepEqual([r.policy,r.view],['counted-'+cases[i][0],cases[i][1]]);
  assert.equal(raw.receipt.donors,0);
  assert.equal(raw.receipt.summary.authority,0);
  if(r.view==='native')assert.equal(r.opening,reference.opening);
  return {...r,decisions:raw.receipt.unified.decisions};
});
assert.equal(new Set(rows.map(r=>r.fingerprint)).size,1);
const proof=root||process.argv.includes('--replay')?await validate(rows):read(key+'-replay.json.gz');
function common(x,y) {
  let n=0;
  while(n<Math.min(x.length,y.length)&&digest(x[n])===digest(y[n]))n++;
  return n;
}
function trace(packet) {
  const {decisions:log,knowledge:{journal}}=packet.receipt.unified;
  const k=new Knowledge(journal);
  const byRef=new Map(log.map((d,i)=>[d.receipt.after,i+1]));
  const bySource=new Map(log.map((d,i)=>[d.exchange.source,i+1]));
  const at=(ref,upper)=>{
    const n=byRef.get(ref);
    assert(n>0&&n<=upper);
    return n;
  };
  const witnesses={};
  for(const p of k.beliefs.proofs.values()){
    const {ref,kind,entered,formed,example}=p.source;
    if(!['coupled-change','entry-and-release','appearance-lost','induction'].includes(kind))continue;
    const id=p.claim.replace('against/','');
    const relation=k.meaning(id).relation;
    if(!['joint-displacement','supports-crossing','persists','displaces-load'].includes(relation))continue;
    const n=at(ref,log.length);
    const details=example?{sample:at(example,n)}:entered?{formation:at(formed,n),entry:at(entered,n)}:{};
    (witnesses[id]??={relation,observations:[]}).observations.push({n,...details});
  }
  const blocks=[];
  let last;
  for(const [i,d] of log.entries()){
    const info=d.exchange.inference;
    if(!info){last=undefined;continue;}
    const sig=digest(info);
    if(last===sig){blocks.at(-1).last=i+1;blocks.at(-1).outcome=d.outcome;continue;}
    last=sig;
    const {from,claims,tests,method,patches,surfaces,subjects,effect,analogue,obligations}=info;
    const origin=bySource.get(from);
    assert(origin&&origin<=i+1);
    const used=[...new Set([...claims,...surfaces].map(c=>c.id).concat(analogue??[]))];
    const prior=used.map(id=>{
      const {observations}=witnesses[id];
      const samples=observations.filter(v=>v.n<origin);
      assert(samples.length>0,'missing preceding evidence for '+id);
      return {id,first:samples[0].n,latest:samples.at(-1).n};
    });
    blocks.push({first:i+1,last:i+1,origin,method,tests,obligations,prior,patches,surfaces,subjects,effect,
      outcome:d.outcome});
  }
  return {blocks,witnesses};
}
const target=rows[3];
const comparisons=rows.map((r,i)=>{
  const rec=proof.runs[i];
  assert.equal(r.hash,rec.hash);
  assert.equal(r.steps.length,rec.count);
  assert.equal(r.won,rec.won);
  return {policy:r.policy,view:r.view,won:r.won,finished:r.finished,cost:r.cost,gestures:r.steps.length,
    cpuMs:r.cpuUs/1000,ms:r.ms,physical:rec.physical,commonPrefix:common(target.steps,r.steps),
    planned:r.decisions.filter(d=>d.exchange.inference).length,
    refutations:r.decisions.flatMap((d,i)=>d.outcome==='refuted'?[i+1]:[])};
});
const delta=f=>f(target)-f(rows[1])-f(rows[2])+f(rows[0]);
const report=JSON.parse(JSON.stringify({fingerprint:target.fingerprint,source:target.source,comparisons,
  interaction:{games:delta(r=>+r.finished),levels:delta(r=>r.won),actions:delta(r=>r.steps.length)},
  commonPrefixWithReference:common(reference.steps,target.steps),full:trace(packets[3]),visual:trace(packets.at(-1))}));
if(root){
  save(key+'.json.gz',packets);
  save(key+'-replay.json.gz',proof);
  save(key+'.json',report);
}else assert.deepEqual(report,read(key+'.json'));
console.log(report.interaction,proof.records,proof.steps,proof.executed);
for(const x of comparisons)console.log(x.policy,x.view,x.won,x.gestures,x.commonPrefix,x.planned);
