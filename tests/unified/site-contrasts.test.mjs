import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {describeSites,siteTerms} from '../../src/gsa/factors/site-descriptions.mjs';
import {checkRoles,channels,fitRoles,rankMasks,siteRoles} from '../../src/gsa/factors/site-contrasts.mjs';

const turn=rows=>rows[0].map((_,j)=>rows.map(row=>row[j]).reverse());
const mirror=rows=>rows.map(row=>row.slice().reverse());
const marks=(rows,d)=>describeSites(tiles(scan(rows),d,[0,0]));
test('central, support and neighbour predicates commute with all eight views and renamed inks',()=>{
  for(const terms of Object.values(siteTerms)){
    assert.equal(new Set(terms).size,terms.length);assert(terms.length<=30);
  }
  let seed=78071;
  for(const d of [2,3,4,5,6]){
    let rows=Array.from({length:6*d},(_,y)=>Array.from({length:7*d},(_,x)=>
      ((y/d|0)+(x/d|0))%3===0?0:(seed=seed*48271%2147483647)%6));
    const original=marks(rows,d).map(t=>({x:t.item.p[0],y:t.item.p[1],values:channels.map(k=>t[k])}));
    assert(original.length>=10);
    for(let i=0;i<4;i++){
      const renamed=rows.map(row=>row.map(x=>[3,4,2,1,6,0][x]));
      const width=rows[0].length/d,height=rows.length/d;
      for(const mirrored of [false,true]){
        const now=marks(mirrored?mirror(renamed):renamed,d);
        assert.equal(now.length,original.length);
        for(const {x,y,values}of original){
          const local=now.find(t=>t.item.p[0]===(mirrored?width-x-1:x)&&t.item.p[1]===y);
          assert(local);assert.deepEqual(channels.map(k=>local[k]),values);
        }
      }
      rows=turn(rows);
      for(const p of original)[p.x,p.y]=[height-p.y-1,p.x];
    }
  }
});
const example={actor:0,finish:1,masks:[[1,1,1],[0,0,0]]};
test('one source cannot manufacture cross-world support by repeating its own evidence',()=>{
  const self=fitRoles([Array(1000).fill(example)]);
  assert.equal(self.actor.material.test,undefined);
  const fitted=checkRoles(fitRoles([[example],[example],[example]]));
  const candidates=example.masks.map(([material,structure,neighborhood],i)=>({item:i,material,structure,neighborhood}));
  const r=rankMasks(candidates,fitted);
  assert(r[0].actor.value>r[1].actor.value&&r[1].finish.value>r[0].finish.value);
  assert.equal(r[0].actor.reasons.length,3);
  assert.throws(()=>checkRoles({...fitted,code:'extra'}));
  assert.throws(()=>checkRoles({...fitted,actor:{...fitted.actor,trajectory:[]}}));
  assert.throws(()=>checkRoles({...fitted,finish:{...fitted.finish,material:{...fitted.finish.material,test:'identity'}}}));
  assert.throws(()=>rankMasks(candidates,fitted,['palette']));
});
test('an empty prior cannot split perceptually symmetric marks',()=>{
  const rows=Array.from({length:15},()=>Array(15).fill(2));
  rows[4][4]=3;rows[10][10]=8;
  const decision=siteRoles(tiles(scan(rows),3,[0,0]),fitRoles([]));
  assert.equal(decision.pair.size,2);assert.equal(decision.actor.margin,0);
});
