// Experimental bench. Compare a fixed family of motion laws. No
// choice of commands by reward. No search for any final condition.
import assert from 'node:assert/strict';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {response,collect,analyze} from './widening-withdrawal.mjs';
import {incidence,compareLaws,project,unordered} from '../../src/gsa/factors/conditional-motion.mjs';

const forecastFile=evidence+'U253b-forecast.json.gz',outcomeFile=evidence+'U253c-outcome.json.gz';
export function archive(){
  const survey=read(evidence+'U242b-survey.json.gz'),diagnosis=read(evidence+'U242b-diagnosis.json.gz');
  const {p,experiment,findings,proof}=read(evidence+'U242c-withdrawal.json.gz');
  const {graph,terminal}=diagnosis,{grid}=graph;
  assert.equal(survey.proof,digest([survey.spec,survey.report,survey.result]));
  assert.equal(graph.survey,survey.proof);assert.equal(diagnosis.proof,digest([graph,terminal]));
  assert.equal(proof,digest([p,experiment,findings]));assert.deepEqual(p.grid,grid);
  const m=mentors.find(t=>t.code===survey.report.source);
  assert.equal(m.hash,digest(m.steps));assert.equal(m.hash,survey.report.history);
  assert.deepEqual(findings,analyze(p,m,experiment));
  const reference=survey.result.summary.find(t=>t.index===p.base);
  const controls=reference.controls.filter(c=>c.condition==='alone');
  const width=experiment.rows[0].history[0].effect.w;
  const encode=([x,y])=>x+y*width;
  const commands=new Map(controls.map(c=>[c.action,grid.actors.map(k=>
    encode(c.delta.find(t=>encode(t.from)===k).d))]));
  const model=incidence({vertices:grid.scenes.map(t=>t[0]),edges:grid.edges,initial:grid.actors,former:grid.start,commands});
  const input=p.suffix.map(t=>t.action);
  const known=findings.arms.filter(t=>t.method!=='pad').map(t=>({method:t.method,ref:t.ref,marks:t.blocked,input,seen:t.states}));
  assert(findings.pairs.every(t=>t.identical));assert(findings.arms.every(t=>t.retained));
  const sources=[survey.proof,diagnosis.proof,proof,m.hash];
  return {sources,model,known,p,m,graph,input};
}
const command=({action,point})=>({action,...point&&{point}});
const product=domains=>domains.reduce((a,ds)=>a.flatMap(t=>ds.map(i=>[...t,i])),[[]]);
export function schedules({known,graph,p,m}){
  // Keep time fixed. Each block is absent, interrupted by two moves,
  // interrupted by one, or fully applied. Hold out every unused setting.
  const variants=p.blocks.map(({begin,end},i)=>{
    const length=end-begin;
    assert(length>3);
    return [0,length-2,length-1,length].map(n=>({
      word:[...m.steps.slice(begin,begin+n).map(command),...Array(length-n).fill(p.neutral)],
      site:graph.steps[begin-p.base+n].occupied[i]
    }));
  });
  const configs=product(variants.map(v=>v.map((_,i)=>i))).map((settings,ref)=>{
    const q=settings.map((x,i)=>variants[i][x]);
    const marks=q.map(t=>t.site),prefix=[...q.flatMap(t=>t.word),p.neutral];
    const method=settings.includes(1)?'further':'mixed';
    return {ref,method,settings,marks,length:prefix.length,word:[...prefix,...p.suffix]};
  });
  const key=t=>unordered(t.marks).join('/');
  assert.equal(new Set(configs.map(key)).size,configs.length);
  const used=new Set(known.map(key));
  const trials=configs.filter(t=>!used.has(key(t)));
  assert.equal(known.length+trials.length,configs.length);
  return trials;
}
export function forecast(data){
  const {model,sources,known,input}=data,rows=compareLaws(model,known);
  const best=rows.filter(r=>r.correct===rows[0].correct);
  assert.equal(best.length,1);
  const selected=best[0].setting,rival=rows[1].setting;
  const check=marks=>project(model,selected,marks,input).map(unordered);
  const trials=schedules(data).map(t=>{
    const positions=check(t.marks);
    assert(positions.every(a=>new Set(a).size===a.length));
    return {...t,positions,alternative:project(model,rival,t.marks,input).map(unordered)};
  });
  const records=known.map(({method,ref,marks})=>({method,ref,marks}));
  const plan={sources,records,rows,selected,rival,trials,
    primary:'exact unordered positions at every step, simulated from the initial state only',
    secondary:'retention of landmarks, attribution of errors to preparatory interference or response',
    stop:'fixed preterminal prefix, stop immediately on credit, terminal signal or unavailable input'};
  return {plan,proof:digest(plan)};
}
const match=(a,b)=>a.length===b.length&&unordered(a).every((v,i)=>v===unordered(b)[i]);
export function checkTrial({p,model,input},t,r,base){
  assert.equal(r.ref,t.ref);assert.equal(r.method,t.method);
  assert.equal(r.restored,base);assert.deepEqual(r.history.map(u=>u.cmd),t.word);
  for(const [i,u] of r.history.entries()){
    assert(!u.credited);assert.equal(u.effect.state,'NOT_FINISHED');
    assert.equal(u.before,i?r.history[i-1].after:base);
    if(i)assert(r.history[i-1].effect.available.includes(u.cmd.action));
  }
  const start=response(r.history[t.length-1].effect,p);
  const observed=r.history.slice(t.length).map(u=>response(u.effect,p));
  const prepared=match(start.marks,t.marks)&&match(start.actors,model.initial);
  const retained=observed.every(q=>match(q.marks,start.marks));
  const seen=observed.map(q=>q.actors);
  return {method:t.method,ref:t.ref,prepared,retained,marks:t.marks,actual:start.marks,input,seen};
}
export function outcome(data,declared,experiment){
  const {m,p,model}=data,{proof,plan}=declared;
  assert.equal(digest(plan),proof);
  assert.equal(experiment.signature,p.base?m.steps[p.base-1].after:m.opening);
  assert.equal(experiment.rows.length,plan.trials.length);
  const cases=plan.trials.map((t,i)=>checkTrial(data,t,experiment.rows[i],experiment.signature));
  const metrics=[];
  for(const group of ['mixed','further','all']){
    const part=cases.filter(t=>group==='all'||t.method===group);
    const rows=compareLaws(model,part);
    const get=s=>rows.find(r=>digest(r.setting)===digest(s));
    const selected=get(plan.selected),rival=get(plan.rival);
    for(const t of part){
      const r=plan.trials.find(v=>v.ref===t.ref);
      assert.deepEqual(project(model,plan.selected,t.marks,t.input).map(unordered),r.positions);
      assert.deepEqual(project(model,plan.rival,t.marks,t.input).map(unordered),r.alternative);
    }
    metrics.push({group,n:part.length,prepared:sum(part,t=>Number(t.prepared)),
      retained:sum(part,t=>Number(t.retained)),selected,rival,
      exact:rows.filter(q=>q.correct===q.total).map(q=>q.setting)});
  }
  return {forecast:proof,cases,metrics};
}
function summary({plan,proof}){
  const by=(m,r)=>sum(r.results.map((t,i)=>plan.records[i].method===m?t.correct:0));
  console.log('predeclared',proof,plan.trials.length,plan.rows.length);
  for(const row of plan.rows.slice(0,6))
    console.log(row.setting,row.correct,row.total,row.complete,by('omit',row),by('short',row));
}
if(import.meta.main){
  const op=process.argv[2],data=archive();
  const next=forecast(data);
  if(op==='--predict')save(forecastFile,next);
  const declared=read(forecastFile);
  assert.deepEqual(declared,next);
  summary(declared);
  if(op==='--collect'){
    assert.equal(process.argv[3],declared.proof);
    const experiment=await collect(data.p,data.m,declared.plan.trials);
    const findings=outcome(data,declared,experiment);
    save(outcomeFile,{experiment,findings,proof:digest([experiment,findings])});
  }else assert(['--predict','--plan','--check'].includes(op));
  if(['--collect','--check'].includes(op)){
    const {experiment,findings,proof}=read(outcomeFile);
    assert.equal(proof,digest([experiment,findings]));
    assert.deepEqual(findings,outcome(data,declared,experiment));
    console.log(proof,experiment.costs);
    for(const {group,n,prepared,retained,selected:s,rival:r,exact} of findings.metrics)
      console.log(group,n,prepared,retained,'predicted',s.correct,s.total,s.complete,'rival',r.correct,r.complete,'perfect',exact.length);
  }
}
