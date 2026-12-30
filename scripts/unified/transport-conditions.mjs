// Projections of an ordered distribution and of search work. The pilot
// receives only a law, a ledger, a sequence and the currently usable cost.
import assert from 'node:assert/strict';
import {match} from '../../src/gsa/exclusive-resources.ts';
import {proofTable} from '../../src/gsa/deadlock-proofs.ts';
import {probeProjection} from '../../src/gsa/projection.ts';
import {MemoryGovernor,MiB} from '../../src/gsa/transport/memory.ts';
import {resolveOptions} from '../../src/gsa/transport/options.ts';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {cells,nextControl,trialSequence} from '../../src/gsa/factors/variation-programs.mjs';
import {retain,advanceDistribution,continueDistribution} from '../../src/gsa/factors/confirmed-distribution.mjs';
import {digest} from './harness.mjs';

// Independent unit-command accounting, including focus and final approval.
// Never call transfer(), complete() or verifyContinuation() here.
function witness(spec,ledger,focus,plan,remaining){
  const initial=ledger.map(row=>[...row]),states=[initial],commands=[];
  let state=initial;
  const count=()=>state.reduce((k,row,j)=>k+row.filter(i=>spec.items[i].where.includes(j)).length,0);
  const counts=[count()];
  for(const [from,to] of plan){
    if(count()===spec.items.length||from===to||!state[from]?.length)return;
    if(focus==null)commands.push(spec.sites[from].p);
    else if(focus!==from)return;
    focus=undefined;
    commands.push(spec.sites[to].p);
    const item=state[from].at(-1),held=state[to];
    if(!spec.items[item].admissible.includes(to)||held.length>=spec.capacity[to])return;
    if(held.length&&spec.precedence[held.at(-1)].includes(item))return;
    state=state.map(row=>[...row]);
    state[from].pop();state[to].push(item);
    counts.push(count());states.push(state);
  }
  if(spec.approval)commands.push(5);
  if(commands.length>remaining||count()!==spec.items.length)return;
  const debts=[];
  for(let step=0;step<plan.length;step++){
    if(counts[step+1]>=counts[step])continue;
    const t=counts.findIndex((v,k)=>k>step+1&&v>=counts[step]);
    assert(t>step+1);
    debts.push({step,after:t-1,cost:2*(t-1-step)});
  }
  return {states,commands,debts,counts};
}

