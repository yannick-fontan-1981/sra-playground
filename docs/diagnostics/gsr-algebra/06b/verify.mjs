import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tracker } from '../06/transfer.mjs';
import { gridTracking, trackingLimits } from '../../../../src/sic/algebra/grid-tracking.ts';
import { gridPermanence } from '../../../../src/sic/algebra/grid-permanence.ts';
import HDL2 from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { SinkingStarSession, compileLevel, initialState, stepWorld, GRID, pixelToCell } from '../../../../src/games/sinking-star/core.ts';
import { SS01_LEVELS } from '../../../../src/games/sinking-star/levels.ts';
import * as push from '../../../../experiments/sinking-star-ss02/src/core.ts';
import * as pull from '../../../../experiments/sinking-star-ss03/src/core.ts';
import { SS03_LEVELS } from '../../../../experiments/sinking-star-ss03/src/levels.ts';
import * as wizard from '../../../../experiments/sinking-star-ss04/src/core.ts';
import { SS04_LEVELS } from '../../../../experiments/sinking-star-ss04/src/levels.ts';
import * as bard from '../../../../experiments/sinking-star-ss05/src/core.ts';
import { SS05_LEVELS } from '../../../../experiments/sinking-star-ss05/src/levels.ts';
import * as duo from '../../../../experiments/sinking-star-ss06/src/core.ts';
import { SS06_LEVELS } from '../../../../experiments/sinking-star-ss06/src/levels.ts';
import { SS02_LEVELS } from '../../../../experiments/sinking-star-ss02/src/levels.ts';

const [folder,...codes]=process.argv.slice(2);
const permanent=codes[0]==='--permanence';
if(permanent)codes.shift();
const read=file=>readFileSync(file,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
for(const [k,v] of Object.entries(trackingLimits))assert.equal(protocol.limits[k],v);

// The labels are used by the evaluator only, after both readers have
// returned. Refuse a score if even one replayed frame differs.
function audit(code) {
  const puzzles={
    SS01:[SinkingStarSession,SS01_LEVELS,{compileLevel,initialState,stepWorld}],
    SS02:[push.PushPuzzleSession,SS02_LEVELS,push],
    SS03:[pull.PullPuzzleSession,SS03_LEVELS,pull],
    SS04:[wizard.WizardPuzzleSession,SS04_LEVELS,wizard],
    SS05:[bard.BardPuzzleSession,SS05_LEVELS,bard],
    SS06:[duo.DuoPuzzleSession,SS06_LEVELS,duo],
  };
  if(!puzzles[code] && !['HDL2','HDL3'].includes(code))return;
  const [Session,scenes,physics]=puzzles[code]??[];
  const star=Session && new Session(scenes);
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
      const p=(physics.pixelToCell??pixelToCell)((box[0]+box[2])>>1,(box[1]+box[3])>>1);
      if(code==='SS06'){
        const heroes=pose.heroes.filter(h=>p && !h.dead && h.at.x===p.x && h.at.y===p.y);
        return heroes.length===1 ? {id:heroes[0].kind,...p} : undefined;
      }
      if(p && p.x===pose.hero.x && p.y===pose.hero.y)return {id:'selected',...p};
      return;
    }
    const state=game.engine?.state??game.current;
    const x=Math.floor(((box[0]+box[2])/2-2)/5);
    const y=Math.floor(((box[1]+box[3])/2-(game.engine?1:2))/5);
    const labels=[...state.actors,...state.crates].filter(t=>t.x===x&&t.y===y);
    if(labels.length===1)return {id:labels[0].id,x,y};
  }
  const hidden=new Map();
  return (row,results)=>{
    assert.deepEqual(game.render(),row.before.frame);
    const old=results.map(r=>r.boxes[0] && identity(r.boxes[0]));
    game.step(Number(row.actionRef.slice(6)),row.data);
    assert.deepEqual(game.render(),row.after.frame);
    for(const [i,{boxes,stats,result,role}] of results.entries()){
      const [a,b]=boxes;
      if (permanent && i===1 && role) {
        if(a && !b)hidden.set(role,old[i]);
        if(result.link){
          const from=a?old[i]:hidden.get(role),to=b && identity(b);
          if(!from || !to)stats.unlabelledLinks++;
          else if(from.id!==to.id)stats.wrongLinks++;
          else stats.verifiedLinks++;
          hidden.delete(role);
        }
      }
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
  let boxes,role;
  const reader=tracker(tracking,(box,id)=>{if(!boxes.length)role=id;boxes.push(box);});
  const stats={noSubject:0,linked:0,confirmed:0,contradicted:0,unreadable:0,novelMoves:0,
    ...(tracking?.link?{resumed:0,transformed:0,jumps:0,...(labels?{verifiedLinks:0,wrongLinks:0,unlabelledLinks:0}:{})}:{}),
    ...(labels?{verified:0,swaps:0,drift:0,unlabelled:0}:{})};
  return {stats,prepare({id,actionRef,observationRef,before}){
    boxes=[];role=undefined;
    const step=reader.prepare({id,actionRef,observationRef},before);
    return after=>{
      const result={...step.issued,...step.end(after)};
      if(result.status==='abstain' && result.reason==='no-subject')stats.noSubject++;
      if(['confirmed','contradicted','unreadable'].includes(result.status))stats[result.status]++;
      if(result.novel && result.status==='confirmed' && result.actual!=='[0,0]')stats.novelMoves++;
      if(boxes[0] && boxes[1])stats.linked++;
      if(result.link)stats[result.link]++;
      if(result.jump)stats.jumps++;
      return {stats,boxes,result,role};
    };
  }};
}
for(const code of codes){
  const [run]=read(join(folder,code)), rows=read(join(folder,code+'.public'));
  assert.equal(run.code,code);
  assert.equal(run.actions,rows.length);
  assert.equal(run.authority,rows.length);
  assert.equal(rows[0].before.level,1);
  const score=audit(code), baseline=trial(permanent?gridTracking():undefined,score);
  const current=trial(permanent?gridPermanence():gridTracking(),score);
  const legacy=permanent && !rows[0].gridTracking && trial(undefined,false);
  let recovered=0, lost=0, outside=0;
  for (const row of rows) {
    const finish=[baseline.prepare(row),current.prepare(row)];
    const [old,now]=finish.map(f=>f(row.after));
    const captured=legacy?legacy.prepare(row)(row.after):permanent?(row.permanent?now:old):row.gridTracking?now:old;
    for(const k of ['status','predicted','actual','reason','lookups','link','jump'])
      assert.deepEqual(captured.result[k],row[k],code+' '+row.id+' '+k);
    if(old.result.status==='outside')outside++;
    if(old.result.status==='abstain' && old.result.reason==='no-subject' && now.boxes[0] && now.boxes[1])recovered++;
    if(old.boxes[0] && old.boxes[1] && !(now.boxes[0] && now.boxes[1]))lost++;
    if(score)score(row,[old,now]);
  }
  console.log(JSON.stringify({code,levels:run.levels,actions:run.actions,outside,live:rows.every(t=>permanent?t.permanent:t.gridTracking),trajectory:run.trace,
    baseline:baseline.stats,current:current.stats,recovered,lost}));
}
