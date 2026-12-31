// Additional validation for histories in the U703 free B experiment.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {metrics} from './open-reader-study.mjs';
import {arms} from './return-study.mjs';

function audit(item){
  const results=[];
  const {row}=item;
  for(const [i,d]of row.decisions.entries()){
    if(!d.host)continue;
    const step=row.steps[i],prior=d.before.candidate.proof;
    const start=row.steps.findIndex(t=>t.level===step.level);
    const source=d.host==='reset'?start:i-1;
    assert(source>=start);
    const fingerprint=source?row.steps[source-1].after:row.opening;
    assert.equal(step.after,fingerprint);
    assert.equal(step.action,prior.repair.host);
    const next=row.decisions[i+1]?.before.candidate.proof;
    assert(next?.restoration?.exact&&next.restoration.match);
    assert.equal(next.remaining,prior.remaining-1);
    assert(prior.repair.plan.length<=next.remaining);
    for(const k of Object.keys(prior.cost.left)){
      assert.equal(next.cost.left[k]+next.cost.spent[k],prior.cost.left[k]);
    }
    const expected=prior.repair.plan;
    const actual=row.decisions.slice(i+1,i+1+expected.length).map(t=>t.before.candidate.proof.path?.[0]);
    const forgotten=!!next.restoration.discarded;
    if(forgotten)assert(item.k==='forget');
    else{
      assert.deepEqual(next.restoration.expected,expected);
      assert.deepEqual(next.path,expected);
    }
    results.push({code:item.code,k:item.k,turn:i+1,host:d.host,level:step.level,matched:true,
      plan:expected,forgotten,command:next.command,complete:digest(expected)===digest(actual),
      paid:next.remaining,prefix:digest(row.steps.slice(0,i+1))});
  }
  return results;
}

export function verify(input,old){
  const run=read(input);
  assert.deepEqual(run.config,arms);
  assert.equal(run.name,'active');
  assert.deepEqual(run.summary,metrics(run));
  const frozen=new Map(read(old).rows.filter(o=>o.k==='full').map(t=>[t.code,t.row.hash]));
  for(const item of run.rows.filter(t=>['early','combined'].includes(t.k)))
    assert.equal(item.row.hash,frozen.get(item.code));
  const events=run.rows.flatMap(audit),pairs=[];
  for(const x of events.filter(t=>t.forgotten)){
    const y=events.find(t=>t.k==='full'&&t.code===x.code&&t.prefix===x.prefix);
    assert(y);
    assert.equal(x.paid,y.paid);assert.deepEqual(x.plan,y.plan);
    assert.notDeepEqual(x.command,y.command);
    pairs.push({code:x.code,host:x.host,remaining:x.paid,changed:[x.command.p,y.command.p]});
  }
  return {source:run.source,histories:run.rows.length,events,pairs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {source,histories,events,pairs}=verify(...process.argv.slice(2));
  console.log(source,histories,events.length,events.filter(x=>!x.forgotten).length,
    events.filter(x=>x.complete).length);
  console.log(JSON.stringify(pairs));
}
