// Generate diagnostic choices for ALL consistent laws. The actual
// trajectory to follow in this tree is unknown until measurement.
import assert from 'node:assert/strict';
import {opening,bind,designComparison} from './widening-informative.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {collect} from './widening-withdrawal.mjs';
import {checkTrial} from './widening-combinations.mjs';
import {families,project,unordered,responseRule} from '../../src/gsa/factors/conditional-motion.mjs';
import {timeLaws} from '../../src/gsa/factors/mutable-conditions.mjs';
import {decisionTree} from '../../src/gsa/factors/diagnostic-tree.mjs';

const file=evidence+'U255a-inquiry.json.gz',results=evidence+'U255b-inquiry.json.gz';
const pairSignature=traces=>digest(traces.map(row=>row.map(unordered)));
const nonoverlap=positions=>new Set(positions).size===positions.length;
export function treeFromOpening(data){
  const {model,source,select,observations,resume}=data,{initial,former,commands}=model;
  const all=families(initial.length),predicates=timeLaws();
  const laws=all.filter(q=>{
    const step=responseRule(model,q,former);
    return [...commands].every(([action,effects])=>
      step(initial,action).every((v,i)=>v===initial[i]+effects[i]));
  });
  const questions=[],tests=[],seen=new Map(),rejected=[];
  // Use the last of the empirically equivalent modes of resumption.
  const restore=resume.at(-1);
  function add(i,branches,context,input,method,sponsor){
    const pair=branches.map(({action,to},side)=>{
      const marks=context.other.with(i,to),prefix=[...context.prepare,select[i],{action},restore];
      return {method,ref:side,marks,input,length:prefix.length,word:[...prefix,...input.map(action=>({action}))]};
    });
    const key=digest(pair.map(t=>t.word));
    if(seen.has(key)){seen.get(key).sponsors.push(sponsor);return}
    const outputs=laws.map(q=>pair.map(t=>project(model,q,t.marks,input)));
    if(!outputs.every(r=>r.every(ss=>ss.every(nonoverlap)))){rejected.push(key);return}
    const test={i,pair,cost:pair.reduce((n,t)=>n+t.word.length,0),
      answers:outputs.map(pairSignature),sponsors:[sponsor]};
    seen.set(key,test);tests.push(test);
  }
  for(const [i,options] of observations.entries())for(const [j,a] of options.entries())for(const b of options.slice(j+1)){
    if(a.shift===b.shift)continue;
    const branches=[a,b].map(t=>({...t,to:former[i]+t.shift}));
    assert(branches.every(t=>!former.includes(t.to)));
    for(const [index,law] of laws.entries()){
      const {values}=predicates[law.law];
      // The alternatives only differ on sites that were previously
      // unmarked. If a law equates these bits, it predicts no split.
      if(values[0]===values[2]){questions.push({index,i,indifferent:true});continue}
      const {design}=designComparison(data,i,branches,law);
      assert(!design.cut);
      questions.push({index,i,work:design.work,choices:design.ranked.length});
      for(const {context,probe} of design.ranked){
        add(i,branches,context,probe.word,'test',index);
        if(context.cost)add(i,branches,{prepare:Array(context.cost).fill(restore),other:former},probe.word,'control',index);
      }
    }
  }
  const result=decisionTree(laws.length,tests);
  assert(!result.cut);
  const plan={source,initial:all.length,laws,questions,tests,rejected,result};
  return {plan,proof:digest(plan)};
}
function assess(data,signature,tree,plan,experiment){
  const test=plan.tests[tree.i];
  assert.equal(test.pair.length,experiment.rows.length);assert.equal(experiment.signature,signature);
  const rows=test.pair.map((t,j)=>checkTrial({p:data.plan,model:data.model,input:t.input},t,experiment.rows[j],signature));
  if(!rows.every(t=>t.prepared&&t.retained))return;
  const answer=pairSignature(rows.map(t=>t.seen));
  return tree.branches.find(t=>t.answer===answer)?.then;
}
export async function execute(data,mentor,signature,declared,prior){
  const {plan,proof}=declared;
  assert.equal(proof,digest(plan));
  let current=plan.result.tree;
  const path=[],runs=[];
  while(current?.i!=null){
    const test=plan.tests[current.i];
    const r=prior?prior[runs.length]:await collect(data.plan,mentor,test.pair);
    runs.push(r);
    const next=assess(data,signature,current,plan,r);
    path.push({i:current.i,initial:current.ids.length,remaining:next?.ids.length??null,subject:test.i,
      length:test.pair[0].input.length,prefix:test.pair[0].length,costs:r.costs});
    current=next;
  }
  if(prior)assert.equal(prior.length,runs.length);
  const surviving=current?.ids.map(i=>plan.laws[i])??null;
  const report={forecast:proof,path,surviving};
  return {report,runs,proof:digest([report,runs])};
}
if(import.meta.main){
  const {block,mentor}=opening(),data=bind(block),op=process.argv[2];
  const predicted=treeFromOpening(data);
  if(op==='--predict')save(file,predicted);
  const declared=read(file);
  assert.deepEqual(declared,predicted);
  const {plan:{tests,laws,initial,result:{tree,queries},rejected},proof}=declared;
  console.log(proof,initial,laws.length,'choices',tests.length,'rejected',rejected.length,'subsets',queries);
  console.log('root',tree.i,'worst',tree.worst,'total',tree.total);
  if(op==='--collect'){
    assert.equal(process.argv[3],proof);
    save(results,await execute(data,mentor,block.signature,declared));
  }else assert(['--predict','--check','--plan'].includes(op));
  if(op==='--check'||op==='--collect'){
    const verified=read(results);
    assert.deepEqual(verified,await execute(data,mentor,block.signature,declared,verified.runs));
    console.log(verified.proof,JSON.stringify(verified.report));
  }
}
