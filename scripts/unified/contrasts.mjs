// Recompute paired experiments and check that each role cited by a
// plan already had a matching witness. Import this analysis only offline.
import assert from 'node:assert/strict';
import { evidence, read, save, digest } from './harness.mjs';
import { pathFor, inspect } from './panel.mjs';
import { validate } from './replay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

export function attribution(r) {
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal);
  const byRef=new Map(decisions.map((d,i)=>[d.receipt.after,i+1]));
  const facts=[];
  const kinds=['train','arrival-credit','reciprocal-endpoints','entry-and-release','observed-conversion',
    'two-site-displacement','test-impulse','paint-change','load-delivery','induction','site-test'];
  for(const p of k.beliefs.proofs.values()){
    const {ref,source,kind}=p.source;
    if(!kinds.includes(kind))continue;
    const n=byRef.get(ref);
    assert(n,kind);
    const d=decisions[n-1];
    if(kind==='arrival-credit')assert(d.receipt.credit);
    else if(source)assert.equal(source,d.exchange.source);
    const id=p.claim.replace('against/','');
    const {relation,object,when}=k.meaning(id);
    facts.push({n,level:r.steps[n-1].level,kind,id,relation,object,when,agrees:p.claim===id,ref});
  }
  const uses=[],probes=[],routes=[];
  let last;
  const check=(reason,token,n)=>{
    if(!token)return;
    assert.equal(typeof token,'string');
    const id=token.replace('by-analogy/','');
    const prior=facts.filter(x=>x.n<n&&x.id===id&&x.agrees);
    assert(prior.length,r.code+' '+reason+' lacks a prior witness '+id+' at '+n);
    const {n:start,level:from,kind}=prior[0];
    uses.push({n,level:r.steps[n-1].level,reason,id,kind,from,start,analogical:id!==token});
  };
  for(const [i,d] of decisions.entries()){
    const n=i+1;
    const e=d.exchange;
    assert.equal(e.seq,d.receipt.seq);
    if(e.probe?.purpose==='force-transfer'){
      const {hypothesis:t,cost}=e.probe;
      if(probes.at(-1)?.last!==n-1){
        check('test-impulse',t.rule,n);
        probes.push({n,cost,level:r.steps[i].level,rule:t.rule});
      }
      const p=probes.at(-1);
      p.last=n;
      p.outcome=d.outcome;
      p.revised=facts.some(x=>x.n===n&&x.kind==='test-impulse'&&x.agrees);
      if(p.revised)assert.equal(p.last-p.n+1,p.cost);
    }
    const v=e.inference??e.peers?.find(q=>q.intent?.inference)?.intent.inference;
    const hash=v&&digest(v);
    if(hash&&hash!==last){
      const level=r.steps[i].level;
      routes.push({level,n,method:v.method,proposals:v.tests,exchanges:v.exchanges,phases:v.phases});
      for(const q of v.exchanges??[])for(const [type,id] of Object.entries(q??{}))check(type,id,n);
      for(const q of v.bounds??[])for(const id of q.proofs)check('strength',id,n);
      for(const id of v.substrate??[])check('substrate',id,n);
      for(const q of v.singles??[])check('paint',q.id,n);
      for(const q of v.claims??[])check('contact',q.id,n);
      check('control',v.coupling?.proof,n);
      check('goal',v.destination,n);
      check('revision',v.observedCorrection,n);
    }
    if(hash){
      routes.at(-1).last=n;
      routes.at(-1).result=d.outcome;
    }
    last=hash;
  }
  return {facts,uses,probes,routes};
}
const common=(a,b)=>{
  let i=0;
  while(i<Math.min(a.length,b.length)&&digest(a[i])===digest(b[i]))i++;
  return i;
};
const same=(a,b)=>a.code===b.code&&a.view===b.view;
export const casesFor=(codes,modes,view='native')=>codes.flatMap(c=>modes.map(p=>[c,view,'counted-'+p]));

export async function compare(key,cases,reference,groups,diagnose=attribution,{allTraces=false}={}) {
  const head=evidence+key;
  const root=process.argv[2]==='--replay'?undefined:process.argv[2];
  const packets=root?cases.map(([c,v,p])=>read(pathFor(root,p,v,c))):read(head+'.json.gz');
  assert.equal(packets.length,cases.length);
  const rows=packets.map((packet,i)=>{
    const r=inspect(packet);
    assert.deepEqual([r.code,r.view,r.policy],cases[i]);
    assert.equal(packet.receipt.donors,0);
    assert.equal(packet.receipt.summary.authority,0);
    return r;
  });
  const rowsBy=(code,view,mode)=>rows.find(t=>t.code===code&&t.view===view&&t.policy==='counted-'+mode);
  const trace=[];
  for(const [i,r] of rows.entries()){
    const origin=rows.find(q=>same(q,r));
    assert.equal(r.opening,origin.opening);
    assert.equal(r.seed,origin.seed);
    assert.equal(r.fingerprint,rows[0].fingerprint);
    if(allTraces||r.policy==='counted-'+reference){
      trace.push({code:r.code,view:r.view,...(allTraces?{policy:r.policy}:{}),...diagnose(packets[i].receipt)});
    }
  }
  const contrasts=[];
  for(const [code,view,arms] of groups){
    const cells=arms.map(mode=>rowsBy(code,view,mode));
    assert.equal(cells.length,4);
    assert(cells.every(Boolean));
    const delta=f=>f(cells[3])-f(cells[2])-f(cells[1])+f(cells[0]);
    const results=cells.map(r=>({policy:r.policy,won:r.won,gestures:r.steps.length}));
    contrasts.push({code,view,results,interaction:{games:delta(r=>+r.finished),
      levels:delta(r=>r.won),actions:delta(r=>r.steps.length)}});
  }
  const proof=root||process.argv.includes('--replay')?await validate(rows):read(head+'-replay.json.gz');
  const comparisons=rows.map((r,i)=>{
    const base=rowsBy(r.code,r.view,reference);
    const rec=proof.runs[i];
    assert.equal(r.hash,rec.hash);
    assert.equal(r.steps.length,rec.count);
    assert.equal(r.won,rec.won);
    return {code:r.code,view:r.view,policy:r.policy,won:r.won,finished:r.finished,cost:r.cost,
      gestures:r.steps.length,ms:r.ms,cpuMs:r.cpuUs/1000,physical:rec.physical,common:common(base.steps,r.steps)};
  });
  const report={source:rows[0].source,fingerprint:rows[0].fingerprint,trace,contrasts,comparisons};
  if(root){
    save(head+'.json.gz',packets);
    save(head+'-replay.json.gz',proof);
    save(head+'.json',report);
  }else assert.deepEqual(JSON.parse(JSON.stringify(report)),read(head+'.json'));
  for(const x of contrasts)console.log(x.code,x.results.map(t=>t.won),x.interaction);
  for(const r of comparisons)console.log(r.code,r.view,r.policy,r.won,r.gestures,r.common);
  console.log(proof.records,proof.steps,proof.executed);
}
