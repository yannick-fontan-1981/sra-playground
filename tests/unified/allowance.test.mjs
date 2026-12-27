import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {meters} from '../../src/gsa/factors/glyphs.mjs';
import {Allowance,strips,readStrip,clocks,consumed,learnClocks,anticipate}
  from '../../src/gsa/factors/allowance.mjs';

function gauge(p,{length=17,width=1,thickness=2,gap=0,vertical=false,inverse=false,paint=7}={}){
  const a=4+length*(width+gap),n=Array.from({length:a},()=>Array(a).fill(0));
  for(let i=0;i<length;i++)for(let j=0;j<thickness;j++)for(let k=0;k<width;k++){
    const x=2+(width+gap)*(inverse?length-i-1:i)+k,y=1+j;
    n[vertical?x:y][vertical?y:x]=i<p?3:paint;
  }
  return scan(n);
}
test('read the changing end, require the whole cross-section and a contiguous prefix',()=>{
  for(const inverse of [false,true])for(const vertical of [false,true])for(const paint of [5,9]){
    const v=i=>gauge(i,{vertical,inverse,paint});
    const [g]=strips(v(0),v(2));
    assert.equal(g.unit,2);
    assert.equal(readStrip(g,v(0)),0);
    assert.equal(readStrip(g,v(5)),5);
    assert.equal(readStrip(g,v(17)),17);
    const a=v(1),b=v(6);
    a.rows[g.first[1]][g.first[0]]=paint;
    assert.equal(readStrip(g,a),undefined);
    const x=g.first[0]+g.d[0],y=g.first[1]+g.d[1];
    b.rows[y][x]=b.rows[y+g.across[1]][x+g.across[0]]=paint;
    assert.equal(readStrip(g,b),undefined);
  }
});
test('dotted and rectangular scales are measured in whole marks, not spaces or pixels',()=>{
  for(const width of [1,2])for(const inverse of [true,false]){
    const v=i=>gauge(i,{length:8,width,gap:2,inverse,vertical:true,thickness:width});
    const [g]=strips(v(0),v(1));
    assert.equal(g.segmented,true);assert.equal(g.length,8);
    assert.equal(readStrip(g,v(4)),4);
    if(width===1)assert.equal(meters(v(0)).length,0);
    assert.deepEqual(strips(v(0),v(1),[[0,0,60,60]]),[]);
  }
});
test('separate quantised opportunities survive plateaux and a later return to full',()=>{
  const agent=new Allowance();
  const values=[0,2,4,7,9,12,14,0,2,4];
  for(const [i,v]of values.entries()){
    if(!i)continue;
    const [result]=agent.observe(gauge(values[i-1]),gauge(v));
    assert(agent.best.models.some(t=>t.duration===7&&t.mode==='late'));
    if(i===3)assert(agent.best.models.length<clocks(17,1,2).length);
    if(i===6)assert.equal(agent.forecast().remaining,1);
    if(i===7){
      assert.equal(result.event,'restored');assert.equal(result.hit,false);
      assert.equal(agent.forecast().amount,2);
    }
  }
  assert.equal(agent.best.restored,1);
  assert.equal(agent.best.ticks,2);
  agent.clear();
  for(const i of [1,2,3])agent.observe(gauge(0),gauge(i===3?1:0));
  assert.equal(agent.best.ticks,3);
  assert(agent.best.models.every(t=>!consumed(t,2)&&consumed(t,3)===1));
});
test('non-uniform consumption defeats a constant clock without rewriting its prior forecast',()=>{
  const a=new Allowance();
  a.observe(gauge(0),gauge(1));
  const p=a.forecast();
  assert.equal(p.amount,2);
  const [event]=a.observe(gauge(1),gauge(9));
  assert.deepEqual(event.predicted,p);
  assert.equal(event.event,'rejected');
  assert.equal(a.forecast(),undefined);
  a.observe(gauge(9),undefined);
  assert.equal(a.elapsed,0);
});
test('unambiguous evidence overrides learned encoding frequencies, and donor traces omit positions',()=>{
  const a=new Allowance();a.observe(gauge(0),gauge(2));
  const models=a.best.models.filter(t=>t.mode==='late');
  const prior=learnClocks([{...a.best,hits:5,models}]);
  assert.deepEqual(prior,{gauge:{'fast/late':1}});
  assert.deepEqual(learnClocks([{...a.best,hits:2,models}]),{});
  const t={...a.best,models:[models[0]]};
  assert.equal(anticipate(t,1,prior).amount,anticipate(t).amount);
  assert.equal(anticipate(t,100,prior).due,1);
});
test('a full strip followed by a new start does not preserve old duration evidence',()=>{
  const a=new Allowance(),v=i=>gauge(i,{length:4});
  for(let i=0;i<4;i++)a.observe(v(i),v(i+1));
  assert.equal(a.forecast(),undefined);
  a.clear();assert.deepEqual(a.active,[]);
});
