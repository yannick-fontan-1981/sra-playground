// Evaluator only. Verify whether an expectation about a change of the
// board coincides with the observed displacement of a particular track.
// No movement on a credit boundary is inferred or scored.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,read,save,evidence } from './harness.mjs';
import { checked } from './campaign.mjs';
import { inspect } from './panel.mjs';
import { development } from './situated-study.mjs';
import { snapshots } from './world-replay.mjs';

export function* observedLaws(r,stimuli){
  const journal=r.unified.knowledge.journal;
  const definitions=new Map(journal.filter(t=>t.kind==='define').map(t=>[t.id,t.body]));
  const responses=new Map();
  for(const t of journal){
    if(t.kind!=='justify'||t.source.kind!=='displacement')continue;
    const claim=t.claim.replace(/^against\//,'');
    const law=definitions.get(claim);
    if(law?.relation!=='moves-by')continue;
    if(!responses.has(t.source.ref))responses.set(t.source.ref,new Map());
    const index=responses.get(t.source.ref);
    assert(!index.has(claim));
    index.set(claim,{claim,proof:t.id,match:claim===t.claim,law,source:t.source});
  }
  let known=new Map();
  for(const [i,{exchange:x,receipt:y}]of r.unified.decisions.entries()){
    const v=x.expectations.world;
    const {left,frame}=stimuli.next().value;
    const options=[...known.values()].filter(t=>t.command===x.command&&left.has(t.track));
    const focused=options.filter(t=>t.track===v.actor);
    const eligible=focused.length?focused:options;
    if(v.distinctions?.causes)assert.deepEqual(v.distinctions.causes,eligible.map(t=>({claim:t.claim,proof:t.proof})));
    const target=eligible.length===1?eligible[0]:undefined;
    const results=responses.get(y.after)??new Map();
    if(y.credit)assert.equal(results.size,0);
    const ids=(v.investigation?.programs??[]).map(t=>t[1]);
    const signs=y.subscribers.world.investigation??{};
    const entry={at:i+1,before:x.source,command:x.command,target,
      actor:focused.length?v.actor:undefined,ids,signs,credit:y.credit,
      missing:v.actor!=null&&!left.has(v.actor),frame,left,eligible,
      measurement:target?results.get(target.claim):undefined,results};
    // Targets are always drawn from the prefix, before accepting any
    // response to this step. Index only witnesses in that prefix.
    yield entry;
    for(const {claim,proof,match,law,source}of results.values()){
      assert.equal(source.before,x.source);
      assert.equal(source.action,x.command);
      assert.equal('ACTION'+law.when.input,x.command);
      if(!known.has(claim)){
        assert(match);
        known.set(claim,{claim,proof,track:law.subject,command:x.command,vector:law.object,at:i+1});
      }
    }
    if(y.credit)known=new Map();
  }
  assert(stimuli.next().done);
}

export function assessEffect(r,log,stimuli){
  assert.equal(r.code,log.code);
  const tests=new Map();
  for(const q of log.run.exams){
    if(!['C11','C15'].includes(q.coherence))continue;
    if(!tests.has(q.at))tests.set(q.at,new Map());
    tests.get(q.at).set(q.coherence,q);
  }
  const events=[];
  for(const t of observedLaws(r,stimuli)){
    const {at,measurement:m,target:a,actor,ids,signs}=t;
    const votes=tests.get(at);
    if(!votes)continue;
    const observation=votes.get('C11')??votes.get('C15');
    if([...votes.values()].some(t=>t.expected!==observation.expected))continue;
    for(const v of votes.values())assert.equal(v.value,signs[v.coherence]);
    const issued={at,context:observation.coherence,changed:observation.value,
      expected:observation.expected,majority:observation.majority,actor:!!actor,missing:t.missing};
    if(!m){events.push({...issued,reason:t.credit?'credit':!a?'unbound':'untracked'});continue}
    assert(a.at<at);
    assert(ids.includes(issued.context));
    events.push({...issued,claim:a.claim,prior:a.at,origin:a.proof,proof:m.proof,match:m.match});
  }
  return {code:r.code,events};
}

export function quality(games){
  const events=games.flatMap(g=>g.events.map(t=>({...t,code:g.code})));
  const measured=events.filter(t=>t.match!=null);
  const summary=list=>({
    n:list.length,games:new Set(list.map(t=>t.code)).size,
    movedAsExpected:list.filter(t=>t.match).length,
    agree:list.filter(t=>t.changed===t.match).length,
    changedWithoutExpectedVector:list.filter(t=>t.changed&&!t.match).length,
    hit:list.filter(t=>t.expected===t.match).length,
    frequency:list.filter(t=>t.majority===t.match).length,
    falseNegative:list.filter(t=>!t.expected&&t.match).length,
    falsePositive:list.filter(t=>t.expected&&!t.match).length,
  });
  return {announced:events.length,unresolved:events.length-measured.length,
    measured:summary(measured),actor:summary(measured.filter(t=>t.actor)),
    stale:summary(measured.filter(t=>t.missing))};
}

export function distribution(id,root){
  const logs=read(evidence+id+'-interventions.json');
  const packets=read(evidence+id+'-learning-receipts.json.gz');
  const run=checked(id+'-native');
  assert.equal(logs.id,id);
  assert.equal(logs.receipts,digest(packets));
  assert.equal(logs.details.length,packets.length);
  const details=packets.map((p,i)=>{
    const row=inspect(p),v=run.rows[i];
    for(const field of ['policy','code','view','source','audit','hash','receipt','fingerprint'])
      assert.equal(row[field],v[field]);
    const tape=read(root+'/'+row.code+'.json.gz');
    assert.equal(tape.expected,row.receipt);
    assert.equal(digest(tape.frames),logs.details[i].frames);
    return assessEffect(p.receipt,logs.details[i],snapshots(tape.frames,p.receipt));
  });
  const all=quality(details);
  assert.equal(all.announced,logs.grades.all.changes[0].issued);
  return {id,binding:digest(logs),all,others:quality(details.filter(t=>!development.includes(t.code))),details};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,op]=process.argv.slice(2);
  const output=distribution(id,root),name=evidence+id+'-movement.json';
  if(op==='--write')save(name,output);
  assert.deepEqual(read(name),output);
  console.log('All',output.all,'Others',output.others);
}
