import assert from 'node:assert/strict';
import {experimenter,testWord} from './register-lab.mjs';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {forecastTurns} from '../../src/gsa/factors/register-contrasts.mjs';
import {agreement} from '../../src/gsa/factors/instructions.mjs';
const tag='U214h';
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredlastconditions','STCK',experimenter(async ctx=>{
    const {closing,obstruction}=ctx.q;
    if(!closing&&!obstruction)return;
    const trials=[];
    if(obstruction){
      for(const plan of [obstruction.main,obstruction.control]){
        const hook={after({after,grid,j,f}){
          const i=obstruction.i;
          assert.deepEqual(f.records[i],obstruction.program);
          if(j)return {forecastPosition:after.p[i]};
          // Recover the uniquely compatible state from public
          // observations before making a fresh next-turn forecast.
          assert(agreement(f,after,grid));
          const again=forecastTurns(f,after,1);
          return {position:after.p[i],again};
        }};
        trials.push(await testWord(ctx,plan,hook));
      }
    }
    if(closing)for(const plan of [closing.safe,closing.unsafe])trials.push(await testWord(ctx,plan));
    return {trials};
  }));
}

export function timingEvidence(){
  const {views,ref,paid}=pairedBranches(tag);
  const summary=views.map(({decisions,view,active,finished})=>{
    const q=decisions.map(d=>d.modeling.question.inference);
    const blocks=q.filter(t=>t.obstruction),tails=q.filter(t=>t.closing);
    for(const {obstruction:p}of blocks){
      assert.equal(p.main.word.filter((v,i)=>v!==p.control.word[i]).length,1);
      assert.equal(p.main.word.length,p.control.word.length);
      assert.notEqual(p.first[0],p.first[1]);assert.notEqual(p.second[0]<0,p.second[1]<0);
    }
    for(const {closing:p}of tails){
      for(const t of [p.safe,p.unsafe])assert.deepEqual(t.word.slice(0,-1),p.prior);
      assert.notEqual(p.safe.word.at(-1),p.unsafe.word.at(-1));
    }
    return {view,active,finished,blocks:blocks.length,tails:tails.length};
  });
  const credit=[],replies=[];
  for(const {i,trials}of paid.cases){
    const q=ref.decisions[i].modeling.question.inference;
    const history=trials.map(t=>t.history.filter(r=>!r.effect.edit));
    if(q.closing){
      const [safe,unsafe]=history.slice(-2).map(t=>t.at(-1));
      assert(safe.credited&&!unsafe.credited&&unsafe.effect.dead);
      credit.push({i,common:q.closing.prior.length,accepted:safe.effect.match,rejected:unsafe.effect.match});
    }
    if(q.obstruction){
      const {first,second}=q.obstruction;
      const observed=[];
      for(const [j,[a,b]]of history.slice(0,2).entries()){
        if(!j){
          assert.equal(a.after,ref.row.steps[i].after);assert.equal(b.after,ref.row.steps[i+1].after);
        }
        assert.equal(first[j],a.effect.position);
        assert.equal(second[j],b.effect.forecastPosition);
        assert.deepEqual(a.effect.again,{path:[[b.effect.match]],truncated:false});
        observed.push({position:a.effect.position,credited:b.credited});
      }
      replies.push({i,observed});
    }
  }
  return {views:summary,costs:paid.costs,credit,replies};
}
