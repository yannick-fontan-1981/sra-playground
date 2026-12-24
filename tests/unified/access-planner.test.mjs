import assert from 'node:assert/strict';
import test from 'node:test';
import { AccessPlanner,anticipateChange,requiredChanges } from '../../src/gsa/access-planner.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { session } from '../../src/gsa/live.mjs';

const regime={abduction:true,propagation:true,completion:true,remember:true,inset:true};
const create=(access=regime)=>new AccessPlanner({options:{access},scope:'junction',knowledge:new Knowledge()});
const implication=result=>result.induction.intent.inference;
test('Minimal sufficient explanations and forward consequences are distinct operations',()=>{
  const r=session();
  const alphabet=['a','b','c'];
  const alternatives=requiredChanges(r,alphabet,[['a','b'],alphabet,['c']]);
  assert.deepEqual(alternatives,[['a','b'],['c']]);
  assert.deepEqual(anticipateChange(r,alphabet,alternatives,['a']),['contact','a']);
  assert(anticipateChange(r,alphabet,alternatives,['a','b']).includes('reachable'));
  assert(anticipateChange(r,alphabet,alternatives,['c']).includes('reachable'));
  assert.deepEqual(requiredChanges(r,['a','b','c','d'],[['a','d']]),[]);
});

// Two floor fields, a dividing wall, a striped opening and three marks.
// The nearest mark has no feature in common with the blockage.
function divider(n,palette){
  const [left,right,wall,secondary,ink,accent,foil]=palette;
  const w=9*n;
  const cell=(i,j)=>(j*w+i)*n;
  const shape={actor:{x:2*n,y:3*n,w:n,h:n,size:n*n-1,ink},
    target:{x:7*n,y:3*n,w:n,h:n,size:4*(n-1),ink},pitch:n,sign:{},support:6};
  let serial=0;
  function board(x,y,phase=0){
    const rows=Array.from({length:7*n},(_,j)=>Array.from({length:w},(_,i)=>{
      if(i<4*n)return phase?right:left;
      if(i>=5*n)return right;
      if(j>=3*n&&j<4*n){
        if(i%n===n-1)return right;
        if(i%n===n-2)return phase>=2?right:secondary;
      }
      return phase?right:wall;
    }));
    function paint(i,j,fn){
      for(let b=0;b<n;b++)for(let a=0;a<n;a++){
        const r=rows[j*n+b],k=i*n+a;
        r[k]=fn(a,b,r[k]);
      }
    }
    for(const [i,j,material] of [[1,4,wall],[3,5,secondary],[2,2,foil]])
      paint(i,j,(a,b,p)=>b<n-2?a===1?material:accent:p);
    paint(7,3,(a,b)=>a===0||b===0||a===n-1||b===n-1?ink:right);
    paint(x,y,(a,b)=>a===1&&b===1?right:ink);
    return {rows,left:20,o:{observation_ref:'b/'+(++serial),
      available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4']}};
  }
  return {board,shape,cell};
}

for(const [n,palette] of [[5,[1,2,3,4,5,6,7]],[7,[11,13,15,8,3,12,0]]]){
  test('A board-wide disappearance preserves the opening and its unfulfilled condition, stride '+n,()=>{
    const {board,shape,cell}=divider(n,palette),p=create();
    const a=board(2,3),b=board(2,4),c=board(2,4,1);
    const first=p.propose(a,session(),shape);
    assert.equal(implication(first).selected,cell(1,4));
    assert(first.test(b));
    p.observe({before:a,after:b,trial:{action:first.command}});
    const touch=p.propose(b,session());
    assert(implication(touch).contact);
    assert(touch.test(c));
    const result=p.observe({before:b,after:c,trial:{action:touch.command}});
    assert(result.claims[0].matched);
    assert.equal(p.world.knowledge.status(result.claims[0].id).yes,1);
    const second=p.propose(c,session());
    assert.deepEqual(implication(second).remaining,[palette[3]]);
    assert.equal(implication(second).selected,cell(3,5));
    const d=board(2,5,1),e=board(2,5,2);
    p.observe({before:c,after:d,trial:{action:second.command}});
    const last=p.propose(d,session());
    assert(implication(last).contact);
    assert(last.test(e));
    assert(p.observe({before:d,after:e,trial:{action:last.command}}).claims[0].matched);
    const plan=p.propose(e,session());
    assert(implication(plan).complete);
    assert.deepEqual(implication(plan).openings,[cell(4,3)]);
    p.boundary();
    assert.equal(p.propose(e,session()),undefined);
    assert.equal(p.world.knowledge.status(result.claims[0].id).yes,1);
  });
}

test('Each inference can reject the nearer decoy even when the other is withdrawn',()=>{
  const {board,shape,cell}=divider(5,[11,12,2,9,4,0,8]);
  for(const abduction of [false,true])for(const propagation of [false,true]){
    const p=create({...regime,abduction,propagation});
    const q=p.propose(board(2,3),session(),shape);
    const trace=implication(q);
    assert.equal(trace.selected,abduction||propagation?cell(1,4):cell(2,2));
    assert.equal(!!trace.explanation.length,abduction);
    assert.equal(trace.options[0].ready,propagation);
    assert.equal(!!trace.options[0].reduction,abduction);
  }
});
test('No evidence is attributed to an unplayed intervention or an ambiguous actor',()=>{
  const {board,shape}=divider(5,[3,7,1,0,12,11,9]);
  const p=create(),a=board(2,4);
  const q=p.propose(a,session(),shape);
  assert(implication(q).contact);
  assert.equal(p.observe({before:a,after:board(2,4,1),trial:{action:{action_ref:'other'}}}),undefined);
  assert.equal(p.world.knowledge.keys.size,0);
  for(let i=0;i<5;i++)a.rows[i].splice(0,5,...a.rows[20+i].slice(10,15));
  assert.equal(p.propose(a,session(),shape),undefined);
});

function reverseContacts({retest=true,indirect=true}={}){
  const {board,shape,cell}=divider(5,[11,12,2,9,4,0,8]);
  const p=create({...regime,retest,indirect});
  let x=2,y=4,phase=0,b=board(x,y),steps=0;
  const last=()=>p.propose(b,session(),shape);
  const replace=()=>{
    const site=cell(1,4),width=b.rows[0].length;
    b.rows[Math.floor(site/width)][site%width+1]=6;
  };
  const step=({react=false}={})=>{
    const vote=last();
    const q=implication(vote);
    const cmd=+vote.command.action_ref.slice(6);
    if(q.contact){
      if(react)phase++;
    }else{
      x+=[0,0,0,-1,1][cmd];y+=[0,-1,1,0,0][cmd];
    }
    assert(++steps<15);
    const a=board(x,y,phase);
    const ok=vote.test(a);
    const result=p.observe({before:b,after:a,trial:{action:vote.command}});
    b=a;
    return {q,result,ok,ref:a.o.observation_ref};
  };
  const first=step();
  assert(first.q.contact);
  assert.equal(first.q.selected,cell(1,4));
  assert.equal(first.result.claims[0].matched,false);
  return {cell,first,p,last,step,replace};
}

test('a failed intervention has state-specific scope, with a testable new expectation',()=>{
  const {cell,first,p,last,step}=reverseContacts();
  const prior=first.result.claims[0].id;
  const second=implication(last());
  assert.equal(second.selected,cell(3,5));
  assert.equal(second.indirect.site,cell(4,3));
  assert.equal(second.indirect.emblem,9);
  assert(!second.context);
  const next=step();
  assert(next.ok);
  const change=step({react:true});
  assert(change.q.contact&&change.ok);
  assert.equal(change.result.claims[0].matched,true);
  const candidate=implication(last());
  assert.equal(candidate.selected,first.q.selected);
  assert.equal(candidate.context.negative,first.ref);
  assert.equal(candidate.context.claim,prior);
  assert.equal(candidate.context.intervention,change.ref);
  assert.equal(candidate.context.control,change.q.selected);
  let touch;
  do touch=step({react:true});while(!touch.q.contact);
  assert(touch.ok);
  const revised=touch.result.claims[0].id;
  assert.notEqual(prior,revised);
  assert.equal(p.world.knowledge.status(prior).state,'refuted');
  assert.equal(p.world.knowledge.status(revised).state,'supported');
  assert.equal(p.world.knowledge.meaning(revised).when.after,change.ref);
  assert(implication(last()).complete);
});

test('a retry requires active contrary evidence and an intervention changing the relevant material',()=>{
  for(const test of ['withdraw','disable','unchanged','still-closed','different-emblem']){
    const {first,p,last,step,replace}=reverseContacts({retest:test!=='disable'});
    step();
    step({react:test!=='unchanged'});
    if(test==='different-emblem')replace();
    if(test==='withdraw'){
      const x=p.world.knowledge.explain(first.result.claims[0].id);
      p.world.knowledge.contest(x.contradicting.proofs[0].proof);
    }
    if(test==='still-closed'){
      let touch;
      do touch=step();while(!touch.q.contact);
      assert.equal(touch.ok,false);
      assert(touch.q.context);
    }
    const q=last();
    assert(!q||!implication(q).context);
  }
});
