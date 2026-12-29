import test from 'node:test';
import assert from 'node:assert/strict';
import {associateSites,leaders,rankSites,drawingCues,visibleRate} from '../../src/gsa/factors/site-hypotheses.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {cues} from '../../src/gsa/factors/facets.mjs';

test('marginal tie resolution is independent of the record order and retains every best pair',()=>{
  let state=113;
  const number=()=>((state=state*16807%2147483647)%7+1)/10;
  for(let n=1;n<=20;n++)for(let step=0;step<25;step++){
    const cases=Array.from({length:n},(_,ordinal)=>({item:{ordinal},actor:{value:number()},finish:{value:number()}}));
    const brute=cases.flatMap(actor=>cases.filter(z=>z!==actor).map(finish=>({actor,finish,
      score:actor.actor.value*finish.finish.value})));
    const max=Math.max(-Infinity,...brute.map(t=>t.score)),sol=brute.filter(t=>t.score===max);
    for(const pool of [cases,cases.slice().reverse()]){
      const r=associateSites(pool);
      assert.equal(r.score,max);assert.equal(r.size,sol.length);
      assert.equal(!!r.match,sol.length===1);
      for(const {actor,finish}of sol){
        assert(r.groups.some(t=>t.actor===actor&&t.others.includes(finish)));
        if(r.match){assert.equal(r.match.actor,actor);assert.equal(r.match.finish,finish)}
      }
    }
  }
});
test('masking a decision about the drawing preserves the last unconditional estimate',()=>{
  const tree={belief:.5,test:'solitary',then:{belief:.7,test:'tip',then:{belief:.9},else:{belief:.4}},else:{belief:.2}};
  const item={mask:(1<<cues.indexOf('tip'))|(1<<cues.indexOf('solitary'))};
  const proof=[];
  assert.equal(visibleRate(tree,item),.9);
  assert.equal(visibleRate(tree,item,drawingCues,proof),.7);
  assert.deepEqual(proof,['solitary']);
  assert.equal(visibleRate(tree,{mask:0},drawingCues),.2);
  assert.throws(()=>visibleRate({...tree,test:'contextId'},item,drawingCues));
});
test('without testimony the colours and order of two unfamiliar marks cannot pick a role',()=>{
  for(const [x,y]of [[1,3],[7,9]]){
    const rows=Array.from({length:15},()=>Array(15).fill(0));
    rows[4][4]=x;rows[10][10]=y;
    const m=tiles(scan(rows),3,[0,0]),items=rankSites(m);
    assert.equal(items.length,2);
    assert.equal(leaders(items,'actor').margin,0);
    assert.equal(associateSites(items).size,2);
    assert(!associateSites(items).match);
    assert.equal(leaders(items,'finish',items[1].item).top[0],items[0]);
  }
});
