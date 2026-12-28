// Off-policy teaching measurements only. Classify order contrasts by
// their public consequences including differences after a common suffix.
import assert from 'node:assert/strict';
import {read,sum,digest,matchSet} from './harness.mjs';
import {ballot,archive} from './teach-interchange.mjs';
import {reference} from './teaching-sources.mjs';
import {successes} from './success-contrasts.mjs';
import {compareWords,orderEffects,contrastValues} from '../../src/gsa/factors/controlled-pairs.mjs';
import {orderEvidence} from '../../src/gsa/factors/plan-tests.mjs';

export function contrasts(caseRow,material){
  const {source:r,audit}=material;
  assert.equal(r.hash,caseRow.source);assert.equal(digest(caseRow.cases),caseRow.proof);
  const tests=ballot(r.steps);
  assert.deepEqual(caseRow.cases.map(t=>t.i),tests.map(t=>t.i));
  return tests.map(({i,mode,kind,width,commands},j)=>{
    const trial=caseRow.cases[j],{history:h=[]}=trial;
    const level=r.steps[i].level,credit=k=>audit.rows[k].after.won>=level;
    assert.equal(trial.before,audit.rows[i].before.hash);
    assert(!credit(i));
    const base=trial.before,a=r.steps[i].after,ab=r.steps[i+1].after;
    const b=h[0]?.after,ba=h[width-1]?.after;
    const status=trial.blocked?'blocked':h.length<width?
      h[0].credited?'early':'interrupted':'measured';
    const original=r.steps.slice(i+1,i+2+commands.length-width).map(t=>t.after);
    const twin=h.slice(width-1).map(t=>t.after);
    const comparison=compareWords(original,twin);
    const end=credit(i+1);
    const common=original.slice(0,comparison.matched);
    const count=common.length;
    const k=count?i+count:undefined;
    const result={code:caseRow.code,i,kind,mode,status,end,...comparison,
      planned:original.length,observed:count,
      ...count&&{endTested:credit(k),endResult:h[width+count-2].credited,
        final:common.at(-1)===twin[count-1]}};
    if(mode==='repeat')return result;
    const effects=orderEffects(base,a,b,ab,ba);
    const answers=[false,false,h[0]?.credited,end,h[1]?.credited];
    const order=orderEvidence(2,[[],[0],[1],[0,1],[1,0]].map((seq,j)=>({seq,value:answers[j]})));
    const terms=contrastValues(...answers.map(t=>t==null?undefined:[+t]));
    return {...result,effects,
      essential:end&&order.necessary.length===2,
      orderForCredit:end?order.orderMatters:null,synergy:terms[0]?.interaction??(h.length?0:null)};
  });
}

export function statistics(samples){
  const held=predicate=>samples.filter(predicate).length;
  const measurable=samples.filter(t=>t.status==='measured');
  const sumBy=predicate=>measurable.filter(predicate).length;
  const distinct=measurable.filter(t=>t.mode!=='repeat');
  const count=predicate=>distinct.filter(predicate).length;
  const delayed=t=>t.first&&t.after!=null;
  return {pairs:samples.length,games:new Set(samples.map(t=>t.code)).size,
    measured:measurable.length,early:held(t=>t.status==='early'),
    interrupted:held(t=>t.status==='interrupted'),blocked:held(t=>t.status==='blocked'),
    repeats:sumBy(t=>t.mode==='repeat'),distinct:distinct.length,
    same:count(t=>t.first),sameTested:count(t=>t.first&&t.observed>1),
    delayed:count(delayed),differentTested:count(t=>!t.first&&t.observed>1),
    returned:count(t=>t.returned!=null),
    enables:count(t=>t.effects.enables),joint:count(t=>t.effects.onlyJoint),
    cancel:count(t=>t.effects.cancel),shorter:count(t=>t.effects.skipFirst||t.effects.skipLast),
    terminal:count(t=>t.end),essential:count(t=>t.essential),
    order:count(t=>t.orderForCredit),gain:count(t=>t.synergy>0),
    either:count(t=>t.essential&&t.orderForCredit===false),
    lostRepeat:sumBy(t=>t.mode==='repeat'&&t.endTested&&!t.endResult),
    keptRepeat:sumBy(t=>t.mode==='repeat'&&t.endTested&&t.endResult)};
}
export function outcome(data=read(archive),source=reference){
  matchSet(data,successes);
  const samples=data.flatMap(t=>contrasts(t,source(t.code)));
  const results=statistics(samples);
  const costs=Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,t=>t.costs[k])]));
  const categories=Object.fromEntries(Object.entries(Object.groupBy(samples,t=>t.kind)).map(([k,t])=>[k,statistics(t)]));
  return {samples,results,categories,costs};
}
if(import.meta.main){
  const {results,categories,costs}=outcome();
  console.log(results,costs,categories['point/point']);
}
