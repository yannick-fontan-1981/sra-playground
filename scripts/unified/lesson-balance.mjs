// Re-establish student equality at the point where learned data enter
// the decision process. Only the supplying process knows the condition.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {contrast,interaction} from './factored-results.mjs';
import {instruction,accounting} from './reuse-audit.mjs';
import {trainingPacket} from './panel.mjs';
import {evidence,read,save,selected,matchSet,sum,check,digest} from './harness.mjs';
import {families,removed,studentPolicy} from './teaching-removals.mjs';

const recent={
  recurrence:'U81-recurrence',pair:'U83-analogy',layout:'U86-invariance',partners:'U88-dyads',
  mobility:'U89-passages',effects:'U90-contrasts',relationship:'U91-relations',judges:'U99-judges',
  contacts:'U102-normalized',discrimination:'U104-weights',autonomy:'U105-scopes',
  credence:'U106-credence',orientation:'U108-orientation',transport:'U109-selection'
};
const load=name=>read(evidence+name+'.json.gz');
const positions=['means','all','recent','early','full'];
const checks=['source','node','fingerprint','view'];
export function donors(){
  const {taught,external,inventory,digestOfTeachers,partition}=instruction();
  const {identities,cohorts}=load('U28-bank');
  const shape=new Map(identities.map(t=>[t.code,t.shape]));
  for(const [family,name] of Object.entries(recent)){
    const source=load(name);
    if(source.mentors)assert.equal(source.mentors,digestOfTeachers);
    if(source.partition)assert.equal(source.partition,partition);
    assert.equal(source.folds.length,cohorts.length);
    inventory[family]={name,hash:digest(source),groups:source.folds.map((f,i)=>{
      assert.deepEqual(f.test,cohorts[i].test);
      assert.equal(digest(f.models),f.hash);
      assert.equal(f.donors.length,new Set(f.donors).size);
      for(const d of f.donors){
        assert(taught.includes(d)&&cohorts[i].train.includes(d));
        assert(!f.test.some(c=>c===d||shape.get(d)===shape.get(c)));
      }
      return {test:f.test,donors:f.donors,hash:f.hash};
    })};
  }
  return {inventory,digestOfTeachers,partition,groups:{all:selected.all,taught,external}};
}

// Cross-check the interventions without calling the transformation that
// supplied them. Properties absent from learning are a design constant.
export function inspectLessons(packets){
  const [means,none,first,later,full]=packets.map(p=>{assert.equal(p.length,1);return p[0]});
  const keys=Object.keys(full).sort();
  assert.deepEqual(keys,[...Object.keys(families),...Object.keys(recent)].sort());
  for(const v of [means,none,first,later])assert.deepEqual(Object.keys(v).sort(),keys);
  function verifyTree(actual,prior,original){
    if(Number.isFinite(original.belief)){
      const {yes,no,belief}=original;
      assert.deepEqual(actual,{yes:0,no:0,belief:.5});
      assert.deepEqual(prior,{yes,no,belief});
      return 1;
    }
    const fields=Object.keys(original).sort();
    assert.deepEqual(Object.keys(actual).sort(),fields);
    assert.deepEqual(Object.keys(prior).sort(),fields);
    return sum(fields,k=>verifyTree(actual[k],prior[k],original[k]));
  }
  const counts={initial:0,later:0};
  for(const k of keys){
    const initial=Object.hasOwn(families,k);
    assert.deepEqual(first[k],initial?full[k]:none[k]);
    assert.deepEqual(later[k],initial?none[k]:full[k]);
    if(k==='transport'||k==='discrimination'){
      assert.deepEqual(none[k],k==='transport'?Array(6).fill(500):[]);
      assert.deepEqual(means[k],none[k]);
    }else counts[initial?'initial':'later']+=verifyTree(none[k],means[k],full[k]);
  }
  assert.equal(counts.initial,27);
  return counts;
}

