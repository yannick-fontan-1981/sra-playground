import assert from 'node:assert/strict';
import { compare, casesFor, attribution } from './contrasts.mjs';

const codes=['SS08','SS13'];
const modes=['reciprocal','nochain','noorder','coordinated'];
const views=['native','combined'];
const original=new Map();
const rotated=d=>Math.abs(d)===1?d*64:-Math.sign(d);
function verify(r) {
  const t=attribution(r);
  const log=r.unified.decisions;
  const bases=log.map(d=>d.exchange.inference?.basis).filter(Boolean);
  assert(bases.length);
  const basis=bases[0];
  assert.equal(basis.source,log[0].exchange.source);
  for(const b of bases)assert.deepEqual(b,basis);
  if(r.view==='native')original.set(r.code,basis);
  else {
    const start=original.get(r.code);
    assert.equal(start.by,basis.by);
    assert.deepEqual(start.axes.map(rotated),basis.axes);
  }
  const tests=[];
  for(const p of t.routes.filter(q=>q.method==='coupled-pressure')) {
    const v=log[p.n-1].exchange.inference;
    assert.equal(p.result,'credit');
    assert.equal(p.last-p.n+1,v.tests.find(x=>x.method===p.method).cost);
    for(const a of p.phases){
      const n=p.n+a.cost-1;
      assert(n<=p.last);
      const event=t.facts.find(x=>x.n===n&&x.kind==='load-delivery'&&x.agrees&&
        x.object.origin===a.origin&&x.object.receiver===a.target);
      assert(event);
      tests.push({planned:p.n,at:n,id:event.id,occupied:event.when.occupied});
    }
  }
  assert.equal(tests.length,t.facts.filter(x=>x.kind==='load-delivery').length);
  return {...t,basis,tests};
}

await compare('U43-controls',views.flatMap(v=>casesFor(codes,modes,v)),'coordinated',
  views.flatMap(v=>codes.map(c=>[c,v,modes])),verify);
