import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extract,summarize} from '../../scripts/unified/evidence-after-motion.mjs';
import {measure,report} from '../../scripts/unified/test-uncovering.mjs';

// Fixed tall bar in front of a two-pixel mobile. A third equal jump
// should expose the whole body again. Supply neither jump to the reader.
function event(x,{missing=false,cover=true,action=4,credit=false}={}){
  const view=Array.from({length:15},()=>Array(24).fill(0));
  for(let y=5;y<=9;y++)view[y][9]=3;
  if(!missing)for(const i of [x,x+1])if(!cover||i!==9)view[7][i]=1;
  return {view,action,credit};
}
function pick(fate={}){
  const history=[event(2),event(5),event(8),event(11,{...fate,credit:true})];
  const a=extract(history),trial=measure(history,a.rows);
  return {history,exam:summarize([a]),a,trial,summary:report([{events:trial}])};
}
test('derive the contested site from a first step, then check a separate subsequent prediction',()=>{
  const {exam,summary}=pick();
  assert.equal(exam.accepted,1);assert.equal(exam.hidden,1);
  assert.equal(exam.resumed,1);
  assert.equal(summary.groups.noOther.both,1);assert.equal(summary.groups.pixels.n,0);
  assert.equal(summary.groups.united.n,1);
});
test('a misleading partial step cannot claim a successful continuation',()=>{
  const a=pick(),b=pick({missing:true});
  assert.equal(a.exam.accepted,b.exam.accepted);
  assert.equal(b.exam.resumed,0);
  assert.equal(b.summary.groups.noOther.n,1);
  assert.equal(b.summary.groups.noOther.both,0);
});
test('a subsequent command change prevents attributing any result to a repeated action',()=>{
  const {history}=pick();history[2].action=2;
  const t=extract(history),v=measure(history,t.rows);
  assert.equal(t.rows[0].follow,'other');assert.equal(v[0].condition,'other');
  assert.equal(report([{events:v}]).groups.all.n,0);
});
test('a public credit never substitutes for evidence of physical persistence',()=>{
  const {history}=pick();history[2].credit=true;
  const t=extract(history),v=measure(history,t.rows);
  assert.equal(t.rows[0].follow,'credit');assert.equal(v[0].condition,'credit');
});
