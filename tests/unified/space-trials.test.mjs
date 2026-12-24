import assert from 'node:assert/strict';
import test from 'node:test';
import { design,universe,variants,transit,landscapes,shortest } from '../../scripts/unified/space-trials.mjs';

test('one public opening per geometry and no direct link between the two components',()=>{
  const dev=landscapes('development',6);
  const other=landscapes('geometry-unit-test',5,dev);
  for(const t of other){
    const {w}=t;
    assert(!dev.some(d=>t.shape===d.shape||t.layout===d.layout));
    assert.deepEqual(design(t.seed),{seed:t.seed,w:t.w,layout:t.layout,depths:t.depths});
    for(const [i,law]of variants.entries()){
      const snapshot=universe(w,law).send({type:'load'});
      assert.deepEqual(snapshot,universe(w,variants[0]).send({type:'load'}));
      assert.equal(snapshot.frame.length,64);
      assert(snapshot.frame.every(r=>r.length===64));
      assert.equal(shortest(w,law),t.depths[i]);
      const split={...w,gates:w.gates.slice(0,-1)};
      assert.equal(shortest(split,law),undefined);
      const {links}=transit(w,law);
      for(const [z,row]of links.entries())for(const [p,g]of row){
        assert(w.rooms[z].includes(p)&&w.rooms[g.zone].includes(g.p));
        assert.equal(links[g.zone].get(g.p).p,p);
        assert.equal(links[g.zone].get(g.p).zone,z);
      }
    }
  }
});

test('the gate can change the context and translate without exposing its law',()=>{
  const {w}=design('public-only');
  const p=w.gates[0][0];
  const shift=[0,-16,16,-1,1][w.forward];
  const previous=[0,p-shift];
  assert.deepEqual(transit(w,'aligned').step(previous,w.forward),[1,p]);
  assert.deepEqual(transit(w,'shifted').step(previous,w.forward),[1,p+w.offset]);
  const back=[0,2,1,4,3][w.forward];
  assert.deepEqual(transit(w,'both').step([1,p+w.offset],back),[0,p]);
});
