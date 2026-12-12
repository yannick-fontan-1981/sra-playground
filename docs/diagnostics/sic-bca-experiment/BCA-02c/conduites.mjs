// Fixed-prefix auditor. No proposal selects the navigation or the prefix.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame} from '../BCA-02/reserve/cible.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {packets} from '../BCA-02b/flux.mjs';
import {monitor} from './indice-panneau.mjs';
import {observe} from '../BCA-02b/observateur.mjs';
import {observer} from './observateur.mjs';

const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const xy=s=>s.split(',').map(Number);
const commands=Object.values(load('../BCA-02b/archives.json').histories)[0].events.map(a=>a.command);
const [first,back,other,backOther,open]=[1,5,6,8,52].map(n=>commands[n-1]);
const orders=[[first,back,other,backOther],[other,backOther,first,back]];

function at(variant,prefix) {
  const g=createGame(variant);
  const initial=g.initial().frame, o=observer(initial);
  const trace=[];
  function step(point) {
    const pre=o.before(), forecast=o.sent(point);
    const result=g.click(...point);
    const local=o.returned(result.frame);
    trace.push({pre,point,forecast,local});
    return {result,local};
  }
  for(const point of prefix) step(point);
  return {step,trace,pre:o.before(),view:g.initial(),read:o.before};
}
const captures=[],forks=[];
for(const variant of ['A','B']) {
  for(const order of orders) {
    const taken=order.slice(0,2);
    const ref=at(variant,taken);
    const p=ref.pre;
    assert.equal(p.cues.length,1);
    assert.equal(p.missing.length,1);
    assert.equal(p.read.source,p.missing[0]);
    assert.equal(p.answer.focus,null);
    const want=p.facts[0].source===p.cues[0];
    assert.equal(p.purpose,want?'test_access_or_extend_coverage':'possible_requested_value');
    const routes=[];
    for(const [label,attempt] of [['openNow',[]],['repeat',taken],['complement',order.slice(2)]]) {
      const copy=at(variant,taken);
      assert.deepEqual(copy.view,ref.view);
      assert.deepEqual(copy.trace,ref.trace);
      assert.deepEqual(copy.pre,p);
      for(const move of attempt) copy.step(move);
      const beforeOpening=copy.read();
      const opening=copy.step(open);
      const after=copy.read();
      const success=label==='complement';
      assert.equal(!!after.bank,success);
      assert.equal(opening.local.changed,success);
      assert.equal(after.facts.length,success?2:1);
      assert.deepEqual(after.facts[0],p.facts[0]);
      if(!success) {
        assert.deepEqual(after,p);
        routes.push({label,cost:attempt.length+1,opened:false,stillSuggested:after.read.control});
        continue;
      }
      assert.equal(beforeOpening.read,null);
      // Replay those same sends without storing either reading. Opening
      // is a property of the game, independent of the observer's memory.
      const empty=createGame(variant), amnesia=observe(empty.initial().frame,'without-retention');
      for(const point of [...order,open]) {
        amnesia.consider();
        amnesia.predict(point);
        assert.deepEqual(amnesia.update(empty.click(...point).frame).facts,[]);
      }
      assert.deepEqual(empty.initial(),opening.result);
      assert.deepEqual(amnesia.consider().bank,after.bank);
      assert.equal(amnesia.consider().decision,null);
      const a=after.answer;
      assert.equal(p.cues[0],a.target);
      assert.equal(a.proof.returned,after.facts[want?0:1].returned);
      assert.equal(a.focus,a.raw);
      assert.equal(a.withoutOthers,a.focus);
      assert.deepEqual([a.withoutTarget,a.withoutComparison,a.strictWithoutOthers],[null,null,null]);
      const trials={};
      // Independently restore the same public prefix for every effective policy.
      for(const key of ['raw','focus','withoutOthers']) {
        const twin=at(variant,[...order,open]);
        assert.deepEqual(twin.pre,after);
        assert.deepEqual(twin.view,opening.result);
        const {result,local}=twin.step(xy(twin.pre.answer[key]));
        assert.equal(local.reply,'changed_only');
        assert.equal(result.state,'WIN');
        trials[key]={control:a[key],state:result.state,credit:result.levelsCompleted};
      }
      // Wrong side on the very same prefix establishes sensitivity to the point.
      const wrong=at(variant,[...order,open]);
      assert.deepEqual(wrong.pre,after);
      const alt=after.bank.choices.find(c=>c.control!==a.focus);
      assert.equal(wrong.step(xy(alt.control)).result.state,'GAME_OVER');
      routes.push({label,cost:attempt.length+1,opened:true,bank:after.frame,
        noMemory:{sameOpening:true,reply:amnesia.consider().decision},
        preHash:id(after),proof:a.proof,requestedReading:want?1:2,trials,opposite:'GAME_OVER',
        withoutTarget:a.withoutTarget,withoutComparison:a.withoutComparison,
        strictWithoutOthers:a.strictWithoutOthers});
    }
    forks.push({variant,taken,view:p.frame,knownRequested:want,
      suggested:p.read,purpose:p.purpose,routes});
  }
}
assert.equal(new Set(forks.map(f=>f.routes[2].bank)).size,1);
assert.equal(new Set(forks.map(f=>f.routes[2].trials.focus.control)).size,2);

