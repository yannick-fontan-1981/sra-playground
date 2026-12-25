// Causal contrasts in the same anonymous reasoner as the lesson audit.
// Removing a reasoning procedure can also remove its downstream inputs.
// Keep those contrasts distinct from single learned-tree interventions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum,evidence,selected} from './harness.mjs';
import {collect,contrast} from './factored-results.mjs';
import {accounting,track,instruction,unpackArm,verifyComparison} from './reuse-audit.mjs';

const base='factoredtransaction';
export const procedures={
  perception:'parts forms materials marks axes',
  movement:'walk blend joint exchange redirect depletion caution reliability exposure revision support consensus',
  teaching:'bare priors',
  sequence:'order recall witness experiments locality selection practice',
  transfer:'delivery recipient allocation constraints binding reference substitution timing preview confirmation cycle rivals',
  alteration:'rewrite necessity pairing vote guard experience stability',
  arbitration:'initiative opportunity origin reception revisionrole',
  projection:'transactions retrace neighbour recode consistent projection',
  comparisons:'contrast receiver chronology'
};
const all=Object.values(procedures).flatMap(s=>s.split(' '));
const name=k=>k==='full'?base:base+'without'+k;
export function contrastFor(k){
  assert(all.includes(k));
  // In the archived switch parser, "revisionrole" also suppressed
  // revision. Compare it against exactly that matched suppression.
  return k==='revisionrole'?'revision':'full';
}
export function aggregate(root,control,chosen=all){
  const {taught,external}=instruction();
  const archive={},entries={};
  const load=(p,path=root)=>collect(path+'-'+p+'-native/native/counted-'+p);
  const original=load(base,control);
  const prior=read(evidence+'U80b-results.json.gz').arms.at(-1);
  assert.equal(contrast(prior,original).different,0);
  const full=track(archive,original,original);
  assert.equal(new Set(chosen).size,chosen.length);
  for(const term of chosen){
    const against=contrastFor(term),p=name(term);
    const arm=load(p),ref=against==='full'?original:load(name(against));
    const report=track(archive,arm,original,'counted-'+p);
    const {changes}=contrast(arm,ref);
    const all=accounting(changes,selected.all);
    entries[term]={...report,changes,against,all,taught:accounting(changes,taught),external:accounting(changes,external)};
    console.log(term,all.altered,all.net,all.gains,all.losses);
  }
  return {full,entries,archive,modules:original.modules};
}
// Compare withdrawals on the whole vector of worlds. Identical scores do
// not imply identical actions. Neither establishes interchangeability in
// a different setting. Ignore aliases and withdrawals with no effect
// when looking for indistinguishable contributions.
export function reuse({entries}){
  const rows=Object.entries(entries);
  const choose=f=>rows.filter(([,v])=>f(v)).map(([k])=>k);
  const report=scope=>{
    const pick=f=>choose(r=>f(r[scope]));
    return {positive:pick(x=>x.net>0),many:pick(x=>Object.keys(x.gains).length>1),
      worse:pick(x=>x.net<0),mixed:pick(x=>x.net>0&&Object.keys(x.losses).length),
      sameNet:pick(x=>x.altered&&x.net===0),same:pick(x=>!x.altered)};
  };
  const equivalent=field=>{
    const groups=new Map();
    for(const [k,v] of rows){
      if(!v.all.altered||v.against!=='full'||!v.all.net)continue;
      const key=v.rows.map(t=>t.code+'/'+t[field]).sort().join(',');
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(k);
    }
    return [...groups.values()].filter(x=>x.length>=2);
  };
  return {all:report('all'),external:report('external'),taught:report('taught'),
    both:choose(v=>v.taught.net>0&&v.external.net>0),
    equalScores:equivalent('won'),equalActions:equivalent('physical')};
}
export function verify({full,entries,archive},complete=true){
  const syllabus=instruction(),used=new Set();
  assert.equal(full.manifest.policy,'counted-'+base);
  if(complete)assert.deepEqual(Object.keys(entries).sort(),all.slice().sort());
  const control=unpackArm(full,archive,used);
  const expected=read(evidence+'U80b-results.json.gz').arms.at(-1);
  for(const t of control)assert.equal(t.hash,expected.rows.find(x=>x.code===t.code).hash);
  for(const [k,v] of Object.entries(entries)){
    assert.equal(v.against,contrastFor(k));
    assert.equal(v.manifest.policy,'counted-'+name(k));
    const ref=v.against==='full'?full:entries[v.against];
    assert(ref,'missing matched reference '+v.against);
    verifyComparison(ref,ref===full?control:unpackArm(ref,archive,used),v,unpackArm(v,archive,used),syllabus);
  }
  assert.equal(used.size,Object.keys(archive).length);
  return {tests:Object.keys(entries).length,unique:used.size,
    gesturesExcludingControl:sum(Object.values(entries),t=>t.summary.gestures)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,root,reference,keys]=process.argv.slice(2);
  if(root==='--show'){
    const result=read(file);
    console.log(verify(result),reuse(result));
    for(const [k,r] of Object.entries(result.entries)){
      const {altered,net,gains,losses,sameScoreExtra}=r.all;
      console.log(k,altered,net,r.taught.net,r.external.net,sameScoreExtra,gains,losses);
    }
  }else{
    assert(file&&root&&reference);
    const result=aggregate(root,reference,keys?.split(','));
    console.log(verify(result,!keys));
    save(file,result);
  }
}
