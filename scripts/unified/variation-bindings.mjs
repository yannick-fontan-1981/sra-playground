// Exercise each *ordered* model / intervention and method / intervention
// pair. These are constructed coupled systems, not observations of an
// original game. The link is imposed and tested with controls in both
// directions. Expected states below are known to the examiner only.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {archivedSubjects,subjects,patterns} from './variation-book.mjs';
import {bindRelation,transportOutcome} from '../../src/gsa/factors/relation-transport.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';
import {observe} from '../../src/gsa/factors/variations/collection.mjs';
import {prepareIntervention,predictControls,proposeIntervention,measureIntervention,
  exposeEffect} from '../../src/gsa/factors/variation-interventions.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const scales=[2,5];
const code=p=>Number(p.id.slice(4));
const trial=(pattern,n,context)=>prepareIntervention(pattern.key,code(pattern),{size:n,context});
const guards={relativeCache:{align:false},inheritedLowerBound:{reuseFullCost:true},predictionMerge:{testBoth:false}};
const known=x=>x!=null&&(typeof x!=='object'||Object.values(x).every(known));
const different=(a,b)=>known(a)&&known(b)&&!equal(a,b);
const assertThat=(b,why)=>{if(!b)throw Error(why)};
function independent({actual,expected,relation}){
  switch(relation){
    case '>':return Number(actual>expected);
    case '<':return Number(actual<expected);
    case '>=':return Number(actual>=expected);
    case '<=':return Number(actual<=expected);
    case '≠':return Number(!equal(actual,expected));
    case '∈':return Number(expected.some(t=>equal(actual,t)));
    case undefined:return Number(equal(actual,expected));
    default:throw Error('Unknown experimental reading');
  }
}
function independentOutputs(subject,n){
  return subject.expected.map(t=>transportOutcome(subject.contract.formula,t,n));
}
function prepare(subject,n){
  const {contract:{formula,method},samples}=subject;
  const binding=bindRelation(formula,samples,n);
  const expected=independentOutputs(subject,n);
  for(let i=0;i<2;i++)assert.deepEqual(binding.apply(i),expected[i]);
  assert(!equal(...expected));
  return {binding,expected,method};
}
function options(experiment){
  const expected=experiment.readings.map(independent);
  const opportunities=[[0,1],[2,3],[0,2],[1,3]].map(([i,j])=>expected[i]!==expected[j]);
  const observable=[[0,1],[2,3]].map(([i,j])=>different(experiment.readings[i].actual,experiment.readings[j].actual));
  return {expected,opportunities,observable};
}
function test({binding,expected,method},{experiment,check},negative=false,inspect=false){
  const predicted=predictControls(binding,experiment,{negative});
  for(let cell=0;cell<4;cell++){
    const branch=negative?1-check.expected[cell]:check.expected[cell];
    assertThat(equal(predicted.states[cell],expected[branch]),'Physical branch mismatch');
  }
  const choice=proposeIntervention(method,predicted,{reversed:negative});
  assertThat(!!choice===check.opportunities.some(Boolean),'Invalid separation or missed effect');
  let measured,fixed;
  if(choice){
    assertThat(check.opportunities[choice.slot],'Ineffective intervention');
    measured=measureIntervention(binding,experiment,choice,{negative});
    fixed=measureIntervention(binding,experiment,choice,{negative,freeze:true});
    assertThat(measured.verdict==='changed'&&fixed.verdict==='stationary','Failed blockade');
    assertThat(measureIntervention(binding,experiment,choice,{available:false}).verdict==='unknown','False observation');
  }
  const reverse=exposeEffect(binding,experiment,{negative});
  const observation=proposeIntervention(method,reverse,{reversed:negative});
  assertThat(!!observation===check.observable.some(Boolean),'Unseen or missed reverse transfer');
  let value;
  if(observation){
    assertThat(check.observable[observation.slot],'Inert reverse link');
    const {axis,index,size,context}=experiment;
    const onset=observe(axis,index,observation.input,{size,context});
    const base=observe(axis,index,observation.control,{size,context});
    value=onset.actual;
    assertThat(reconsider(observation,[value])==='changed','Incorrect reverse test');
    assertThat(reconsider(observation,[base.actual])==='stationary','Reverse test ignored blockade');
  }
  const forward=choice?.slot==null?0:choice.slot+1,back=observation?.slot==null?0:observation.slot+1;
  if(!inspect)return {forward,back};
  return {forward,back,variable:binding.variable,method,formula:binding.formula,
    states:predicted.states,choice,measured,fixed,observation,value};
}
export function examine(subject,pattern,n=2,{negative=false,challenge=false}={}){
  let experiment=trial(pattern,n);
  if(challenge){
    const context=guards[experiment.readings[0].name];
    if(!context)throw Error('No invariant control');
    experiment=trial(pattern,n,context);
  }
  const check=options(experiment);
  return {id:subject.id,variation:pattern.id,n,negative,challenge,readings:experiment.readings,
    ...test(prepare(subject,n),{experiment,check},negative,true)};
}
function cases(ideas,n,challenge=false){
  const out=[];
  for(const p of ideas){
    let experiment=trial(p,n);
    if(challenge){
      const context=guards[experiment.readings[0].name];
      if(!context)continue;
      experiment=trial(p,n,context);
    }
    out.push({id:p.id,experiment,check:options(experiment)});
  }
  return out;
}
const bucket=()=>({pairs:0,changed:0,stationary:0,observed:0,unidentified:0,
  reversibleTest:0,secondCondition:0,twoDirections:0,criterionOnly:0,readingOnly:0});
