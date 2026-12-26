import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {Quantity,externalScale} from '../../src/gsa/factors/quantity.mjs';

test('a scale must be disjoint including the full sampled shape, and can be contradicted',()=>{
  const counter=new Quantity();
  function image(n){
    return {w:8,h:6,rows:Array.from({length:6},(_,y)=>Array.from({length:8},(_,x)=>x>=2&&x<=3&&y<n?9:1))};
  }
  for(let n=6;n>3;n--)counter.observe({old:image(n),next:image(n-1),
    edits:{indices:[[2,n-1],[3,n-1]]},command:{d:2}},n);
  assert.equal(externalScale(counter,image(3),[[3,0,4,1]]),undefined);
  const frozen=externalScale(counter,image(3),[[0,0,1,5]]);
  assert.equal(frozen.remaining,3);
  counter.clear();
  assert.equal(frozen.read(image(2)),2);
  assert.equal(frozen.read(image(4)),4);
  const broken=image(1);broken.rows[3][2]=9;
  assert.equal(frozen.read(broken),undefined);
});

test('a fixed reference separates correction and damage, including the saturated case',()=>{
  const x=read(evidence+'U148k-relations.json.gz');
  assert.equal(x.proof,digest(x.tests));
  let full=0,opposite=0;
  for(const t of x.tests){
    const sheet=read('docs/unified/distillation/graduates/'+t.code+'.json');
    assert.equal(sheet.source,t.source);
    for(const {design:d,control:c,level:l} of t.levels){
      assert(d.full.first);
      const active=t.rows.filter(z=>z.level===l);
      assert.equal(d.evidence.length,active.length);
      for(const [i,u] of active.entries()){
        const a=u.primary;
        assert.equal(a.prior,active.length-i);
        assert(a.bad);
        if(!a.credit){
          assert.deepEqual(a.changed,[a.j]);assert.equal(a.to,a.target);
          if(u.counter)assert.equal(u.counter.after,a.residual);
        }else assert(a.closes);
        if(u.counter)assert.equal(u.counter.remaining,a.prior);
      }
      const [fix,damage,one,other]=c.trials;
      assert(fix.restored&&damage.restored);
      assert.equal(one.signature,other.signature);
      assert.equal(fix.rows[0].residual+1,d.evidence.length);
      const r=damage.rows[0];
      assert(!r.bad&&r.residual===r.prior+1);
      if(r.other){
        opposite++;
        assert.deepEqual(r.signs,fix.rows[0].signs.map(p=>p.split(',').reverse().join()));
      }else full++;
    }
  }
  assert.equal(full,1);assert.equal(opposite,11);
  const symmetry=x.tests.find(t=>t.code==='SYME').levels;
  assert(symmetry.slice(0,3).every(t=>!t.design.noMask.first));
  assert(symmetry.slice(3).every(t=>!t.design.noClosure.first));
  assert(x.tests.find(t=>t.code==='DNOI').levels.every(t=>!t.design.noPeriod.first));
});
