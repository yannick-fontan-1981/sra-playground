// Shared HID symbolic cycle. The archive adapter or the live instrument
// supplies the public prompt and reveals the return only after acceptance.
// This code is offline and makes no choices for the anonymous pilot.
import assert from 'node:assert/strict';
import {digest,sum} from './harness.mjs';

const recorded=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>digest(a)===digest(b);
const named=x=>typeof x==='string'&&x.trim().length;
const action=s=>s.point?[s.action,s.point.x,s.point.y]:[s.action];
const indexBy=(entries,key)=>{
  const x=new Map(entries.map(t=>[t[key],t]));
  assert.equal(entries.length,x.size);return x;
};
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
function toEvent(data,previous){
  const body=recorded(data);
  return {...body,proof:digest([previous,body])};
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
export function symbolicStudy(test,b,operator,{prompt,open,citation,root}){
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
