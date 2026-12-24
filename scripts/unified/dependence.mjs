// Offline factorial analysis. Keep transformations and arms paired with
// their own public receipts and recompute all comparisons from trajectories.
import assert from 'node:assert/strict';
import { evidence, read, save, digest } from './harness.mjs';
import { pathFor, inspect } from './panel.mjs';
import { validate } from './replay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const key=evidence+'U39-controls';
const root=process.argv[2]==='--replay'?undefined:process.argv[2];
const batch=(code,view,modes)=>modes.map(p=>[code,view,'counted-'+p]);
const modes=['collective','neither','noreserve','nosharedreturn','nostructure','noestimates','noroute',
  'nolocks','norelease','noapproach','noroster','nopolar','nofinal'];
const cases=[
  ...batch('SS06','native',modes),
  ...batch('SS13','native',['noonline','collective']),
  ...batch('SS07','combined',['noestimates','collective']),
  ...['SS06','SS13','SS08'].flatMap(c=>batch(c,'combined',['collective'])),
];
const packets=root?cases.map(([c,v,p])=>read(pathFor(root,p,v,c))):read(key+'.json.gz');
assert.equal(packets.length,cases.length);
const rows=packets.map((packet,i)=>{
  const r=inspect(packet);
  assert.deepEqual([r.code,r.view,r.policy],cases[i]);
  assert.equal(packet.receipt.donors,0);
  assert.equal(packet.receipt.summary.authority,0);
  return r;
});
const cohort=(r,q)=>r.code===q.code&&r.view===q.view;
for(const r of rows){
  const origin=rows.find(q=>cohort(r,q));
  assert.equal(r.opening,origin.opening);
  assert.equal(r.seed,origin.seed);
  assert.equal(r.fingerprint,rows[0].fingerprint);
}
function common(a,b){
  let i=0;
  while(i<Math.min(a.length,b.length)&&digest(a[i])===digest(b[i]))i++;
  return i;
}
function arm(names){
  const cells=names.map(p=>rows.find(r=>r.code==='SS06'&&r.view==='native'&&r.policy==='counted-'+p));
  const delta=f=>f(cells[3])-f(cells[2])-f(cells[1])+f(cells[0]);
  const results=cells.map(r=>({won:r.won,gestures:r.steps.length}));
  return {names,results,interaction:{games:delta(r=>+r.finished),levels:delta(r=>r.won),actions:delta(r=>r.steps.length)}};
}

function trace(packet){
  const {decisions:ds,knowledge:{journal}}=packet.receipt.unified;
  const k=new Knowledge(journal);
  const phases=[],shared=[],adjusted=[],trials=[];
  let prior;
  for(const [i,d] of ds.entries()){
    const {exchange:e,receipt:check}=d;
    assert.equal(e.seq,check.seq);
    const speakers=e.peers??[];
    for(const q of speakers){
      assert.equal(e.command,q.command);
      const receipts=check.matched.filter(t=>t.author===q.author&&t.command===q.command);
      assert.equal(receipts.length,1);
      shared.push({n:i+1,actor:d.strategy,action:e.command,other:q.author,
        outcome:d.outcome,verified:receipts[0].verified,remaining:q.cost,method:q.intent?.inference?.method});
    }
    if(e.probe)trials.push({n:i+1,purpose:e.probe.purpose,at:e.probe.at,action:e.command,result:d.outcome});
    const forecast=e.inference??speakers.find(x=>x.intent?.inference)?.intent.inference;
    const same=forecast&&digest(forecast);
    if(same){
      if(prior!==same)phases.push({n:i+1,level:packet.receipt.steps[i].level,info:forecast});
      const z=phases.at(-1);
      z.last=i+1;
      z.outcome=d.outcome;
    }
    prior=same;
    for(const a of e.proposals??[]){
      if(a.unadjusted===undefined)continue;
      assert.equal(a.score,a.unadjusted*(1+a.available)/(1+a.available+a.span));
      adjusted.push({n:i+1,author:a.author,span:a.span,margin:a.available,initial:a.unadjusted,score:a.score,
        chosen:d.strategy,wouldLead:a.unadjusted>e.proposals[0].merit});
    }
  }
  const byRef=new Map(ds.map((v,i)=>[v.receipt.after,i+1]));
  const facts=[];
  for(const p of k.beliefs.proofs.values()){
    const {ref,source,kind}=p.source;
    if(!['train','site-test','arrival-credit','paired-projection','surface-return'].includes(kind))continue;
    const n=byRef.get(ref);
    assert(n);
    if(kind==='arrival-credit')assert(ds[n-1].receipt.credit);
    else assert.equal(source,ds[n-1].exchange.source);
    const claim=p.claim.replace('against/','');
    facts.push({n,kind,claim,relation:k.meaning(claim).relation,agrees:p.claim===claim});
  }
  for(const phase of phases){
    const {info,n}=phase;
    if(info.destination)assert(facts.some(f=>f.claim===info.destination&&f.kind==='arrival-credit'&&f.n<n));
    for(const v of info.bounds??[])for(const id of v.proofs)
      assert(facts.some(f=>f.claim===id&&f.kind==='train'&&f.n<n));
  }
  return {phases,trials,adjusted,shared,facts};
}

const report={
  source:rows[0].source,fingerprint:rows[0].fingerprint,
  arbitration:arm(['neither','noreserve','nosharedreturn','collective']),
  reach:arm(['nostructure','noestimates','noroute','collective']),
  final:arm(['nofinal','noroster','nopolar','collective']),
  detail:trace(packets[0]),
};
const proof=root||process.argv.includes('--replay')?await validate(rows):read(key+'-replay.json.gz');
report.comparisons=rows.map((r,i)=>{
  const base=rows.find(q=>cohort(r,q)&&q.policy==='counted-collective');
  const rec=proof.runs[i];
  assert.equal(r.hash,rec.hash);
  assert.equal(r.steps.length,rec.count);
  assert.equal(r.won,rec.won);
  return {code:r.code,view:r.view,policy:r.policy,won:r.won,finished:r.finished,cost:r.cost,
    gestures:r.steps.length,ms:r.ms,cpuMs:r.cpuUs/1000,physical:rec.physical,
    commonWithFull:common(base.steps,r.steps),
    shared:packets[i].receipt.unified.decisions.filter(x=>x.exchange.peers?.length).length};
});
if(root){
  save(key+'.json.gz',packets);
  save(key+'-replay.json.gz',proof);
  save(key+'.json',report);
}else assert.deepEqual(JSON.parse(JSON.stringify(report)),read(key+'.json'));
for(const name of ['arbitration','reach','final'])console.log(name,report[name].interaction);
for(const x of report.comparisons)console.log(x.code,x.view,x.policy,x.won,x.gestures,x.commonWithFull);
console.log(proof.records,proof.steps,proof.executed);
