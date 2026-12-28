import assert from 'node:assert/strict';
import {signed,checkSigned} from './teaching-claims.mjs';
import {markedOrbits,seeArrangement,stock,opposite} from '../../src/gsa/marked-orbits.mjs';
import {sameSequence,distinct} from '../../src/gsa/factors/collections.mjs';
import {positions} from '../../src/gsa/factors/allocation.mjs';

const occupies=(m,c)=>c[0]===6?m.controls.find(t=>t.pixels.includes(c.slice(1).join())):undefined;
const rolesFor=m=>distinct([...m.field.targets.values()]).map(value=>({value}));
const grouped=(m,q)=>positions(q,rolesFor(m));
function wanted(m,sites){
  const tasks=[...m.field.targets.values()];
  return rolesFor(m).map(({value})=>sites.filter((_,i)=>tasks[i]===value).sort((a,b)=>a-b));
}
export function collections(){
  let m,values,initial,seen,targets;
  return {
    propose({law,before,local}){
      if(!local.length){
        m=markedOrbits(before.frame);
        seen=new Map();
        initial=m.values;
        targets=wanted(m,[...m.field.targets.keys()]);
      }
      values=seeArrangement(m,before.frame).values;
      const control=occupies(m,before.command);
      const other=opposite(control,m.controls);
      const plan=before.message.plan,{evidence:e,forecast:q}=plan;
      assert.equal(control.id,e.selected);
      const match=seen.get(control.id),prior=other&&seen.get(other.id);
      const tests=signed(before,law);
      const current=grouped(m,values);
      const facts={targets,current,button:control.id,mirror:other?.id,prior:prior?.trial,
        visits:match?.visits??0,opening:grouped(m,initial),known:e.known,work:e.examined,
        estimate:e.trial,remaining:e.remaining,allowance:e.calibrations,
        observations:match?.affected,comparison:e.comparison};
      tests.push({id:'inventory',expected:stock(values)});
      if(e.preimages){
        const {chain,reserves}=e.preimages;
        const stages=chain.map(t=>wanted(m,t));
        assert.deepEqual(stages[0],current);
        assert.deepEqual(stages.at(-1),targets);
        assert.equal(q.word.length,stages.length-1);
        Object.assign(facts,{stages,reserves,operators:q.word,
          upstream:stages.at(-2),protected:chain[0].filter((k,i)=>k===chain[1][i])});
        tests.push({id:'nextRoles',expected:stages[1]},{id:'closure',expected:stages.length===2});
      }else tests.push({id:'causalChange',expected:true});
      for(const a of before.alternatives){
        const control2=occupies(m,a.command);
        if(!control2||control2===control)
          tests.push({id:'contact/'+a.kind,expected:control2?'same':'none'});
      }
      return {proposals:tests,facts};
    },
    observe({after,predictions,initial:proposal}){
      const returns=checkSigned(predictions,after);
      const next=after.credit?returns.find(t=>t.id==='joint-permutation')?.actual:seeArrangement(m,after.frame)?.values;
      assert(next);
      const change=!sameSequence(values,next);
      returns.push({id:'inventory',actual:stock(next)});
      if(proposal.facts.stages)
        returns.push({id:'nextRoles',actual:grouped(m,next)},{id:'closure',actual:after.credit});
      else returns.push({id:'causalChange',actual:change});
      for(const a of after.alternatives){
        const id='contact/'+a.kind;
        if(predictions.some(v=>v.id===id))returns.push({id,actual:a.same?'same':a.idle?'none':'other'});
      }
      const affected=values.flatMap((v,i)=>v===next[i]?[]:[i]);
      const id=proposal.facts.button,old=seen.get(id);
      const memory={trial:[values,next],visits:(old?.visits??0)+1,
        affected:distinct((old?.affected??[]).concat(affected))};
      seen.set(id,memory);
      return {returns,affected,current:grouped(m,next),exposed:memory.affected};
    }
  };
}
