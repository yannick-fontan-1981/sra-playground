// Reconstruct only a credited episode. Retrospective agreement and causal
// necessity are separate: the latter needs an independent intervention.
import assert from 'node:assert/strict';
import { projection, reviewTransition } from './geometry.mjs';

export function consolidate(boards, terminal) {
  const start=boards[0], last=boards.at(-1);
  assert(start && terminal.id===last.id && terminal.outcome==='credit');
  const arrivals=new Set(), steps=[];
  for (const [i,b] of boards.entries()) {
    assert(b.code===start.code && b.level===start.level && b.step===i+1);
    const plan=projection(b.frame,b.step);
    const choice=plan?.choices.find(c=>b.command==='ACTION6:'+c.site.join());
    const review=i+1<boards.length ? reviewTransition(b,boards[i+1]) : undefined;
    const landed=review?.evidence?.find(e=>e.observedOffset);
    if (landed && b.strategy==='offset') arrivals.add(landed.destination.join());
    steps.push({
      id:b.id,command:b.command,strategy:b.strategy,
      result:review ? (landed?'arrival':'unresolved') : 'credit',
      layout:review?.redistribution?.status,
      offset:landed?.observedOffset,
      excess:choice?.cost && plan.route.path ? choice.cost-plan.route.path.length : null,
    });
  }
  const plan=projection(last.frame,last.step);
  const creditedGoal=!!plan && last.command==='ACTION6:'+plan.goal.join();
  const evidence=steps.filter(s=>s.layout==='supported').length;
  const conflicts=steps.filter(s=>s.layout==='revise').map(s=>s.id);
  const reusable=creditedGoal && arrivals.size>=2 && !conflicts.length && evidence>=2 &&
    steps.every(s=>s.strategy==='offset' && (s.result==='credit' || (s.offset &&
      s.offset.map(Math.abs).sort((a,b)=>a-b).join()===plan.offset.join())));
  return {
    from:last.id,steps,creditedGoal,distinctLandings:arrivals.size,
    corroboratedLayouts:evidence,conflicts,
    candidateDetours:steps.filter(s=>s.excess>0).map(s=>s.id),
    transfer:reusable ? {offset:plan.offset,role:'destination',status:'candidate'} : null,
    necessity:'untested',resourceMeaning:'not established by credit',
  };
}

export function compareTransfer(summary,current,prior) {
  if (!summary.transfer) return;
  const plan=projection(current.frame,current.step);
  const offset=summary.transfer.offset.join();
  const compatible=plan?.offset.join()===offset;
  const reused=!!(current.visit && prior && prior.offsets?.join()===offset &&
    prior.observed===summary.distinctLandings);
  return {from:summary.from,offset:summary.transfer.offset,compatible,reused,
    priorLandings:summary.distinctLandings,
    goalRecognized:!!(plan && prior?.goal===plan.goal.join()),
    currentCreditAssumed:false};
}
