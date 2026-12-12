// Offline analysis of a completed run only. No solver import or worker input.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {game} from '../../../experiments/sic-g03-r04/arc3-v3/engine.mjs';
const {rows}=JSON.parse(readFileSync(new URL('./trace.json',import.meta.url),'utf8'));
const action=([x,y])=>({id:6,data:{x,y}});
const g=game();
let before=g.observe();
let unchanged=0;
const changes=[];
for(const [i,[level,xy,frames,pixels,credited]] of rows.slice(0,69).entries()) {
  const next=g.step(action(xy));
  const delta=before.frame.reduce((n,row,y)=>n+row.filter((v,x)=>v!==next.frame[y][x]).length,0);
  assert.deepEqual([before.level,next.frames.length,delta,next.levelsCompleted],
    [level,frames,pixels,credited],'A'+(i+1));
  if(!delta) unchanged++;
  if(next.level!==level) changes.push([i+1,level,next.level,next.levelsCompleted]);
  before=next;
}
assert.deepEqual(changes,[[34,1,2,1]]);
// Historical A70 was a jump to L1. The amended board stays exactly at L2.
assert.deepEqual(rows[69][1],[12,3]);
const now=g.step(action(rows[69][1]));
assert.equal(now.level,2);
assert.equal(now.levelsCompleted,1);
assert.deepEqual(now.frame,before.frame);
assert.equal(now.frames.length,1);
assert.equal(now.stepIndex,before.stepIndex+1);
console.log('PRSM_A70',now.level,now.levelsCompleted);
const sequence=(i,n)=>rows.slice(i-1,i-1+n).map(row=>row[1]);
assert.deepEqual(sequence(1,25),sequence(35,25));
assert.deepEqual(sequence(1,34),sequence(71,34));
console.log({changes,unchanged});

// Detect the visible faces of the two enabled answer pads in the first skin.
// This diagnostic is specific to the rendering. No reads of the host state.
function trial(index,xy) {
  const session=game();
  for(const prior of sequence(1,index-1)) session.step(action(prior));
  const {frame,level,frames}=session.step(action(xy));
  const count=(x,ink)=>frame.slice(50,59).flatMap(row=>row.slice(x,x+11)).filter(v=>v===ink).length;
  return {index,level,xy,frames:frames.length,faces:[count(17,7),count(36,10)]};
}
const trials=[25,59].flatMap(i=>[[12,36],[47,36]].map(xy=>trial(i,xy)));
assert.deepEqual(trials.map(t=>t.faces),[[0,0],[24,33],[24,33],[0,0]]);
console.log(trials);
