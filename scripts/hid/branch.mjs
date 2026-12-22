// Rebuild a teaching branch from the verified prefix, never from a later
// pilot decision. Only the final click can lack an already recorded digest.
import assert from 'node:assert/strict';
import { inputs, hash, digest } from './episode.mjs';
import { dispatcher } from './native.mjs';

export async function replayBranch(opening,offset,moves) {
  const {code,level,step}=opening;
  const {records,meta}=await inputs();
  const engine=dispatcher(meta.get(code).seed);
  try {
    let b=await engine.send({type:'load',code,level:1});
    const prefix=records.get(code).filter(r=>r[0]==='effect').slice(0,offset);
    assert.equal(prefix.length,offset);
    for (const [,action,,,from,to] of prefix) {
      assert.equal(hash(b),from);
      b=await engine.send({type:'action',actionId:action.id,data:action.data});
      assert.equal(hash(b),to);
    }
    assert.equal(b.level,level);
    assert.deepEqual(b.frame,opening.frame);
    let before,frameDigest,priorVisit,number=step,lastLevel=level;
    let levelOpening=b.frame,trace=[];
    for (const [i,{click,expected}] of moves.entries()) {
      if (b.level!==lastLevel) {
        assert(b.level===lastLevel+1 && moves[i-1]?.expected===frameDigest);
        lastLevel=b.level;
        levelOpening=b.frame;
        trace=[];
        number=1;
        priorVisit=undefined;
      }
      assert(b.availableActionIds.includes(6));
      assert(Array.isArray(click) && click.length===2 && click.every(v=>Number.isInteger(v) && v>=0 && v<64));
      const [x,y]=click;
      if (i>0 && number>1 && String(moves[i-1].click)===String(moves.at(-1).click)) {
        priorVisit={step:number-1,frame:b.frame};
      }
      before={frame:b.frame,palette:b.palette,code,level:b.level,step:number++,command:'ACTION6:'+click.join()};
      b=await engine.send({type:'action',actionId:6,data:{x,y}});
      frameDigest=digest(JSON.stringify(b.frame));
      if (i<moves.length-1 || expected!==undefined) assert.equal(frameDigest,expected,'Bifurcation divergente');
      if (b.level===lastLevel) trace.push({step:before.step,click,frame:b.frame,state:b.state});
    }
    const {frames,...after}=b;
    const end=b.level!==before.level ? frames?.findLastIndex(f=>digest(JSON.stringify(f))!==frameDigest) : -1;
    const terminal=end>=0?{frame:frames[end],palette:before.palette,instant:end+1}:undefined;
    return {id:[code,before.level,before.step].join('/'),branch:opening.id,before,after,
      frameCount:frames?.length??0,frameDigest,priorVisit,terminal,levelOpening,trace};
  } finally {
    engine.close();
  }
}
