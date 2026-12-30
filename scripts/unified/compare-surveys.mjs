// Public qualification of autonomous contrast selection. Reconstruct
// the no-probe trace by removing only logged and completely restored
// interventions. Never align by matching future states.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';

const arms={base:['f','scopewitness'],observe:['e','inquiryscope'],fixed:['d','inquiryfixed'],
  investigate:['b','inquirywiden'],future:['c','inquiryuse']};
export function strip(opening,steps,decisions){
  const trace=[],sequence=[],recovered=[],history=[];
  assert.equal(steps.length,decisions.length);
  let recent=opening;
  for(const [i,step]of steps.entries()){
    const d=decisions[i],record=d.modelReceipt?.scopeResearch;
    if(!record){
      assert(!d.modeling?.question?.investigation);
      assert.equal(history.length,0);
      sequence.push(step);
    }else{
      const query=d.modeling?.question?.investigation;
      assert.equal(d.outcome,record.outcome);
      if(query){
        assert(Number.isSafeInteger(step.action));
        history.push(recent);assert.equal(history.length,query.index);
        if(record.measured){
          assert.equal(record.measured.alternatives,query.laws);
          assert.equal(record.measured.compatible,record.measured.answer?query.predicts:query.laws-query.predicts);
          assert.deepEqual(record.measured.features,query.changes);
        }
        if(record.unchanged)assert.equal(step.after,recent);
      }else{
        assert.equal(step.action,'undo');
        assert.equal(d.restoration.reason,'compareConditionalEffects');
        assert.equal(record.outcome,'restored');
        assert.equal(step.after,history.pop());
        if(!history.length)recovered.push({i,returned:step.after});
      }
      trace.push({i,action:step.action,before:recent,after:step.after,query,record});
    }
    recent=step.after;
  }
  assert.equal(history.length,0);
  return {trace,sequence,recovered};
}
export function gather(dir){
  const {rows,manifest}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);
  const [row]=rows,receipt=read(join(dir,row.code+'.json.gz')),checked=read(join(dir,'checked.json.gz'));
  assert.equal(checked.runs.length,1);
  assert.equal(checked.executed,row.steps.length);
  assert.equal(row.hash,digest(row.steps));
  const [proof]=checked.runs;
  assert.equal(proof.hash,row.hash);assert.equal(proof.won,row.won);
  assert.equal(proof.policy,row.policy);assert.equal(manifest.policy,row.policy);
  assert.equal(receipt.sha256,digest(receipt.receipt));
  const trial=receipt.receipt.unified;
  const {placement,witnesses,scopes,scopeResearch}=trial.knowledge.factored;
  const {trace,sequence,recovered}=strip(row.opening,row.steps,trial.decisions);
  const hash=digest(sequence),plan=trial.decisions.find(d=>d.modeling?.question?.precondition?.question==='place');
  const planDigest=digest(plan.modeling.question.precondition.witness);
  if(scopeResearch){
    assert.equal(trace.length,scopeResearch.moves+scopeResearch.returned);
    assert.equal(recovered.length,scopeResearch.attempts);
    assert.equal(scopeResearch.undone,scopeResearch.returned);
    assert.equal(scopeResearch.verified+scopeResearch.blocked,scopeResearch.moves);
    assert.equal(scopeResearch.claims,scopeResearch.retained+scopeResearch.challenged);
    assert.equal(scopeResearch.measurements,trace.filter(t=>t.record.measured?.disputed).length);
  }
  const fixed={code:row.code,seed:row.seed,view:row.view,opening:row.opening,plan:planDigest,
    source:manifest.source,fingerprint:manifest.fingerprint,node:manifest.node};
  return {fixed,sequence,facts:{proof,hash,cpuUs:row.cpuUs,placement,witnesses,scopes,scopeResearch,trace,recovered}};
}
export function main(dir){
  const previous=read(evidence+'U546g-scopes.json'),diagnostic=read(evidence+'U549b-other.json');
  assert.equal(diagnostic.proof,digest(diagnostic.records));
  const measured=new Set(diagnostic.records.filter(r=>r.known&&r.split).map(r=>r.trace.at(-1).hash));
  const {fixed,sequence}=gather(join(dir,'diag-U552f/native/counted-factoredscopewitness'));
  assert.equal(digest(sequence),previous.records.learn.proof.hash);
  const records={};
  for(const [name,[suffix,key]]of Object.entries(arms)){
    const run=gather(join(dir,'diag-U552'+suffix,'native','counted-factored'+key));
    assert.deepEqual(run.fixed,fixed);
    const current=records[name]=run.facts;
    current.equivalent=digest(sequence)===current.hash;
    const newState=current.trace.filter(t=>t.record.measured?.disputed).map(t=>t.after);
    current.checkedEarlier=newState.filter(h=>measured.has(h)).length;
  }
  const record={protocol:digest(read(evidence+'U552a-protocol.json')),parent:previous.proof,proof:digest(records),fixed,records};
  if(process.argv.includes('--save'))save(evidence+'U552g-inquiry.json',record);
  console.log(record.proof);
  for(const [name,c]of Object.entries(records)){
    const s=c.scopeResearch;
    console.log(name,c.proof.won,c.proof.count,c.equivalent,c.cpuUs,s?.eligible,s?.informative,
      s?.deferred,s?.moves,s?.undone,s?.measurements,c.checkedEarlier);
  }
}
if(import.meta.main)main(process.argv[2]);