export function distributionCase({size:n,draw,shuffle}){
  const [source,exit,...parking]=shuffle(indices(n));
  const stack=shuffle(indices(n-1));
  const planned=stack.slice(1).map((item,k)=>[item,parking[k]]);
  const moves=[...planned.toReversed().map(([,p])=>[source,p]),[source,exit],...planned.map(([,p])=>[p,source])];
  const places=indices(n).map(j=>j===source?stack:[]);
  const sites=indices(n).map(k=>({p:[1+7*k,1+draw(53)]}));
  const focus=draw(2)?source:undefined,approval=!!draw(2);
  const cost=2*moves.length+Number(approval)-Number(focus!=null);
  const missing=draw(parking.length),prior=indices(n-1).map(i=>stack.slice(0,stack.indexOf(i)));
  const setup=(a,b)=>({
    capacity:indices(n).map(k=>k===source?n:k===exit?b:1),approval,sites,precedence:prior,
    items:indices(n-1).map(i=>{
      if(i===stack[0])return {where:[exit],admissible:[source,exit]};
      const k=stack.indexOf(i)-1;
      return {where:[source],admissible:k===missing&&!a?[source]:[source,parking[k]]};
    })
  });
  const outcomes=[];
  const predict=(spec,plan,price,at=focus,state=places)=>{
    const saved=retain(spec,state,at,plan);
    return continueDistribution(spec,state,at,price,true,saved);
  };
  const prices=cells.map(()=>1+draw(3)),reserve=1+draw(2),remaining=prices.reduce((s,v)=>s+v,reserve);
  const settings={prices,remaining,reserve,order:shuffle(indices(4))};
  const trial=trialSequence(input=>{
    const [a,b]=cells[input],law=setup(a,b);
    const next=predict(law,moves,cost);
    const observed=witness(law,places,focus,moves,cost);
    assert.equal(!!next,!!observed);
    outcomes[input]=Number(!!observed);
    return outcomes[input];
  },settings);
  assert.deepEqual(outcomes,[0,0,0,1]);
  assert.equal(trial.spent,remaining-reserve);
  assert.equal(trial.identified,outcomes.join(''));
  const masked=trialSequence(k=>k===3?null:outcomes[k],settings);
  assert.equal(masked.identified,null);
  assert.equal(masked.possible.length,2);
  const short=trialSequence(k=>outcomes[k],{...settings,remaining:remaining-1});
  assert.equal(short.identified,null);
  const contradiction=nextControl([...trial.record,{input:3,observed:0}],settings);
  assert(contradiction.conflict);
  const spec=setup(1,1),full=witness(spec,places,focus,moves,cost);
  const next=predict(spec,moves,cost);
  assert.deepEqual(next.path,full.commands);
  assert.deepEqual(next.continuation.recovered,full.debts.toReversed());
  for(const [plan,price] of [[moves,cost-1],[moves.slice(0,-1),cost],[moves.concat([[exit,source]]),cost+2]]){
    assert.equal(witness(spec,places,focus,plan,price),undefined);
    assert.equal(predict(spec,plan,price),undefined);
  }
  let ticket=retain(spec,places,focus,moves),left=cost;
  const run=(ticket,at,ledger)=>continueDistribution(spec,ledger,at,left,true,ticket);
  // The hidden answer can be requested again. A contradictory response
  // is not repaired by appending more confirmations of unrelated cells.
  const ask=nextControl(masked.record,settings);
  assert.equal(ask.next.input,3);
  const revised=nextControl([...masked.record,{input:3,observed:outcomes[3]}],settings);
  assert.equal(revised.identified,trial.identified);

  // Transfer the newly learned requirement to a different carrier. There
  // is still an exit but a storage unit has ceased being eligible. Arrange
  // distinct simultaneous holders before checking the ordered execution.
  const substitute=setup(0,1),before=[...places,[]],spare=parking.concat(n);
  substitute.sites=[...sites,{p:[1+7*n,1+draw(53)]}];
  substitute.capacity.push(1);
  substitute.items[planned[missing][0]].admissible.push(n);
  if(parking.length>1)substitute.items[planned[(missing+1)%parking.length][0]].admissible.push(n);
  const demand=planned.map(([id])=>spare.filter(j=>substitute.items[id].admissible.includes(j)));
  const missingOffer=match(demand.map(row=>row.filter(t=>t!==n)),n);
  assert.equal(missingOffer.size,planned.length-1);
  const assignment=match(demand,n+1);
  assert.equal(assignment.size,planned.length);
  const nextPlaces=[...assignment.slotOf];
  assert.equal(nextPlaces[missing],n);
  const replacement=[...nextPlaces.toReversed().map(p=>[source,p]),[source,exit],
    ...nextPlaces.map(p=>[p,source])];
  assert.equal(continueDistribution(substitute,before,focus,cost,true,ticket),undefined);
  assert.equal(witness(substitute,before,focus,moves,cost),undefined);
  const replacementProof=predict(substitute,replacement,cost,focus,before);
  const independent=witness(substitute,before,focus,replacement,cost);
  assert(replacementProof&&independent);
  assert.deepEqual(replacementProof.path,independent.commands);
  assert.equal(predict(substitute,replacement,cost-1,focus,before),undefined);
  const original=digest([spec,places,moves]);
  for(const [i,[from,to]] of moves.entries()){
    const before=full.states[i],after=full.states[i+1];
    if(i||focus==null){
      const first=run(ticket,undefined,before);
      assert.equal(first.phase,'select');
      assert.equal(first.path.length,left);
      assert.equal(advanceDistribution(ticket,'select',null,before),undefined);
      assert.equal(advanceDistribution(ticket,'select',true,after),undefined);
      ticket=advanceDistribution(ticket,'select',true,before);
      left--;
    }
    const q=run(ticket,from,before);
    assert.equal(q.phase,'apply');
    assert.equal(q.path.length,left);
    assert.deepEqual(q.path[0],sites[to].p);
    assert.equal(run(ticket,to,before),undefined);
    assert.equal(run(ticket,from,after),undefined);
    assert.equal(advanceDistribution(ticket,'apply',false,after),undefined);
    assert.equal(advanceDistribution(ticket,'apply',true,before),undefined);
    ticket=advanceDistribution(ticket,'apply',true,after);
    left--;
    assert.equal(!!ticket,i+1<moves.length);
  }
  assert.equal(left,Number(approval));
  assert.equal(digest([spec,places,moves]),original);
  return {input:{spec,places,moves,missing,focus,cost},forecast:digest(next),
    costs:full.debts.map(t=>t.cost),counts:full.counts,restored:full.debts.length,
    trial,masked:masked.possible,ambiguous:short.possible.length,conflict:contradiction.conflict,
    response:revised.identified,substitute:{demand,binding:nextPlaces,effect:independent.counts,price:replacementProof.path.length}};
}

