// Offline teacher experiment. The roster is frozen before any refitting.
// No trajectory, source label, relation group or branch goes into the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {check,digest,evidence,matchSet,read,save,sum,totals} from './harness.mjs';
import {teachers,intact,exercise,collect as receipts} from './lesson-retention.mjs';
import {trainingPacket} from './panel.mjs';
import {replay as nativeReplay} from './replay.mjs';
import {mentors,replay} from './distill-records.mjs';
import {collect} from './teach-arrangements.mjs';
import {votes} from './teach-syntax.mjs';
import {gather as relations} from './teach-relative.mjs';
import {gather as joint} from './teach-cohorts.mjs';
import {arrangements} from '../../src/gsa/factors/constellations.mjs';
import {syntax} from '../../src/gsa/factors/syntax.mjs';
import {induction} from '../../src/gsa/factors/relativity.mjs';
import {summarize} from '../../src/gsa/factors/cohorts.mjs';
import {checkInferences} from '../../src/gsa/factors/inferences.mjs';

const catalog=read(evidence+'U146s-inventory.json');
export function population(rows=catalog.rows){
  const won=rows.filter(r=>r.current===r.levels),codes=rs=>rs.map(r=>r.code).sort();
  const served=new Set(rows.filter(r=>r.teacher||won.includes(r)).map(r=>r.kinship));
  const tested=rows.filter(r=>!served.has(r.kinship));
  const initial=rows.filter(r=>r.teacher),mastered=won.filter(r=>r.teacher),fresh=won.filter(r=>!r.teacher);
  const groups=list=>new Set(list.map(r=>r.kinship)).size;
  const initialGroups=new Set(initial.map(r=>r.kinship));
  const metrics=list=>({games:list.length,groups:groups(list),levels:sum(list,r=>r.levels),
    finished:sum(list,r=>+(r.current===r.levels)),won:sum(list,r=>r.current),gestures:sum(list,r=>r.gestures),
    independent:sum(list,r=>+(r.local===r.levels))});
  return {initial:codes(initial),mastered:codes(mastered),fresh:codes(fresh),graduates:codes(won),
    tested:codes(tested),overlap:codes(fresh.filter(r=>initialGroups.has(r.kinship))),
    groups:groups([...initial,...fresh]),initialCount:metrics(initial),freshCount:metrics(fresh),
    masteredCount:metrics(mastered),graduateCount:metrics(won),testCount:metrics(tested)};
}
export const cohort=population();
export function disjoint(codes,targets,rows=catalog.rows){
  const groups=new Map(rows.map(r=>[r.code,r.kinship]));
  assert.equal(groups.size,rows.length);
  assert([...codes,...targets].every(c=>Number.isInteger(groups.get(c))));
  for(const xs of [codes,targets])assert.equal(xs.length,new Set(xs).size);
  const blocked=new Set(targets.map(c=>groups.get(c)));
  assert(codes.every(c=>!blocked.has(groups.get(c))),'indirect exposure to recipient family');
}
export function original(){
  const records=['U138-arrangements','U139-syntax','U141-relative','U142-cohorts'].map(name=>{
    const t=read(evidence+name+'.json.gz');
    assert.equal(digest(t.records),t.proof);
    for(const m of mentors)assert.equal(t.records[m.code].hash,m.hash);
    return t.records;
  });
  const [a,s,r,c]=records;
  return Object.fromEntries(teachers.map(k=>[k,{hash:a[k].hash,occupation:a[k].samples,
    terms:s[k].terms,positions:r[k],cohort:c[k].terms}]));
}
export function induce(examples){
  const counts=summarize(examples.map(r=>r.cohort));
  return checkInferences([
    ...examples.flatMap(r=>arrangements(r.occupation)),
    induction(examples.map(r=>r.positions)),
    ...(counts.weights.some(Boolean)?[counts]:[]),
    ...syntax(examples.map(r=>r.terms))
  ]);
}
async function graduates(dir){
  const archive=read(evidence+'U146s-results.json.gz');
  const active=archive.arms.find(a=>a.manifest.policy==='counted-factoredrelative');
  const winners=matchSet(active.rows.filter(r=>r.finished),cohort.graduates);
  const records={},proofs=[];
  for(const r of winners){
    check(r);
    const base=catalog.rows.find(q=>q.code===r.code);
    assert.equal(base.hash,r.hash);
    assert.equal(r.memoryDigest,digest(await trainingPacket(active.manifest.policy,r.code)));
    const {events,proof}=await replay(r,dir);
    records[r.code]={hash:r.hash,occupation:collect(events),terms:votes(events),
      positions:relations(events),cohort:joint(events)};
    proofs.push({code:r.code,kinship:base.kinship,hash:r.hash,steps:events.length,levels:r.levels,
      exposure:r.memoryDigest,publicEvents:proof,extraction:digest(records[r.code])});
  }
  return {records,proofs};
}
export async function prepare(dir){
  const prior=original();
  const {initial,mastered,fresh,graduates:all,tested}=cohort;
  assert.deepEqual(teachers.slice().sort(),initial);
  disjoint([...initial,...fresh],tested);
  const {records:self,proofs}=await graduates(dir);
  const complete=await intact();
  const test=read(evidence+'U83-analogy.json.gz').folds.find(f=>f.donors.length===teachers.length).test[0];
  const blank=await trainingPacket('counted-factoredneutralallatrelative',test);
  const minimal=await trainingPacket('counted-factoredneutralexceptinferencesatrelative',test);
  const banks={};
  function add(name,demonstrations,successes,background=blank){
    const sources=[...demonstrations,...successes].sort();
    disjoint(sources,tested);
    const confirmed=new Set(demonstrations);
    const lessons=induce(sources.map(c=>confirmed.has(c)?prior[c]:self[c]));
    const packet=[{...background[0],inferences:lessons}];
    banks[name]={demonstrations,successes,packet,hash:digest(packet)};
  }
  add('original',initial,[]);
  assert.deepEqual(banks.original.packet,minimal);
  add('substitute',mastered,fresh);
  add('autonomous',[],all);
  add('enriched',initial,fresh);
  add('complete',initial,[],complete);
  assert.deepEqual(banks.complete.packet,complete);
  add('combined',initial,fresh,complete);
  return {cohort,proofs,banks};
}
export function verify(lesson){
  assert.deepEqual(lesson.cohort,cohort);
  matchSet(lesson.proofs,cohort.graduates);
  disjoint([...cohort.initial,...cohort.fresh],cohort.tested);
  const {initial,mastered,fresh,graduates}=cohort;
  const specification={original:[initial,[]],substitute:[mastered,fresh],autonomous:[[],graduates],
    enriched:[initial,fresh],complete:[initial,[]],combined:[initial,fresh]};
  assert.deepEqual(Object.keys(lesson.banks),Object.keys(specification));
  for(const [name,{demonstrations,successes,packet,hash}] of Object.entries(lesson.banks)){
    assert.deepEqual([demonstrations,successes],specification[name]);
    disjoint([...demonstrations,...successes],cohort.tested);
    assert.equal(hash,digest(packet));
    checkInferences(packet[0].inferences);
  }
}
export function compare(results,control){
  const after=results.map(r=>r.row),before=control.map(r=>r.row);
  matchSet(after,cohort.tested);matchSet(before,cohort.tested);
  const changes=[];
  for(const r of results){
    const b=control.find(t=>t.row.code===r.row.code);
    for(const k of ['fingerprint','node'])assert.equal(r[k],b[k]);
    for(const k of ['opening','seed','view','levels'])assert.equal(r.row[k],b.row[k]);
    if(r.row.hash!==b.row.hash)changes.push({code:r.row.code,from:b.row.won,to:r.row.won,
      steps:r.row.steps.length-b.row.steps.length});
  }
  return {games:sum(after,r=>+r.finished)-sum(before,r=>+r.finished),
    levels:sum(after,r=>r.won)-sum(before,r=>r.won),regressions:changes.filter(t=>t.from>t.to).map(t=>t.code),changes};
}
export function report(dir,lesson){
  verify(lesson);
  const summaries={},runs={};
  for(const [name,bank] of Object.entries(lesson.banks)){
    const out=receipts(cohort.tested,join(dir,name),name,()=>bank.hash);
    runs[name]=out;
    const base=['complete','combined'].includes(name)?'complete':'original';
    summaries[name]={...totals(out.map(r=>r.row)),cpuUs:sum(out,r=>r.cpuUs),base,
      comparison:compare(out,runs[base])};
  }
  return {lesson,summaries,runs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,batch,input,name]=process.argv.slice(2);
  if(batch==='--learn'){
    const lesson=await prepare(input);
    verify(lesson);save(folder,lesson);
    for(const [n,b] of Object.entries(lesson.banks))console.log(n,b.hash,b.packet[0].inferences.map(t=>t.op).join(' '));
  }else if(batch==='--check'){
    const stored=read(folder);
    assert.deepEqual(stored.lesson,await prepare(input));
    verify(stored.lesson);
    for(const [arm,runs] of Object.entries(stored.runs)){
      matchSet(runs.map(t=>t.row),cohort.tested);
      for(const r of runs){
        check(r.row);assert.equal(r.memoryDigest,stored.lesson.banks[arm].hash);
        assert.equal(r.variant,arm);
        assert.deepEqual(r.checked,await nativeReplay(r.row));
      }
      const {base,comparison}=stored.summaries[arm];
      assert.deepEqual(comparison,compare(runs,stored.runs[base]));
    }
    console.log('all public transcripts and replays checked');
  }else if(batch==='--report'){
    const result=report(folder,read(input));
    save(name,result);console.log(JSON.stringify(result.summaries));
  }else{
    const lesson=read(input),codes=batch.split(',');
    verify(lesson);
    assert(Object.hasOwn(lesson.banks,name));
    assert(codes.every(c=>cohort.tested.includes(c)));
    await exercise(codes,folder,name,()=>lesson.banks[name].packet);
  }
}
