// Independent scoring of the JSON lines from lire-prefixes.mjs.
// The isolated interventions restore only the archived prefix on a fresh copy.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createGame} from '../BCA-02/reserve/cible.mjs';
import {createPrismesBackend} from '../../../../src/runtime/prismes-backend.ts';

const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const at=p=>p.split(',').map(Number);
const load=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {histories}=load('archives.json');
const commands=Object.values(histories)[0].events.map(e=>e.command);
const sessions=[];
let actions=[],pending;
for await(const line of createInterface({input:process.stdin})) {
  const entry=JSON.parse(line);
  if(entry.before) {
    assert.equal(pending,undefined);
    pending=entry;
  } else if(entry.after) {
    assert.ok(pending);
    actions.push({...pending,...entry});
    pending=undefined;
  } else {
    assert.ok(entry.last);
    assert.equal(pending,undefined);
    sessions.push({actions,...entry});
    actions=[];
  }
}
assert.equal(sessions.length,10);
assert.deepEqual(actions,[]);
assert.equal(pending,undefined);

const tests=[];
for(const order of [[1,5,6,8,52],[6,8,1,5,52]]) for(const variant of ['A','B']) {
  const s=sessions.shift(),game=createGame(variant);
  assert.equal(s.actions.length,order.length);
  let view=game.initial();
  for(const [j,n] of order.entries()) {
    const a=s.actions[j];
    assert.equal(hash(view.frame),a.before);
    view=game.click(...commands[n-1]);
    assert.equal(hash(view.frame),a.after);
    assert.equal(!!a.forecast,j===0 || j===2);
    if(a.forecast) {
      assert.equal(a.link,'supported');
      assert.equal(a.measurement,'confirmed');
      assert.equal(a.forecast.source,s.facts[j/2].source);
    }
    if(j===2) assert.equal(a.decision,a.forecast.control);
  }
  assert.equal(s.last,hash(view.frame));
  assert.equal(s.facts.length,2);
  const used=s.facts.findIndex(f=>f.source===s.subject);
  assert.equal(used,order[0]===1?0:1);
  const tested=game.click(...at(s.reply));
  assert.equal(tested.state,'WIN');
  tests.push({variant,order,readers:s.facts.map(f=>f.control),requestedReading:used+1,
    choice:s.reply,view:s.last,isolatedReturn:tested.state});
}
assert.equal(new Set(tests.map(t=>t.view)).size,1);
assert.equal(tests[0].choice,tests[2].choice);
assert.equal(tests[1].choice,tests[3].choice);
assert.notEqual(tests[0].choice,tests[1].choice);

const recorded=load('../preuves/integration.json').events;
const all=sessions.flatMap(s=>s.actions);
assert.equal(all.length,recorded.length);
const falseOffers=[];
for(const [i,a] of all.entries()) {
  assert.equal(a.after.slice(0,16),recorded[i].frame);
  assert.equal(a.forecast,null);
  if(!a.decision) continue;
  const game=createPrismesBackend();
  let view=await game.dispatch({type:'load',code:'PRSM'});
  const click=([x,y])=>game.dispatch({type:'action',actionId:6,data:{x,y}});
  for(const e of recorded.slice(0,i)) view=await click(e.action);
  assert.equal(hash(view.frame),a.before);
  const next=await click(at(a.decision));
  assert.deepEqual(next.frame,view.frame);
  assert.equal(view.levelsCompleted,next.levelsCompleted);
  falseOffers.push({n:i+1,grid:a.before,proposed:a.decision,recorded:recorded[i].action,
    changed:false,creditDelta:0});
}
assert.deepEqual(falseOffers.map(a=>a.n),[6,20]);
console.log(JSON.stringify({fixedPrefixes:tests,otherInterface:{opportunities:all.length,
  actualCommandsWithReadingHypothesis:0,abstentions:all.length-falseOffers.length,falseOffers}},null,2));