export function exchangeCase({size:n,draw,shuffle}){
  const cycle=shuffle(indices(n)),first=cycle[0],goal=n;
  const graph=indices(n+1).map(()=>[]);
  for(const [i,id] of cycle.entries()){
    graph[id].push(cycle[(i+1)%n]);
    if(draw(2))graph[id].push(cycle[draw(n)]);
  }
  const changed=graph.map(t=>t.slice());
  changed[cycle[draw(n)]].push(goal);
  const rule='exclusive/'+n;
  const ask=(table,arcs=graph,limit=1,scope=rule)=>
    probeProjection(first,String,t=>t===goal,t=>arcs[t],limit,{table,rule:scope});
  const source=proofTable('exchange');
  assert.equal(ask(source,graph,n),'blocked');
  const message=source.flush().proofs;
  assert.equal(message.length,1);
  assert.equal(ask(proofTable('read')),'unknown');
  const received=()=>{
    const table=proofTable('exchange');
    table.receive(message);return table;
  };
  const peer=received();
  assert.equal(ask(peer),'blocked');
  assert.equal(ask(peer),'blocked');
  const reuse=peer.flush();
  assert.equal(reuse.accepted,1);
  assert.equal(reuse.proofs.length,0);
  assert.equal(ask(received(),graph,1,rule+'/new'),'unknown');
  const updated=received();
  assert.equal(ask(updated,changed,n+1),'open');
  const refused=updated.flush();
  assert.equal(refused.accepted,0);
  assert.equal(refused.rejected,1);

  const weights=[1+draw(n),1+draw(n)],mem=400+100*draw(6);
  const g=new MemoryGovernor(resolveOptions({mem,'elastic-mem':true,'elastic-pool-pct':10}),
    new Map([['producer',weights[0]],['consumer',weights[1]]]));
  const granted=g.grant('producer');
  const baseline=g.quota('consumer'),advance=(1+draw(15))*MiB,request=baseline+advance;
  g.checkpoint('consumer',0,request);
  const loan=g.grant('consumer');
  assert.equal(loan,request);assert.equal(g.loans,advance);
  assert.equal(g.committed,granted+loan);
  assert.equal(g.reserve(g.externalCapacity+1),false);
  assert.equal(g.reserve(g.externalCapacity),true);
  assert.equal(g.committed,g.limit);
  const firstReleased=draw(2)?'producer':'consumer',last=firstReleased==='producer'?'consumer':'producer';
  g.release(firstReleased);
  const kept=last==='consumer'?loan:granted;
  assert.equal(g.report().live[last].held,kept);
  assert.equal(g.reserve(0),true);
  g.checkpoint(last,0);
  const redistributed=g.grant(last);
  // Weighted grants are integral per unit of weight. A partial unit
  // cannot be redistributed without exceeding the fixed budget.
  const weight=weights[last==='consumer'?1:0];
  const pool=Math.trunc(g.limit/100)*70;
  assert.equal(redistributed,pool-pool%weight);
  assert(redistributed>=(last==='consumer'?baseline:granted));
  g.release(last);
  assert.equal(g.committed,0);assert.equal(g.loans,0);
  return {input:{graph,changed,first,weights,mem,advance,firstReleased},
    message,accepted:reuse.accepted,hits:reuse.hits,rejected:refused.rejected,
    granted,baseline,loan,kept,redistributed,balance:g.committed};
}
