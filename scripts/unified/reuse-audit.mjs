// Treat the student as a single mechanism. Compare exactly matched
// withdrawals, not teachers' scores or the number of hypotheses it tries.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {collect,contrast} from './factored-results.mjs';
import {digest,evidence,read,save,sum,selected,game,matchSet,check} from './harness.mjs';
import {families,individual,groups,keyOf,removed,studentPolicy} from './teaching-removals.mjs';

const sources={roles:'U61-role-priors',methods:'U62-operations',sites:'U68-sites',purposes:'U72-purposes',
  precedence:'U73-precedence',delivery:'U75-delivery',rewrite:'U77-rewrite'};
const data=id=>read(evidence+id+'.json.gz');
const reference='factoredtransaction';
const policies=[reference,...['all',...groups,...individual].map(keyOf)];
const average=(items,get)=>items.length?sum(items,get)/items.length:null;
const brief=t=>({n:t.n,auc:t.auc,top:t.first??t.hit??t.top,chance:t.chance??t.random,
  ...t.positive!=null&&{positive:t.positive,negative:t.negative}});
export function skillSummary(scores){
  const rows=Object.values(scores).filter(x=>x.n>0&&Number.isFinite(x.auc)).map(brief);
  for(const t of rows)for(const key of ['top','chance','auc'])assert(t[key]>=0&&t[key]<=1&&Number.isFinite(t[key]));
  return {compared:rows.length,unpaired:Object.keys(scores).length-rows.length,
    auc:average(rows,x=>x.auc),top:average(rows,x=>x.top),chance:average(rows,x=>x.chance),
    positive:rows.filter(x=>x.auc>.5).length,negative:rows.filter(x=>x.auc<.5).length};
}
// Only predictive tasks with a usable contrast enter the macro-mean.
// A missing contrast is recorded, never imputed as a failure or a tie.
export function instruction(){
  const mentors=data('U60-mentors'),bank=data('U28-bank');
  const taught=mentors.map(t=>t.code),external=selected.all.filter(c=>!taught.includes(c));
  assert.equal(new Set(taught).size,50);assert.equal(external.length,88);
  const digestOfTeachers=digest(mentors),partition=digest(bank.identities);
  const ids=new Map(bank.identities.map(x=>[x.code,x]));
  const trials={},inventory={};
  for(const [family,fields] of Object.entries(families)){
    const name=sources[family],source=data(name);
    assert.equal(source.mentors,digestOfTeachers);
    assert.equal(source.partition,partition);
    assert.equal(source.folds.length,bank.cohorts.length);
    inventory[family]={name,hash:digest(source),groups:source.folds.map((f,i)=>{
      assert.deepEqual(f.test,bank.cohorts[i].test);
      assert.equal(digest(f.models??f.methods),f.hash);
      for(const d of f.donors){
        assert(taught.includes(d)&&bank.cohorts[i].train.includes(d));
        assert(!f.test.some(c=>c===d||ids.get(c).shape===ids.get(d).shape));
      }
      assert(Object.keys(f.scores).every(c=>f.test.includes(c)&&taught.includes(c)));
      return {test:f.test,donors:f.donors,hash:f.hash};
    })};
    for(const field of fields){
      const scores={};
      for(const fold of source.folds)for(const [code,measured] of Object.entries(fold.scores)){
        const record=family==='methods'?measured.all:measured[field];
        if(!record)continue;
        const t=record.all??record;
        scores[code]=t.n&&Number.isFinite(t.auc)?brief(t):{n:0};
      }
      trials[family+'.'+field]={...skillSummary(scores),scores};
    }
  }
  return {digestOfTeachers,partition,taught,external,inventory,trials};
}
export function accounting(changes,which){
  const rows=changes.filter(r=>which.includes(r.code));
  assert.deepEqual(rows.map(t=>t.code).sort(),which.slice().sort());
  const sorted=fn=>Object.fromEntries(rows.filter(fn).map(x=>[x.code,x.net]));
  const changed=rows.filter(r=>r.divergence!=null);
  return {games:rows.length,altered:changed.length,
    won:sum(rows,t=>t.to),without:sum(rows,t=>t.from),net:sum(rows,t=>t.net),
    gains:sorted(t=>t.net>0),losses:sorted(t=>t.net<0),
    completed:rows.filter(t=>t.complete>0).map(t=>t.code),
    broken:rows.filter(t=>t.complete<0).map(t=>t.code),
    extraGestures:sum(rows,t=>t.cost),sameScoreExtra:sum(rows.filter(t=>!t.net),t=>t.cost)};
}
// An aggregate and its constituents are different interventions. Even
// their difference is not evidence of a particular pair interaction.
export function jointCases(entries){
  const reports={};
  for(const k of [...groups,'all']){
    const members=k==='all'?[...groups,'methods.family']:families[k].map(f=>k+'.'+f);
    const cases=[];
    for(const t of entries[k].changes){
      const terms=Object.fromEntries(members.map(name=>[name,entries[name].changes.find(r=>r.code===t.code).net]));
      const marginal=sum(Object.values(terms));
      if(t.net!==marginal)cases.push({code:t.code,family:t.net,terms,marginal});
    }
    reports[k]=cases;
  }
  return reports;
}
function signature(row){
  const {code,levels,seed,opening,view,hash,physical,state,won,cost,finished,modules,memoryDigest,
    audit,receipt,cpuUs,peakKiB,learning:{yes,no,unknown,restored,prospects}}=row;
  return {code,levels,seed,opening,view,hash,physical,state,won,cost,finished,modules,memoryDigest,
    audit,receipt,cpuUs,peakKiB,yes,no,unknown,restored,prospects};
}
// Each distinct public command sequence is archived once, with a
// pointer for every check. Replay proofs are independent of the student.
export function track(archive,arm,referenceArm,policy=referenceArm.manifest.policy){
  const {manifest,summary,proof,modules}=arm;
  matchSet(arm.rows,selected.all);
  assert.equal(manifest.view,'native');
  for(const key of ['fingerprint','source','node','view'])assert.equal(manifest[key],referenceArm.manifest[key]);
  assert.equal(studentPolicy(manifest.policy),policy);
  assert.deepEqual(modules,referenceArm.modules);
  for(const row of arm.rows){
    const paired=referenceArm.rows.find(t=>t.code===row.code);
    assert.equal(row.modules,paired.modules);
    assert.equal(row.source,manifest.source);
    const old=archive[row.hash];
    if(old)assert.deepEqual(old,row.steps);
    else archive[row.hash]=row.steps;
  }
  return {manifest,summary,proof,rows:arm.rows.map(signature)};
}
export function runExperiment(root){
  const syllabus=instruction();
  const {taught,external}=syllabus;
  const location=p=>root+'-'+p+'-native/native/counted-'+p;
  const baseline=collect(location(reference));
  const before=data('U79r-results').arms.at(-1);
  assert.equal(contrast(before,baseline).different,0,'Replicate U79r before attributing an effect');
  const archive={},entries={};
  const full=track(archive,baseline,baseline);
  for(const p of policies.slice(1)){
    const term=removed(p),arm=collect(location(p));
    assert.equal(arm.manifest.policy,'counted-'+p);
    const report=track(archive,arm,baseline);
    const {changes}=contrast(arm,baseline);
    const all=accounting(changes,selected.all);
    const paired=code=>changes.find(t=>t.code===code);
    const available=Object.entries(syllabus.trials[term]?.scores??{}).filter(([,t])=>t.n).map(([code])=>code);
    const validation=available.map(code=>({code,auc:syllabus.trials[term].scores[code].auc,net:paired(code).net}));
    entries[term]={...report,changes,all,taught:accounting(changes,taught),
      external:accounting(changes,external),validation};
    console.log(term,all.altered,all.net,all.gains,all.losses);
  }
  return {syllabus,full,entries,archive,modules:baseline.modules,nonadditive:jointCases(entries)};
}
export function verifyAudit(result){
  const {full,entries,archive,syllabus}=result;
  assert.deepEqual(syllabus,instruction());
  assert.deepEqual(result.nonadditive,jointCases(entries));
  assert.equal(full.manifest.policy,'counted-'+reference);
  const used=new Set(),keys=policies.slice(1).map(removed);
  assert.deepEqual(Object.keys(entries).sort(),keys.slice().sort());
  const unpack=record=>unpackArm(record,archive,used);
  const control=unpack(full);
  const previous=data('U79r-results').arms.at(-1);
  for(const t of control)assert.equal(t.hash,previous.rows.find(x=>x.code===t.code).hash);
  for(const [term,r] of Object.entries(entries)){
    assert.equal(r.manifest.policy,'counted-'+keyOf(term));
    verifyComparison(full,control,r,unpack(r),syllabus);
  }
  assert.equal(used.size,Object.keys(archive).length);
  return {arms:keys.length+1,games:control.length,unique:used.size,
    gestures:full.summary.gestures+sum(Object.values(entries),r=>r.summary.gestures)};
}
export function unpackArm(record,archive,used){
    const rows=record.rows.map(t=>{
      used.add(t.hash);
      return check({...t,steps:archive[t.hash],policy:record.manifest.policy});
    });
    matchSet(rows,selected.all);
    const s=record.summary;
    assert.deepEqual([s.games,s.won,s.finished,s.gestures,s.cpuUs],[rows.length,sum(rows,r=>r.won),
      rows.filter(r=>r.finished).length,sum(rows,r=>r.steps.length),sum(rows,r=>r.cpuUs)]);
    return rows;
}
export function verifyComparison(full,control,r,rows,syllabus){
    for(const k of ['fingerprint','source','node','view'])assert.equal(r.manifest[k],full.manifest[k]);
    const changes=r.changes;
    for(const t of rows){
      const d=changes.find(m=>m.code===t.code),ref=control.find(s=>s.code===t.code);
      assert.equal(t.modules,ref.modules);
      const j=t.steps.findIndex((a,i)=>!ref.steps[i]||digest(a)!==digest(ref.steps[i]));
      const first=j>=0?j+1:t.steps.length===ref.steps.length?null:t.steps.length+1;
      assert.deepEqual([d.from,d.to,d.net,d.complete,d.cost,d.divergence],
        [t.won,ref.won,ref.won-t.won,+ref.finished-Number(t.finished),ref.steps.length-t.steps.length,first]);
      if(first){
        assert.deepEqual(d.left.step,t.steps[first-1]);
        assert.deepEqual(d.right.step,ref.steps[first-1]);
      }
    }
    for(const [k,c] of [['all',selected.all],['taught',syllabus.taught],['external',syllabus.external]])
      assert.deepEqual(r[k],accounting(changes,c));
}
export function display(result,filter){
  for(const [term,entry] of Object.entries(result.entries)){
    if(filter&&term!==filter&&!selected.all.includes(filter))continue;
    const trials=result.syllabus.trials[term];
    if(filter&&selected.all.includes(filter)){
      const d=entry.changes.find(t=>t.code===filter);
      console.log(term,d.from,d.to,d.divergence,d.cost,trials?.scores[filter]?.auc??'-');
    }else{
      const {gains,losses,altered,net,sameScoreExtra}=entry.all;
      console.log(term,trials?.compared??'-',trials?.auc?.toFixed(3)??'-',
        altered,net,entry.taught.net,entry.external.net,sameScoreExtra,gains,losses);
    }
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,root,key]=process.argv.slice(2);
  if(root==='--show'){
    const result=read(file);
    console.log(verifyAudit(result));display(result,key);
  }else{
    assert(file&&root,'reuse-audit.mjs archive.json.gz experiment_root | archive.json.gz --show [lesson|world]');
    const result=runExperiment(root);
    console.log(verifyAudit(result));
    save(file,result);
  }
}
