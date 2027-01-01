// All pixel inputs come from the examiner. Only the returned command
// changes the world. Counterfactual explanations remain outside its API.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {display,execute} from './redistribution-world.mjs';

export const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const d=(...domain)=>({terms:{domain,fixed:domain.length===1}});
export const arms={
  model:{},point:d('point'),continuous:d('continuous'),personal:d('personal'),
  replaceable:d('point','continuous'),gapOrSame:d('point','personal'),
  unbroken:d('continuous','personal'),tied:{terms:{tied:true}},
  static:{terms:{fixed:true}},withdraw:{withdraw:['reasoning.deduction.contrapose']},
  single:{terms:{independent:true}},simple:{policy:'first'},information:{policy:'information'},
  direct:{direct:true},recompute:{terms:{recompute:true}},
  permuted:{repeat:true,reverseSensors:true,reverseOptions:true,invert:true}
};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cpu=t=>{const {user,system}=process.cpuUsage(t);return user+system};
export function trial(make,parameters,world,skin,rule,more=false){
  let elapsed=0,micros=0;
  const time=fn=>{
    const tick=performance.now(),c=process.cpuUsage();
    const result=fn();micros+=cpu(c);elapsed+=performance.now()-tick;
    return result;
  };
  const pilot=time(()=>make(structuredClone(parameters)));
  let state=world.start,won=false;
  const menu=[6],log=[],full=[];
  let stop='horizon';
  for(let remaining=world.limit;remaining;remaining--){
    const before=elapsed,cpuBefore=micros;
    const {frame}=display(world,skin,state);
    const choice=time(()=>pilot.consider({frame,menu,remaining}));
    const proof=choice?.proof??pilot.trace().proof;
    const entry={sensed:proof.forecasts.some(v=>v.change==='redistribution')||
        proof.requests.some(t=>t.test==='intermediate-service'),needs:proof.requests.length,
      offers:proof.plans,cached:proof.attempts.find(t=>t.reused!=null)?.reused??0};
    let cost=proof.cost;
    if(!choice){
      stop=proof.lack??'abstention';
      entry.abstain=stop;
    }else{
      const {command}=choice;
      const receipt=time(()=>pilot.commit({command}));
      assert(receipt.aligned&&equal(receipt.forecasts,proof.forecasts));
      const {op,next,credit,blocked}=execute(world,skin,rule,state,command);
      Object.assign(entry,{op,blocked,command:command.p});
      const view=receipt.forecasts.find(v=>v.change==='redistribution');
      if(view){
        const hypotheses=view.possibilities;
        entry.beliefs=hypotheses.map(t=>t.terms.join('/'));
        entry.moves=hypotheses.map(t=>+!equal(t.values,view.from));
        entry.guards=world.locks.map(i=>state[i]===next[i]?0:!next[i]?-1:!state[i]?1:2);
        const actual=hypotheses.find(t=>equal(t.terms,rule));
        if(actual)assert.deepEqual(actual.values,next.map(i=>skin.colors[i]));
      }
      const response=credit?{credit}:{credit,frame:display(world,skin,next).frame,menu};
      const review=time(()=>pilot.receive(response));
      const test=review.reads.find(t=>t.relation==='match');
      if(test){
        entry.status=test.status;
        if(test.stop)entry.stop=test.stop;
        if(test.eliminated?.length)entry.excluded=test.eliminated;
        assert(!test.eliminated?.includes(rule.join('/')));
        if(credit)assert(!test.reading&&!test.eliminated);
      }
      cost=review.cost;
      state=next;
      if(credit){won=true;stop='credit'}
    }
    assert(cost.branches<=32&&Object.values(cost.left).every(v=>v>=0));
    entry.ms=+(elapsed-before).toFixed(4);
    entry.cpu=micros-cpuBefore;
    entry.branches=cost.branches;entry.spent=cost.spent;entry.cuts=cost.cuts;
    entry.used=[...new Set(cost.calls.flatMap(t=>t.used??[]))].sort();
    if(more)full.push(pilot.trace());
    log.push(entry);
    if(won||!choice)break;
  }
  return {won,log,stop,cpu:micros,ms:+elapsed.toFixed(4),...more&&{full}};
}

export function replay(result,world,skin,rule){
  let state=world.start,closed=false;
  for(const row of result.log){
    assert(!closed);
    if(row.abstain){assert.equal(row.abstain,result.stop);continue}
    const {op,next,credit,blocked}=execute(world,skin,rule,state,{d:6,p:row.command});
    assert.equal(op,row.op);assert.equal(blocked,row.blocked);
    if(row.beliefs?.includes(rule.join('/')))
      assert.equal(row.moves[row.beliefs.indexOf(rule.join('/'))],Number(!blocked));
    state=next;closed=credit;
  }
  assert.equal(result.won,closed);
  assert(result.log.length<=world.limit);
  return true;
}
export const logical=r=>({won:r.won,stop:r.stop,log:r.log.map(({ms,cpu,...t})=>t)});
