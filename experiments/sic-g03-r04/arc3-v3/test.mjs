// Targeted human-edition checks, without a solver, private solution API or SDK.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {toV6PublicObservation,validateV6PublicObservation} from '../../../src/runtime/v6-agent-protocol.ts';
import {game,fresh,observe,transition} from './engine.mjs';
import {region} from './board.mjs';

const colors='FFFFFF CCCCCC 999999 666666 333333 000000 E53AA3 FF7BCC F93C31 1E93FF 88D8F1 FFDC00 FF851B 921231 4FCC30 A356D6'
  .split(' ').map(v=>'#'+v);
const act=(x,y)=>({id:6,data:{x,y}});
const probe=i=>act(i?51:12,36);
const pick=i=>act(i?41:22,54);
const witness=[['01','10'],['00','01'],['11','11'],['10','10'],['011','00'],['100','11']];
const digest=data=>createHash('sha256').update(data).digest('hex');
const page=execFileSync(process.execPath,[fileURLToPath(new URL('./offline.mjs',import.meta.url))],{encoding:'utf8'});
assert.equal(page.slice(page.indexOf('<body>')),'<body><canvas width="64" height="64"></canvas></body></html>');
assert.match(page,/canvas\{display:block;width:64px;height:64px/);
assert.doesNotMatch(page,/fillText|strokeText|<button|<input|<svg|<img|<video|\balert\(|textContent|innerHTML|\bsrc=|\bfetch\(/);
let receipts=0, frames=0;
function check(o){
  const p=validateV6PublicObservation(toV6PublicObservation(o,o.stepIndex));
  assert.deepEqual(p.palette,colors);
  assert.deepEqual(p.availableActionIds,p.state==='WIN'?[]:[6]);
  assert.ok(['NOT_FINISHED','WIN'].includes(p.state));
  assert.deepEqual(o.frame,o.frames.at(-1));
  assert.equal(o.frameDurationsMs.length,p.frames.length);
  assert.equal(o.frameDurationsMs.at(-1),0);
  assert.ok(o.frameDurationsMs.slice(0,-1).every(ms=>ms>0));
  for(const image of p.frames){
    assert.equal(image.length,64);
    let used=0;
    for(const row of image) {
      assert.equal(row.length,64);
      assert.ok(row.every(v=>Number.isInteger(v)&&v>=0&&v<16));
      for(const v of row) used|=1<<v;
    }
    assert.equal(used,65535);
    frames++;
  }
  receipts++;
  return o;
}
const g=game();
const opening=check(g.observe());
// A preview that suppresses scripts must still have the exact same raster.
const png=Buffer.from(page.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1],'base64');
const chunks={};
for(let k=8;k<png.length;){
  const size=png.readUInt32BE(k);
  chunks[png.toString('ascii',k+4,k+8)]=png.subarray(k+8,k+8+size);
  k+=size+12;
}
assert.equal(chunks.IHDR.readUInt32BE(0),64);
assert.equal(chunks.IHDR.readUInt32BE(4),64);
assert.deepEqual([...chunks.IHDR.subarray(8)],[4,3,0,0,0]);
assert.equal(chunks.PLTE.toString('hex').toUpperCase(),colors.join('').replaceAll('#',''));
const packed=inflateSync(chunks.IDAT);
assert.equal(packed.length,64*33);
for(let y=0;y<64;y++) {
  assert.equal(packed[y*33],0);
  for(let x=0;x<64;x++){
    const b=packed[33*y+1+(x>>1)];
    assert.equal(x%2?b&15:b>>4,opening.frame[y][x]);
  }
}
for(const bad of [null,{id:5},act(-1,0),act(0,64),act(0.1,1),{...act(1,1),extra:true}])
  assert.throws(()=>g.step(bad),RangeError);
assert.deepEqual(g.observe(),opening);
const play=a=>check(g.step(a));
const totals=[];
for(const [n,[reads,answers]] of witness.entries()){
  const counts=[];
  for(const a of [...Array.from(reads,c=>probe(+c)),...Array.from(answers,c=>pick(+c))]){
    const r=play(a);
    assert.ok(r.frames.length>15);
    counts.push(r.frames.length);
  }
  totals.push(counts);
  assert.equal(g.observe().levelsCompleted,n+1);
  assert.equal(g.observe().level,Math.min(n+2,6));
}
assert.equal(g.observe().state,'WIN');
assert.equal(g.observe().stepIndex,26);
assert.throws(()=>g.step(probe(0)));
assert.deepEqual(g.reset(),opening);
const canonicalFrames=frames-1;
const stable=(a)=>{
  const before=g.observe();
  const after=play(a);
  assert.deepEqual(after.frame,before.frame);
  assert.equal(after.stepIndex,before.stepIndex+1);
};
assert.equal(region(32,14,fresh()),null);
stable(act(32,14));
stable(act(2,25)); stable(pick(0)); stable(act(5,54));
const slow=play(probe(0));
stable(pick(1));
play(probe(1));
stable(act(15,49)); stable(act(48,49)); stable(act(2,25));
assert.deepEqual(play(pick(0)).frame,opening.frame);
play(probe(0)); play(probe(1)); play(pick(1)); stable(act(5,54));
play(probe(1));
assert.deepEqual(play(pick(1)).frame,opening.frame);
const fast=play(act(60,3));
play(act(58,54));
assert.deepEqual(play(act(58,54)).frame,fast.frame);
const rapid=play(probe(0));
assert.equal(rapid.frames.length,slow.frames.length);
assert.ok(rapid.frameDurationsMs[0]<slow.frameDurationsMs[0]);
assert.deepEqual(play(act(3,3)).frame,fast.frame);
play(probe(0)); play(probe(1)); play(pick(1)); play(pick(0));
stable(act(12,3));
assert.equal(g.observe().level,2);

// Independently describe each beveled answer row, including the lower lip.
// All 4096 positions are checked, both with and without active answers.
const rows=[5,6,7,7,7,7,7,7,7,7,6,5];
const next=(s,a)=>transition(s,a).state;
const first=fresh(), armed=next(next(first,probe(0)),probe(1));
let clickable=0;
for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
  const expected=[22,41].findIndex(cx=>Math.abs(x-cx)<=rows[y-49]);
  const actual=region(x,y,armed);
  assert.equal(!!actual?.startsWith('choice'),expected!==-1);
  if(expected!==-1) {assert.equal(actual,'choice'+expected);clickable++;}
  assert.ok(!region(x,y,first)?.startsWith('choice'));
}
assert.equal(clickable,336);
// The old hit boxes must be inert even after a level has been credited.
let tested=0;
function lights(s) {
  for(const center of [12,20,28,36,44,52]){
    for(let x=center-3;x<=center+3;x++) for(let y=0;y<=6;y++) {
      assert.equal(region(x,y,s),null);
      tested++;
    }
    const t=next(s,act(center,3));
    assert.deepEqual(t,{...s,step:s.step+1});
  }
}
let s=first;
for(const [reads,answers] of witness){
  lights(s);
  const retry=s;
  for(const c of reads) s=next(s,probe(+c));
  for(const c of answers) {
    const wrong=transition(s,pick(1-Number(c)));
    check(wrong.observation);
    assert.deepEqual(wrong.state,{...retry,step:s.step+1});
    s=next(s,pick(+c));
  }
}
assert.ok(s.round.won);
lights(s);
assert.equal(tested,7*6*49);
console.log('PRSM_LIGHTS',tested);
assert.equal(region(5,54,s),null);
assert.deepEqual(transition(s,act(5,54)).observation.frame,observe(s).frame);
assert.equal(next(s,act(32,53)).level,0);
console.log({sha256:digest(page),totals,canonicalFrames,receipts,frames,clickable});
