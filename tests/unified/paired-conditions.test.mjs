import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {pairedConditions,differences,separations} from '../../src/gsa/factors/paired-conditions.mjs';
import {contrasts,applyContrast} from '../../src/gsa/factors/separate-settings.mjs';

function scene(extra,map=[0,1,2,3],x=3){
  const v=Array.from({length:8},()=>Array(12).fill(map[0]));
  v[3][x]=map[1];v[3][8]=map[2];v[4][8]=map[2];if(extra)v[5][8]=map[3];
  const s=scan(v);
  return [s,s.label([x,3])];
}
test('symmetric descriptions change side with the inputs and survive a colour renaming',()=>{
  const [a,t]=scene(false),[b,u]=scene(true);
  const info=pairedConditions(a,b,t,4);
  assert.deepEqual(differences(a,b),[[8,5]]);
  assert(Object.keys(info).length>1);
  assert.deepEqual(pairedConditions(b,a,u,4),Object.fromEntries(Object.entries(info).map(([k,v])=>[k,-v])));
  const palette=[2,3,1,0],[c,v]=scene(false,palette),[d]=scene(true,palette);
  assert.deepEqual(pairedConditions(c,d,v,4),info);
  assert.deepEqual(pairedConditions(a,a,t,4),{});
  assert.equal(pairedConditions(a,b,t,6),undefined);
  assert.equal(pairedConditions(a,scene(true,undefined,4)[0],t,4),undefined);
  assert.equal(differences(a,{w:42,h:20}),undefined);
  assert.throws(()=>separations({a:{n:1}},{a:{}}));
});
const sample=(fields,positive=true)=>({fields,positive});
test('one highly repeated context cannot overturn several independent sources',()=>{
  const yes=sample({x:1}),no=sample({x:1},false);
  const tree=contrasts([[yes],[yes],Array(20).fill(no),[sample({})]]);
  assert.equal(tree.unresolved,1);assert.equal(tree.covering,1);
  assert.equal(tree.ordered[0].origins,3);
  assert.equal(applyContrast(tree,{x:1}).answer,1);
  assert.equal(applyContrast(tree,{x:-1}).answer,-1);
  assert.equal(applyContrast(tree,{}).answer,0);
  assert.equal(applyContrast(contrasts([[yes],[no]]),{x:1}).answer,0);
  assert.throws(()=>contrasts([[sample({x:0})]]));
  assert.throws(()=>contrasts([[{fields:{}}]]));
  assert.throws(()=>applyContrast(tree,{x:2}));
});
test('cover, orientation and a restricted vocabulary have separate objectives',()=>{
  const sequences=[[sample({'x/a':1,'y/b':1})],[sample({'x/a':1},false)]];
  const tree=contrasts(sequences),direct=contrasts(sequences,{method:'orient'});
  assert.equal(tree.ordered[0].key,'x/a');assert.equal(tree.ordered[0].sign,0);
  assert.equal(direct.ordered[0].key,'y/b');
  assert.equal(applyContrast(direct,{'x/a':1},1).answer,0);
  assert.equal(applyContrast(direct,{'x/a':1},2).answer,-1);
  assert.equal(contrasts(sequences,{group:'y'}).unresolved,1);
  assert.throws(()=>contrasts(sequences,{method:'invalid'}));
});
