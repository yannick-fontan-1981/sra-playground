import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
const data=k=>read(evidence+'U148'+k+'.json.gz');
test('compare the proposed region with contact and rival geometries on separate branches',()=>{
  const a=data('d-field');
  assert.equal(digest(a.rows),a.proof);
  for(const [observed,summary] of [[true,a.observed],[false,a.counterfactual]]){
    const ts=a.rows.filter(t=>(t.kind==='observed')===observed&&t.matches);
    assert.equal(ts.length,summary.compared);
    for(const [op,n] of Object.entries(summary.fits))assert.equal(ts.filter(t=>t.matches.includes(op)).length,n);
    assert.equal(ts.filter(t=>!t.matches.length&&t.reconstruction).length,summary.retrospective);
    assert(ts.some(t=>t.matches.length===1&&t.matches[0]==='enclosed'));
    assert(ts.some(t=>t.evidence===0&&t.matches.includes('enclosed')));
  }
  assert(a.observed.fits.enclosed<a.observed.compared);
  assert(a.counterfactual.supports>0);
  for(const k of ['dash','line','dash-new','line-new','point-new']){
    assert(a.variants[k].pixels>0);assert.equal(a.variants[k].credits,8);
  }
  assert.equal(a.variants.missing.read,0);
});
test('separate the original contact hypothesis from the one revised after the first errors',()=>{
  const d=data('d-profile'),e=data('e-profile'),f=data('f-profile');
  assert.equal(digest(d.rows),d.proof);
  for(const {proof,trials,summary} of [e,f]){
    const rows=trials.flatMap(t=>t.rows);
    assert.equal(digest(rows),proof);
    const signals=rows.filter(t=>t.observed);
    assert.equal(signals.length,summary.interpreted);
    assert.equal(signals.filter(t=>t.observed===t.cascade).length,summary.cascade);
    assert(signals.length<rows.length);
  }
  assert(e.trials.some(t=>t.measurements.outcome<t.measurements.expected));
  const archive=data('a-branches').cases.find(t=>t.code==='DIM6');
  const first=new Set(archive.audit.rows.flatMap(r=>r.forks.map(t=>t.result.hash)));
  const base=data('b-results').arms[0].rows;
  const clean=f.trials.flatMap(t=>{
    const source=base.find(r=>r.code===t.code);
    assert.equal(source.hash,t.source);
    const visited=new Set([source.opening,...source.steps.map(s=>s.after)]);
    assert(t.rows.every(r=>r.path.length>0&&!visited.has(r.from)));
    const old=t.code==='DIM6'?first:new Set(e.trials.find(p=>p.code===t.code).rows.map(r=>r.to));
    return t.rows.filter(r=>!old.has(r.from));
  });
  assert.equal(digest(clean),f.freshProof);
  assert.equal(clean.length,f.fresh.probes);
  const signs=clean.filter(r=>r.observed);
  assert.equal(signs.length,f.fresh.interpreted);
  assert.equal(signs.filter(r=>r.observed===r.cascade).length,f.fresh.cascade);
  assert(f.fresh.cascade>f.fresh.outcome&&f.fresh.cascade>f.fresh.expected);
});
