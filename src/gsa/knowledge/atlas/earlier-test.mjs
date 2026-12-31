// A learned operation is a conjecture on another participant, never an
// instruction to narrow that participant's domain. Only a simulated
// disagreement before the inherited plan needs it can make it useful.
import {projection,codeOf} from '../../factors/role-dynamics.mjs';
import {identify} from '../../factors/processes.mjs';
import {judgeProject} from './project-relevance.mjs';

const type=t=>JSON.stringify([codeOf(t),t.translation,t.permute,t.axial,t.diamond,t.ignore]);
const key='reasoning.induction.mode';
const indices=(m,laws)=>laws.map((law,i)=>m.candidates[i].indexOf(law));
const place=(s)=>JSON.stringify([s.turn,s.agents,s.crates,s.mirrors,s.threats,s.bridges]);
export function analogy(m,rules,q,budget,limit){
  if(m.live.length<2||m.live.length>16||q.cost.branches+7>limit)return;
  const sources=[],values=[];
  const price=m.candidates.reduce((n,t)=>n+t.length,0);
  if(price>budget.tests)return;
  budget.tests-=price;
  for(const [i,domain]of m.live.entries()){
    if(domain.length!==1||m.candidates[i].length<=1)continue;
    const [known]=domain;
    if(!m.candidates[i].includes(known))continue;
    const id=type(known);
    if(!values.includes(id))values.push(id);
    sources.push({actor:i,code:values.indexOf(id),law:m.candidates[i].indexOf(known)});
  }
  if(!sources.length)return;
  const answer=q.ask(key,{[key+'#examples']:sources.map(()=>0),
    [key+'#outcomes']:sources.map(t=>t.code)},'reusable-motion');
  if(answer.value?.length!==1)return;
  const [[,chosen,margin]]=answer.value;
  const proposals=[];
  for(const [i,row]of m.live.entries()){
    if(row.length<=1||!row.includes(rules[i]))continue;
    const different=row.filter(t=>t!==rules[i]&&type(t)===values[chosen]);
    if(different.length!==1)continue;
    proposals.push({i,rule:different[0]});
  }
  if(proposals.length!==1)return;
  const [{i,rule}]=proposals;
  const changed=rules.with(i,rule);
  return {i,changed,record:{sources,chosen,margin,role:i,existing:indices(m,rules),
    proposed:indices(m,changed),scope:'one trial, no revision until receipt'}};
}

// Until the first contrast, re-use the incumbent states. Charge one
// extra projection for each consulted movement of the disputed actor.
export function firstDisagreement(m,plan,i,alternative,budget){
  const {path,foreseen}=plan;
  if(!foreseen?.length||foreseen.length!==path.length||path.length>256)return;
  let s=m.state;
  for(const [j,command]of path.entries()){
    const expected=foreseen[j];
    if(!expected)return;
    if(s.turn===i&&command>0&&command<5){
      if(!budget.edges||!budget.tests)return;
      budget.edges--;budget.tests--;
      const rival=projection(m.g,s,command,alternative);
      if(identify(expected)!==identify(rival.state)){
        if(place(expected)===place(rival.state))return;
        return {at:j+1,command,underPlan:place(expected),underRival:place(rival.state),
          ...(rival.risk&&{risk:rival.risk})};
      }
    }
    s=expected;
  }
}

export function assessTiming(q,old,earlier,options={}){
  if(!old?.at||old.at<=1||!earlier?.at||earlier.risk)return;
  // There is no gain if the current project already makes this
  // distinction before the disputed effect. The deadline is relative
  // to the existing commitment, not a claim of irreversible change.
  const requirements=[{id:'anticipated motion',due:old.at-1,proofs:[[true,false]]}];
  const questions=[
    {id:'held',at:old.at,readings:[[old.underPlan],[old.underRival]],inPlan:true},
    {id:'proposed',at:earlier.at,readings:[[earlier.underRival],[earlier.underPlan]]}];
  if(options.untimed)requirements[0].due=old.at;
  return judgeProject(q,2,requirements,questions);
}

// A plan which can already decide between the two readings on the first
// step needs no competing search. Build at most one alternative, within
// the same budget, and keep every live law for the real observation.
export function seekEarlier(m,plan,q,budget,limit,settings,build){
  if(plan?.intent!=='complete'||!plan.assumptions||plan.assumptions.length!==m.live.length||
     !plan.foreseen||plan.path.length<2||!budget.walks||!budget.search||!budget.edges||
     !m.live.some(t=>t.length>1)||m.live.reduce((n,row)=>n*row.length,1)<=budget.walks)return;
  const rules=plan.assumptions.map((k,i)=>m.candidates[i][k]);
  if(rules.some((t,i)=>!t||!m.live[i].includes(t)))return;
  const idea=analogy(m,rules,q,budget,limit);
  if(!idea)return;
  const {i,changed,record}=idea;
  const old=firstDisagreement(m,plan,i,changed[i],budget);
  if(!old||old.at===1)return;
  const start={...budget};
  const result=build(changed);
  const proof={...record,length:plan.path.length,old,
    work:Object.fromEntries(Object.keys(start).map(k=>[k,start[k]-budget[k]]))};
  if(!result||result.intent!=='complete')return {proof:{...proof,status:'unresolved'}};
  const current=firstDisagreement(m,result,i,rules[i],budget);
  proof.alternativeLength=result.path.length;
  if(current)proof.earlier=current;
  const test=assessTiming(q,old,current,settings);
  if(test)proof.test=test;
  const status=!current?'no contrast':current.risk?'risk':result.path.length>plan.path.length?
      'longer':test?.status!=='measure'||test.method!=='proposed'?'not earlier':'supported';
  const choose=settings.durationFirst?result.path.length<plan.path.length&&!current?.risk:
    status==='supported'&&!settings.auditEarlier;
  return {proof:{...proof,status,choose},...(choose&&{plan:result})};
}
