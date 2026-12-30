// Development study with no measured preparation supplied to the
// proposer. The examiner knows the controls and the vignettes. The
// proposer knows the public prefix and two pairs of candidate commands.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {loadRegister} from './graduate-register.mjs';
import {allCases} from './graduate-extensions.mjs';
import {panel} from './preparation-controls.mjs';
import {decode} from './distill-records.mjs';
import {prompt,assess,summarize} from './anticipate-preparations.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {fitEnds,contribution} from '../../src/gsa/factors/required-observations.mjs';
import {OpportunityMemory,translatedScene,contextFor,expected,fidelity} from '../../src/gsa/factors/opportunity-memory.mjs';

const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const op=t=>({d:t.d,...t.xy&&{p:t.xy}});
const source=t=>scan(decode(t.frame,t.w));
const methods=['uniform','repeat','direct','identity','copy','transform','motion','both','condition','measured'];
const fixed=x=>Math.round(x*1e6)/1e6;
const average=(rows,f)=>rows.length?fixed(sum(rows,f)/rows.length):null;
const score=(m,obs)=>m.scores(obs).combined;
const laws=['identity','copy','transform','motion','both'];

export function predict(s,model,first,second){
  const {experience,history,fit}=model;
  const current=history.read(s);
  return first.flatMap(b=>{
    const initial=contextFor(history,s,b);
    const scene=translatedScene(history,s,b);
    const obtain=scene&&history.branch(s,b,scene);
    return second.map(a=>{
      const view=initial(a);
      const {parent}=view,analogs=experience.predict(view);
      const before=current(a);
      const motion=obtain?.(a);
      const reader=t=>score(history,t);
      const copy=expected(analogs,'copy',reader,parent);
      const transform=expected(analogs,'transform',reader,parent);
      const both=motion?reader(motion):transform;
      const ask=t=>contribution(fit,t,before);
      const certain=t=>Number(ask(t).sure);
      const enabled=t=>Number(ask(t).enabled);
      const sure=motion?certain(motion):expected(analogs,'transform',certain,parent);
      const required=motion?enabled(motion):expected(analogs,'transform',enabled,parent);
      const scores={uniform:0,repeat:+sameCommand(a,b),direct:reader(before),identity:reader(parent),
        copy,transform,motion:reader(motion??parent),both,condition:both+100*Number(sure>1-1e-8)};
      return {scores,analogs,motion,parent,before,required,sure};
    });
  });
}
function verify(x,actual,history,fit){
  const {parent,motion,analogs}=x;
  const compare=t=>fidelity(t,actual);
  const transform=expected(analogs,'transform',compare,parent);
  const f=contribution(fit,actual,x.before);
  const scores={...x.scores,measured:score(history,actual)};
  const accuracy={identity:compare(parent),copy:expected(analogs,'copy',compare,parent),transform,
    motion:compare(motion??parent),both:motion?compare(motion):transform};
  return {scores,accuracy,donors:analogs.donors,match:analogs.fit,motion:!!motion,
    sure:x.sure,enabled:x.required,observed:+f.sure,gained:+f.enabled};
}
export function readGame(entry,group,prev){
  const records=[],{code,trace}=entry;
  assert.equal(group.reference,entry.source.hash);
  const questions=new Map(group.cases.map(c=>[c.i,c]));
  const history=new CreditedRelations(),experience=new OpportunityMemory();
  let s=source(trace.events[0]),fit=fitEnds([]);
  for(const [i,t]of trace.events.entries()){
    const c=questions.get(i),z=c&&panel(c);
    if(z?.cd){
      assert.equal(c.opening.frame,t.frame);
      const first=[z.b,z.c].map(v=>input(v.cmd));
      const second=[z.a,z.bd].map(v=>input(v.cmd));
      const predicted=predict(s,{history,experience,fit},first,second);
      const old=prev.get(i);
      assert(old);
      assert.equal(old.lessons,history.episodes.length);
      const actual=prompt(z).contexts.flatMap(({b,next})=>second.map(history.branch(s,b,next)));
      const proposals=predicted.map((x,j)=>verify(x,actual[j],history,fit));
      assert.deepEqual(proposals.map(t=>t.scores.measured),old.proposals.map(t=>t.scores.combined));
      const {units,strict,visible,activeAll,level,credit,lessons}=old;
      const awards=assess(proposals,credit,methods);
      records.push({code,i,lessons,units,strict,visible,activeAll,level,credit,proposals,scores:awards});
    }
    const n=trace.events[i+1]&&source(trace.events[i+1]);
    if(!Number.isInteger(t.d)||t.d<=0||t.d>6)history.restart();
    else{
      const b=op(t);
      if(!t.credit)experience.observe(history,s,b,n,t.menu);
      history.advance(s,b,n,t.credit);
      if(t.credit)fit=fitEnds(history.episodes);
    }
    s=n;
  }
  return records;
}
function totals(rows){
  const base=summarize(rows,methods);
  const moves=rows.flatMap(t=>t.proposals.map((v,i)=>({...v,credit:t.credit[i]})));
  const claims=moves.filter(v=>v.enabled>1-1e-8);
  const forecasts=moves.filter(v=>v.sure>1-1e-8);
  const appraisal=list=>({issued:list.length,observed:sum(list,t=>t.observed),
    acquired:sum(list,t=>t.gained),credited:sum(list,t=>t.credit)});
  const errors=Object.fromEntries(laws.map(k=>[k,average(moves,t=>1-t.accuracy[k])]));
  const switches=Object.fromEntries(laws.map(k=>[k,{
    gain:fixed(sum(rows,t=>Math.max(0,t.scores[k].expected-t.scores.direct.expected))),
    loss:fixed(sum(rows,t=>Math.max(0,t.scores.direct.expected-t.scores[k].expected)))
  }]));
  return {...base,offers:moves.length,errors,switches,claims:appraisal(claims),forecasts:appraisal(forecasts)};
}
export function study(){
  const data=read(evidence+'U240a-interactions.json.gz');
  const prior=read(evidence+'U445b-predictions.json.gz');
  assert.equal(data.proof,digest(data.cases));assert.equal(data.proof,prior.summary.data);
  assert.equal(prior.summary.proof,digest(prior.records));
  const all=teacherEvidence().concat(allCases(loadRegister().filter(t=>outside.includes(t.code))));
  assert.deepEqual(all.map(t=>t.code).sort(),successes);
  const records=all.flatMap(entry=>{
    const g=data.cases.find(t=>t.code===entry.code),h=new Map(prior.records.filter(t=>t.code===g.code).map(t=>[t.i,t]));
    return readGame(entry,g,h);
  });
  assert.equal(records.length,prior.records.length);
  const groups={all:()=>true,cold:t=>!t.lessons,warm:t=>t.lessons,strict:t=>t.strict,
    active:t=>t.strict&&t.activeAll&&t.visible,motion:t=>t.proposals.some(v=>v.motion),
    recalled:t=>t.proposals.every(v=>v.donors),both:t=>t.proposals.some(v=>v.motion)&&t.proposals.every(v=>v.donors)};
  const summary={protocol:digest(read(evidence+'U450a-protocol.json')),data:data.proof,proof:digest(records),methods,
    scope:'Four alternatives supplied. Predictions before any preparation. Measured is the original posterior reference. Other scores do not see either effect. Equal maxima receive average credit. Mean error equals one minus the mean intersection over union of the three sets of role, change and relation predicates.',
    groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,totals(records.filter(f))]))};
  return {records,summary};
}
if(import.meta.main){
  const output=study();
  save(evidence+'U450b-predictions.json.gz',output);
  save(evidence+'U450b-predictions.json',output.summary);
  console.log(methods.join(' '));
  for(const [k,v]of Object.entries(output.summary.groups))
    console.log(k,v.pairs,v.positive,...Object.values(v.metrics).map(t=>t.hits.toFixed(2)),...Object.values(v.errors).map(x=>x?.toFixed(3)));
}
