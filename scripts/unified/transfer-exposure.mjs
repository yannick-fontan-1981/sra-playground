// Offline stratification only. Opening the index of available reasoning
// descriptions is not evidence that one trained the student or guided a
// particular move. The game code is used solely for bookkeeping here.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum,evidence,digest,selected,matchSet} from './harness.mjs';
import {transferScore} from './transfer-score.mjs';

function cohort(rows){
  const groups=Object.groupBy(rows,t=>t.kinship);
  const count=key=>{
    const wins=rows.filter(t=>t[key].completed);
    const covered=Object.values(groups).filter(g=>g.some(r=>r[key].completed));
    return {completed:wins.map(r=>r.code),games:wins.length,levels:sum(rows,r=>r[key].won),
      gestures:sum(rows,r=>r[key].gestures),partial:rows.filter(r=>r[key].won&&!r[key].completed).length,
      atStart:rows.filter(r=>!r[key].won).length,
      groupsWithCompletion:covered.length,groupsFullyCompleted:covered.filter(g=>g.every(r=>r[key].completed)).length};
  };
  return {games:rows.length,levels:sum(rows,r=>r.levels),groups:Object.keys(groups).length,
    without:count('without'),with:count('with')};
}
export function partition(score,index,bank){
  const keys=new Set(Object.keys(index.games));
  assert.equal(keys.size,index.summary.descriptions);
  assert.equal(digest(bank.identities),score.partition);
  matchSet(score.rows,selected.all);
  const names=new Map(bank.identities.map(t=>[t.code,t]));
  // A recipient can share a family with a mentor even though the latter
  // has been excluded when training the recipient's own packet. Compare
  // against the full mentor roster here, before any such exclusions.
  const mentors=score.rows.filter(t=>t.demonstrated).map(t=>names.get(t.code));
  const related=code=>{
    const identity=names.get(code);
    return mentors.some(t=>t.fold===identity.fold||t.shape===identity.shape);
  };
  const rows=score.rows.map(t=>{
    const described=keys.has(t.code);
    if(described)assert.equal(index.games[t.code].main.file,t.code+'_description_raisonnement.md');
    if(t.demonstrated)assert(described);
    const {fold,group}=names.get(t.code);
    assert(Number.isInteger(fold));
    return {...t,described,kinship:fold,group,...!t.demonstrated&&{mentorKin:related(t.code)}};
  });
  assert.equal(rows.filter(t=>t.described).length,keys.size);
  const outside=rows.filter(t=>!t.demonstrated);
  const teachers=cohort(rows.filter(t=>t.demonstrated));
  const untrained=cohort(outside);
  assert.equal(untrained.games,score.outside.with.games);
  assert.equal(untrained.with.levels,score.outside.with.won);
  assert.deepEqual(untrained.with.completed,score.outside.with.completed);
  return {...score,exposure:{index:digest(index),teachers,untrained,
    noMentorKin:cohort(outside.filter(t=>!t.mentorKin)),
    hasMentorKin:cohort(outside.filter(t=>t.mentorKin)),
    describedOutside:cohort(outside.filter(t=>t.described)),
    notDescribed:cohort(outside.filter(t=>!t.described))},rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,out]=process.argv.slice(2);
  const report=partition(await transferScore(read(input)),read('docs/unified/distillation/sources.json'),read(evidence+'U28-bank.json.gz'));
  if(out)save(out,report);
  console.log(report.exposure);
}
