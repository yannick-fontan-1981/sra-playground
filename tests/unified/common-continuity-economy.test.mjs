import assert from 'node:assert/strict';
import test from 'node:test';
import {account,derive,undertake,validateFollow,signature} from '../../src/gsa/knowledge/common/service-network.mjs';
import {observe,profile} from '../../src/gsa/knowledge/common/service-interval.mjs';
import {compile,induce} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {opening,alternative,reunion} from '../../scripts/unified/continuity-examples.mjs';
import {chamber} from '../../scripts/unified/continuity-chamber.mjs';
import {menus} from '../../scripts/unified/continuity-draw.mjs';

function execute(view,law,store,extra={}){
  const engine=chamber(view,law),ops=[];
  const actor=undertake(view,store,{preview:'defer',recourse:{open:true},...extra});
  for(let op;(op=actor.next())!==undefined;){
    ops.push(op);
    actor.feedback(engine.apply(op));
  }
  return {...actor.report(),ops};
}
const sample=execute(opening,'steady',compile());
const learned=compile(induce(sample.receipts.map(t=>({...t,group:0})),1));
const scene={...opening,horizon:5,reset:false,
  moves:[...opening.moves,{on:[2],off:[0],add:[0],remove:[]}]};

test('reusing a planned continuation pays validation and preserves evidence',()=>{
  const ordinary=execute(scene,'reestablish',learned);
  const cached=execute(scene,'reestablish',learned,{continueProof:true});
  assert.deepEqual(cached.ops,[1,0,2,3,2]);
  assert.deepEqual(cached.receipts,ordinary.receipts);
  assert.equal(cached.proposals[1].recourse.validated,true);
  assert.equal(cached.cost.edges-cached.proposals[0].charge.edges,2);
  assert(cached.cost.searches<ordinary.cost.searches);
  const cheap=execute(scene,'reestablish',learned,{continueProof:true,economy:true});
  assert.equal(cheap.proposals[0].preview.shortcut,'unanimous');
  assert(cheap.cost.expansions<cached.cost.expansions);
  assert.deepEqual(cheap.receipts,ordinary.receipts);
});
test('a cached route cannot claim a stale holder, unpaid reset, changed effect, or impossible action',()=>{
  const board=derive(scene,account()),steps=[[7],[7,9],[9]];
  const span=steps.reduce(observe,null);
  const signal=signature(profile([...steps,[7,9]]));
  const follow={ops:[3,2],restart:false,signal};
  const context={follow,canReset:false,left:2,state:6,span,rejected:[]};
  const valid=validateFollow(board,context,account());
  assert.deepEqual(valid.ops,[3,2]);
  for(const changes of [{left:1},{state:0},{rejected:[signal]},
    {follow:{...follow,restart:true},left:7},{follow:{...follow,ops:[3,1]}},
    {follow:{...follow,signal:'invalid'}},{follow:{...follow,ops:[2,3]}}])
    assert.equal(validateFollow(board,{...context,...changes},account()),undefined);
  assert.equal(validateFollow(board,context,account({edges:1})),undefined);
});
test('the early exit preserves outcomes under all twelve laws, even when its forecast is denied',()=>{
  for(const v of [scene,opening,reunion,alternative])for(const law of menus.flat()){
    const a=execute(v,law,learned);
    const b=execute(v,law,learned,{continueProof:true,economy:true,direct:true});
    assert.deepEqual(b.ops,a.ops);
    assert.deepEqual(b.receipts,a.receipts);
  }
});
