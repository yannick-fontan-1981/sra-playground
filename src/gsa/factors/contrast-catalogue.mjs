// Compile falsifiable predicates BEFORE assigning any observed answers.
// Keep synonymous expressions while learning. One expression can become
// two on a larger domain, even when both have matched every observation.
import {decisionTree} from './diagnostic-tree.mjs';
import {inquiry} from './decision-tree.mjs';

const predicates={
  eq:(v,x)=>v===x,ne:(v,x)=>v!==x,ge:(v,x)=>v>=x,lt:(v,x)=>v<x,le:(v,x)=>v<=x,gt:(v,x)=>v>x
};
const literal=x=>typeof x==='string'||typeof x==='boolean'||Number.isFinite(x);
export function uniformCuts(descriptions){
  if(!descriptions.length)return [];
  const result=[];
  for(const field of Object.keys(descriptions[0]).sort()){
    const positives=[...new Set(descriptions.map(t=>t[field]))];
    if(positives.length<2||!positives.every(t=>literal(t)&&typeof t===typeof positives[0]))continue;
    const ops=Number.isFinite(positives[0])?Object.keys(predicates):['eq','ne'];
    for(const op of ops)for(const value of positives)result.push({field,op,value});
  }
  return result;
}
export function predicts({field,op,value},description){
  const reading=description[field];
  if(!Object.hasOwn(predicates,op)||!literal(reading)||!literal(value)||typeof value!==typeof reading)
    throw Error('Invalid readout');
  return predicates[op](reading,value);
}
export function fits(cuts,history){
  if(history.some(t=>typeof t.answer!=='boolean'))throw Error('Missing answer');
  return cuts.filter(c=>history.every(t=>predicts(c,t.features)===t.answer));
}
const key=xs=>xs.map(Number).join('');
const canonical=xs=>key(xs.map(x=>x===xs[0]));
export function distinguishable(cuts,menu){
  const groups=new Map();
  for(const condition of cuts){
    const answers=menu.map(t=>predicts(condition,t));
    const id=key(answers);
    if(!groups.has(id))groups.set(id,{forms:[],answers});
    groups.get(id).forms.push(condition);
  }
  return [...groups.values()];
}
export function experiments(classes){
  const questions=new Map();
  for(let j=0;j<classes[0]?.answers.length;j++){
    const answers=classes.map(t=>t.answers[j]),id=canonical(answers);
    if(answers.every(t=>t===answers[0]))continue;
    if(!questions.has(id))questions.set(id,{answers,cost:1,slot:j,aliases:[]});
    questions.get(id).aliases.push(j);
  }
  return [...questions.values()];
}
export function resolve(classes,tests,limits){
  if(!classes.length)return {open:'inadmissible'};
  const {cut,queries,tree}=decisionTree(classes.length,tests,limits);
  if(cut)return {open:'cut',queries};
  const costs=classes.map((_,i)=>{
    let node=tree,n=0;
    while(node.branches){
      const test=tests[node.i];
      n+=test.cost;
      node=node.branches.find(t=>t.answer===test.answers[i]).then;
    }
    if(!node.ids.includes(i)||node.ids.length!==1)throw Error('Incomplete diagnostic');
    return n;
  });
  if(tree.worst!==Math.max(...costs)||tree.total!==costs.reduce((a,b)=>a+b,0))throw Error('Unattained cost');
  return {tree,costs,queries};
}
// Exclude any test that offers the same information as the target,
// even with its polarity reversed. The existing decision solver
// must certify the target answer at every possible remaining leaf.
export function inferTest(tests,target,limits){
  const question=tests[target];
  if(!question)throw Error('No target');
  const options=tests.filter(t=>canonical(t.answers)!==canonical(question.answers));
  const result=inquiry({allow:question.answers.map(t=>[t]),
    tests:options.map(t=>t.answers.map(x=>[x])),commit:()=>0},limits);
  if(!result.possible)return {work:result.work,open:result.incomplete??'inseparable'};
  const costs=question.answers.map((expected,i)=>{
    let p=result.policy,n=0;
    while(p.replies){
      const answer=options[p.test].answers[i];
      p=p.replies.find(t=>t.answer===answer).policy;
      n++;
    }
    if(p.action!==expected)throw Error('Unjustified implication');
    return n;
  });
  return {work:result.work,depth:result.policy.price,costs,
    first:options[result.policy.test].slot,policy:result.policy,choices:options.map(t=>t.slot)};
}
