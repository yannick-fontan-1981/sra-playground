import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { check, evidence, selected, digest, matchSet, read, save, sum, totals, compare, baseline } from './harness.mjs';
import { select, pathFor, inspect } from './panel.mjs';

const tally=(hist,key,n=1)=>{hist[key]=(hist[key]??0)+n};
const add=(a,b)=>{for(const [k,n] of Object.entries(b??{}))tally(a,k,n)};
const bit=(o,x)=>{for(const k of x??[])tally(o,k)};
const uniq=(...dicts)=>[...new Set(dicts.flatMap(o=>Object.keys(o)))].sort();

export function measure(rows) {
  const catalogue=read(evidence+'U00-03.json');
  const possible=new Set(catalogue.ledger.map(x=>x.id));
  const patterns=new Set(catalogue.coherence.map(x=>x.id.split('/')[1]));
  const stages={routed:{},beforeArbitration:{},priorReview:{},review:{},checkedAfter:{}};
  const agenda={triggered:{},bound:{},issued:{},deferred:{}};
  const forecast={},outcomes={},methods={},hypotheses={},references={},receivers={},learning={},algebra={};
  let controller=0,revised=0,decisions=0,contradictions=0,withGuesses=0,compared=0,exchange=0,agreed=0,disputed=0;
  for(const r of rows) {
    check(r);
    assert.equal(r.steps.length,r.decisions.length);
    assert.equal(digest(r.decisions),r.audit);
    const local={},verdicts={};
    for(const [i,d] of r.decisions.entries()){
      assert.equal(d.ticket,'solo/'+(i+1));
      ++decisions;
      tally(local,d.strategy);
      tally(verdicts,d.outcome);
      tally(references,d.reference?.evidence??'unresolved');
      if (d.prediction)tally(forecast,d.outcome);
      if(d.calls) {
        controller++;
        if(d.revised)revised++;
        if(d.refutation)contradictions++;
        add(stages.routed,d.calls);
        for(const k of ['beforeArbitration','priorReview','review','checkedAfter'])add(stages[k],d[k]);
        for(const k in agenda)bit(agenda[k],d[k]);
      }
      if(d.exchange){
        exchange++;
        const t=d.exchange;
        assert.equal(d.receipt.seq,t.seq);
        assert.equal(d.receipt.outcome,d.outcome);
        if (t.hypothesis)tally(hypotheses,t.hypothesis);
        if(Object.keys(t.expectations).length)withGuesses++;
        if(t.proposals.length>1) {
          compared++;
          if(new Set(t.proposals.map(x=>x.command)).size>1)disputed++;
          if(t.proposals.filter(x=>x.command===t.command).length>1)agreed++;
        }
        for(const [k,v] of Object.entries(d.receipt.subscribers)){
          tally(receivers,k);
          if(v?.learned)tally(learning,v.learned);
        }
      }
    }
    assert.deepEqual(local,r.methods,r.code);
    assert.deepEqual(verdicts,r.feedback,r.code);
    add(methods,local);add(outcomes,verdicts);
    add(algebra,r.algebra);
  }
  const before=uniq(stages.routed,stages.priorReview),all=uniq(...Object.values(stages));
  for(const k of all)assert(possible.has(k),k);
  for(const k of uniq(...Object.values(agenda)))assert(patterns.has(k),k);
  const coverage=dict=>Object.fromEntries(Object.entries(dict).map(([k,a])=>[k,Object.keys(a).length]));
  return {
    decisions,controller,revised,contradictions,withGuesses,compared,agreed,disputed,
    exchange,receivers,learning,hypotheses,forecasts:sum(Object.values(forecast)),forecast,outcomes,methods,references,
    costs:{cpuMs:Math.round(sum(rows,r=>r.cpuUs)/1000),
      cumulativeMs:sum(rows,r=>r.ms),peakKiB:Math.max(...rows.map(r=>r.peakKiB))},
    capacities:{known:possible.size,before:before.length,all:all.length,coverage:coverage(stages),stages},
    coherences:{known:patterns.size,coverage:coverage(agenda),agenda},
    algebra:{measured:rows.every(r=>!!r.algebra),modules:new Set(Object.keys(algebra).map(x=>x.split('/')[0])).size,
      operations:Object.keys(algebra).length,calls:algebra},
  };
}

export function summarize(prefix,root,policy,view='native',set='all',control='baseline') {
  assert(/^U[0-9]{2}([-a-zA-Z0-9]+)?$/.test(prefix));
  const result=evidence+prefix+'-runs.json.gz',report=evidence+prefix+'.json';
  if(root) {
    const rows=select(set).map(c=>{
      const raw=read(pathFor(root,policy,view,c)),row=inspect(raw);
      assert.deepEqual([row.code,row.policy,row.view],[c,policy,view]);
      const {decisions,algebra,stages}=raw.receipt.unified;
      if(algebra) {
        const tally={};
        add(tally,stages.decision);add(tally,stages.review);
        assert.deepEqual(algebra,tally);
      }
      return {...row,decisions,algebra,stages};
    });
    assert.equal(new Set(rows.map(x=>x.fingerprint)).size,1);
    save(result,{rows,control,set,view,policy});
  }
  const a=read(result);
  matchSet(a.rows,select(a.set));
  const pick=rs=>rs.filter(r=>r.view===a.view&&a.rows.some(q=>q.code===r.code));
  const reference=a.control==='absolute'?null:a.control==='baseline'?pick(baseline):a.control==='dense'?
    pick(read(evidence+'U05-runs.json.gz').rows.filter(r=>r.policy==='dense')):
    pick(read(evidence+a.control+'-runs.json.gz').rows);
  const analysis={policy:a.policy,view:a.view,set:a.set,control:a.control,
    fingerprint:a.rows[0].fingerprint,comparison:reference?compare(reference,a.rows):{after:totals(a.rows)},
    metrics:measure(a.rows),trajectories:digest(a.rows.map(r=>r.hash)),audit:digest(a.rows.map(r=>r.audit))};
  if(root)save(report,analysis);
  else assert.deepEqual(analysis,read(report));
  const {comparison:c,metrics:m}=analysis;
  console.log(prefix,c.after,...(reference?[c.changes,'regressions',c.losses]:['no comparison']),'contracts',m.capacities.all,m.capacities.before,
    'controller',m.controller,'predictions',m.forecasts,'coherences',m.coherences.coverage);
  return analysis;
}
if(process.argv[1]===fileURLToPath(import.meta.url))summarize(...process.argv.slice(2));
