// Node 24. Read only the completed native trajectory and public game packets.
// Usage: node PRSM-verifier.mjs /path/to/sra-playground-at-the-tested-commit
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {game}=await import(pathToFileURL(resolve(process.argv[2]??'.','experiments/sic-g03-r04/arc3-v3/engine.mjs')));
const {rows,trajectorySha256,secondRun}=JSON.parse(readFileSync(new URL('./PRSM-clics.json',import.meta.url),'utf8'));

const act=([x,y])=>({id:6,data:{x,y}});
const diff=(a,b)=>a.reduce((n,row,y)=>n+row.filter((v,x)=>v!==b[y][x]).length,0);
// Only L2 in this skin. Validate both coloured faces on every stable frame.
function enabled(f){
  const count=(x,ink)=>f.slice(50,59).flatMap(row=>row.slice(x,x+11)).filter(v=>v===ink).length;
  const n=count(17,7),m=count(36,10);
  assert.ok((n===24&&m===33)||(n===0&&m===0));
  return n>0;
}
const halfWidths=[5,6,7,7,7,7,7,7,7,7,6,5];
const onAnswer=([x,y])=>[22,41].some(cx=>Math.abs(x-cx)<=halfWidths[y-49]);
const reset=([x,y])=>x>=0&&x<=6&&y>=0&&y<=6;
// Reconstitute the allowlisted V6 packets in wire order, without using an agent.
const wire=createHash('sha256');
function addPacket({frame,frames,availableActionIds,palette,state,level,levelsCompleted,stepIndex}){
  wire.update(JSON.stringify({frame,frames,availableActionIds,
    palette:palette.map(c=>c.toUpperCase()),state,level,levelsCompleted,stepIndex}));
}
const g=game();
let before=g.observe(),readyClicks=0,answers=0,restarts=0,opened=null;
const intervals=[],except=[],stable=[],answeredL1=[];
const strip=f=>f.slice(49,61).flatMap(row=>row.slice(15,49)).join(',');
let firstOpen,entry,closedClicks=0;
const closureDiffs=[];
const shape=f=>{
  const mapping=new Map();
  return strip(f).split(',').map(n=>{
    if(!mapping.has(n)) mapping.set(n,mapping.size);
    return mapping.get(n);
  }).join(',');
};
let shapeL1;
addPacket(before);
for(const [i,[level,xy,frames,pixels,credit]] of rows.entries()){
  const at=i+1,o=g.step(act(xy));
  assert.deepEqual([before.level,o.frames.length,diff(before.frame,o.frame),o.levelsCompleted,o.stepIndex],
    [level,frames,pixels,credit,at],'A'+at);
  if(before.level!==o.level) except.push([at,before.level,o.level]);
  if(at===24||at===58) stable.push(o.frame);
  if(at===70) {
    assert.deepEqual(xy,[12,3]);
    assert.deepEqual([o.level,o.levelsCompleted,frames,pixels],[2,1,1,0]);
  }
  if(at===25) { firstOpen=strip(o.frame);shapeL1=shape(o.frame); }
  if(at===34) entry=o.frame;
  if(level===1 && onAnswer(xy) && enabled(before.frame)) answeredL1.push(at);
  if(level===2){
    const active=enabled(before.frame),after=enabled(o.frame);
    assert.equal(active,opened!==null);
    assert.equal(active,strip(before.frame)===firstOpen);
    assert.equal(active,shape(before.frame)===shapeL1);
    if(!active && onAnswer(xy)) closedClicks++;
    if(reset(xy)) restarts++;
    if(active) {
      readyClicks++;
      if(onAnswer(xy)) answers++;
      if(!after){
        assert.ok(reset(xy),'unexplained closure A'+at);
        const hideSpeed=f=>f.map((row,y)=>y>6?row:row.slice(0,57));
        assert.deepEqual(hideSpeed(o.frame),hideSpeed(entry));
        closureDiffs.push(diff(o.frame,entry));
        intervals.push([opened,at]);
        opened=null;
      }
    }else if(after) opened=at;
  }
  addPacket(o);
  if(at===secondRun.paidPrefix){
    assert.equal(wire.copy().digest('hex'),secondRun.trajectorySha256);
    assert.deepEqual([readyClicks,answers,restarts,intervals.length,opened],[41,0,65,18,null]);
    assert.equal(closedClicks,39);
    assert.equal(intervals.filter(([a,b])=>b===a+1).length,11);
  }
  before=o;
}
assert.equal(wire.digest('hex'),trajectorySha256);
assert.equal(secondRun.paidPrefix,555);
assert.equal(rows.length,563);
assert.deepEqual(except,[[34,1,2]]);
assert.deepEqual([before.level,before.levelsCompleted],[2,1]);
assert.deepEqual([readyClicks,answers,restarts,intervals.length,opened],[42,0,66,19,null]);
assert.deepEqual(intervals[0],[123,131]);
assert.equal(diff(...stable),251);
assert.deepEqual([112,123].map(k=>rows[k-1][1]),[[12,36],[12,36]]);
assert.deepEqual(answeredL1,[31,34]);
assert.equal(closedClicks,39);
assert.equal(closureDiffs.filter(x=>x===0).length,10);
assert.equal(closureDiffs.filter(x=>x===18).length,9);
assert.equal(intervals.filter(([a,b])=>b===a+1).length,12);
console.log({answeredL1,closedClicks,readyClicks,answers,restarts,intervals});

// Vary only the two answer actions after each public opening, outside SIC.
const paths=[];
for(const start of [25,123]){
  for(const pair of [[0,0],[0,1],[1,0],[1,1]]){
    const other=game();
    for(const row of rows.slice(0,start)) other.step(act(row[1]));
    const at=other.observe();
    assert.ok(enabled(at.frame));
    for(const side of pair) other.step(act([side===0?22:41,54]));
    const end=other.observe();
    if(end.level!==at.level){
      assert.equal(end.level,at.level+1);
      assert.equal(end.levelsCompleted,at.levelsCompleted+1);
      paths.push([start,pair.join('')]);
    }
  }
}
assert.deepEqual(paths,[[25,'10'],[123,'01']]);
console.log({paths});
