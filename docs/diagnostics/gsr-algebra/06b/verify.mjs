import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tracker } from '../06/transfer.mjs';
import { gridTracking, trackingLimits } from '../../../../src/sic/algebra/grid-tracking.ts';
import HDL2 from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { SinkingStarSession, compileLevel, initialState, stepWorld, GRID, pixelToCell } from '../../../../src/games/sinking-star/core.ts';
import { SS01_LEVELS } from '../../../../src/games/sinking-star/levels.ts';
import * as push from '../../../../experiments/sinking-star-ss02/src/core.ts';
import { SS02_LEVELS } from '../../../../experiments/sinking-star-ss02/src/levels.ts';

const [folder,...codes]=process.argv.slice(2);
const read=file=>readFileSync(file,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
for(const [k,v] of Object.entries(trackingLimits))assert.equal(protocol.limits[k],v);

// The labels are used by the evaluator only, after both readers have
// returned. Refuse a score if even one replayed frame differs.
function audit(code) {
  if(!['HDL2','HDL3','SS01','SS02'].includes(code))return;
  const boxes=code==='SS02';
  const star=boxes ? new push.PushPuzzleSession(SS02_LEVELS) : code==='SS01' && new SinkingStarSession(SS01_LEVELS);
  const physics=boxes ? push : {compileLevel,initialState,stepWorld};
  const scenes=boxes ? SS02_LEVELS : SS01_LEVELS;
  let world=star && physics.compileLevel(scenes[0]);
  let pose=world && physics.initialState(world);
  const pitch=star?GRID.cellPx:5;
  const game=star ? {
    render:()=>star.observe().frame,
    step(id,data){
      const prior=star.observe().level;
      const result=star.action(id,data);
      if(result.level!==prior){
        world=physics.compileLevel(scenes[result.level-1]);
        pose=physics.initialState(world);
      } else pose=physics.stepWorld(world,pose,id,data);
    },
  } : code==='HDL2'?new HDL2(levels):new HDL3Game(LEVELS);
  function identity(box) {
    if(star){
      const p=pixelToCell((box[0]+box[2])>>1,(box[1]+box[3])>>1);
      if(p && p.x===pose.hero.x && p.y===pose.hero.y)return {id:'selected',...p};
      return;
    }
    const state=game.engine?.state??game.current;
    const x=Math.floor(((box[0]+box[2])/2-2)/5);
    const y=Math.floor(((box[1]+box[3])/2-(game.engine?1:2))/5);
    const labels=[...state.actors,...state.crates].filter(t=>t.x===x&&t.y===y);
    if(labels.length===1)return {id:labels[0].id,x,y};
  }
  return (row,results)=>{
    assert.deepEqual(game.render(),row.before.frame);
    const old=results.map(r=>r.boxes[0] && identity(r.boxes[0]));
    game.step(Number(row.actionRef.slice(6)),row.data);
    assert.deepEqual(game.render(),row.after.frame);
    for(const [i,{boxes,stats}] of results.entries()){
      const [a,b]=boxes;
      if(!a || !b)continue;
      const from=old[i], to=identity(b);
      if(!from || !to)stats.unlabelled++;
      else if(from.id!==to.id)stats.swaps++;
      else if(pitch*(to.x-from.x)!==b[0]-a[0] || pitch*(to.y-from.y)!==b[1]-a[1])stats.drift++;
      else stats.verified++;
    }
  };
}
function trial(tracking,labels) {
  let boxes;
  const reader=tracker(tracking,box=>boxes.push(box));
  const stats={noSubject:0,linked:0,confirmed:0,contradicted:0,unreadable:0,novelMoves:0,
    ...(labels?{verified:0,swaps:0,drift:0,unlabelled:0}:{})};
  return {stats,prepare({id,actionRef,observationRef,before}){
    boxes=[];
    const step=reader.prepare({id,actionRef,observationRef},before);
    return after=>{
      const result={...step.issued,...step.end(after)};
      if(result.status==='abstain' && result.reason==='no-subject')stats.noSubject++;
      if(['confirmed','contradicted','unreadable'].includes(result.status))stats[result.status]++;
      if(result.novel && result.status==='confirmed' && result.actual!=='[0,0]')stats.novelMoves++;
      if(boxes[0] && boxes[1])stats.linked++;
      return {stats,boxes,result};
    };
  }};
}
for(const code of codes){
  const [run]=read(join(folder,code)), rows=read(join(folder,code+'.public'));
  assert.equal(run.code,code);
  assert.equal(run.actions,rows.length);
  assert.equal(run.authority,rows.length);
  assert.equal(rows[0].before.level,1);
  const score=audit(code), baseline=trial(undefined,score), current=trial(gridTracking(),score);
  let recovered=0, lost=0, outside=0;
  for (const row of rows) {
    const finish=[baseline.prepare(row),current.prepare(row)];
    const [old,now]=finish.map(f=>f(row.after));
    const captured=row.gridTracking?now:old;
    for(const k of ['status','predicted','actual','reason','lookups'])
      assert.deepEqual(captured.result[k],row[k],code+' '+row.id+' '+k);
    if(old.result.status==='outside')outside++;
    if(old.result.status==='abstain' && old.result.reason==='no-subject' && now.boxes[0] && now.boxes[1])recovered++;
    if(old.boxes[0] && old.boxes[1] && !(now.boxes[0] && now.boxes[1]))lost++;
    if(score)score(row,[old,now]);
  }
  console.log(JSON.stringify({code,levels:run.levels,actions:run.actions,outside,live:rows.every(t=>t.gridTracking),trajectory:run.trace,
    baseline:baseline.stats,current:current.stats,recovered,lost}));
}
