// Independently interrupt and reverse each visible actuator. Compare the
// two orders for every pair. The simulator commits positions before the
// action, and the reader uses the new positions, not the formal equations.
import assert from 'node:assert/strict';
import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {chambers,positions,remeasure,matches} from '../../src/gsa/chamber-grid.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    const entry=await load(),m=chambers(entry.frame);
    const trials=[];
    async function test(seq){
      let raw=await load(),v=remeasure(m,raw.frame);
      const poses=[];
      for(const i of seq){
        const {x,y}=m.controls[i];
        const changes=v.signs.map((s,k)=>i===k?-s:s),forecast=positions(m,changes);
        const won=matches(m,forecast);
        raw=await host.send({type:'action',actionId:6,data:{x,y}});
        assert.equal(raw.levelsCompleted>entry.levelsCompleted,won);
        assert(!won,'Short intervention reached a terminal, use a shorter pair');
        v=remeasure(m,raw.frame);
        assert.deepEqual(v.signs,changes);
        assert.deepEqual(v.pose,forecast);
        poses.push({i,pose:forecast,frame:digest(raw.frame)});
      }
      trials.push(poses);
      return v;
    }
    const baseline=remeasure(m,entry.frame);
    for(const {id:a} of m.controls){
      assert.deepEqual(await test([a,a]),baseline);
      for(let b=0;b<a;b++)assert.deepEqual(await test([a,b]),await test([b,a]));
    }
    let feasible=0,best=Infinity;
    for(let z=0;z<2**m.controls.length;z++){
      const settings=m.signs.map((s,i)=>z&(1<<i)?-s:s);
      if(matches(m,positions(m,settings))){
        feasible++;
        best=Math.min(best,settings.filter((v,i)=>v!==m.signs[i]).length);
      }
    }
    const count=m.controls.length;
    console.log(level,count,trials.length,feasible,best);
    collection.push({level,count,feasible,best,initial:digest(entry.frame),trials});
  }
}finally{host.close()}
if(file)save(file,{code,autonomous:false,collection});
