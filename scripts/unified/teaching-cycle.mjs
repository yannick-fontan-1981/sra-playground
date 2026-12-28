// HID delegated retrospective, symbolic edition. A lesson is an authored
// choice of a question, a rival and a falsifiable operator at each decision.
// No chat, user vote, blind-test status or explanatory prose is synthesized.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save,sum} from './harness.mjs';
import {reference,course,archive,citation} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';

const recorded=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>digest(a)===digest(b);
const named=x=>typeof x==='string'&&x.trim().length;
const action=s=>s.point?[s.action,s.point.x,s.point.y]:[s.action];
const indexBy=(entries,key)=>{
  const x=new Map(entries.map(t=>[t[key],t]));
  assert.equal(entries.length,x.size);return x;
};
function message(w,kind,step){
  if(typeof step.action==='string')return {role:step.action,questions:[]};
  assert(w);
  if(kind==='isolated'){
    const own=w.issued.filter(t=>t.own);
    assert.equal(own.length,1);
    const questions=own[0].questions.map(({claim:id,relation,expected,laws,rival})=>
      ({id,relation,expected,laws,rival}));
    return {role:w.strategy,plan:w.choice,questions};
  }
  if(kind==='earlier'){
    const p=w.exchange.proposals.find(t=>t.author===w.strategy);
    assert(p.predicts);
    return {role:w.strategy,plan:{command:p.command},questions:[]};
  }
  const q=w.modeling?.question??{};
  const questions=(q.hypotheses??[]).map(({id,relation,subject,expect:expected,alternative:rival})=>
    ({id,relation,subject,expected,rival}));
  return {role:q.relation,plan:q,questions};
}
function answer(w,kind,step){
  if(typeof step.action==='string')return {responses:[]};
  if(kind==='isolated'){
    const a=w.reviews[w.issued.findIndex(t=>t.own)];
    assert(a.participated&&a.program===w.strategy);
    return {responses:a.results.map(({claim:id,actual,matched,proof})=>({id,actual,matched,proof}))};
  }
  if(kind==='earlier')return {responses:[],receipt:w.receipt};
  return {responses:w.modelReceipt?.observed??[],receipt:w.modelReceipt};
}
export function compare(proposals,returns){
  const p=indexBy(proposals,'id'),q=indexBy(returns,'id');
  assert(p.size>0,'No operational prediction');
  for(const key of q.keys())assert(p.has(key),key);
  return proposals.map(({id,expected,compare='exact'})=>{
    const {actual,proof,matched}=q.get(id)??{};
    assert(expected!==undefined,id);
    let status='open';
    if(compare==='archived'){
      if(typeof matched==='boolean'){assert(proof);status=matched?'supported':'refuted'}
    }else if(actual!=null&&expected!=null){
      assert(['exact','includes','range','differs'].includes(compare));
      const ok=compare==='range'?actual>=expected[0]&&actual<=expected[1]:
        compare==='includes'?expected.some(x=>same(x,actual)):
        compare==='differs'?!same(expected,actual):same(expected,actual);
      status=ok?'supported':'refuted';
    }
    return {id,status};
  });
}
// Split earlier evidence from future observations. An operator is offered a
// current image, a recorded action/forecast and a prefix, never the next ticket.
export function prompt(test,i){
  const {source:r,trace,audit,decisions,kind}=test;
  const step=r.steps[i],w=decisions[i],event=trace.events[i];
  const {before,forks}=audit.rows[i];
  assert.equal(before.hash,i?r.steps[i-1].after:r.opening);
  return recorded({level:step.level,index:i+1,before:before.hash,state:before.state,
    menu:before.menu,frame:decode(event.frame,event.w),command:action(step),
    alternatives:forks.map(t=>({kind:t.kind,command:action(t.command)})),
    message:message(w,kind,step)});
}
function open(test,i){
  const {source:r,trace,audit,decisions,kind}=test;
  const step=r.steps[i],current=trace.events[i],next=trace.events[i+1];
  const {before,after,forks}=audit.rows[i];
  assert.equal(after.hash,step.after);
  const credit=after.won>before.won;
  assert.equal(credit,current.credit);
  return recorded({after:after.hash,state:after.state,level:after.version,won:after.won,credit,
    changed:current.changed,film:step.film,images:step.images??test.packets?.[i].length,
    ...test.packets&&{packet:test.packets[i].map(t=>decode(t,current.w))},
    frame:!credit&&next?decode(next.frame,next.w):undefined,
    alternatives:forks.map(t=>({kind:t.kind,command:action(t.command),state:t.result.state,
      same:t.result.hash===after.hash,idle:t.result.hash===before.hash,credit:t.result.won>before.won,
      hash:t.result.hash,frame:decode(t.frame,current.w)})),
    source:answer(decisions[i],kind,step)});
}
function toEvent(data,previous){
  const body=recorded(data);
  return {...body,proof:digest([previous,body])};
}
const decisionPath=code=>archive+'decisions/'+code+'.json.gz';
export function loadBook(code){
  return read(course+code+'.json');
}
export function inspectBook(b){
  assert.equal(b.version,1);
  for(const t of ['world','principle','limits','next'])assert(named(b[t]),t);
  for(const [id,rule] of Object.entries(b.rules)){
    assert(!/\s/.test(id));
    for(const key of ['signal','model','aim','rival','test','principle','transfer','exception','reading'])
      assert(named(rule[key]),id+'/'+key);
    assert(rule.unit.length);
  }
  for(const t of b.levels)assert(named(t.goal)&&named(t.program));
}
export function study(test,b,operator,{root}={}){
  const {source:r,kind,paper}=test,code=r.code;
  inspectBook(b);
  assert.equal(b.code,code);assert.equal(b.path,r.hash);
  assert.equal(b.levels.length,r.levels);
  const head={format:'HID-symbolic/1',code,kind,retrospective:true,blind:false,origin:r.hash,
    receipt:r.receipt,script:digest(b),input:test.trace.proof,interventions:digest(test.audit)};
  let prior=digest(head),i=0,history=[],memo=new Map();
  const events=[],ends=[],used=new Set(),totals={supported:0,refuted:0,open:0};
  for(const [level,line]of b.levels.entries()){
    const tokens=line.program.trim().split(/\s+/);
    const local=[];
    for(const [k,token]of tokens.entries()){
      assert.equal(r.steps[i]?.level,level+1,code+' '+(i+1));
      const before=prompt(test,i);
      const role=operator.select?.(token,before,local)??token;
      const law=b.rules[role];
      assert(law,code+' '+(i+1)+' '+role);
      used.add(role);
      const key=law.memory??role;
      const previous=memo.get(key)??{supported:0,refuted:0,open:0};
      const context={before,local,history,previous,role,law,goal:line.goal};
      // A symbolic rule points to its explicitly authored sensory condition,
      // purpose, rival, intervention, forecast and possible falsifier.
      const initial=operator.propose(context);
      assert(initial.facts&&initial.proposals?.length,role+' '+(i+1));
      const proposal=toEvent({index:i+1,level:level+1,step:k+1,role,prior:previous,
        before:before.before,source:digest(before.message),action:before.command,
        alternatives:before.alternatives, ...initial},prior);
      const ref=citation(code,law.lines,root);
      assert.equal(ref.available,!!paper);
      const reading=toEvent(ref,proposal.proof);
      const update=operator.revise?.({...context,initial,ref})??{};
      const predictions=update.proposals??initial.proposals;
      const revision=toEvent({rule:digest(law),stance:ref.available?law.stance??'supports':'absent',
        forecast:digest(predictions),...update},reading.proof);
      const acceptance=toEvent({delegation:'Codex',mode:'symbolic',token,at:[level+1,k+1],
        scope:ref.available?['proposal','reading']:['proposal'],action:before.command},revision.proof);
      assert.deepEqual(acceptance.action,action(r.steps[i]));
      const after=open(test,i);
      const actual=operator.observe({...context,initial,after,predictions});
      const {returns,...detail}=actual;
      const observation=toEvent({after:after.after,state:after.state,film:after.film,images:after.images,
        credit:after.credit,changed:after.changed,alternate:after.alternatives.map(({frame,...x})=>x),
        returns,detail},acceptance.proof);
      const results=compare(predictions,returns);
      const count=Object.fromEntries(['supported','refuted','open'].map(z=>[z,results.filter(t=>t.status===z).length]));
      const status=count.refuted?(count.supported?'partial':'refuted'):count.open?(count.supported?'partial':'open'):'supported';
      const retained=results.filter(t=>t.status==='supported').map(t=>t.id);
      const revise=results.filter(t=>t.status==='refuted').map(t=>t.id);
      const pending=results.filter(t=>t.status==='open').map(t=>t.id);
      const assessment=toEvent({status,retained,revise,pending,answerTo:revision.proof},observation.proof);
      prior=assessment.proof;
      const row={proposal,reading,revision,acceptance,observation,assessment};
      events.push(row);history.push(row);local.push(row);
      if(after.credit){assert.equal(k+1,tokens.length);ends.push(i+1)}
      const next={...previous};
      for(const k of Object.keys(totals)){totals[k]+=count[k];next[k]+=count[k]}
      memo.set(key,next);i++;
    }
  }
  assert.equal(i,r.steps.length);
  assert.equal(ends.length,r.levels);
  assert.equal(events.at(-1).observation.state,'WIN');
  assert.deepEqual([...used].sort(),Object.keys(b.rules).sort());
  const counts=Object.fromEntries(['supported','partial','refuted','open'].map(k=>[k,
    events.filter(v=>v.assessment.status===k).length]));
  const summary={code,levels:ends.length,decisions:i,consultations:paper?i:0,ends,counts,tests:totals,
    forks:sum(events,v=>v.observation.alternate.length),rules:used.size,proof:prior};
  return {head,events,summary};
}
export function certify(code,operator,mode='--check',root){
  const ref=reference(code),book=loadBook(code);
  if(mode==='--write'&&ref.paper)assert(root,'Actual consultation required');
  const result=study(ref,book,operator,{root});
  const path=decisionPath(code);
  if(mode==='--write')save(path,result);
  else{assert.equal(mode,'--check');assert(existsSync(path));assert.deepEqual(read(path),recorded(result))}
  return result.summary;
}
