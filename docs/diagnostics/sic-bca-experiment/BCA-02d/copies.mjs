// A fresh, forced archive prefix, then a single isolated intervention.
// This scorer never asks the new observer to play a game.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame} from '../BCA-02/reserve/cible.mjs';
import {annotate} from '../BCA-02/reserve/controle.mjs';
import {id} from '../BCA-02b/indices.mjs';
const {archives,histories}=JSON.parse(readFileSync(new URL('archives.json',import.meta.url)));
const point=c=>c.split(',').map(Number);
const results=[];
for(const [name,key] of Object.entries(archives)) {
  const v=name[0],{plans,log,facts}=histories[key];
  const at=i=>log[i-1], plan=i=>plans[at(i).plan];
  const actions=log.map(t=>t.sent);
  const labels=annotate(v,actions);
  function copy(n,xy) {
    const g=createGame(v);
    for(const p of actions.slice(0,n-1)) g.click(...p);
    assert.equal(id(g.initial().frame),plan(n).frame);
    if(!xy) return {cost:0,after:plan(n).frame,state:g.initial().state};
    const ret=g.click(...xy);
    return {cost:1,xy,after:id(ret.frame),state:ret.state};
  }
  const counts={},early=[];
  for(const {index:n,type} of labels) {
    const event=at(n),p=plan(n);
    const original=copy(n,event.sent);
    assert.equal(event.after,original.after);
    const expected={retour:'back',lecture:'read',ouverture:'open',soumission:'deposit'}[type]??null;
    const cmp=counts[String(event.expected)+'/'+type]??=0;
    counts[String(event.expected)+'/'+type]=cmp+1;
    if(expected) assert.equal(event.expected,expected);
    if(p.advice.control) {
      const trial=copy(n,point(p.advice.control));
      const [out]=annotate(v,[...actions.slice(0,n-1),trial.xy]).slice(-1);
      assert.equal(out.type,{back:'retour',read:'lecture',open:'ouverture'}[p.advice.kind]);
    }
  }
  assert.equal(facts.length,2);
  for(const [n,k] of [[2,5],[7,8],[9,52]]) {
    const p=plan(n);
    const trial=copy(n,point(p.advice.control));
    assert.equal(trial.after,at(k).after);
    assert.equal(at(n).result,'no_visible_effect');
    assert.equal(p.original,undefined);
    assert.equal(p.advice.kind,k===52?'open':'back');
    assert.equal(copy(n,null).after,p.frame);
    const span=labels.slice(n-1,k-1);
    early.push({n,k,advice:p.advice,actual:at(n).sent,trial,omitted:k-n,
      inert:span.filter(x=>x.type==='inactif').length,withoutChange:p.withoutChange,
      withoutReuse:p.withoutReuse});
  }
  assert.deepEqual(at(51).sent,at(52).sent);
  assert.deepEqual([at(51).expected,at(52).expected],['back','open']);
  assert.equal(plan(2).options[0].reused,null);
  assert.equal(plan(7).options[0].reused.to,at(5).after);
  assert.deepEqual([plan(6).advice.kind,plan(6).visits.length,plan(6).missing.length],['read',1,1]);
  assert.equal(plan(6).facts[0],facts[0].returned);
  assert.equal(plan(6).options[0].changed,false);
  assert.equal(plan(9).options[0].changed,true);
  assert.equal(plan(9).withoutChange,'hold');
  assert.deepEqual(plan(9).facts,plan(53).facts);
  assert.equal(plan(53).proof,facts[0].returned);
  const gate=point(plan(6).options[0].control);
  const premature=copy(6,gate);
  assert.equal(premature.after,plan(6).frame);
  const late=copy(9,gate);
  assert.equal(late.after,plan(53).frame);
  assert.equal(plan(53).advice.kind,'hold');
  const hold=copy(53,null),explore=copy(53,at(55).sent),conditional=copy(53,point(plan(53).reply));
  assert.equal(explore.state,v==='A'?'WIN':'GAME_OVER');
  assert.equal(conditional.state,'WIN');
  assert.equal(hold.state,'NOT_FINISHED');
  assert.equal(copy(53,at(52).sent).after,hold.after);
  // The conditional deposit is an intervention at the historical bank.
  // Never infer that the observer would have reached it under its own control.
  results.push({name,counts,early,premature,late,hold,explore,conditional});
}
console.log(JSON.stringify(results,null,2));
