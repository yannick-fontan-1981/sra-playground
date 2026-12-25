// A verifier separate from the induction and search engine. Its only
// inputs are symbols and places in the disclosure made before the action.
import assert from 'node:assert/strict';
const tuple=x=>x.join(',');
export function verifyRewrite(proof,remaining){
  const {form,layout,state,plan,role,step,amount,required,progress}=proof;
  const [input,edits]=JSON.parse(form);
  assert.equal(state.length,layout.length);
  const visible=new Map(layout.map(([x,y,u,v])=>[tuple([u,v]),[x,y]]));
  const index=new Map(layout.map(([x,y],i)=>[tuple([x,y]),i]));
  assert.equal(visible.size,layout.length);assert.equal(index.size,layout.length);
  assert.deepEqual(plan.slice(step),remaining);
  assert.equal(plan.length%input.length,0);
  const start=state.slice();
  const count=values=>values.filter(t=>t===role).length;
  assert.equal(count(start),amount);
  assert.equal(count(edits.map(t=>t[1]))-count(edits.map(t=>t[2])),progress);
  assert.equal(count(edits.map(t=>t[2])),required);
  assert(progress>0&&required>0);
  let possibilities=[start];
  for(let i=0;i<plan.length;i+=input.length){
    const points=plan.slice(i,i+input.length).map(p=>visible.get(tuple(p)));
    assert(points.every(Boolean));
    const following=new Map();
    for(const swap of [0,1])for(const u of [-1,1])for(const v of [-1,1]){
      const f=p=>[points[0][0]+p[swap]*u,points[0][1]+p[1-swap]*v];
      if(!input.every((p,j)=>tuple(f(p))===tuple(points[j])))continue;
      const changes=edits.map(([p,a,b])=>[index.get(tuple(f(p))),a,b]);
      if(changes.some(([where])=>where==null))continue;
      for(const step of possibilities){
        if(changes.some(([i,a])=>step[i]!==a))continue;
        const out=step.slice();
        for(const [i,,b] of changes)out[i]=b;
        assert.equal(count(out),count(step)-progress);
        following.set(tuple(out),out);
      }
    }
    assert(following.size>0&&following.size<=10000,'invalid or unbounded replacement');
    possibilities=[...following.values()];
  }
  assert(possibilities.every(t=>count(t)===required));
  return {operations:plan.length/input.length,completions:possibilities.length};
}
