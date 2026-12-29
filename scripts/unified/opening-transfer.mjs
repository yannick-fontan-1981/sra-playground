// The game identifier stays in the outer examiner. Retain only the
// declared labels of proposed roles and public effect categories.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {deliberate} from '../../src/gsa/factors/effect-families.mjs';
import {council} from '../../src/gsa/factors/effect-council.mjs';
import {questions} from './effect-families.mjs';

export const goals=['visible','contrast','credit'];
export const policies={prior:{strategy:'none'},ordered:{strategy:'first'},
  active:{strategy:'value'},retain:{strategy:'value',order:['child','base']}};
export function encode(t,goal){
  const menu=t.tests.map(x=>x.name),read={},answers={},costs={};
  const anchor=t.tests[0]?.history[0];
  for(const {name,history:[h],rollbacks:[route]}of t.tests){
    const ok=h.effect.change!=='lost';
    read[name]=h.effect.change;
    costs[name]={route,repeat:route==='prefix'?t.i:0};
    answers[name]=goal==='credit'?h.credited:goal==='visible'?ok&&h.after!==t.base:
      ok&&h.after!==anchor.after;
  }
  return {menu,read,answers,costs};
}
export function pairs(t,goal){
  const list=t.cases.map(x=>encode(x,goal));
  return list.slice(1).map((b,i)=>({a:list[i],b}));
}
// Compare all pairs prospectively. For an anchor contrast, reconstruct
// the task using the very same anchor across source and destination.
export function parent(pair,origin,target,goal){
  const {a,b}=pair;
  if(!a.menu.some(x=>origin.includes(x))||!b.menu.some(x=>target.includes(x)))return;
  if(goal==='contrast'&&b.menu[0]!==target[0])return;
  return {survey:a.read,task:b.answers};
}
const yes=v=>v;
export function attempt(family,source,target,goal,readout,params){
  const alternatives=goal==='contrast'?target.slice(1):target;
  const targets=questions(alternatives);
  const options={probes:source.map(input=>({input,cost:1,restore:1})),targets,achieves:yes,
    remaining:5,reserve:1};
  const r=params.order?council(family,[],options,readout,params):
    deliberate(family,options,readout,params);
  return {...r,targets};
}
export function score(decision,pair){
  const {a,b}=pair;
  const s={contexts:1,offered:decision.targets.length,queried:decision.queries,distinct:decision.initial,
    empty:+(decision.initial===0),unmatched:+(decision.classes===0),possible:0,eligible:0,
    right:0,wrong:0,tie:0,balance:0,undo:0,reset:0,prefix:0,replay:0};
  for(const x of decision.record){
    const {route,repeat}=a.costs[x.input];
    s[route]++;s.replay+=repeat;
  }
  for(const [i,keys]of decision.targets.entries()){
    const expected=keys.map(k=>b.answers[k]);
    assert(expected.every(x=>typeof x==='boolean'));
    if(expected[0]===expected[1])continue;
    s.possible=1;s.eligible++;
    const chosen=decision.choices[i];
    if(chosen.length!==1)s.tie++;
    else if(expected[chosen[0]])s.right++;
    else s.wrong++;
  }
  s.balance=s.right-s.wrong;
  return s;
}
const add=(x,y)=>Object.fromEntries(Object.keys(y).map(k=>[k,(x[k]??0)+y[k]]));
export function examine(packet,cohorts,goal,requireReturn=true){
  const rows=packet.rows.map(t=>({code:t.code,situations:pairs(t,goal)})),scores=[],total={};
  for(const {test,train}of cohorts){
    assert(test.every(t=>!train.includes(t)));
    const donors=rows.filter(t=>train.includes(t.code)).flatMap(t=>t.situations);
    for(const {code,situations}of rows.filter(t=>test.includes(t.code))){
      const sums={};
      for(const pair of situations){
        const {a,b}=pair;
        if(a.menu.length<1||b.menu.length<(goal==='contrast'?3:2))continue;
        const family=donors.map(p=>parent(p,a.menu,b.menu,goal)).filter(Boolean);
        // Supply only the menus and an oracle-free, charged reading of the
        // earlier public situation to the selection function.
        for(const [name,params]of Object.entries(policies)){
          const request=requireReturn?{...params,restored:i=>a.costs[i].route!=='prefix'}:params;
          const prediction=attempt(family,a.menu,b.menu,goal,i=>a.read[i],request);
          const s=score(prediction,pair);
          sums[name]=add(sums[name]??{},s);total[name]=add(total[name]??{},s);
        }
      }
      scores.push({code,sums});
    }
  }
  matchSet(scores,successes);
  const changes={};
  for(const key of Object.keys(policies)){
    const d=scores.filter(t=>t.sums.prior?.eligible).map(t=>t.sums[key].balance-t.sums.prior.balance);
    changes[key]={relevant:d.length,better:d.filter(x=>x>0).length,worse:d.filter(x=>x<0).length};
  }
  return {goal,requireReturn,total,changes,scores};
}
export function report(){
  const packet=read(evidence+'U389b-openings.json.gz'),{cohorts}=read(evidence+'U28-bank.json.gz');
  matchSet(packet.rows,successes);assert.equal(packet.proof,digest(packet.rows));
  return {source:packet.proof,summary:packet.summary,
    scope:'Consecutive public openings of admitted successes. All target responses hidden. Each queried response requires an intervention, then undo/reset or a logged reconstruction. This tests counterfactual choices, not in-game acquisition of a victory.',
    tasks:goals.map(g=>examine(packet,cohorts,g)),
    permittedRebuilds:goals.map(g=>examine(packet,cohorts,g,false))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=report();save(process.argv[2],r);
  for(const {goal,total}of r.tasks)for(const [key,t]of Object.entries(total))
    console.log(goal,key,t.contexts,t.possible,t.eligible,t.right,t.wrong,t.tie,t.queried,t.balance);
}