// Read every archived dispatch. Only the scorer below knows its archive label.
for(const {name} of load('../BCA-02b/archives.json').files) {
  let o,guard,command;
  const guarded=[];
  const trace=[];
  for await(const {rows,xy:point} of packets(new URL('../BCA-02/recus/'+name+'.jsonl.gz',import.meta.url))) {
    if(!o) {o=observer(rows); guard=monitor(rows); continue;}
    if(point) {
      const pre=o.before(), alternative=guard.proposal();
      assert.deepEqual(alternative.raw,pre.raw);
      if(pre.read) guarded.push({frame:pre.frame,control:pre.read.control,
        external:alternative.external,retained:alternative.conservative});
      guard.predict(point);
      command={pre,point,forecast:o.sent(point)};
    } else {
      trace.push({...command,local:o.returned(rows)});
      guard.update(rows);
      command=null;
    }
  }
  assert.equal(trace.length,55);
  const proposed=trace.flatMap(({pre},i)=>pre.answer.focus?[i+1]:[]);
  assert.deepEqual(proposed,[53,54,55]);
  const initial=trace[0].pre, next=trace[5].pre, reply=trace[52].pre;
  assert.equal(initial.read.source,initial.cues[0]);
  assert.equal(next.facts[0].source,initial.cues[0]);
  assert.equal(next.read.source,next.missing[0]);
  assert.equal(next.purpose,'test_access_or_extend_coverage');
  assert.equal(reply.answer.proof.returned,trace[0].local.after);
  const variant=name.split('-')[0],prefix=trace.slice(0,52).map(t=>t.point);
  const twin=at(variant,prefix);
  assert.deepEqual(twin.pre,reply);
  const verdict=twin.step(xy(reply.answer.focus)).result.state;
  assert.equal(verdict,'WIN');
  assert.equal(guarded.length,2);
  assert.equal(guarded[0].retained,guarded[0].control);
  assert.equal(guarded[1].retained,null);
  const probe=at(variant,prefix.slice(0,5));
  assert.deepEqual(probe.pre,next);
  const tested=probe.step(xy(next.read.control));
  assert.equal(tested.local.link,'supported');
  assert.equal(tested.local.local,'provisional');
  assert.equal(tested.local.facts.length,2);
  captures.push({name,guarded,rejectedReadTest:tested.local.local,history:id(trace),earlyRequest:initial.cues[0],afterFirst:next.purpose,
    proposed,A53:reply.answer.focus,verdict});
}
assert.equal(new Set(captures.map(c=>c.history)).size,2);
console.log(JSON.stringify({forks,captures},null,2));