function credit(t,first,second){
  t.pairs++;
  if(first.forward)t.changed++;else t.stationary++;
  if(first.back)t.observed++;else t.unidentified++;
  if(first.forward&&second.forward)t.reversibleTest++;
  if(first.forward>2)t.secondCondition++;
  if(first.forward&&first.back)t.twoDirections++;
  if(first.forward&&!first.back)t.criterionOnly++;
  if(first.back&&!first.forward)t.readingOnly++;
  if(!!first.forward!==!!second.forward||!!first.back!==!!second.back)throw Error('Asymmetric access');
}
export const pack=t=>String.fromCharCode(65+3*t.forward+t.back);
export function unpack(symbol){
  if(!/^[A-O]$/.test(symbol))throw Error('Invalid experimental pair');
  const k=symbol.charCodeAt(0)-65;
  return {forward:Math.floor(k/3),back:k%3};
}
export function campaign(book=subjects(),ideas=patterns()){
  const program=scales.map(n=>[n,cases(ideas,n),cases(ideas,n,true)]);
  const rows={},primary=bucket(),added=bucket(),all=bucket(),challenges=bucket();
  const byQuestion=Array.from({length:14},bucket);
  const source=digest(book.map(t=>[t.id,t.contract,t.samples,t.expected]));
  for(const w of book){
    const evidence=[],perSubject=bucket(),traces=createHash('sha256');
    for(const [n,controls,guarded] of program){
      const state=prepare(w,n);
      const record=(list,guard=false)=>{
        let on='',off='';
        for(const [j,t]of list.entries()){
          const a=test(state,t),b=test(state,t,true);
          on+=pack(a);off+=pack(b);
          if(n===scales[0]){
            if(!guard){
              for(const target of [perSubject,all,w.initial?primary:added,byQuestion[ideas[j].axis]])credit(target,a,b);
            }else credit(challenges,a,b);
          }else if(!guard){
            const prior=unpack(evidence[0].on[j]);
            assertThat(!!a.forward===!!prior.forward,'A criterion changed across scales');
          }
        }
        return {on,off};
      };
      const main=record(controls),guards=record(guarded,true);
      traces.update(JSON.stringify([n,w.id,state.binding.controls,state.expected,main,guards]));
      evidence.push({n,...main,guards});
    }
    const variable=equal(...w.samples.map(t=>t.values))?'law':'values';
    rows[w.id]={variable,counts:perSubject,evidence,run:traces.digest('hex')};
  }
  return {scope:'two-way constructed couplings only, not matching semantics or native observations',
    source,ideaDigest:digest(ideas),scales,primary,added,all,byQuestion,challenges,rows,
    adversarial:program[0][2].map(t=>t.id),execution:digest(program)};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-bindings.json.gz';
  const ref=mode==='--check'?JSON.parse(gunzipSync(readFileSync(path))):undefined;
  const report=campaign(ref?archivedSubjects(Object.keys(ref.rows)):undefined);
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(report)),{flag:'wx'});
  else if(mode==='--check')assert.equal(digest(report),digest(ref));
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({all:report.all,primary:report.primary,challenges:report.challenges,hash:digest(report)}));
}
