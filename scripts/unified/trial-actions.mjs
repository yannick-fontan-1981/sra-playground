// A stress test on completed universes. Remove the contributor used to
// compose the original click sequences. The remaining pilot has only its
// ordinary autonomous inputs. We compare interventions, not static recall.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,check,matchSet,sum,evidence} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {inspect} from './panel.mjs';

const files={
  baseline:['U216b','actionlessons','learnedinputs'],
  prior:['U216b','actionlessons',''],
  revised:['U216c','testedlessons','']
};
const alternatives={
  U216c:files,
  U216f:{baseline:['U216f','targetclasses','classlessons'],combined:['U216f','targetclasses','']},
  U218d:{baseline:['U218d','conditionaltests','antecedenttests'],conditioned:['U218d','conditionaltests','']},
  U220a:{baseline:['U220a','observedbranches','pointbranches'],extended:['U220a','observedbranches','']},
  U220e:{baseline:['U220e','peereffects','peerlessons'],peers:['U220e','peereffects','']},
  U221d:{baseline:['U221d','objectvotes','orderlessons'],local:['U221d','objectvotes','localorders'],priority:['U221d','objectvotes','']}
};
const group=['AMZE','COMB','GLOB','LOGI','MEMO','PIPE','REWI','THER','ZIPP'];
function pack(folder,arm,files){
  const [tag,edition,cut]=files[arm];
  const policy='counted-factored'+edition+'withoutitinerary'+cut;
  const dir=join(folder,tag+'-removed','native',policy);
  const {rows,manifest}=read(join(dir,'panel.json.gz'));
  const {runs}=read(join(dir,'checked.json.gz'));
  matchSet(rows,group);matchSet(runs,group);
  assert.equal(manifest.policy,policy);
  return rows.map(row=>{
    assert(successes.includes(row.code));
    check(row);
    const packet=read(join(dir,row.code+'.json.gz'));
    assert.deepEqual(row,inspect(packet,manifest));
    const {receipt:r}=packet;
    return {row,proof:runs.find(t=>t.code===row.code),decisions:r.unified.decisions,memory:r.memoryDigest};
  });
}
const path=tag=>evidence+tag+'-withdrawal.json.gz';
export function stress(block,tag='U216c'){
  const files=alternatives[tag];
  block??=read(path(tag));
  const arms=Object.keys(files);
  const rows=group.map(code=>{
    const control=block.baseline.find(t=>t.row.code===code);
    const tests=arms.map(arm=>{
      const {row:r,proof,decisions,memory}=block[arm].find(t=>t.row.code===code);
      const [,edition,cut]=files[arm];
      check(r);
      assert.equal(r.policy,'counted-factored'+edition+'withoutitinerary'+cut);
      assert.equal(r.audit,digest(decisions));
      assert.equal(r.opening,control.row.opening);
      assert.equal(memory,control.memory);
      assert.equal(r.hash,proof.hash);assert.equal(r.won,proof.won);
      assert.equal(proof.count,r.steps.length);
      assert.equal(proof.view,'native');
      // For U218d this counts proposals reopened for consideration, even
      // when the selected action would have been the same without a bonus.
      const conditional=tag==='U218d';
      const visits=tag==='U220a'&&decisions.flatMap(t=>t.modeling?.question?.access??(t.restoration?.question?.relation==='access'?t.restoration.question:[]));
      const predictions=decisions.map(t=>t.modeling?.question);
      const peers=tag==='U220e',orders=tag==='U221d';
      const changes=predictions.filter(t=>orders?t?.selection?.switch:peers?t?.peerChoice:conditional?t?.sequence?.condition?.reopen:
        t?.responseLesson?.changed||t?.classLesson);
      const observed=decisions.flatMap(({modelReceipt:q})=>orders?q?.orderResult??[]:peers?q?.peerResult??[]:
        conditional?q?.sequence?.condition??[]:q?.inputChanged??q?.classResult??[]);
      if(tag!=='U216c')assert.equal(r.source,control.row.source);
      return {arm,levels:r.won,steps:proof.count,cpuUs:r.cpuUs,
        ...visits&&{access:visits.length,routes:visits.filter(t=>t.cost>1).length},
        ...orders&&{reacted:observed.filter(t=>t.respond).length,credit:observed.filter(t=>t.credit).length},
        ...peers&&{reacted:observed.filter(t=>t.respond).length,fresh:observed.filter(t=>t.distinct).length},
        compared:predictions.filter(t=>orders?t?.selection:peers?t?.peerForecast:conditional?t?.sequence?.condition:
          t?.responseLesson||t?.classLesson).length,changes:changes.length,observed:observed.length,
        supported:observed.filter(t=>t.matched).length,identical:r.hash===control.row.hash};
    });
    return {code,levels:control.row.levels,tests};
  });
  const scores=arms.map((arm,i)=>{
    const sessions=block[arm];
    matchSet(sessions.map(t=>t.row),group);
    const source=sessions[0].row.source;
    assert(sessions.every(t=>t.row.source===source));
    return {arm,source,finished:rows.filter(t=>t.tests[i].levels===t.levels).length,
      levels:sum(rows,t=>t.tests[i].levels),steps:sum(rows,t=>t.tests[i].steps),
      cpuMs:Math.round(sum(rows,t=>t.tests[i].cpuUs)/1000),
      gains:rows.filter(t=>t.tests[i].levels>t.tests[0].levels).map(t=>t.code),
      losses:rows.filter(t=>t.tests[i].levels<t.tests[0].levels).map(t=>t.code)};
  });
  return {scores,rows};
}
if(import.meta.main){
  const [first,second]=process.argv.slice(2);
  const tag=second??'U216c',set=alternatives[tag];
  if(first&&first!=='--check'){
    const data=Object.fromEntries(Object.keys(set).map(arm=>[arm,pack(first,arm,set)]));
    stress(data,tag);save(path(tag),data);
  }
  console.log(stress(undefined,tag).scores);
}
