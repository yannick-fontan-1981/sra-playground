import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {execute,fixed,make,path,seed,substitute} from './criteria.mjs';
import {save} from './principles.mjs';
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import M37 from '../../docs/meta/M37.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import M42 from '../../docs/meta/M42.json' with {type:'json'};
import checkpoint from '../../docs/meta/M43-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';

// Simulate every surviving tie by putting that rule first. Use actual resets,
// never scores inferred from the public contrasts.
const lab=new CriterionLab(M42.final);
const alternatives=lab.substitute(lab.state().criteria).rankings.filter(r=>!r.rejected.length);
const substitutes=Object.fromEntries(alternatives.map(({when},i)=>['tie'+i,{...lab.state().rule,when}]));
const options=Object.fromEntries(lab.audit().options.map(o=>[
  [o.criteria.composition,...o.criteria.veto].join('-'),o.rule]));
export const totals=()=>({actions:0,correct:0,wrong:0,open:0,switched:0,lost:0});
export function add(total,trace,ref){
  for(const k of ['actions','correct','wrong','open'])total[k]+=trace.score[k];
  total.switched+=Number(trace.steps.some(s=>s.displaced));
  total.lost+=Number(ref.score.correct&&!trace.score.correct);
}
export const controls=()=>({
  direct:fixed(),initial:fixed(seed.principles),m40:fixed(M37.final),
  revised:new CriterionLab(checkpoint.criteria)
});
if(process.argv.includes('--controls')){
  const rows=[],stats={},checks=[];
  for(const [group,cases] of [['archive',M36.cases],['shifted',M39.interventions]]){
    const sums=stats[group]={};
    for(const item of cases){
      const {code,level,first,prefix}=item;
      const create=await make(item);
      const runs={};
      const row={group,code,level,first,prefix,arms:{}};
      const policies={...controls(),...Object.fromEntries(Object.entries({...options,...substitutes})
        .map(([name,rule])=>[name,substitute(rule)]))};
      for(const [name,policy] of Object.entries(policies)){
        const trace=runs[name]=execute(create,item,policy);
        assert.deepEqual(trace.start,runs.direct.start);
        assert.equal(trace.steps[0].source,runs.direct.steps[0].source);
        add(sums[name]??=totals(),trace,runs.direct);
        row.arms[name]={score:trace.score,path:path(trace)};
      }
      assert.deepEqual(path(runs.revised),path(runs.tie0));
      assert.deepEqual(path(runs.initial),path(runs.shortest));
      rows.push(row);
      if(!runs.initial.steps.some(s=>s.displaced))continue;
      for(const [name,mode,snapshot] of [
        ['direct','investigate-calibrated',seed.methods],
        ['initial','investigate-principles',seed],
        ['revised','investigate-criteria',checkpoint]]){
        const agent=controller(true,true,true,true,mode,undefined,snapshot);
        assert.deepEqual(agent.methodCheckpoint(),snapshot);
        const expected=runs[name];
        const trace=await replay(agent,item,expected.steps.length);
        assert.deepEqual(path(trace),path(expected));
        assert.deepEqual(trace.steps.map(s=>s.after),expected.steps.map(s=>s.after));
        if(trace.steps.at(-1).status==='local-response-supported'){
          const last=trace.steps.at(-1);
          assert.deepEqual(last.after,last.centre);
          assert.deepEqual(last.local.origin,trace.start);
        }
        checks.push({group,code,level,first,prefix,name,path:path(trace),
          decisions:trace.steps.filter(s=>s.offer?.principle).map(s=>s.offer.principle),
          positions:trace.steps.map(s=>s.after)});
      }
    }
    console.table(sums);
  }
  save('M44',{options,substitutes,stats,rows});
  save('M45',{checks});
  console.log('controller checks',checks.length);
}
