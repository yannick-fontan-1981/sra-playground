// HID delegated retrospective, symbolic edition. A lesson is an authored
// choice of a question, a rival and a falsifiable operator at each decision.
// No chat, user vote, blind-test status or explanatory prose is synthesized.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {symbolicStudy} from './symbolic-study.mjs';
export {compare,inspectBook} from './symbolic-study.mjs';
import {digest,read,save} from './harness.mjs';
import {reference,course,archive,citation} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';

const recorded=x=>JSON.parse(JSON.stringify(x));
const action=s=>s.point?[s.action,s.point.x,s.point.y]:[s.action];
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
const decisionPath=code=>archive+'decisions/'+code+'.json.gz';
export function loadBook(code){
  return read(course+code+'.json');
}
export function study(test,b,operator,{root}={}){
  return symbolicStudy(test,b,operator,{root,prompt,open,citation});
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
