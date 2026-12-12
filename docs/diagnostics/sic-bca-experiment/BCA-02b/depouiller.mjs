// Separate process, after prediction. This scorer can see the target and labels.
// There is no dependency in either direction between it and the observer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {annotate} from '../BCA-02/reserve/controle.mjs';
import {createGame} from '../BCA-02/reserve/cible.mjs';

const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const report=JSON.parse(readFileSync(new URL('archives.json',import.meta.url)));
const at=control=>control.split(',').map(Number);
function testPoint(variant,commands,event,control) {
  const game=createGame(variant);
  let view=game.initial();
  for(const xy of commands.slice(0,event.n-1)) view=game.click(...xy);
  assert.equal(hash(view.frame),event.view);
  const next=game.click(...at(control));
  return {control,after:hash(next.frame),state:next.state,credit:next.levelsCompleted};
}
const verdict=[];
for(const [history,{events,grids}] of Object.entries(report.histories)) {
  assert.equal(hash({grids,events}),history);
  const names=report.files.filter(f=>f.history===history).map(f=>f.name);
  const variant=names[0][0];
  assert.deepEqual(names,[variant+'-all',variant+'-without-value']);
  const commands=events.map(e=>e.command),labels=annotate(variant,commands);
  assert.equal(events.length,55);
  // Score by the independently named subject in the *initial* public frame.
  const [sun,drop]=grids[events[0].view].board.subjects;
  assert.deepEqual([sun.emblem,drop.emblem],[[4,17,14,27],[50,17,58,27]]);
  const subjects={soleil:sun.source,goutte:drop.source};
  const values={},counts={};
  for(const [i,e] of events.entries()) {
    const label=labels[i];
    counts[label.type]=(counts[label.type]??0)+1;
    assert.equal(e.n,i+1);
    if(i) assert.equal(e.view,events[i-1].after);
    assert.equal(!!e.prediction,!!label.lecture);
    assert.equal(e.measurement==='confirmed',!!label.lecture);
    assert.equal(e.full?.kind==='reply',label.avant==='réponse');
    if(label.lecture) {
      const {source,valeur,premiere}=label.lecture;
      assert.equal(e.prediction.source,subjects[source]);
      assert.equal(e.evidence.pair.source,subjects[source]);
      assert.equal(e.link,'supported');
      assert.equal(e.write,premiere?'new':'corroboration');
      values[valeur]??=e.evidence.pair.value;
      assert.equal(e.evidence.pair.value,values[valeur]);
    } else assert.equal(e.write,undefined);
  }
  const ranks=predicate=>events.filter(predicate).map(e=>e.n);
  assert.deepEqual(ranks(e=>e.full?.kind==='measure'),[1,6]);
  assert.deepEqual(ranks(e=>e.full?.kind==='reply'),[53,54,55]);
  const [first,other,reply]=[events[0],events[5],events[52]];
  assert.deepEqual(first.full.gains.map(g=>g[1]),[1,1]);
  assert.deepEqual(other.full.gains.map(g=>g[1]),[0,1]);
  assert.deepEqual([other.withoutGain.kind,other.withoutGain.control],['reconfigure',first.full.control]);
  assert.equal(other.withoutRetention.control,first.full.control);
  assert.notEqual(events[27].after,events[26].after);
  assert.equal(events[26].evidence.pair.value,events[0].evidence.pair.value);
  assert.deepEqual(events[27].saved,[1,6]);
  assert.deepEqual(events[50].command,events[51].command);
  const bank=grids[reply.view].bank;
  assert.deepEqual(bank.requests,[drop.source]);
  for(const e of events.slice(52)) {
    assert.deepEqual(e.known,[1,6]);
    assert.equal(e.full.source,drop.source);
    assert.equal(e.full.control,reply.full.control);
    assert.equal(e.withoutRetention,null);
    assert.equal(e.withoutValue,null);
    assert.equal(bank.choices.find(p=>p.control===e.full.control).value,first.evidence.pair.value);
  }
  const test=(event,mode='full')=>testPoint(variant,commands,event,event[mode].control);
  const forks={first:test(first),other:test(other),repeat:test(other,'withoutRetention'),reply:test(reply)};
  assert.equal(forks.first.after,first.after);
  assert.equal(forks.other.after,other.after);
  assert.equal(forks.repeat.after,first.after);
  assert.deepEqual([forks.reply.state,forks.reply.credit],['WIN',1]);
  verdict.push({names,history,counts,compared:events.filter(e=>e.compared).length,
    offers:ranks(e=>e.full?.proposed),abstentions:ranks(e=>!e.full?.proposed).length,
    predictions:ranks(e=>e.prediction),falsePredictions:0,missedReadings:0,
    newFacts:ranks(e=>e.write==='new'),values,firstReplyView:reply.view,
    archived:labels.at(-1).soumission,isolatedTests:forks});
}
assert.equal(verdict.length,2);
const [a,b]=verdict;
assert.equal(a.firstReplyView,b.firstReplyView);
assert.notEqual(a.isolatedTests.reply.control,b.isolatedTests.reply.control);
assert.equal(a.values.horizontale,b.values.horizontale);
assert.notEqual(a.values.verticale,b.values.horizontale);
console.log(JSON.stringify(verdict,null,2));
