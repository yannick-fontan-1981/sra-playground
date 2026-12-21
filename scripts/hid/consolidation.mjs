// Reconstruct only a credited episode. Retrospective agreement and causal
// necessity are separate: the latter needs an independent intervention.
import assert from 'node:assert/strict';
import { projection, reviewTransition, trackActor, collectionQuestion, legendReview } from './geometry.mjs';
import { assessCompleteness } from '../../src/gsa/collection-condition.mjs';

function collectionReport(boards,question) {
  const members=question.marks.map(String);
  const samples=[],contacts=[];
  for (const [i,b] of boards.entries()) {
    if (!members.some(m=>b.command==='ACTION6:'+m)) continue;
    const review=legendReview(boards[0],boards.slice(i,i+3));
    if (review?.association!=='consistent') continue;
    const item=String(review.mark);
    const sample=new Map(review.samples[1].visible.map(m=>[String(m),{collected:false}]));
    sample.set(item,{collected:true});
    samples.push(sample);
    const progress=assessCompleteness(members,'collected',samples);
    contacts.push({step:b.step,item,slot:review.retained[0],progress,signal:review.gateSignal});
  }
  const closed=contacts.at(-1);
  const supported=closed?.progress.status==='complete' &&
    closed.signal==='persistent-change-at-completion' &&
    new Set(contacts.map(c=>c.slot)).size===members.length;
  return {contacts,supported,directCost:question.directCost,viaCost:question.viaCost,
    matchesProjection:question.projected?.length===boards.length &&
      boards.every((b,i)=>b.command==='ACTION6:'+question.projected[i].point.join())};
}

export function consolidate(boards, terminal) {
  const start=boards[0], last=boards.at(-1);
  assert(start && terminal.id===last.id && terminal.outcome==='credit');
  const arrivals=new Set(), steps=[];
  const opening=projection(start.frame,1);
  const locate=opening && trackActor(start.frame,opening.anchor);
  const question=collectionQuestion(start);
  const collection=question && collectionReport(boards,question);
  for (const [i,b] of boards.entries()) {
    assert(b.code===start.code && b.level===start.level && b.step===i+1);
    const plan=projection(b.frame,b.step);
    const choice=plan?.choices.find(c=>b.command==='ACTION6:'+c.site.join());
    const review=i+1<boards.length ? reviewTransition(b,boards[i+1]) : undefined;
    const origin=review && locate?.(b.frame), destination=review && locate?.(boards[i+1].frame);
    const landed=origin && destination && origin.join()!==destination.join() &&
      b.command==='ACTION6:'+destination.join();
    if (landed) arrivals.add(destination.join());
    steps.push({
      id:b.id,command:b.command,strategy:b.strategy,
      result:review ? (landed?'arrival':'unresolved') : 'credit',
      layout:review?.redistribution?.status,
      offset:landed ? destination.map((v,j)=>v-origin[j]) : undefined,
      excess:!question && choice?.cost && plan.route.path ? choice.cost-plan.route.path.length : null,
    });
  }
  const plan=projection(last.frame,last.step);
  const creditedGoal=!!plan && last.command==='ACTION6:'+plan.goal.join();
  const evidence=steps.filter(s=>s.layout==='supported').length;
  const conflicts=steps.filter(s=>s.layout==='revise').map(s=>s.id);
  const reusable=creditedGoal && arrivals.size>=2 && !conflicts.length && evidence>=2 &&
    steps.every(s=>s.result==='credit' || (s.offset &&
      s.offset.map(Math.abs).sort((a,b)=>a-b).join()===plan.offset.join()));
  return {
    from:last.id,steps,creditedGoal,distinctLandings:arrivals.size,
    corroboratedLayouts:evidence,conflicts,
    candidateDetours:steps.filter(s=>s.excess>0).map(s=>s.id),
    collection,
    transfer:reusable ? {offset:plan.offset,role:'destination',status:'candidate',
      pair:collection?.supported ? question.signature : undefined} : null,
    necessity:'untested',resourceMeaning:'not established by credit',
  };
}

export function compareTransfer(summary,current,prior) {
  if (!summary.transfer) return;
  const plan=projection(current.frame,current.step,[],summary.transfer.offset);
  const offset=summary.transfer.offset.join();
  const compatible=plan?.offset.join()===offset;
  const reused=!!(current.visit && prior && prior.offsets?.join()===offset &&
    prior.observed===summary.distinctLandings);
  return {from:summary.from,offset:summary.transfer.offset,compatible,reused,
    anchor:plan?.anchor, invitations:plan?.choices.map(c=>c.site),
    priorLandings:summary.distinctLandings,
    goalRecognized:!!(plan && prior?.goal===plan.goal.join()),
    currentCreditAssumed:false};
}
