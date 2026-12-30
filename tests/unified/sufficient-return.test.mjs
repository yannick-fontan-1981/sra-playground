import assert from 'node:assert/strict';
import test from 'node:test';
import {sufficientReturn,selectable,ReturnStudy,returnStats,constraints} from '../../src/gsa/factors/sufficient-return.mjs';

const example=(arcs,word,commands=[])=>{
  const project=(s,u)=>arcs[s]?.[u],goal=s=>s==='paid';
  let at='start';
  const path=word.map(command=>{
    at=project(at,command);
    assert(at);
    return {command,edge:{state:at}};
  });
  return {initial:'start',path,identify:s=>s,project,goal,offer:()=>commands,remaining:word.length};
};
const tokens=a=>a?.plan?.map(t=>t.command);
const functional=()=>example({start:{pick:'heavy',visit:'empty'},heavy:{visit:'full'},
    empty:{pay:'paid'},full:{pay:'paid'}},['pick','visit','pay']);
const bridge=()=>example({start:{one:'a',ask:'b'},a:{two:'c'},c:{three:'ready'},
    b:{enter:'other'},other:{pay:'paid'},ready:{pay:'paid'}},
  ['one','two','three','pay'],['enter','ask']);

test('A sufficient condition can be strictly weaker than the old state at every remaining step',()=>{
  const task=functional(),r=sufficientReturn(task);
  assert.deepEqual(tokens(r),['visit','pay']);
  assert.equal(r.note.first,0);
  assert.equal(r.note.changes[0].identical,false);
  assert.equal(r.note.changes[0].joined,false);
  assert.equal(sufficientReturn({...task,exact:true}).plan,undefined);
  assert.equal(sufficientReturn({...task,avoid:new Set(['visit'])}).plan,undefined);
  assert.equal(task.path.length,3);
});

test('New means can have to be composed to establish the missing predicate',()=>{
  const task=bridge(),r=sufficientReturn(task);
  assert.deepEqual(tokens(r),['ask','enter','pay']);
  assert.equal(r.note.changes[0].remaining,1);
  assert.equal(sufficientReturn({...task,omit:true}).plan,undefined);
  assert.equal(sufficientReturn({...task,limits:{depth:1}}).plan,undefined);
  assert.equal(sufficientReturn({...task,exact:true}).plan,undefined);
});

test('The last obligation can veto a locally attractive alternative',()=>{
  const task=example({start:{take:'armed',step:'inside'},armed:{step:'insideReady'},
    inside:{dock:'empty'},insideReady:{dock:'stock'},empty:{finish:'debt'},stock:{finish:'paid'}},
    ['take','step','dock','finish'],['step','finish','take','dock']);
  const stats=returnStats();
  assert.equal(sufficientReturn({...task,stats}).plan,undefined);
  assert(stats.damaged>0);
});

test('The time a preparation consumes can be indispensable even with a shorter route',()=>{
  const task=example({start:{wait:'later',cross:'tooSoon'},later:{cross:'ready'},
    ready:{finish:'paid'}},['wait','cross','finish'],['wait','cross','finish']);
  assert.equal(sufficientReturn(task).plan,undefined);
});

test('A shorter segment that recovers every variable also qualifies under the exact withdrawal',()=>{
  const task=example({start:{go:'a',direct:'b'},a:{next:'b'},b:{end:'paid'}},
    ['go','next','end'],['direct']);
  const r=sufficientReturn({...task,exact:true});
  assert.deepEqual(tokens(r),['direct','end']);
  assert(r.note.changes[0].joined);
});

test('Stopping before a proof is an explicit cut, not a conclusion of impossibility',()=>{
  for(const limits of [{predictions:3},{proposals:1},{branches:0}]){
    const stats=returnStats(),r=sufficientReturn({...bridge(),limits,stats});
    assert.equal(r.plan,undefined);
    assert(r.note.cut);
    assert.equal(stats.stale,0);
    assert(r.note.cost<=(limits.predictions??constraints.predictions));
    assert(r.note.attempts<=(limits.proposals??constraints.proposals));
  }
  assert.throws(()=>sufficientReturn({...functional(),limits:{depth:99}}),RangeError);
});

test('A cached program or an inquiry with a single invalid prediction cannot authorize an edit',()=>{
  const task=bridge();
  task.path[2].probe=true;
  assert(!sufficientReturn(task).plan);
  task.path[2].probe=false;
  task.path[2].edge.state='other';
  assert(!sufficientReturn(task).plan);
  assert.equal(sufficientReturn({...task,remaining:1}),undefined);
});

test('One shared account across planners. A reset cannot recover the allowance',()=>{
  const study=new ReturnStudy({}),a=bridge();
  const {plan,receipt}=study.consider(a);
  assert.equal(receipt.index,0);
  assert(receipt.changed);
  study.observe(receipt,{ok:true},false);
  plan.shift();
  const next=study.consider({...a,path:plan});
  assert.equal(next.receipt.index,1);
  study.observe(next.receipt,{ok:false},false);
  assert.deepEqual([study.counts.verified,study.counts.denied,study.counts.questions],[1,1,1]);
  study.boundary(true);
  assert.equal(study.describe(plan),undefined);
  for(let i=1;i<constraints.queriesPerLevel;i++)study.consider(functional());
  assert.equal(study.consider(bridge()),undefined);
  assert.equal(study.counts.capped,1);
  study.boundary();
  assert(study.consider(bridge()).plan);
  assert.deepEqual([...selectable([1,3,5,6,7],2)],[1,3,5,-1,-2]);
});

test('A passive proposition cannot change the plan or claim credit',()=>{
  const study=new ReturnStudy({resumeQuiet:true}),a=functional();
  const r=study.consider(a);
  assert(!r.plan&&r.receipt.note.saved===1);
  study.observe(r.receipt,{ok:true},true);
  assert.deepEqual([study.counts.installed,study.counts.credits],[0,0]);
  assert.equal(study.consider(a).receipt.adopted,false);
});
