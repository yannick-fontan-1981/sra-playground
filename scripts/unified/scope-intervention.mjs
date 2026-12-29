// Transfer from two perfectly correlated pairs of readings. Earlier
// data disclose every cell of the relation but do not tell which of
// the two correlated arguments in each pair the relation uses. The
// learner may pay to change a single pair. The test changes both.
// Never name a source, a variation, a truth table or a correct input
// in a query. The examiner uses them only to simulate the response.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {axes,patterns,subjects,criterion} from './variation-book.mjs';
import {investigate} from './widening-inquiry.mjs';
import {EffectScope} from '../../src/gsa/factors/effect-scope.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {cells,response} from '../../src/gsa/factors/variation-programs.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';

const tests=['first','second','otherFirst','otherSecond'];
export function contexts(mask){
  return cells.map(([a,b])=>({first:!!a,second:!!b,
    otherFirst:!!(a^(mask&1)),otherSecond:!!(b^(mask>>1&1))}));
}
const seen=contexts(0),later=contexts(3);
const options=[...contexts(1),...contexts(2)];
const crossed=later.flatMap((_,i)=>later.flatMap((_,j)=>j>i?[[i,j]]:[]));
const targets=crossed.flatMap(pair=>[false,true].map(want=>({pair,want})));
const menus=targets.map(({pair,want})=>pair.map(i=>({facts:later[i],want})));
const votes=x=>x.yes>x.no?true:x.no>x.yes?false:undefined;

export function consult(ask,mode){
  const learner=new EffectScope(tests);
  for(const facts of seen)learner.witness(facts,ask(facts),'prior');
  const initial=learner.possible.length;
  let remaining=5;
  const reserve=1,ordered=options.map(facts=>({facts,cost:1,restore:1})),used=[];
  while(mode!=='prior'&&remaining>=3){
    const probes=ordered.filter((_,i)=>!used.includes(i));
    const joint=mode==='paired'?{follow:()=>true}:undefined;
    const r=learner.advise({menus,probes,remaining,reserve,joint});
    const q=mode==='first'?probes[0]:r.best?.probe;
    if(!q)break;
    used.push(ordered.indexOf(q));
    remaining-=q.cost+q.restore;
    learner.witness(q.facts,ask(q.facts),used.at(-1));
  }
  const readings=later.map(facts=>learner.forecast(facts));
  return {initial,used,paid:5-remaining,remaining:learner.possible.length,
    predicted:readings.map(votes),certain:readings.map(t=>t.value!==undefined)};
}
function truth(bits,mask,t){
  const a=mask&1?t.otherFirst:t.first;
  const b=mask&2?t.otherSecond:t.second;
  return !!response(bits,a,b);
}
const results=()=>({attempts:0,paid:0,identified:0,conflict:0,exact:0,wrong:0,unknown:0,
  certain:0,eligible:0,chosen:0,correct:0,failed:0,abstained:0});
