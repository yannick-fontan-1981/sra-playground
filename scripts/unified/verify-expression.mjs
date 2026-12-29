// An independent evaluator consumes the public assignment receipt. It
// never invokes the student's search and does not select any action.
import assert from 'node:assert/strict';

export function evaluate(problem,claim){
  const {groups,supply,expected,roots}=problem;
  const {root,bindings}=claim;
  const letters=new Map(groups.map(g=>[g.name,g.body]));
  assert.equal(letters.size,groups.length);
  assert(!roots||roots.includes(root));
  const holes=groups.flatMap(g=>g.body.filter(v=>v.hole!==undefined).map(v=>v.hole));
  assert.equal(supply.length,holes.length);
  assert.equal(bindings.length,supply.length);
  assert.equal(new Set(holes).size,holes.length);
  assert.deepEqual(new Set(bindings),new Set(holes));
  const assigned=new Map(bindings.map((h,i)=>[h,supply[i]]));
  const read=new Set(),word=[],calls=[],stack=[];
  const enter=name=>{
    assert(letters.has(name));
    const revisit=stack.findLast(x=>x.name===name);
    if(revisit)assert(word.length>revisit.at,'recursion without output');
    const frame={name,at:word.length,recurrent:!!revisit};
    calls.push(frame);
    stack.push({...frame,pos:0});
  };
  enter(root);
  while(stack.length&&word.length<expected.length){
    const scope=stack.at(-1),body=letters.get(scope.name);
    if(scope.pos>=body.length){stack.pop();continue}
    let token=body[scope.pos++];
    if(token.hole!==undefined){
      read.add(token.hole);
      token=assigned.get(token.hole);
    }
    if(token.reference!==undefined)enter(token.reference);
    else{assert(token.value!=null);word.push(token.value)}
  }
  assert.deepEqual(word,expected);
  assert.equal(read.size,holes.length);
  const cycle=calls.some(t=>t.recurrent);
  if(stack.some(t=>t.pos<letters.get(t.name).length)){
    assert(cycle);
    const periods=Array.from({length:Math.floor(word.length/2)},(_,i)=>i+1);
    if(problem.prefixDemand){
      const first=calls.find(t=>t.recurrent);
      const start=calls.find(t=>t.name===first.name&&t.at<first.at&&
        word.slice(first.at).every((v,i)=>v===word[t.at+i%(first.at-t.at)]));
      assert(start&&first.at<word.length);
    }else assert(periods.some(n=>word.length%n===0&&word.every((v,i)=>v===word[i%n])));
  }
  return {calls,cycle,word};
}

export function auditExpression(proposal){
  const e=proposal.explanation;
  if(!e)return;
  const {problem,root,bindings,visits,rivals,alternatives}=e;
  const evaluation=evaluate(problem,{root,bindings});
  assert.deepEqual(evaluation.calls,visits);
  assert.equal(evaluation.cycle,e.cycle);
  const n=problem.supply.length;
  assert.deepEqual(proposal.desired,bindings.map(i=>[i+n]));
  assert.equal(proposal.sites.length,2*n);
  assert.equal(alternatives.length,rivals);
  for(const candidate of alternatives)evaluate(problem,candidate);
  if(e.timing){
    const {first,sign}=e.timing;
    assert(first.length>=2&&(sign===1||sign===-1));
    for(let i=1;i<first.length;i++)assert(sign*(first[i]-first[i-1])>0);
  }
  return evaluation;
}
