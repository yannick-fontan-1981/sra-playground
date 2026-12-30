import test from 'node:test';
import assert from 'node:assert/strict';
import {applyForm} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from '../../../scripts/knowledge/atlas/files.mjs';
import {rectangle,examine,aggregate} from '../../../scripts/knowledge/atlas/interactions.mjs';
import {supplements} from '../../../scripts/knowledge/atlas/rectangles.mjs';

test('all partitions of four outputs keep the two single-factor controls separate',()=>{
  const cases={
    '0000':undefined,'0001':'corner','0010':'corner','0011':undefined,'0012':'gate',
    '0100':'corner','0101':undefined,'0102':'gate','0110':'parity','0111':'corner',
    '0112':'cancel','0120':'cancel','0121':'gate','0122':'gate','0123':'distinct'
  };
  for(const [code,expected] of Object.entries(cases)) {
    const c=[...code];
    for (const order of [[0,1,2,3],[0,2,1,3],[2,3,0,1],[1,0,3,2],[3,2,1,0]])
      assert.equal(rectangle(order.map(k=>'class'+c[k])),expected);
  }
});

test('coherent hand-designed rectangles in all difficult domains, plus an exclusive dependency',async()=>{
  const {forms}=await readAtlas();
  const byId=new Map(forms.map(f=>[f.id,f]));
  for(const [id,a,i,j,u,v,expected] of supplements) {
    const f=byId.get(id);
    const outputs=[a,a.with(j,v),a.with(i,u),a.with(i,u).with(j,v)].map(x=>applyForm(f,x).value);
    assert.deepEqual(outputs,expected,id);
    assert(rectangle(outputs.map(x=>JSON.stringify(x))));
  }
  const f=byId.get('mobilization.relevance.recoverable');
  for (const b of [true,false]) for(let t=0;t<12;t++) for(let d=0;d<12;d++) for(let r=0;r<12;r++) {
    const current=applyForm(f,[d,r,t,b]).value;
    const changed=applyForm(f,b?[d+1,r,t,b]:[d,r+1,t,b]).value;
    assert.equal(changed,current);
  }
});

test('every recorded local behavior can be reproduced from the two role substitutions',async()=>{
  const {forms,probes}=await readAtlas(),records=[],unresolved=[];
  for(const f of forms) {
    const r=examine(f,probes.get(f.id));
    records.push(r);
    for(const p of r.pairs)if(!p.observed.length)unresolved.push([f.id,...p.roles]);
    const index=x=>f.roles.findIndex(t=>t.role===x);
    for(const [name,w] of Object.entries(r.witnesses)) {
      const run=args=>applyForm(f,args).value;
      if(w.role) {
        assert.deepEqual([run(w.args),run(w.args.with(index(w.role),w.replacement))],w.values);
        assert.notDeepEqual(w.values[0],w.values[1]);
        continue;
      }
      const [i,j]=w.roles.map(index),a=w.args;
      if(name==='exchange') {
        assert.equal(f.roles[i].type,f.roles[j].type);
        assert.deepEqual([run(a),run(a.with(i,a[j]).with(j,a[i]))],w.values);
        assert.notDeepEqual(w.values[0],w.values[1]);
        continue;
      }
      const [u,v]=w.replacements;
      const results=[a,a.with(j,v),a.with(i,u),a.with(i,u).with(j,v)].map(run);
      assert.deepEqual(results,w.values);
      if(name==='reversal') {
        const [a,b,c,d]=results;
        assert((b-a)*(d-c)<0||(c-a)*(d-b)<0);
      } else assert.equal(rectangle(results.map(x=>JSON.stringify(x))),name);
    }
  }
  const stats=aggregate(records);
  assert.equal(stats.multiple,771);
  assert.equal(stats.withInteractionTest,stats.multiple);
  assert.equal(stats.rolePairs,1762);
  assert.equal(stats.withBoth,stats.rolePairs-1);
  assert.deepEqual(unresolved,[['mobilization.relevance.recoverable','divergence','repair']]);
});
