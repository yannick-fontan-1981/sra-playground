import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {schedule,informativePrefix,projections} from '../../src/gsa/knowledge/common/connected-assignments.mjs';
import {transfer,reanchor} from '../../src/gsa/knowledge/common/staged-application.mjs';
import {perceive} from '../../src/gsa/knowledge/common/illustrated-parts.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {contrast,paired,relations} from '../../scripts/unified/transmission/surfaces.mjs';

const budget=(values={})=>measure({...initialEffort(),...values},{direct:true});
const g=()=>generation(budget(),'sites');
const laws=['individual','connected','compatible'];
const pair={neighbors:[[1],[0]],values:[0,1],targets:[1,0],labels:[0,1,2],active:0};

test('same colour can join a useful group, a temporary change separates a cycle',()=>{
  const closed={...pair,labels:[0,1]};
  assert.equal(schedule(closed,budget(),20).reason,'no-separable-change');
  const {plan,stats}=schedule(pair,budget(),20);
  assert.equal(stats.temporary,1);
  assert.deepEqual(plan.at(-1).expected,pair.targets);
  assert.equal(schedule({...pair,values:[1,1]},budget(),20).reason,'incompatible-union');
  const together=schedule({...pair,values:[1,1],targets:[2,2]},budget(),2);
  assert.deepEqual(together.plan.at(-1).members,[0,1]);
  assert.equal(together.stats.joined,1);
});
test('bounded composition can create and then distinguish three scopes',()=>{
  const values=[0,1,1,1],targets=[1,2,2,0],neighbors=[[1,2,3],[0],[0],[0]];
  const x={values,targets,neighbors,active:1,labels:[0,1,2]};
  const c=budget(),u=informativePrefix(x,laws,c,generation(c,'composition'));
  assert.equal(u.best.distinct,3);
  assert.deepEqual(u.best.possibility,[1,4,2]);
  const plan=schedule(x,c,10,{disjoint:true,priority:[u.best.first,u.best.second]}).plan;
  const applied=plan.filter(t=>t.apply!=null),one=applied[0],two=applied[1];
  assert.deepEqual([one.apply,two.apply],[u.best.first,u.best.second]);
  const views=projections({...x,values:one.expected},two.apply,two.selected,laws,g());
  assert.deepEqual(views.map(t=>t.affected.length),u.best.possibility);
  assert.equal(informativePrefix(x,laws,budget({investigations:0}),g()),undefined);
  assert.equal(informativePrefix(x,['individual'],budget(),g()),undefined);
});
test('every emitted connected assignment is valid under independent flooding',()=>{
  let feasible=0;
  for(let i=0;i<256;i++){
    const v=Array.from({length:8},(_,j)=>i>>j&1);
    const x={...pair,values:v.slice(0,4),targets:v.slice(4),neighbors:[[1],[0,2],[1,3],[2]]};
    const {plan}=schedule(x,budget(),20);
    if(!plan)continue;
    feasible++;
    let a=x.values.slice(),paint=x.active;
    for(const step of plan){
      if(step.select!=null)paint=step.select;
      else{
        let i=step.apply,j=i;
        while(i>0&&a[i-1]===a[i])i--;
        while(j<3&&a[j+1]===a[j])j++;
        a.fill(paint,i,j+1);
      }
      assert.deepEqual(a,step.expected);
    }
    assert.deepEqual(a,x.targets);
  }
  assert(feasible>16&&feasible<256);
});
test('an irreconcilable collision or missing budget cannot launch a plan',()=>{
  assert.equal(schedule(pair,budget({walks:0}),32).plan,undefined);
  assert.equal(schedule(pair,budget({edges:50}),32).plan,undefined);
  assert.equal(schedule(pair,budget(),1).plan,undefined);
  assert.equal(schedule({...pair,labels:[2]},budget(),30).plan,undefined);
});
test('the transferred course is neutral to names, positions and addresses',()=>{
  for(const v of [...Object.values(paired),...Object.values(contrast)])assert(admission(v));
  assert.equal(relations.length,20);
  assert.equal(JSON.stringify(relations).match(/[0-9]/),null);
  assert.equal(relations.filter(x=>!contrast.previous.lessons.some(
    y=>JSON.stringify(x)===JSON.stringify(y))).length,3);
});

function diagrams(){
  const rows=Array.from({length:49},()=>Array(53).fill(0));
  const put=(x,y,w,h,v)=>rows.slice(y,y+h).forEach(r=>r.fill(v,x,x+w));
  put(0,11,53,1,4);put(16,12,1,37,4);
  put(0,12,16,37,1);put(17,12,36,37,2);
  for(const [i,ink]of [3,7,8].entries()){
    put(4+15*i,2,9,7,i===1?11:10);put(6+15*i,4,5,3,ink);
  }
  put(4,15,7,7,7);put(6,17,2,3,1);
  put(4,25,7,10,8);put(6,27,2,2,1);put(6,31,2,2,1);
  put(21,14,14,11,9);put(23,17,3,3,2);put(29,19,2,4,2);
  put(34,30,10,14,9);put(37,34,5,3,2);
  return rows;
}
test('a changed support, axes, palette and scale can give the same inference',()=>{
  const rows=diagrams();
  const transpose=m=>m[0].map((_,i)=>m.map(r=>r[i]));
  for(const flip of [false,true])for(const rename of [x=>x,x=>15-x]){
    const grid=(flip?transpose(rows):rows).map(r=>r.map(rename));
    const s=scan(grid),u=perceive(s,[6],g());
    assert(u);
    const why={},wanted=transfer(u,g(),{},why);
    assert.deepEqual(u.queries.map(t=>[t.members.length,wanted[t.i]]).sort(),
      [[1,rename(7)],[2,rename(8)]]);
    assert.equal(u.reading,rename(7));
    assert.equal(wanted[0],rename(2));
    assert.equal(why.inference.retained.length,1);
    assert.equal(perceive(s,[1,2],g()),undefined);
    const p=u.points[u.queries[0].i];
    grid[p[1]][p[0]]=rename(3);
    assert.equal(reanchor(u,scan(grid),[6],budget()).stop,'different-setting-or-recipient');
  }
});
