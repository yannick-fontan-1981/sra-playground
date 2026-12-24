// Predict each alternative from the same public configuration, perform it,
// observe both the film and retained pose, then verify physical Undo.
// Interventions are separate from the autonomous budgeted trajectory.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,game,save} from './harness.mjs';
import {linkages} from '../../src/gsa/bar-readout.mjs';
import {response,wiring,matching} from '../../src/gsa/linked-rods.mjs';
import {depict,measure,projection} from '../../src/gsa/bar-images.mjs';
import {corridor} from '../../src/gsa/bar-path.mjs';

const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const h=dispatcher(g.seed),collection=[];
try{
  for(let level=1;level<=g.levels;level++){
    const open=()=>h.send({type:'load',code,level});
    let b=await open();
    const m=wiring(linkages(b.frame));
    projection(m);
    let s=m.rods;
    const trace=[],stats={total:0,restored:0,wrong:0,returns:0,jumps:0,blocked:0,credit:0};
    const plan=corridor(m,s,game.get(code).budgets[level-1]);
    const go=o=>h.send({type:'action',actionId:6,data:{x:o.x,y:o.y}});
    async function prefix(path){
      let z=await open();
      for(const k of path)z=await go(m.operations[k]);
      return z;
    }
    for(const [i,idx] of plan.steps.entries()){
      const hash=digest(b.frame),before=measure(m,b.frame),alternatives=[];
      assert.deepEqual(before,depict(m,s));
      for(const op of m.operations){
        const a=response(m,s,op),expected=depict(m,a.s);
        const terminal=matching(m,a.s);
        const z=await go(op);
        const credited=z.levelsCompleted>b.levelsCompleted;
        const actual=credited?undefined:measure(m,z.frame);
        const correct=terminal===credited&&(credited||JSON.stringify(actual)===JSON.stringify(expected));
        const reaction=!credited&&JSON.stringify(before)===JSON.stringify(actual)&&
          z.frames?.some(r=>JSON.stringify(before)!==JSON.stringify(measure(m,r)));
        const event={op:op.idx,code:[op.ink,op.sign],blocked:a.blocked,quarters:a.quarters,
          credit:credited,correct,transient:!!reaction,result:digest(z.frame),
          expected:digest(expected),observed:actual&&digest(actual)};
        if(!correct){
          stats.wrong++;
          event.forecast=expected;event.actual=actual;
        }
        if(credited)stats.credit++;
        if(a.blocked)stats.blocked++;
        if(reaction)stats.returns++;
        if(a.quarters>1)stats.jumps++;
        stats.total++;
        if(z.canUndo&&!credited){
          b=await h.send({type:'undo'});stats.restored++;
          event.restored=digest(b.frame);
        }else b=await prefix(plan.steps.slice(0,i));
        assert.equal(digest(b.frame),hash);
        alternatives.push(event);
      }
      trace.push({i,hash,idx,alternatives});
      b=await go(m.operations[idx]);
      s=response(m,s,m.operations[idx]).s;
    }
    assert.equal(b.levelsCompleted,level);
    collection.push({level,trace,stats});
    console.log(level,Object.values(stats).join('/'));
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{h.close()}
