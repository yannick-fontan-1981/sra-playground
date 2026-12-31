import {test} from 'node:test';
import assert from 'node:assert/strict';
import {episode,openings} from '../../scripts/unified/history-world.mjs';
import {memories,settings,minimum,kind,budget,topology,donors,unit} from '../../scripts/unified/history-population.mjs';
import {pair} from '../../scripts/unified/history-metrics.mjs';
import {centers} from '../../scripts/unified/indicator-world.mjs';

const [u,v]=openings();

test('a phase changes only after a movement, no channel discloses it',()=>{
  const two=episode(v,['2','22'],7),single=episode(v,'2',7);
  const send=(api,i)=>api.send({d:6,p:centers(v)[i]});
  assert.deepEqual(two.show(),single.show());
  assert.deepEqual(send(two,0),send(single,0));
  assert.deepEqual(send(two,3),send(single,3));
  const old=two.show();
  assert.deepEqual(send(two,15).frame,old.frame);
  assert(send(single,15).credit);
  assert(send(two,15).credit);
  assert.throws(()=>episode(v,[],7));
});

test('both partial sets are fixed before the target, and budgets do not depend on the target rule',()=>{
  const opts=settings(memories());
  assert.deepEqual(Object.keys(opts.a),['historyBank']);
  assert.deepEqual(Object.keys(opts.b),['historyBank']);
  assert.equal(opts.a.historyBank.length,4);
  assert.equal(opts.b.historyBank.length,4);
  assert.equal(new Set(Object.values(donors).flat()).size,8);
  for(const f of ['a','b'])for(const t of opts[f].historyBank){
    assert.deepEqual(Object.keys(t).sort(),['evidence','version']);
    assert(t.evidence.every(r=>Object.keys(r).sort().join('.')==='effect.past'));
  }
  assert.equal(kind('222'),'repetition');
  assert.equal(budget(3,'tight'),9);
  assert.equal(minimum(3,'2/21'),4);
});

test('graph clusters ignore pigments, layout scale and translation',()=>{
  assert.equal(topology(u),topology({...u,origin:[8,8],step:14,colors:u.colors.toReversed()}));
  assert.notEqual(topology(u),topology(v));
  assert.equal(unit(v,'open','open',[topology(v)]).overlap,true);
});

test('the matched estimate gives a copied topology no extra vote',()=>{
  const r=(s,a,b)=>({signature:s,arms:{a:{credit:a,commands:[]},b:{credit:b,commands:[]}}});
  const g=pair([r('i',true,false),r('i',true,false),r('j',false,true)],'a','b');
  assert.equal(g.gain,2);
  assert.equal(g.loss,1);
  assert.equal(g.avg,0);
  assert.equal(g.units,2);
  assert.equal(g.se,1);
});
