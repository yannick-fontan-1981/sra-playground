import assert from 'node:assert/strict';
import test from 'node:test';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';
import {independence,opportunities} from '../../src/gsa/factors/glyph-probe.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {compact} from '../../scripts/unified/glyph-compact.mjs';
import {decode} from '../../scripts/unified/distill-records.mjs';
import {parse,observations} from '../../scripts/unified/glyph-forks.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function mark(points){
  const t={points},g=glyph(t);
  const [l,u]=g.origin;
  return {...t,l,u,r:l+g.scale*g.patch.a-1,b:u+g.scale*g.patch.b-1,form:g.shape,
    roles:g.slots.map(q=>q.address)};
}
test('different colours may supply repeated evidence without increasing rank',()=>{
  const a=mark([[0,0,1]]),b=mark([[0,0,2]]);
  const c=mark([[0,0,1],[1,0,2]]),d=mark([[0,0,2],[1,0,1]]);
  assert.equal(independence([a,b]).rank,1);
  assert.equal(independence([c]).rank,2);
  assert.equal(independence([c,d]).rank,1);
  assert.equal(independence([a,a,b,c,d]).rank,2);
});
test('a possible writing rhythm can order tests without teaching a segmentation',()=>{
  for(const pitch of [2,3,5])for(const axis of [0,1]){
    function word(components){
      const points=[];
      components.forEach(([tag,h],i)=>{
        for(let dx=0;dx<pitch;dx++)for(let y=0;y<h;y++){
          const x=dx+i*pitch;
          points.push(axis?[y,x,tag]:[x,y,tag]);
        }
      });
      return [mark(points)];
    }
    const low=word([[1,1],[2,1]]),high=word([[3,1],[4,3]]);
    const opening=opportunities([low,high]);
    assert.deepEqual(opening.ranks,[1,2]);
    assert.equal(opening.readings[0].pitch,pitch);
    assert.equal(opening.readings[0].axis,axis);
    assert.equal(opportunities([high,high]),undefined);
    assert.equal(opportunities([low]),undefined);
    assert.equal(opportunities([low,word([[1,1],[1,3]])]),undefined);
  }
});
test('first visible offers differ in identifiable contributions even when the marks touch',()=>{
  const a=read(observations),s=a.states[a.rows[0].before];
  const plain=parse(s);
  assert.equal(opportunities(plain.choices[0]),undefined);
  const visible=compact({frame:decode(s.visible,s.width),availableActionIds:s.menu});
  const joined=decant(scan(visible.frame),s.menu,true);
  const before=structuredClone(joined.choices);
  const x=opportunities(joined.choices[0]);
  assert.deepEqual(x.ranks,[2,3]);
  assert.deepEqual(joined.choices,before);
  assert.deepEqual(x.readings[0].options.map(t=>t.rank),plain.choices[0].map(g=>independence(g).rank));
});
