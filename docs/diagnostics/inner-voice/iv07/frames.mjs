// Post-run projection of verified public observations. No solver or planning hook.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {createSs11Backend} from '../../../../src/games/sinking-star-ss11.ts';

const read = name => JSON.parse(readFileSync(new URL(name,import.meta.url)));
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const {commands,ts} = read('commands.json'), manual = read('manual.json');
assert.equal(commands.length,ts.length);
assert.equal(digest(commands),manual.issueDigest);
const backend = createSs11Backend();
let o = await backend.dispatch({type:'load',code:'SS11'});
assert.equal(o.level,1);
assert.equal(o.levelsCompleted,0);
assert.equal(digest(o.frame),manual.initial);
const palette = o.palette.map(s=>s.slice(1).toLowerCase());
assert.equal(palette.length,16);
assert.ok(palette.every(s=>/^[0-9a-f]{6}$/.test(s)));
const width = o.frame[0].length, height = o.frame.length;
function encode(grid){
  assert.equal(grid.length,height);
  assert.ok(grid.every(row=>row.length===width && row.every(v=>Number.isInteger(v)&&v>=0&&v<16)));
  return grid.flat().map(i=>i.toString(16)).join('');
}
const frames=[encode(o.frame)], transitions=[], settled=[];
let images=0;
for(const [i,cmd] of commands.entries()){
  const t=ts[i], start=digest(o.frame);
  assert.equal(t.n,i+1);
  assert.ok(t.before.endsWith(start.slice(0,16)));
  o=await backend.dispatch({type:'action',actionId:cmd.id,...(cmd.id===6?{data:cmd.data}:{})});
  assert.deepEqual(o.palette.map(s=>s.slice(1).toLowerCase()),palette);
  const end=digest(o.frame);
  assert.ok(t.after.endsWith(end.slice(0,16)));
  const transition=digest([start,cmd,o.frame,o.frames,o.state,o.levelsCompleted]);
  assert.equal(transition,t.transition);
  transitions.push(transition);
  settled.push(end);
  images+=o.frames.length;
  assert.equal(t.credit,i+1===commands.length);
  assert.equal(o.levelsCompleted,Number(t.credit));
  if(t.credit){
    // The final settled frame is L2. Expose the last public L1 image instead.
    assert.equal(o.level,2);
    assert.equal(o.frames.length,manual.terminalFrames.length);
    assert.deepEqual(o.frames.at(-1),o.frame);
    const last=o.frames.at(-2);
    const tile=([x,y])=>last.slice(y*3+2,y*3+5).flatMap(row=>row.slice(x*3+2,x*3+5));
    const visible=manual.terminalFrames.at(-2);
    assert.ok(tile(visible.first[0]).filter(c=>c===8).length>=4);
    assert.ok(tile(visible.second[0]).filter(c=>c===15).length>=4);
    assert.deepEqual(tile(visible.motif[0]),visible.control);
    frames.push(encode(last));
  }else frames.push(encode(o.frame));
}
assert.equal(digest(transitions),manual.returnDigest);
assert.equal(digest(settled),manual.settled);
assert.equal(images,manual.frames);
assert.equal(settled.at(-1),manual.final);
const output={palette,width,height,frames};
if(process.argv.includes('--write')){
  writeFileSync(new URL('frames.json',import.meta.url),JSON.stringify(output)+'\n',{flag:'wx'});
}else assert.deepEqual(output,read('frames.json'));
console.log({verified:transitions.length,images,displayed:frames.length,width,height,digest:digest(output)});
