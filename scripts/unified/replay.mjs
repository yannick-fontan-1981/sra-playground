// Independent replay of a public trajectory. No policy is imported.
import assert from 'node:assert/strict';
import { dispatcher } from '../hid/native.mjs';
import { project, projections } from '../hid/strategy-views.mjs';
import { digest, check, read, save, sum, game } from './harness.mjs';
import { fileURLToPath } from 'node:url';
const expose = ({frame,level,levelsCompleted,state,availableActionIds}) =>
  ({frame,level,levelsCompleted,state,availableActionIds});

export async function replay(row,onStep) {
  check(row);
  assert(row.view==='native'||projections.includes(row.view),'unknown projection');
  const raw=dispatcher(row.seed);
  const engine=row.view==='native'?raw:project(raw,row.view);
  // Convert a projected command back exactly once for auditing the physical path.
  const translator=row.view==='native'?null:project({send:async req=>({frame:[],availableActionIds:[],req})},row.view);
  const actions=[],reached=[];
  try {
    let b=await engine.send({type:'load',code:row.code,level:1});
    assert.equal(b.level,1);assert.equal(b.levelsCompleted,0);assert.equal(b.levelCount,row.levels);
    assert.equal(digest(expose(b)),row.opening);
    let used=0;
    for(const [i,s] of row.steps.entries()){
      assert.equal(b.level,s.level);assert.equal(b.levelsCompleted,s.level-1);
      const host=['undo','reset'].includes(s.action);
      if(host){
        if(s.action==='undo')assert(b.canUndo);
      }else{
        assert.equal(b.state,'NOT_FINISHED');assert(b.availableActionIds.includes(s.action));
      }
      assert(++used<=game.get(row.code).budgets[s.level-1]);
      const before=b;
      const req=host?{type:s.action}:{type:'action',actionId:s.action,...(s.point?{data:s.point}:{})};
      const physical=host||row.view==='native'?req:(await translator.send(req)).req;
      actions.push([host?s.action:physical.actionId,physical.data?.x,physical.data?.y]);
      b=await engine.send(req);
      assert.equal(digest(expose(b)),s.after,row.code+' / '+(i+1));
      assert.equal(digest(before.frame)!==digest(b.frame),s.changed);
      if(s.film){
        assert.equal(b.frames?.length,s.images);
        assert.equal(digest(b.frames),s.film,row.code+' / film / '+(i+1));
      }
      const credit=b.levelsCompleted-before.levelsCompleted;
      if(host){assert.equal(credit,0);assert.equal(b.level,before.level)}
      assert(credit===0||credit===1);
      if(credit){reached.push(i+1);used=0}
      // Optional evidence for a post-run check. A stable-only player
      // never receives this film from the independent replay.
      if(onStep)await onStep(expose(before),expose(b),i,s,b.frames);
    }
    assert.equal(b.state,row.state);
    assert.equal(b.levelsCompleted,row.won);
    return {code:row.code,view:row.view,hash:row.hash,count:actions.length,
      physical:digest(actions),reached,won:row.won,state:b.state};
  } finally {raw.close()}
}
export async function validate(rows,verbose=false) {
  const seen=new Map(),runs=[];
  for (const r of rows){
    check(r);
    const key=digest([r.code,r.seed,r.view,r.opening,r.hash,r.won,r.state]);
    if(!seen.has(key)){
      seen.set(key,await replay(r));
      if(verbose)console.log(seen.size,r.view,r.policy,r.code,r.won,r.steps.length);
    }
    runs.push({...seen.get(key),policy:r.policy});
  }
  return {runs,records:rows.length,distinct:seen.size,steps:sum(rows,x=>x.steps.length),executed:sum([...seen.values()],x=>x.count)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  assert(!process.env.HID_VIEW);
  const [input,output]=process.argv.slice(2);
  const {rows}=read(input);
  const proof=await validate(rows,true);
  save(output,proof);
  console.log({records:proof.records,distinct:proof.distinct,steps:proof.steps,executed:proof.executed});
}
