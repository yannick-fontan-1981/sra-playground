import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest,evidence} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {file as ground,observed} from './teach-forecasts.mjs';
import {scan,displacements} from '../../src/gsa/factors/scene.mjs';
import {family} from '../../src/gsa/factors/interaction.mjs';
import {experience,clearHistory,binding,readings,votes,remember,continuation,terms,checkRules,estimate,
  localRules,measurable} from '../../src/gsa/factors/conditions.mjs';

export const location=evidence+'U64-conditions.json.gz';
const file=(dir,m)=>join(dir,'conditions',m.code+'.json.gz');
const grounded=read(ground);
assert.equal(grounded.mentors,digest(mentors));

// Never infer a teacher's answer using observations from the evaluated
// recipient. Calibration of the link uses each training source only.
// Two projections of one return cannot count as independent examples.
export function opinion(v,links){
  const ballots=new Map();
  for(const claim of v.answers){
    const link=links.find(t=>t.relation===claim.relation);
    if(!link||claim.matched!==true)continue;
    const value=claim.signals[link.lens];
    if(typeof value!=='boolean')continue;
    if(!ballots.has(link.effect))ballots.set(link.effect,new Set());
    ballots.get(link.effect).add(link.sign===1?value:!value);
  }
  return Object.fromEntries([...ballots].filter(([,v])=>v.size===1).map(([k,v])=>[k,[...v][0]]));
}
export function encode(dir,m){
  const {events}=recordAt(dir,m),{visits}=observed(dir,m);
  const links=grounded.reports.find(t=>t.code===m.code).claims.filter(t=>t.control==='retained');
  const state=experience(),samples=[],sight=e=>scan(decode(e.frame,e.w));
  let s=sight(events[0]);
  for(const [i,e] of events.entries()){
    const v=visits[i],command={d:e.d,p:e.xy};
    assert.equal(v.intervention,e.d);
    assert.equal(v.turn,i);
    if(e.credit||!family(e.d)){
      clearHistory(state);
      s=events[i+1]&&sight(events[i+1]);
      continue;
    }
    // The vector sees only the proposed intervention and the past.
    const b=binding(state,s,command);
    const applicable=readings.filter(name=>measurable(name,command));
    const vectors=applicable.map(name=>votes(state,b,name));
    const next=sight(events[i+1]);
    assert.deepEqual([...applicable].sort(),Object.keys(v.visible).sort());
    const inferred=opinion(v,links);
    for(const [j,name] of applicable.entries()){
      const actual=v.visible[name];
      assert.equal(typeof actual,'boolean');
      samples.push({turn:i,name,vector:vectors[j],actual,inferred:inferred[name]});
    }
    const delta=displacements(s,next);
    remember(state,b,v.visible,continuation(next,delta.pairs));
    s=next;
  }
  save(file(dir,m),{hash:m.hash,ground:digest(grounded),samples});
  return samples;
}
const mean=(a,f=x=>x)=>a.reduce((n,t,i)=>n+f(t,i),0)/a.length;
// Stagewise induction of a short signed expression. Every accepted
// change must help several sources. A source gets the same total mass,
// independent of the number or verbosity of its instructors.
export function learn(sets,{least=3,steps=32,penalty=.00045}={}){
  const samples=sets.filter(list=>list.length);
  if(samples.length<least)return [];
  const weights=terms.map(()=>0);
  const state=samples.map(a=>a.map(()=>0));
  for(let step=0;step<steps;step++){
    let best;
    for(const [j,term] of terms.entries())for(const change of [1,-1]){
      if(Math.abs(weights[j]+change)>24)continue;
      const gains=samples.map((events,i)=>mean(events,({inferred,vector},k)=>{
        const z=state[i][k],next=z+vector[j]*change/4;
        const p=inferred?-1:1;
        return Math.log1p(Math.exp(z*p))-Math.log1p(Math.exp(next*p));
      }));
      if(gains.filter(x=>x>0).length<least)continue;
      const gain=mean(gains)-penalty*(weights[j]?1:2);
      if(gain>0&&(!best||best.gain<gain))best={j,term,change,gain};
    }
    if(!best)break;
    const {j,change}=best;
    weights[j]+=change;
    for(const [i,events] of samples.entries())for(const [k,{vector}] of events.entries())
      state[i][k]+=vector[j]*change/4;
  }
  return checkRules(terms.map((term,i)=>({term,weight:weights[i]})).filter(r=>r.weight));
}
export function evaluate(samples,rules){
  let brier=0,hit=0,accepted=0,selective=0,distinguished=0;
  const truth=[0,0],p=[0,0];
  for(const t of samples){
    const score=estimate(rules,t.vector),label=Number(t.actual);
    const correct=score===.5?.5:Number((score>.5)===t.actual);
    truth[label]++;p[label]+=correct;
    brier+=(score-label)**2;
    hit+=correct;
    if(score!==.5)distinguished++;
    if(Math.abs(score-.5)>=.2){accepted++;selective+=correct}
  }
  return {n:samples.length,positive:truth[1],brier:brier/samples.length,hit:hit/samples.length,distinguished,
    accepted,selective,balanced:truth[0]&&truth[1]?(p[0]/truth[0]+p[1]/truth[1])/2:null};
}
export function fit(dir){
  const bank=read(evidence+'U28-bank.json.gz'),folds=[],examples=new Map();
  for(const m of mentors){
    const packed=read(file(dir,m));
    assert.equal(packed.hash,m.hash);
    assert.equal(packed.ground,digest(grounded));
    examples.set(m.code,packed.samples);
  }
  for(const {train,test} of bank.cohorts){
    const training=train.filter(c=>examples.has(c)).map(c=>[c,examples.get(c).filter(t=>t.inferred!=null)])
      .filter(([,t])=>t.length);
    const donors=training.map(([c])=>c);
    assert(donors.every(c=>!test.includes(c)));
    const rules=learn(training.map(([,t])=>t));
    assert(rules.length,'No qualified antecedent in this fold');
    const visible=t=>({inferred:t.actual,vector:t.vector});
    // Separate the instructor's choice of what to watch from the content
    // of its forecast. The image-only arm never selects a measurement by
    // the instructor's question, forecast, answer or success.
    const selected=learn(training.map(([,list])=>list.map(visible)));
    const blind=learn(training.map(([c,list])=>{
      const full=examples.get(c);
      return list.map((_,i)=>visible(full[Math.floor((i+.5)*full.length/list.length)]));
    }));
    // Same learner on an unfiltered sample from every available donor.
    const exposure=train.filter(c=>examples.has(c));
    const broad=learn(exposure.map(c=>{
      const full=examples.get(c),n=Math.min(full.length,256);
      return Array.from({length:n},(_,i)=>visible(full[Math.floor((i+.5)*full.length/n)]));
    }));
    const scope=Object.fromEntries(training.map(([c,list])=>[c,{examples:list.length,
      effects:[...new Set(list.map(t=>t.name))]}]));
    const scores={};
    for(const c of test.filter(c=>examples.has(c))){
      const all=examples.get(c),groups=Object.groupBy(all,t=>t.name);
      scores[c]={};
      for(const [k,s] of Object.entries({all,...groups})){
        const source=k==='all'?donors:donors.filter(c=>scope[c].effects.includes(k));
        scores[c][k]={source,local:evaluate(s,localRules),transferred:evaluate(s,rules),
          selected:evaluate(s,selected),blind:evaluate(s,blind),broad:evaluate(s,broad)};
      }
    }
    folds.push({test,donors,rules,hash:digest(rules),scope,scores,controls:{exposure,selected,blind,broad}});

  }
  return {mentors:digest(mentors),partition:digest(bank.identities),ground:digest(grounded),folds};
}
let cached;
export function conditionsFor(c,control){
  cached??=read(location);
  const [fold,...more]=cached.folds.filter(f=>f.test.includes(c));
  assert(!more.length&&!fold.donors.includes(c)&&digest(fold.rules)===fold.hash);
  if(control){
    assert(['selected','blind','broad'].includes(control)&&!fold.controls.exposure.includes(c));
    return checkRules(fold.controls[control]);
  }
  return checkRules(fold.rules);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='fit',total='1']=process.argv.slice(2);
  if(offset==='fit'){
    const data=fit(dir);
    save(location,data);
    for(const f of data.folds)console.log(f.donors.length,sum(Object.values(f.scope),t=>t.examples),
      f.rules.map(t=>t.term+':'+t.weight).join(' '));
    const scores=data.folds.flatMap(f=>Object.values(f.scores));
    const totalled=scores.map(t=>t.all);
    const groups=scores.flatMap(s=>Object.entries(s).filter(([k,x])=>k!=='all'&&x.local.balanced!=null).map(([,x])=>x));
    for(const a of [totalled,groups,groups.filter(t=>t.source.length),groups.filter(t=>!t.source.length)]){
      for(const name of ['local','transferred','selected','blind','broad'])console.log(a.length,name,sum(a,t=>t[name].n),
        ['brier','hit','balanced'].map(k=>Number(mean(a,t=>t[name][k]).toFixed(5))).join(','),
        a.filter(t=>t.transferred.brier<t[name].brier).length);
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(offset))continue;
    const s=encode(dir,m);
    console.log(m.code,s.length,s.filter(x=>x.inferred!=null).length);
  }
}