export async function verify(arms){
  const prior=donors(),{groups,inventory}=prior;
  assert.equal(arms.length,positions.length);
  const reference=arms.at(-1),{manifest}=reference;
  assert.equal(manifest.policy,'counted-factoredpermutation');
  assert.equal(manifest.view,'native');
  for(const [i,a] of arms.entries()){
    const p=a.manifest.policy;
    for(const field of checks)assert.equal(a.manifest[field],manifest[field]);
    assert.equal(studentPolicy(p),manifest.policy);
    assert.equal(removed(p)?.epoch??'full',positions[i]);
    assert.deepEqual(a.modules,reference.modules);
    for(const [id,names] of Object.entries(a.modules))assert.equal(id,digest(names));
    matchSet(a.rows,groups.all);
    for(const r of a.rows){
      check(r);
      for(const k of ['source','fingerprint','view','policy'])assert.equal(r[k],a.manifest[k]);
      assert(Object.hasOwn(a.modules,r.modules));
      assert.equal(r.reached.length,r.won);
      assert.equal(r.intents.length,r.steps.length);
    }
  }
  const cells=arms.map(a=>new Map(a.rows.map(r=>[r.code,r])));
  const sets=inventory.roles.groups;
  const packets=[];
  for(const group of sets){
    const code=group.test[0];
    const data=await Promise.all(arms.map(a=>trainingPacket(a.manifest.policy,code)));
    const counts=inspectLessons(data),hashes=data.map(digest);
    for(const c of group.test){
      const rows=cells.map(m=>m.get(c));
      assert.deepEqual(rows.map(r=>r.memoryDigest),hashes);
      assert(rows.every(r=>r.modules===rows[0].modules));
    }
    packets.push({test:group.test,counts,hashes});
  }
  assert.equal(new Set(packets.map(t=>t.hashes[1])).size,1);
  return {...prior,manifest,positions,packets};
}

function costs(a){
  const {rows}=a;
  const steps=rows.flatMap(r=>r.steps);
  return {games:rows.length,levels:sum(rows,r=>r.levels),finished:sum(rows,r=>+r.finished),
    won:sum(rows,r=>r.won),gestures:steps.length,undo:steps.filter(s=>s.action==='undo').length,
    reset:steps.filter(s=>s.action==='reset').length,cpuUs:sum(rows,r=>r.cpuUs)};
}
export function effects(arms,which){
  const local=arms.map(a=>({manifest:a.manifest,rows:matchSet(a.rows.filter(r=>which.includes(r.code)),which)}));
  const [prior,none,first,later,full]=local;
  const pair=(a,b)=>accounting(contrast(a,b).changes,which);
  const {perGame,order,...crossed}=interaction(none,first,later,full);
  const measured=perGame.filter(t=>t.crossings.length);
  return {
    totals:local.map(costs),
    combined:pair(none,full),structure:pair(prior,full),rates:pair(none,prior),
    initial:pair(none,first),later:pair(none,later),
    initialWithLater:pair(later,full),laterWithInitial:pair(first,full),
    interaction:{...crossed,changed:measured},
    novel:measured.filter(x=>x.required).map(x=>[x.code,x.required]),
    suppressed:measured.filter(x=>x.broken).map(x=>[x.code,x.broken])
  };
}
export async function balance(input){
  const {arms,factorial}=input;
  const verified=await verify(arms);
  assert.deepEqual(factorial,interaction(...arms.slice(1)));
  const results=Object.fromEntries(Object.entries(verified.groups).map(([k,codes])=>[k,effects(arms,codes)]));
  return {input:digest(input),...verified,results};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [src,out]=process.argv.slice(2);
  const result=await balance(read(src));
  save(out,result);
  for(const [k,r] of Object.entries(result.results)){
    const {changed,...interaction}=r.interaction;
    console.log(k,r.totals.map(t=>[t.finished,t.won,t.gestures]),r.combined,interaction);
  }
}
