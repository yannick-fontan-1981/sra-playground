import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const get=label=>JSON.parse(readFileSync('docs/unified/evidence/'+label+'-verdict.json','utf8'));
const keys=['finished','won','gestures'];
const delta=(a,b)=>Object.fromEntries(keys.map(k=>[k,a.totals[k]-b.totals[k]]));

// Verify aggregate accounting only. No game identity, frame or failed
// trajectory is needed to evaluate the comparison.
export function checkAudit(v){
  const {accessChanges:q,selfAudit:a}=v;
  for(const count of [...Object.values(q),...Object.values(a)])
    assert(Number.isSafeInteger(count)&&count>=0);
  assert.equal(a.losses,a.absent+a.attempted+a.expensive+a.revised+a.bypassed);
  assert.equal(a.losses,a.noAlternative+a.recovered+a.unavailableEvidence);
  assert.equal(a.recovered,a.sameQuestion+a.otherQuestion);
  assert.equal(a.noAlternative,q.unavailable);
  assert.equal(a.abstained,q.unavailable+q.unreadable);
  assert.equal(q.measured+q.unreadable,q.continued);
  assert(q.measured>=a.recovered);
  assert(a.learned>=a.reranked&&a.redirected>=a.reranked);
  assert(a.portfolios>=q.continued+q.unavailable);
  assert(q.initiated>=a.portfolios+q.immediate);
}
export function compare({U233f,U252b,M93,M99,M100}){
  for(const v of [U233f,U252b,M93,M99,M100]){
    assert.equal(v.examined,138);
    assert.equal(v.totals.games,138);
    assert.equal(v.totals.levels,931);
    assert.equal(v.reference,U233f.reference);
    assert.equal(v.prior,U233f.prior);
    assert(v.replay.length>0&&v.replay.every(t=>/^[0-9a-f]{64}$/.test(t)));
    assert.deepEqual(v.code.literalMatches,[]);
  }
  for(const v of [M93,M99,M100])checkAudit(v);
  assert.equal(M100.source,M99.source);
  assert.equal(M100.code.manifest,M99.code.manifest);
  assert.equal(M100.policy,M93.policy);
  assert.deepEqual(M100.replay,M93.replay);
  assert.equal(M99.policy,M100.policy+'withoutreadhistory');
  const cfg=v=>configuration(v.policy.replace(/^counted-/,''));
  assert.deepEqual(cfg(M99),{...cfg(M100),forgetCoverage:true});
  assert.deepEqual(configuration('factoredselfauditwithoutselfaudit'),cfg(U252b));
  assert.deepEqual(configuration('factoredselfauditwithoutaccesscontrast'),cfg(U233f));
  assert.equal(M99.selfAudit.learned,0);
  assert.equal(M99.selfAudit.reranked,0);
  return {source:M100.source,manifest:M100.code.manifest,
    versusCommon:delta(M100,U233f),versusSingleProbe:delta(M100,U252b),
    historyEffect:{...delta(M100,M99),measurements:M100.accessChanges.measured-M99.accessChanges.measured,
      primaryMisses:M100.selfAudit.losses-M99.selfAudit.losses},
    repeat:{...delta(M100,M93),sameAudit:['selfAudit','accessChanges'].every(k=>
      JSON.stringify(M93[k])===JSON.stringify(M100[k]))},
    losses:[M99,M100].map(({policy,lostGames,lostLevels})=>({policy,lostGames,lostLevels}))};
}
export function inputs(){
  return Object.fromEntries(['U233f','U252b','M93','M99','M100'].map(k=>[k,get(k)]));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=compare(inputs());
  writeFileSync('docs/meta/M101.json',JSON.stringify(report,null,2)+'\n');
  console.log(report);
}
