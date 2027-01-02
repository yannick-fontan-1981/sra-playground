// C only. Combine the unchanged inquiry and an account of the learned
// interpretation. No proposal may leave this unit unless both fit
// under the same cumulative limits and in this call's branch allowance.
import {session} from './service-session.mjs';
import {student} from './leased-observations.mjs';
import {school,forecast} from './consequence-classes.mjs';

function debit(cost,prior,current){
  const changed=k=>current.spent[k]-(prior?.spent[k]??0);
  const b=current.branches;
  if(current.cuts||current.calls!==(prior?.calls??0)+1||changed('tests')<b||
    !cost.assess(b,changed('edges'))||!cost.test(changed('tests')-b))
    throw Error('Cumulative query limit');
  for(const k of ['search','walks','investigations','probes']){
    if(changed(k)<0||changed(k)>cost.budget[k])throw Error('Cumulative episode limit');
    cost.budget[k]-=changed(k);
  }
}

export function practice(memory=null,settings={}){
  const learned=school(memory,settings);
  function episode(input,update=false){
    const ledger=session();
    const {bench}=input;
    let live=Array(bench.width).fill(true),old,solver,pending,closed;
    function step(feedback){
      if(closed||!!pending!==!!feedback)throw Error('Out of order');
      const observation=ledger.call(cost=>{
        let transfer,lesson;
        if(!feedback){
          const f=forecast(learned.model,bench,cost,settings);
          solver=student({...input,bench:f.bench});
          transfer={rows:f.rows,work:f.work};
        }
        const value=solver.step(feedback);
        debit(cost,old,value.cost);
        // The new model may inform the next episode. Within this
        // one, work only with the earlier, frozen prediction.
        if(feedback&&update)
          lesson=learned.revise(bench,pending.instrument,live,feedback.available,cost);
        old=value.cost;live=value.live;pending=value.proposal;
        closed=!pending;
        const s=value.trace?.selection;
        return {state:value.state,plan:value.plan,terms:value.terms,revision:value.revision,
          proposal:pending,selection:s?.selected,reason:value.reason,
          transfer,lesson,inquiry:old};
      });
      const cost=ledger.cost();
      if(cost.cuts)throw Error('Incomplete accounting');
      return {...observation,cost};
    }
    return {step};
  }
  return {episode,get memory(){return learned.model}};
}