const cached=new Map();
function score(bits,mask,mode,extra=false){
  const key=JSON.stringify([bits,mask,mode,extra]);
  if(cached.has(key))return cached.get(key);
  const ask=t=>truth(bits,mask,t);
  const report=consult(ask,mode);
  const actual=later.map(t=>ask(t)!==extra);
  const stats=results();
  stats.attempts++;stats.paid=report.paid;
  stats.identified+=+(report.remaining===1);stats.conflict+=+!report.remaining;
  for(const [i,v]of report.predicted.entries()){
    stats.certain+=+report.certain[i];
    if(v==null)stats.unknown++;else if(v===actual[i])stats.exact++;else stats.wrong++;
  }
  const picks=[];
  for(const {pair,want}of targets){
    const answer=pair.map(i=>actual[i]);
    if(answer[0]===answer[1])continue;
    stats.eligible++;
    const proposed=pair.map(i=>report.predicted[i]);
    if(proposed.some(t=>t==null)||proposed[0]===proposed[1]){stats.abstained++;continue}
    const choice=proposed.indexOf(want);
    assert(choice>=0);stats.chosen++;
    const correct=answer[choice]===want;
    if(correct)stats.correct++;else stats.failed++;
    picks.push({proposed,want,choice,correct});
  }
  const entry={stats,picks,report};cached.set(key,entry);return entry;
}
const add=(a,b)=>{for(const k of Object.keys(a))a[k]+=b[k]};
export function applyDecision(t,answers,pick,seed){
  // Target is the desired outcome. Options contain only forecasts,
  // never the actual answer for either untried intervention.
  const {want,proposed}=pick;
  return investigate(t.contract.method,proposed.map(x=>answers[+x]),
    answers[+!want],answers[+want],seed);
}
export function evaluate(policy='active'){
  assert(['active','paired'].includes(policy));
  const list=patterns(),roster=subjects().filter(t=>t.initial);
  assert.equal(roster.length,207);assert.equal(list.length,1400);
  const programs=roster.map(t=>{
    const answers=t.samples.map(s=>derive(t.contract.formula,s.values,s.law));
    assert.deepEqual(answers,t.expected);assert(!sameEncoding(...answers));
    return {t,answers,bindings:0,calls:0,correct:0};
  });
  const totals={},arms=['prior','first',policy,'outside'];
  const trials=[],pairs=new Set();
  for(const axis of axes){
    const row=totals[axis]=Object.fromEntries(arms.map(k=>[k,results()]));
    for(const p of list.filter(q=>q.key===axis)){
      const plans=[];
      for(let mask=0;mask<4;mask++){
        for(const arm of arms){
          const r=score(p.bits,mask,arm==='outside'?policy:arm,arm==='outside');
          add(row[arm],r.stats);
          if(arm===policy)plans.push(r);
        }
      }
      pairs.add(p.bits);
      // Every binding runs an actual forecast of each output, followed
      // by its own method on one independently scheduled menu. The four
      // role assignments above are shared, not repeated per contract.
      const binding={id:p.id,criterion:digest(criterion(p)),traces:plans.map(t=>t.report)};
      for(const [i,q]of programs.entries()){
        const {t,answers}=q;
        const plan=plans[(i+trials.length)%plans.length];
        q.bindings++;
        if(!plan.picks.length)continue;
        const pick=plan.picks[(i+trials.length)%plan.picks.length];
        const selected=applyDecision(t,answers,pick,(i+trials.length)%2);
        q.calls++;
        assert.equal(selected,pick.choice);
        q.correct+=+pick.correct;
      }
      trials.push(binding);
    }
  }
  const summary=Object.fromEntries(arms.map(k=>[k,results()]));
  for(const x of Object.values(totals))for(const k of arms)add(summary[k],x[k]);
  return {scope:'Constructed symbolic task. Two true arguments among two indistinguishable pairs. Four observations where both pairs coincide. Up to two single-pair interventions, one paid restoration each. Four held-out contexts break both correlations. Count model results on all, decisions where exactly one option yields the desired output. Outside changes the response only when BOTH pairs differ, invisible on the allowed probes. Methods use one scheduled operative decision per binding and two cached symbolic effects. No new native evidence or independent semantic implementation per text label.',
    ideas:list.length,laws:pairs.size,signatures:pairs.size*4,bindings:programs.reduce((n,p)=>n+p.bindings,0),
    calls:programs.reduce((n,p)=>n+p.calls,0),correct:programs.reduce((n,p)=>n+p.correct,0),
    source:digest(list),traces:digest(trials),totals,summary,
    programs:programs.map(({t,answers,...p})=>({id:t.id,...t.contract,proof:digest(answers),...p}))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=evaluate(process.argv[3]);save(process.argv[2],report);
  console.log(report.bindings,report.calls,report.correct,report.signatures);
  console.log(JSON.stringify(report.summary));
}
