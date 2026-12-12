// The only adaptive intervention on a game copy is one isolated point.
// All replay prefixes are external, fixed before comparing any advice.
import assert from 'node:assert/strict';
import {createGame} from '../BCA-02/reserve/cible.mjs';
import {packets} from '../BCA-02b/flux.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {veille} from './veille.mjs';
const point=c=>c.split(',').map(Number);

function copy(variant,path) {
  const game=createGame(variant),o=veille(game.initial().frame),trace=[];
  function step(xy) {
    const pre=o.before(),send=o.sent(xy),seal=id([pre,send]);
    const packet=game.click(...xy),out=o.returned(packet.frame);
    assert.equal(id([pre,send]),seal);
    trace.push({pre,send,out});
    return {xy,seal,kind:send.kind,effect:out.effect,question:out.request,
      image:out.outcome.after,state:packet.state,credit:packet.levelsCompleted};
  }
  path.forEach(step);
  return {pre:o.before(),history:id(trace),trace,step,next:o.before};
}

const archives=[],forks=[];
for(const variant of ['A','B']) {
  const path=[],grids=[];
  for await(const {rows,xy} of packets(new URL('../BCA-02/recus/'+variant+'-all.jsonl.gz',import.meta.url)))
    if(rows) grids.push(id(rows)); else path.push(xy);
  const past=copy(variant,path);
  assert.deepEqual(past.trace.map(t=>t.out.outcome.after),grids.slice(1));
  const spots=[];
  for(const [n,target] of [[2,5],[7,8],[9,52],[52,52]]) {
    const c=copy(variant,path.slice(0,n-1));
    const a=c.pre.action;
    assert.deepEqual(c.pre,past.trace[n-1].pre);
    assert.equal(c.pre.plan.frame,grids[n-1]);
    const attempt=c.step(point(a.control));
    assert.equal(attempt.image,grids[target]);
    assert.equal(attempt.kind,a.kind);
    assert.equal(attempt.effect,target===52?'bank':'board');
    const after=c.next();
    assert.deepEqual(after.plan.facts,c.pre.plan.facts);
    if(target===52) {
      assert.equal(attempt.question,'same');
      assert.equal(after.conditionalCopy,past.trace[52].pre.conditionalCopy);
      assert.equal(after.action.kind,'hold');
    }
    spots.push({n,history:c.history,historical:path[n-1],advice:a,attempt,firstSameGrid:target,
      localSaving:target-n,conditionalCopy:after.conditionalCopy,withoutContrast:c.pre.withoutContrast});
  }
  const bank=copy(variant,path.slice(0,52)).pre;
  const opposite=bank.plan.bank.choices.find(p=>p.control!==bank.conditionalCopy).control;
  const contrasts={};
  for(const [label,control] of Object.entries({copy:bank.conditionalCopy,opposite,exploration:String(path[54])})) {
    const c=copy(variant,path.slice(0,52));
    assert.deepEqual(c.pre,bank);
    contrasts[label]=c.step(point(control));
    assert.equal(contrasts[label].kind,'deposit');
  }
  assert.equal(contrasts.copy.state,'WIN');
  assert.equal(contrasts.opposite.state,'GAME_OVER');
  assert.equal(contrasts.exploration.state,variant==='A'?'WIN':'GAME_OVER');
  assert.equal(bank.plan.answer.withoutTarget,null);
  assert.equal(bank.plan.answer.withoutOthers,bank.conditionalCopy);
  archives.push({variant,spots,bank:{hold:bank.action,withoutRequestedFact:bank.plan.answer.withoutTarget,
    withoutOther:bank.plan.answer.withoutOthers,contrasts}});

  const [a,b,c,d]=[1,5,6,8].map(n=>path[n-1]);
  for(const [first,back,other,backOther] of [[a,b,c,d],[c,d,a,b]]) {
    const prefix=[first,back];
    const root=copy(variant,prefix);
    const trials={};
    for(const [label,extra] of Object.entries({immediate:[],repeat:[first,back],complete:[other,backOther],
      retest:[other,backOther,first,back]})) {
      const p=copy(variant,[...prefix,...extra]);
      assert.deepEqual(p.trace.slice(0,prefix.length),root.trace);
      if(extra.length) assert.deepEqual(p.trace[prefix.length].pre,root.pre);
      else assert.deepEqual(p.pre,root.pre);
      const pre=p.pre;
      const candidate=pre.candidates[0];
      assert.equal(pre.candidates.length,1);
      const attempt=p.step(point(candidate.control));
      const next=p.next(),ok=label==='complete'||label==='retest';
      assert.equal(attempt.effect,ok?'bank':'inert');
      assert.equal(pre.action.kind,ok?'open':'read');
      assert.equal(pre.withoutContrast.kind,ok?'hold':'read');
      assert.deepEqual(next.plan.facts,pre.plan.facts);
      assert.equal(!!next.conditionalCopy,ok);
      if(ok) assert.equal(next.conditionalCopy,bank.conditionalCopy);
      trials[label]={extra,cost:extra.length+1,pre:id(pre),action:pre.action,
        checkingSample:pre.checkingSample,changed:candidate.changed,visited:pre.visited.length,
        attempt,copy:next.conditionalCopy};
    }
    assert.equal(trials.complete.attempt.image,trials.retest.attempt.image);
    // Probe a seemingly locked point first. A failed attempt may be reconsidered
    // after a distinct read, while a repetition leaves the suspension in force.
    const test=point(root.pre.candidates[0].control);
    for(const [move,ret,distinct] of [[first,back,false],[other,backOther,true]]) {
      const q=copy(variant,[...prefix,test,move,ret]);
      assert.deepEqual(q.trace[2].pre,root.pre);
      assert.equal(q.trace[2].out.effect,'inert');
      assert.equal(q.trace[3].pre.candidates[0].suspended,true);
      assert.equal(q.pre.candidates[0].suspended,!distinct);
      const result=q.step(test);
      assert.equal(result.effect,distinct?'bank':'inert');
      trials[distinct?'blockedThenComplete':'blockedThenRepeat']={cost:4,action:q.pre.action,result};
    }
    forks.push({variant,prefix,history:root.history,oneFact:root.pre.plan.facts[0],
      abstain:{cost:0,phase:root.pre.phase,answer:null},trials});
  }
}
console.log(JSON.stringify({archives,forks},null,2));
