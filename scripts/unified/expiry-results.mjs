// Exact public effects, display readings and event dates are separate tests.
// A terminal flag is not a board restoration. Never promote a near match.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {file} from './public-lessons.mjs';
import {planFile,resultsFile} from './expiry.mjs';

const causes=['limit','unavailable','over','credit','illegible','restart','full'];
const recoveries=['undo','reset','prefix','none'];
const count=(a,f)=>a.filter(f).length;
const byValue=(a,keys,field)=>Object.fromEntries(keys.map(k=>[k,count(a,t=>t[field]===k)]));
function validate(t,r){
  assert.equal(t.code,r.code);
  assert.equal(r.plan,digest(t));
  let seen=0,actions=0;
  const branches=[];
  for(const [p,plan]of t.plans.entries()){
    assert.equal(plan.prediction,'restart');
    assert.equal(plan.length,plan.local.remaining+2);
    for(const [j,cycle]of plan.modes.entries()){
      assert(cycle.length>0);
      const {changes,cause,restored,...ids}=r.outcomes[seen++];
      assert.deepEqual(ids,{p,j});
      const final=changes.at(-1),n=changes.length;
      assert(causes.includes(cause)&&recoveries.includes(restored));
      assert.equal(!n,restored==='none');
      assert(n<=plan.length);
      actions+=n;
      let v=plan.origin;
      for(const [k,c]of changes.entries()){
        assert(/^[0-9a-f]{64}$/.test(c.after));
        let outcome;
        if(c.status){assert(['credit','over'].includes(c.status));outcome=c.status}
        else{
          assert(Number.isInteger(c.board)&&c.board>=0&&Number.isInteger(c.step)&&c.step>=0);
          if(c.value===null)outcome='illegible';
          else{
            assert(Number.isInteger(c.value)&&c.value>=0&&c.value<=plan.g.length);
            if(!c.value&&v)outcome=c.board?'full':'restart';
            v=c.value;
          }
        }
        if(outcome)assert.deepEqual([k+1,outcome],[n,cause]);
      }
      if(n===plan.length)assert.notEqual(cause,'unavailable');
      if(cause==='limit')assert.equal(n,plan.length);
      if(cause==='over'||cause==='credit')assert.equal(final.status,cause);
      if(cause==='illegible')assert.equal(final.value,null);
      if(cause==='restart'||cause==='full'){
        assert.equal(final.value,0);
        assert.equal(final.board===0,cause==='restart');
      }
      if(restored==='undo')assert.equal(n,1);
      const empty=changes.findIndex(c=>c.value===plan.g.length)+1;
      branches.push({code:t.code,level:plan.level,plan:p,mode:j,restored,n,cause,empty,
        near:final?.board,local:plan.local.remaining,donors:plan.donors,fixed:plan.fixed,
        unanimous:plan.local.minimum===plan.local.maximum,
        inert:changes.some(c=>c.step===0)});
    }
  }
  assert.equal(r.outcomes.length,seen);
  for(const k of ['undo','reset'])assert.equal(count(branches,t=>t.restored===k),r.costs[k]);
  assert.equal(count(branches,t=>t.restored==='prefix'),r.costs.rebuild);
  assert.equal(r.costs.paid,actions+r.costs.repeated+r.costs.attempted);
  return branches;
}

export function scores(rows){
  const strict=(t,key)=>t.cause==='restart'&&t.n===t[key];
  const attempted=rows.filter(t=>t.n),completeDates=rows.filter(t=>t.empty);
  return {n:rows.length,paid:sum(rows,r=>r.n),
    outcomes:byValue(rows,causes,'cause'),restorations:byValue(rows,recoveries,'restored'),
    strict:{fixed:count(rows,t=>strict(t,'fixed')),local:count(rows,t=>strict(t,'local')),
      donors:count(rows,t=>strict(t,'donors'))},
    opportunity:attempted.length,unchangedBoard:count(rows,t=>t.inert),
    observedEmpty:completeDates.length,expectedEmpty:count(completeDates,t=>t.empty===t.local),
    fullNext:count(completeDates,t=>['full','restart'].includes(t.cause)&&t.n===t.empty+1),
    overAtDate:count(rows,t=>t.cause==='over'&&t.n===t.local),
    fullAtDate:count(rows,t=>t.cause==='full'&&t.n===t.local),
    exactTitles:[...new Set(rows.filter(t=>strict(t,'local')).map(t=>t.code))]};
}
export function assess(data,records){
  assert.equal(data.commitment,digest(data.trials));
  assert.equal(records.length,data.trials.length);
  const rows=records.flatMap((r,i)=>validate(data.trials[i],r));
  const situations=Object.values(Object.groupBy(rows,t=>t.code+'/'+t.plan));
  const pairs=situations.filter(q=>q.length===2);
  const summary={...scores(rows),episodes:situations.length,titles:records.length,
    allActions:sum(records,r=>r.costs.paid),repeated:sum(records,r=>r.costs.repeated),
    restorationAttempts:sum(records,r=>r.costs.attempted),pairs:pairs.length,
    differentOutcome:count(pairs,([a,b])=>a.cause!==b.cause),
    differentDateOnly:count(pairs,([a,b])=>a.cause===b.cause&&a.n!==b.n),
    mode:scores(rows.filter(t=>t.unanimous))};
  return {design:data.commitment,proof:digest(records),summary,records};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,directory]=process.argv.slice(2);
  const design=read(planFile),old=mode==='--write'?null:read(resultsFile);
  const records=directory?design.trials.map(t=>read(file(directory,t.code))):old.records;
  const data=assess(design,records);
  if(mode==='--write')save(resultsFile,data);
  else{assert.equal(mode,'--check');assert.deepEqual(data,old)}
  console.log(JSON.stringify(data.summary));
}
