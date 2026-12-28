import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {stateOf,chosen} from '../../src/gsa/factors/setting-pairs.mjs';
import {obligations} from '../../src/gsa/factors/scope-study.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';

const tag='U215a';
if(import.meta.main&&process.argv[2]==='--replay'){
  const settings={aliases:true,contexts:true};
  let memory;
  await replayGroup(tag,'factoredresidualtests','RSWP',async({issue,state,step,opening,branch})=>{
    if(opening&&memory)memory={...memory,live:false};
    if(!issue||typeof step.action==='string')return;
    const v=geometry(issue,state),read=(s,memory)=>ground(v.scene(s),memory,settings);
    const now=read(state,memory);
    if(now)memory=now.memory;
    const q=issue.inference;
    if(!q?.repetitions?.length)return;
    assert.deepEqual(stateOf(now),q.state);
    assert.deepEqual(chosen(now),q.commands);
    const trials=[];
    for(const probe of q.repetitions){
      for(const {n}of probe.attempts){
        const edit=v.act({d:6,p:probe.point}),cmd=v.act({d:5});
        const actions=Array(n).fill(edit).concat(cmd);
        let m=memory;
        const result=await branch(actions,(s,credit,j)=>{
          if(credit)return {credit};
          const z=read(s,m);
          if(!z)return {unreadable:true};
          m=z.memory;
          const commands=chosen(z);
          return {state:stateOf(z),active:!!commands[probe.i],changing:obligations(commands,
            q.commands.map(t=>[t]),sameEncoding).wrong};
        });
        trials.push({site:probe.i,n,...result});
      }
    }
    return {trials};
  });
}

export function repetitionEvidence(){
  const {views,ref,paid}=pairedBranches(tag);
  const summary=views.map(({row,view,active,finished,decisions})=>{
    let evaluated=0,kept=0,pending=0,discretionary=0,probes=0;
    for(const d of decisions){
      const t=d.modeling?.question,q=t?.inference??t?.regularity??t?.projection;
      if(!q?.demand)continue;
      const {held,wrong,free}=q.demand;
      assert(active);
      if(q.commands){
        if(q.effect)assert(wrong.includes(q.effect.i));
        if(q.commit)assert(!wrong.length);
        for(const a of q.untouched)assert(held.includes(a));
        probes+=q.repetitions?.length??0;
      }else{
        assert.deepEqual(obligations(q.values,q.allowed),q.demand);
        assert.deepEqual(q.wrong,wrong);
      }
      evaluated++;kept+=held.length;pending+=wrong.length;discretionary+=free.length;
    }
    return {code:row.code,view,active,finished,evaluated,kept,pending,discretionary,probes};
  });
  const visits=[];
  for(const {i,trials}of paid.cases){
    const q=ref.decisions[i].modeling.question.inference;
    for(const p of q.repetitions){
      const records=trials.filter(t=>t.site===p.i);
      assert.deepEqual(records.map(t=>t.n),[0,1,2]);
      const credit=[],forecasts=[];
      for(const {n,history}of records){
        const end=history.at(-1);
        assert(!end.effect.unreadable);
        for(const [k,t]of history.slice(0,n).entries()){
          assert.deepEqual(t.effect.state,q.state);
          assert.deepEqual(t.effect.changing,k%2?[]:[p.i]);
          assert.equal(t.effect.active,!!(k%2));
        }
        if(n===0)assert.equal(end.after,ref.row.steps[i].after);
        const retained=p.attempts[n].outcomes.filter(t=>t.mark.credit===end.credited&&
          (end.credited||sameEncoding(t.mark.state,end.effect.state)));
        credit.push(end.credited);forecasts.push(retained.map(t=>t.name));
      }
      visits.push({i,site:p.i,credit,forecasts,avoidable:p.avoidable});
    }
  }
  return {summary,costs:paid.costs,visits};
}
