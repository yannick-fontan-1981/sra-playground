// Restrict an expensive intervention to its declared population of
// admitted positive controls. Never use this entry point on the blind set.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {check,compare,digest,evidence,matchSet,read,save,sum,totals} from './harness.mjs';
import {pathFor,inspect} from './panel.mjs';
import {cohort} from './teacher-views.mjs';
import {successes} from './admitted-games.mjs';
import {interaction} from './role-factorial.mjs';

export function argumentSet(diagnostics){
  matchSet(diagnostics,successes);
  assert.equal(digest(diagnostics),read(evidence+'U386d-arguments.json').inputs);
  const list=diagnostics.filter(r=>r.full||r.novel).map(r=>r.code);
  assert.equal(list.length,17);return list;
}
export function dependencySet(input){
  assert.equal(input.receipt,read(evidence+'U387a-visibility.json').receipt);
  const list=input.rows.filter(r=>input.decisions(r).some(t=>{
    const q=t.modeling?.question?.inference;
    return q?.law==='relative'&&q.visible>0;
  })).map(t=>t.code);
  assert.equal(list.length,14);return list;
}
export function inspectSelection(path,variant,list,field,view='native'){
  assert(list.length>0&&list.every(c=>successes.includes(c)));
  const policy='counted-factored'+variant,folder=join(path,view,policy);
  const {manifest,summary,rows}=read(join(folder,'panel.json.gz'));
  assert.equal(manifest.policy,policy);assert.equal(manifest.view,view);
  matchSet(rows,list);
  for(const [key,value]of Object.entries(totals(rows)))assert.equal(summary[key],value);
  const proof=read(join(folder,'checked.json.gz'));
  matchSet(proof.runs,list);
  assert.equal(proof.distinct,list.length);assert.equal(proof.records,list.length);
  assert.equal(proof.executed,proof.steps);assert.equal(proof.executed,sum(rows,t=>t.steps.length));
  const counts={};
  for(const row of rows){
    check(row);assert.equal(row.source,manifest.source);
    const r=proof.runs.find(t=>t.code===row.code);
    for(const k of ['hash','view','state','policy','won'])assert.equal(row[k],r[k]);
    assert.equal(r.count,row.steps.length);
    const raw=read(pathFor(path,policy,view,row.code)),v=inspect(raw,manifest);
    for(const k of ['receipt','audit','hash','source','fingerprint'])assert.equal(row[k],v[k]);
    const stats=raw.receipt.unified.knowledge.factored[field];
    if(stats)for(const [k,n]of Object.entries(stats)){
      assert(Number.isSafeInteger(n)&&n>=0);counts[k]=(counts[k]??0)+n;
    }
  }
  const receipt=digest([manifest,proof.runs.map(t=>[t.hash,t.physical,t.won])]);
  return {data:{manifest,summary,receipt,counts},rows};
}
export function effects(before,after){
  const r=compare(before,after);
  const gained=sum(r.changes,([,a,b])=>Math.max(0,b-a)),lost=sum(r.changes,([,a,b])=>Math.max(0,a-b));
  return {added:r.newWins.length,dropped:r.lostWins.length,gained,lost,
    better:r.gains.length,worse:r.losses.length,identical:before.length-r.changedPaths.length,shared:r.shared};
}
export function study(root,spec,list,field,view='native'){
  const arms={},records={},contrasts={};
  for(const [id,suffix]of Object.entries(spec)){
    const {data,rows}=inspectSelection(root,suffix,list,field,view);
    arms[id]=rows;records[id]=data;
  }
  for(const key of ['source','node','fingerprint'])assert.equal(new Set(Object.values(records).map(r=>r.manifest[key])).size,1);
  for(const [k,v]of Object.entries(arms))if(k!=='base')contrasts[k]=effects(arms.base,v);
  return {scope:'Admitted development only. One frozen source per comparison. All native gestures executed again.',
    ...view!=='native'&&{view},
    population:digest(list.slice().sort()),records,contrasts,arms};
}
export function argumentsAudit(root,file){
  const list=argumentSet(read(file));
  const {arms,...r}=study(join(root,'arguments'),{base:'choiceprior',masked:'maskdestination',
    rebuilt:'recoverdestination',extended:'infervacancy'},list,'vacancies');
  return {...r,restored:effects(arms.masked,arms.rebuilt)};
}
export function activationAudit(root){
  const list=dependencySet(cohort(join(root,'sameversion'),'native','counted-factoredchoiceprior'));
  const {arms,...r}=study(join(root,'conditions'),{base:'choiceprior',globalLocal:'relativeactivation',neither:'silentactivation',
    inherited:'fixedactivation',local:'inducedactivation',joint:'adaptactivation'},list,'dependency');
  return {...r,cooperation:interaction(arms.neither,arms.inherited,arms.local,arms.joint)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,mode,target,file]=process.argv.slice(2);
  assert(['arguments','conditions'].includes(mode));
  const r=mode==='arguments'?argumentsAudit(root,file):activationAudit(root);
  save(target,r);console.log(JSON.stringify({contrasts:r.contrasts,recovered:r.restored,interaction:r.cooperation}));
}
