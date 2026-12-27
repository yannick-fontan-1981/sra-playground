// Every review gets a direct intervention. No semantic conclusion is inferred
// from this check. Interpretations are kept separate from the original forecasts.
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { read, save, digest, evidence } from './harness.mjs';
import { folder, games, teaching, loadTape, demonstrated, variant, checkPair } from './oracle-archive.mjs';

const [mode='--check',input,cache]=process.argv.slice(2);
const build=mode==='--write';
assert(build?input&&cache:mode==='--check');
const prior=read(folder+'trials.json'),extra=read(folder+'contrasts.json');
const commentary=read(folder+'inferences.json');
const output=evidence+'U169-contrasts.json.gz';
const saved=build?null:read(output);
assert.equal(extra.prior,digest(prior));
const demos=read(evidence+'U60-mentors.json.gz');
const seeds=new Map(read(evidence+'U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
const totals={games:0,levels:0,reviews:0,addedReviews:0,touched:0,interventions:0,newVariants:0,agrees:0,contradicts:0,
  unavailable:0,repairs:0};
const records={},issues=[],summary={};
const expected=Object.keys(games).sort().filter(code=>{
  const d=teaching(code);
  return d.reviews.some((_,i)=>!d.probes.some(p=>p.review===i+1));
});
assert.deepEqual(Object.keys(extra.plans).sort(),expected);
assert.deepEqual(Object.keys(commentary).sort(),expected);
for(const code of Object.keys(games).sort()){
  const d=teaching(code),plan=extra.plans[code],old=prior.records[code],levels=games[code].levels;
  const tape=cache?loadTape(cache,code):null;
  const score=d.reviews.map(r=>({law:r.law,n:0,credit:0,contradictions:0}));
  let next;
  if(plan){
    next=input?read(join(input,code+'.json')):saved.records[code];
    assert.equal(next.code,code);
    assert.equal(next.seed,seeds.get(code));
    assert.equal(next.trace,games[code].traceSHA256);
    assert.equal(next.rows.length,plan.probes.length);
    assert(commentary[code].length>70);
    records[code]=next;
    for(const l of levels.filter(l=>!l.won&&!d.probes.some(p=>p.level===l.n&&p.control))){
      // A credited auxiliary trajectory can fill a hole, never a failed witness.
      const m=demos.find(x=>x.code===code);
      assert.equal(plan.demonstration,digest(m.steps));assert.equal(m.hash,plan.demonstration);
      const required=m.steps.filter(s=>s.level===l.n).map(s=>s.action===6?[s.point.x,s.point.y]:s.action);
      const fixed=plan.probes.filter(p=>p.level===l.n);
      assert(fixed.length&&required.length);
      for(const p of fixed)assert.deepEqual(p.control,required);
      totals.repairs++;
    }
  }
  const used=new Set(),keys=new Set(),paths=new Set(),paired=new Set(),unique=new Set();
  for(const [collection,receipts]of [[d,old],[plan,next]]){
    if(!collection)continue;
    for(const [i,p] of collection.probes.entries()){
      const r=receipts.rows[i],id=code+'/'+(i+1);
      assert(d.reviews[p.review-1]?.levels.includes(p.level),id);
      const result=checkPair(r,p,i,id);
      const key=digest([p.level,p.control,p.edits]);
      assert(!keys.has(key),id+' repeated design');keys.add(key);
      assert(!paths.has(r.changed.trajectory),id+' repeated trajectory');
      paths.add(r.changed.trajectory);
      if(tape){
        const seq=p.control??demonstrated(code,p.level,d,plan,tape);
        assert.equal(r.reference.planned,seq.length);
        const b=variant(seq,p.edits);
        const k=digest([p.level,b]);
        assert(!unique.has(k),id+' repeated sequence');unique.add(k);
      }
      if(collection===plan){
        assert(!d.probes.some(x=>x.review===p.review),id+' previous review');
        assert(p.why.length>32);
        assert.deepEqual(r.changed.offsets,r.reference.offsets);
        const corrected=plan.corrections?.filter(x=>x.level<=p.level);
        if(corrected?.length){
          assert.deepEqual(r.reference.offsets,corrected.map(({after,...x})=>x));
          assert.equal(r.reference.final,corrected.at(-1).after);
        }else assert(!r.reference.offsets);
        totals.newVariants++;
        if(result!=='agrees')issues.push(id);
        paired.add(p.review);
      }
      used.add(p.level);
      const row=score[p.review-1];
      row.n++;if(r.changed.credit)row.credit++;
      if(result==='contradicts')row.contradictions++;
      totals.interventions++;totals[result]++;
    }
  }
  for(const [i,s] of score.entries()){
    assert(s.n>0,code+' uncovered review '+(i+1));
    if(paired.has(i+1))assert(s.n>=2,code+' single intervention '+(i+1));
  }
  const remaining=levels.map(l=>l.n).filter(l=>!used.has(l));
  totals.games++;totals.reviews+=d.reviews.length;totals.addedReviews+=paired.size;
  totals.levels+=levels.length;totals.touched+=used.size;
  summary[code]={score,remaining};
}
const data={proposals:digest(extra),interpretations:digest(commentary),totals,issues,summary,records};
if(build)save(output,data);
else assert.equal(digest(data),digest(saved));
console.log(totals,issues);
