import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TaughtInquiry } from '../src/gsa/taught-inquiry.mjs';
import { actionRole, context, regions, outcome, flatten, anticipate } from '../src/gsa/interaction-evidence.mjs';
import prior from '../src/gsa/taught-model.mjs';
import { isA, WorldGraph } from '../src/gsa/world-schema.mjs';

const grid=(x,y,color=8)=>{
  const a=Array.from({length:64},()=>Array(64).fill(1));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)a[y+i][x+j]=color;
  return a;
};
const board=(rows,id='a')=>({rows,o:{frame_hash:id,available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4','ACTION5','ACTION6']},left:12});
const input=id=>({command:{action_ref:'ACTION'+id,data:{}}});

test('an intervention is a hypothesis about a visible response, not proof of a goal',()=>{
  const w=new WorldGraph('frame',1);
  const a=w.node('a','intervention'),b=w.node('b','display');
  assert(isA('intervention','event'));
  const h=w.echo(w.link(a,'responseTo',b));
  assert.equal(h.status,'open');assert.equal(h.expects,'transformation');
  assert.throws(()=>w.echo(w.link(b,'responseTo',a)));
});

test('descriptors ignore pigment and absolute position within a region',()=>{
  const x=regions(flatten(grid(16,19,3))),y=regions(flatten(grid(34,25,11)));
  const a=x.parts[x.labels[16+19*64]],b=y.parts[y.labels[34+25*64]];
  assert.deepEqual(a.features,b.features);assert.notEqual(a.at,b.at);
  assert.equal(context([5,6,7]),context([6,5]));
  assert.equal(actionRole(2,{id:1}),'reverse');
  assert.equal(actionRole(3,{id:1}),'turn');
  assert.equal(actionRole(6,{id:6,at:20},20),'repeat-point');
  assert.equal(actionRole(6,{id:6,at:20},22),'point');
});

test('distinguish local, remote, coupled, silent and directional effects from level credit',()=>{
  const a=flatten(grid(16,19)),b=flatten(grid(16,19,7)),c=grid(16,19);
  const at=19*64+16;
  c[55][54]=4;
  assert.equal(outcome(a,a,6,at,false),'still');
  assert.equal(outcome(a,b,6,at,false),'local');
  assert.equal(outcome(a,flatten(c),6,at,false),'remote');
  assert.equal(outcome(b,flatten(c),6,at,false),'coupled');
  assert.equal(outcome(a,flatten(grid(17,19)),4,undefined,false),'aligned');
  assert.equal(outcome(a,a,6,at,true),'credit');
});

test('no model key stores an absolute position, game, palette or replay',()=>{
  const permitted=/^[a-z*\d/-]+$/;
  for(const field of ['actions','sites','effects','support']){
    for(const [name,row] of Object.entries(prior[field])){
      assert(permitted.test(name));assert(!/\d/.test(name));
      for(const [k,v] of Object.entries(row)){
        assert(permitted.test(k)&&Number.isFinite(v));
        assert(!/\d{2,}/.test(k));
      }
    }
  }
  assert.equal(anticipate({effects:{}},'unseen','turn',4),'aligned');
});

test('two refusals invite a cross-modal test, the empty budget and a new level suppress it',()=>{
  const b=board(grid(17,24)),t=new TaughtInquiry();
  assert.equal(t.propose(b),undefined);
  t.observe(b,input(1),b);assert.equal(t.propose(b),undefined);
  t.observe(b,input(2),b);assert.equal(t.propose({...b,left:0}),undefined);
  const p=t.propose(b);
  assert.equal(p.command.action_ref,'ACTION6');
  assert.equal(p.induction.taught.schema,'responseTo');
  assert.equal(p.test(b),p.induction.taught.effect==='still');
  assert.equal(new TaughtInquiry().propose(b),undefined);
  t.observe(b,p,b);
  assert.notDeepEqual(t.propose(b)?.command,p.command);
});

test('guard keeps productive movement and does not replace pointer-only exploration',()=>{
  const b=board(grid(17,24)),c=board(grid(21,24),'b'),t=new TaughtInquiry();
  t.observe(b,input(4),c);
  t.observe(c,input(1),c);t.observe(c,input(2),c);
  assert.equal(t.propose(c),undefined);
  const a={...b,o:{...b.o,available_action_refs:['ACTION6','ACTION7']}};
  const other=new TaughtInquiry();
  for(let i=0;i<11;i++)other.observe(a,{command:{action_ref:'ACTION6',data:{x:i,y:i}}},a);
  assert.equal(other.propose(a),undefined);
});
