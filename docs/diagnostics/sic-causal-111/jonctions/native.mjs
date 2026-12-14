import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { palette } from '../../../../src/games/signal/draw.ts';

// A pair of fields. The join itself pays nothing. Touching the joined
// field afterwards advances to a new arrangement.
function world(code, variant, mode) {
  let done = 0, joined, failed = false;
  function scene() {
    const frame = Array.from({ length:64 }, () => Array(64).fill(0));
    const turn = !!variant !== !!done;
    const [x,y,w,h,len] = turn ? [15,16,9,14,5] : [5,8,13,10,3];
    const ink = 1 + done*2 + variant*5;
    const point = (i,j) => turn ? [63-j,i] : [i,j];
    const marks = new Map(), fields = new Map();
    const put = (i,j,v,list,group) => {
      const [a,b] = point(i,j);
      frame[b][a] = v;
      list.set(a+64*b,group);
    };
    for (const top of done && mode === 'ambiguous' ? [y,y+h+7] : [y]) {
      for (let j=top;j<top+h;j++) for (let i=x;i<=x+2*w;i++)
        if (i!==x+w) put(i,j,ink,fields,top);
      // Offer two matching strips before learning. A single strip must
      // suffice on the next level, after rotation and recolouring.
      for (const offset of done ? [2] : [1,h-len-1])
        for (let k=0;k<len;k++) put(x+w,top+offset+k,joined===top ? ink : failed ? 13 : ink+1,marks,top);
    }
    // A third unresponsive patch outranks the short mark by area.
    for (let i=4;i<10;i++) for(let j=51;j<55;j++) frame[j][i]=14;
    return { frame,fields,marks };
  }
  function observe() {
    const { frame } = scene();
    return { gameCode:code, level:Math.min(done+1,2), levelCount:2, levelsCompleted:done,
      frame, frames:[frame], availableActionIds:done===2 ? [] : [6], state:done===2 ? 'WIN' : 'NOT_FINISHED',
      palette:[...palette], canUndo:false, defaultFps:24, canSelectLevel:false };
  }
  return { observe, click({x,y}) {
    const { marks, fields } = scene();
    const hit=marks.get(x+64*y) ?? fields.get(x+64*y);
    if (joined!==undefined && joined===hit) { ++done; joined=undefined; }
    else if (marks.has(x+64*y)) {
      if (mode==='refuted' && done) failed=true;
      else joined=hit;
    }
    return observe();
  }};
}

let decisions;
globalThis.boundaryWorld=world;
globalThis.boundaryReceipt=(p,i,b,a)=>{
  decisions.push({ key:p.actions[i].data, test:p.boundaryTest, proof:p.question?.hypothesis_refs,
    ref:b.observation_ref, after:a.observation_ref, level:b.level_epoch, credit:a.levels_completed>b.levels_completed });
};
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/rs05f/native.mjs')) r.source=String(r.source)
    .replace('room(code, ...config)', 'globalThis.boundaryWorld(code, ...config)')
    .replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'assert.equal(actual.index, step.index);continue;');
  if(url.endsWith('/logos-engine/v6-native-runtime.ts')) r.source=String(r.source)
    .replace("this.note({ kind: 'actual_outcome', family: prefix.family.id,",
      "globalThis.boundaryReceipt(prefix.proposal,prefix.index,before,after);this.note({ kind: 'actual_outcome', family: prefix.family.id,");
  return r;
}});
const { run } = await import('../../sic-raisonnement-symbolique/rs05f/native.mjs');
hook.deregister();
for (const variant of [0,1]) for (const mode of ['normal','ambiguous','refuted']) {
  decisions=[];
  const result=await run('TEST',[variant,mode],{control:false,cap:8});
  console.log(JSON.stringify([variant,mode,result.credits,decisions.map(d=>[d.level,d.key.x,d.key.y,d.test?.boundary.mode,d.test?.boundary.alternatives,d.credit])]));
  assert.deepEqual(decisions.map(d=>[d.level,d.key.x,d.key.y]),result.steps.map(s=>[s.level,...s.xy]));
  const trial=decisions[2], reuse=decisions.find(d=>d.level===2);
  assert.equal(trial.test?.boundary.mode,'probe');
  assert.equal(trial.test.boundary.alternatives,2);
  assert.equal(trial.credit,false);
  assert.ok(decisions.slice(0,2).every(d=>trial.proof.includes(d.after)));
  assert.equal(reuse.test?.boundary.mode,'reuse');
  assert.equal(reuse.test.ref,trial.ref);
  assert.equal(reuse.test.evidence,trial.after);
  assert.ok([trial.ref,trial.after,reuse.ref].every(ref=>reuse.proof.includes(ref)));
  assert.notDeepEqual(trial.key,reuse.key);
  assert.equal(reuse.test.boundary.alternatives,mode==='ambiguous'?2:1);
  assert.equal(reuse.credit,false);
  assert.equal(result.credits,mode==='refuted'?1:2);
  const repeats=decisions.filter(d=>d.test?.boundary.mode==='reuse');
  if (mode==='ambiguous') {
    // The fixture permits only one open pair. Can SIC distinguish two
    // plausible sites and ground the second choice in the new return?
    assert.equal(repeats.length,2);
    assert.notDeepEqual(repeats[1].key,reuse.key);
    assert.equal(repeats[1].test.ref,reuse.ref);
    assert.equal(repeats[1].test.evidence,reuse.after);
    assert.ok(repeats[1].proof.includes(reuse.after));
    assert.equal(repeats[1].test.boundary.alternatives,1);
    assert.equal(decisions[6].credit,true);
    continue;
  }
  assert.equal(repeats.length,1);
  if (mode==='refuted') {
    assert.ok(decisions.length>5);
    assert.ok(decisions.slice(5).every(d=>!d.test));
  } else {
    assert.equal(decisions.length,6);
    assert.equal(decisions[5].credit,true);
  }
}
