import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ceiling} from '../../scripts/unified/history-ceiling.mjs';
import {exercise,rules} from '../../scripts/unified/history-study.mjs';
import {openings} from '../../scripts/unified/history-world.mjs';
import {sources} from '../../scripts/unified/history-choice.mjs';
import {createHistory} from '../../src/gsa/knowledge/atlas/role-history.mjs';
import {due,continuation} from '../../src/gsa/knowledge/atlas/history-selection.mjs';

const bank=sources();
const [,v]=openings();
const play=(word,budget=12,options={})=>exercise(v,word,budget,{historyBank:bank,...options},true);

test('all hints are relations from previous episodes, invariant to order and repetition',()=>{
  const set=structuredClone(bank).reverse();
  for(const item of set)item.evidence.reverse();
  const a=play('222'),b=play('222',12,{historyBank:[...set,set[0]]});
  assert.deepEqual(a.commands,b.commands);
  assert.deepEqual(a.log[0].before.application.selected.live.map(x=>x.join('')),rules);
  assert.deepEqual(a.log.map(t=>t.before.application.selected),b.log.map(t=>t.before.application.selected));
  assert.throws(()=>createHistory({historyBank:[{...bank[0],target:'supplied'}]}));
  assert.throws(()=>createHistory({historyBank:bank,historyEvidence:bank[0]}));
  assert.throws(()=>createHistory({historyBank:[null]}));
  assert.throws(()=>createHistory({historyBank:Array(33).fill(bank[0])}));
  assert.throws(()=>createHistory({historyBank:bank,enumerateHistory:true}));
});

test('the duration of a condition depends on how much of its prefix survives',()=>{
  assert.equal(due([1,2,2],[2,2,2],2),4);
  assert.equal(due([1,2,2,1],[2,2,2],2),6);
  assert.equal(due([1,2,2,1],[2,2,1],2),3);
  assert.equal(due([1],[1,2],0),0);
  assert.equal(continuation([[1,2]],[1],1,1,{test:()=>false}),undefined);
});

test('the joint price never precludes feasible sets of experiments, exhaustively over length three',()=>{
  const words=rules.filter(w=>w.length===3);
  const meter={test:()=>true};
  for(const prefix of ['','1','2','11','12','21','22']){
    let tails=[''];
    for(let n=0;n<=7;n++){
      const covered=tails.map(t=>words.filter(w=>(prefix+t).includes(w)));
      for(let bits=1;bits<1<<words.length;bits++){
        const set=words.filter((_,i)=>bits>>i&1);
        const actual=Math.max(...covered.map(s=>s.filter(w=>set.includes(w)).length));
        const upper=continuation(set.map(w=>[...w].map(Number)),[...prefix].map(Number),2,n+3,meter);
        assert(actual<=upper.possible);
      }
      tails=tails.flatMap(t=>[t+1,t+2]);
    }
  }
});

test('if no motion follows, a lost prefix would leave four tests costing at least five operations',()=>{
  const a=play('222'),b=play('222',12,{historyChoice:'compare'});
  assert(a.credit&&!b.credit);
  assert.deepEqual(a.commands.slice(0,4),b.commands.slice(0,4));
  assert.notDeepEqual(a.commands[4],b.commands[4]);
  const options=a.log[4].before.application.selected;
  assert.equal(options.remaining,8);
  assert.equal(options.live.length,5);
  assert.deepEqual(options.alternatives.map(t=>t.delay.bounds[0].incoming),[[1,1,1,1],[1,1,1,2]]);
  assert.equal(options.role,2);
  assert.deepEqual(a.log.slice(0,5).map(t=>t.after.reply.history.selection.after),[10,9,7,5,1]);
  assert.equal(a.log[4].after.reply.history.effect,1);
});

test('a deadline never counts as an observation, missing induction and feedback remain separate',()=>{
  const x=play('21',2);
  assert.equal(x.log[0].before.application.selected.live.length,11);
  assert.equal(x.log[0].after.reply.history.selection.after,10);
  const y=play('21',6,{ignoreHistoryFeedback:true});
  assert.equal(y.log[0].after.reply.history.selection.after,11);
  assert.equal(play('21',6,{withdraw:['reasoning.induction.context']}).commands.length,0);
});

test('the independent ceiling permits incompatible hidden rules and actions with no effect',()=>{
  assert.equal(ceiling(['12','21'],1,2).possible,1);
  assert.equal(ceiling(['12','21'],1,3).possible,2);
  assert.equal(ceiling(rules,2,6).possible,5);
  assert.equal(ceiling(rules,2,12).possible,11);
  assert.throws(()=>ceiling(['11'],1,2));
  assert.throws(()=>ceiling(['2','2'],1,1));
});

test('the matched local calculation and enumerating all alternatives are strong controls',()=>{
  for(const w of ['21','112','222']){
    const a=play(w);
    assert.deepEqual(a.commands,play(w,12,{direct:true}).commands);
    const g=play(w,12,{historyBank:[],enumerateHistory:true});
    assert.deepEqual(a.commands,g.commands);
    assert.equal(g.log[0].before.application.selected.first,11);
    assert(a.peak<=32&&g.peak<=32&&!a.cuts&&!g.cuts);
  }
});
