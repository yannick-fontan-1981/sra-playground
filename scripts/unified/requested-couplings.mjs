// Pair the same opt-in challenger with and without another study.
// All games have already been solved in the open development group.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,sum} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {assessCouplings,cohort} from './coupling-comparison.mjs';

export const sourceArms={
  'U612b': 'requestedroleswithoutnominationrelative',
  'U612c': 'operatordenialswithoutnominationrelative',
  'U612d': 'composedroleswithoutnominationrelative',
  'U612e': 'requestedroles',
  'U612f': 'operatordenials',
  'U612g': 'retainedroles'
};
export const stagedArms={
  'U614d': 'requestedroleswithoutnominationrelative',
  'U614e': 'seekingroleswithoutnominationrelative',
  'U614f': 'stagedroleswithoutnominationrelative',
  'U614g': 'stagedroles',
  'U614h': 'requestedroles',
  'U614i': 'independentroles'
};
function observe(summary){
  const t=summary.totals;
  if(!t.begun)return;
  assert.equal(t.opportunities,t.needed+t.covered);
  assert(t.foreign<=t.observed);
  assert(t.offered<=t.needed);
  assert(t.used<=t.offered);
  assert(t.onPlan<=t.goal);
  assert(t.contributed<=t.foreign);
  if(t.seeking!=null){
    assert(t.approachedCondition<=t.seeking);
    assert(t.performed<=t.formulated);
    assert(t.recovered<=t.unexpected);
    assert(t.propagated<=t.recovered);
    assert(t.openedGoal<=t.goal);
  }
}
function delta(before,after,hash){
  const a=before.records;
  const b=after.records;
  return a.map(r=>{
    const t=b.find(x=>x.code===r.code);
    assert.equal(t.input,r.input);
    return {code:r.code,won:t.won-r.won,commands:t.commands-r.commands,
      same:r.hash===t.hash,...hash&&{before:r.hash,after:t.hash}};
  });
}
export function diagnose(withheld,full,competition){
  for(const arm of [withheld,full,competition]){
    assert.equal(arm.source,full.source);
    assert.equal(arm.fingerprint,full.fingerprint);
    for(const row of arm.summaries)observe(row);
    for(const q of arm.comparisons){
      const a=arm.summaries.find(t=>t.tag===q.from);
      const b=arm.summaries.find(t=>t.tag===q.to);
      assert.equal(b.won-a.won,q.delta);
      assert.equal(q.different,delta(a,b).filter(t=>!t.same).length);
    }
  }
  const [recovery,control,alternative]=withheld.summaries;
  const [conditional,unchanged,always]=competition.summaries;
  const [incl,original]=full.summaries;
  assert.equal(conditional.tag,incl.tag);
  assert.equal(unchanged.tag,original.tag);
  for(const [sample,group]of [[conditional,incl],[unchanged,original]])
    assert(delta(sample,group).every(t=>t.same&&t.won===0));
  const switched=delta(always,conditional);
  const improvement=recovery.won-control.won;
  const impact=conditional.won-unchanged.won;
  const separate=alternative.won-recovery.won;
  const interaction=impact-improvement;
  const total=sum(withheld.summaries.concat(full.summaries,always),t=>t.gestures);
  return {improvement,impact,separate,interaction,switched,total};
}
export function report(root,treatment='requested'){
  assert(['requested','staged'].includes(treatment));
  const second=treatment==='staged';
  const arms=Object.entries(second?stagedArms:sourceArms);
  // Ordered as intervention, comparison, variant. The first two have
  // matching conditions among the games with the full choice of actors.
  const select=keys=>Object.fromEntries([...keys].map(k=>arms.find(([tag])=>tag.at(-1)===k)));
  const withheld=assessCouplings(root,select(second?'fde':'bcd'),cohort);
  const full=assessCouplings(root,select(second?'gh':'ef'),subset('development'));
  const competition=assessCouplings(root,select(second?'ghi':'efg'),cohort,{admitFull:true});
  const result=diagnose(withheld,full,competition);
  return {source:full.source,withheld,full,competition,result};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target,treatment]=process.argv.slice(2);
  const result=report(root,treatment);
  if(target)save(target,result);
  for(const name of ['withheld','full','competition']){
    for(const r of result[name].summaries){
      const t=r.totals;
      console.log(name,r.tag,r.finished,r.won,r.gestures,r.cpuUs,t.opportunities,t.needed,t.used,t.foreign,t.contributed,t.onPlan);
    }
  }
  console.log(result.result);
}
