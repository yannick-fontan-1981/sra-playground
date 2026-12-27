// Compare independent removals with a public native baseline. For each
// prospective painting, check the pixel runs against the replay separately
// from the decision code. A completed level need not expose its last frame.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {check,digest,evidence,game,read,save,sum} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {supports} from '../../src/gsa/factors/lattice-surface.mjs';

import {build} from '../../src/gsa/factors/lattice-study.mjs';

const native=['factoredlattice','factoredlatticewithoutglyphslexicon','factoredlatticewithoutdepthindex',
  'factoredlatticewithoutlatticebuild','factoredlatticewithoutscalesearch','factoredlatticewithoutgridframes',
  'factoredneutralallatlattice'];
const cells=native.map(policy=>({tag:'U199g',policy,view:'native'}))
  .concat(projections.map(view=>({tag:'U199tT',policy:native[0],view})));

function pixelMap(frame,f){
  if(!f)return {point:p=>p,raster:q=>q};
  const {right:[a,b],out:[c,d]}=f;
  return coordinates({swap:a===0,reverseX:a+b<0,reverseY:c+d<0},frame[0].length,frame.length);
}
function paint(q,rows,board){
  const pixels=new Map();
  for(const [y,l,r,c]of q.visible){
    assert(l<=r&&q.colors.includes(c));
    for(let x=l;x<=r;x++){
      const k=[x,y].join();
      assert(!pixels.has(k));
      pixels.set(k,c);
    }
  }
  assert.equal(pixels.size,q.predicted);
  const [x,y,r,b]=board;
  for(let v=y+1;v<b;v++)for(let u=x+1;u<r;u++){
    if(!q.colors.includes(rows[v][u]))continue;
    const k=[u,v].join();
    assert.equal(pixels.get(k),rows[v][u]);
    pixels.delete(k);
  }
  assert.equal(pixels.size,0);
}
async function verifyRuns(row){
  let current;
  const run=await replay(row,(before,after,i,s)=>{
    const {inference:q,frame}=row.intents[i];
    if(q?.law!=='projectedLattice')return;
    const map=pixelMap(before.frame,frame);
    assert.equal(s.action,6);
    assert.deepEqual(map.point(q.action.p),[s.point.x,s.point.y]);
    if(q.step===1){
      const candidates=[...supports(scan(map.raster(before.frame)))].filter(t=>
        t.faces.length===q.axes.length&&t.anchors.length===q.anchors);
      assert.equal(candidates.length,1);
      current=candidates[0].board;
    }
    assert.equal(q.terminal,after.levelsCompleted>before.levelsCompleted);
    if(!q.terminal)paint(q,map.raster(after.frame),current);
  });
  assert.equal(run.physical,row.physical);
}
export function assess(row){
  check(row);
  const paths=[];
  let visible=0,credit=0;
  for(const [i,{inference:q,response}]of row.intents.entries()){
    if(q?.law!=='projectedLattice')continue;
    const {level}=row.steps[i];
    assert(response.ok);
    if(q.step===1)paths.push({level,seed:q.action.origin,axes:q.axes,expanded:q.examined,sample:q.scale,
      coincidences:0,placements:[]});
    const path=paths.at(-1);
    assert.equal(path.level,level);
    assert.equal(path.placements.length+1,q.step);
    const a=q.action;
    assert.deepEqual(path.axes,q.axes);
    assert.equal(sum(a.cell),a.depth);
    assert.deepEqual(a.origin,path.seed.map((v,k)=>v+sum(q.axes.map((axis,j)=>axis[k]*a.cell[j]))));
    if(a.from!=null){
      const parent=path.placements[a.from];
      assert(parent);
      assert.deepEqual(a.cell,parent.cell.map((v,k)=>v+Number(k===a.axis)));
    }else assert.equal(q.step,1);
    for(const t of path.placements){
      assert.notDeepEqual(t.cell,a.cell);
      if(t.origin.join()===a.origin.join()){
        assert.notEqual(t.depth,a.depth);
        path.coincidences++;
      }
    }
    path.placements.push(a);
    if(q.terminal){assert(row.reached.includes(i+1));credit++}
    else {assert(response.correctPaint);visible++}
  }
  return {view:row.view,policy:row.policy,won:row.won,gestures:row.steps.length,undo:row.steps.filter(t=>t.action==='undo').length,
    reset:row.steps.filter(t=>t.action==='reset').length,physical:row.physical,cpuUs:row.cpuUs,visible,credit,paths};
}
// Offline, remove only the permission to reuse a projection and ask
// independently about each level, including levels past a failed one.
// The openings are hidden from the native pilot. A match is reported
// against a checked path. No inferred plan earns extra credits.
function isolated(row,paths){
  const {grids}=read(evidence+'U198b-frames.json.gz').find(t=>t.code===row.code);
  assert.equal(paths.length,grids.length);
  return grids.map((r,i)=>{
    const scene=scan(r.match(/.{64}/g).map(x=>[...x].map(v=>parseInt(v,16))));
    const plan=build(scene,game.get(row.code).budgets[i],{unique:true});
    const actual=row.steps.filter(t=>t.level===i+1);
    const zoom=plan?.input.model.zoom;
    const seq=plan?.path.map(t=>t.p.map(x=>x*zoom+Math.floor(zoom/2)));
    const same=!!seq&&seq.length===actual.length&&seq.every(([x,y],j)=>
      actual[j].point.x===x&&actual[j].point.y===y);
    return {level:i+1,expanded:paths[i].expanded,cost:actual.length,
      single:plan?.result.examined??null,proposed:seq??null,same};
  });
}
export async function audit(arms,again=false){
  assert.equal(arms.length,cells.length);
  const control=arms[0],base=control.rows[0],out=[];
  for(const [i,arm]of arms.entries()){
    const {policy,view}=cells[i];
    for(const k of ['fingerprint','node','source'])assert.equal(arm.manifest[k],control.manifest[k]);
    assert.equal(arm.manifest.policy,'counted-'+policy);
    assert.equal(arm.manifest.view,view);
    assert.equal(arm.rows.length,1);
    const [r]=arm.rows;
    for(const k of ['code','seed','levels'])assert.equal(r[k],base[k]);
    if(view==='native')assert.equal(r.opening,base.opening);
    const report=assess(r);
    if(again)await verifyRuns(r);
    out.push({...report,same:r.physical===base.physical});
  }
  const rows=out.slice(native.length);
  return {manifest:control.manifest,isolated:isolated(base,out[0].paths),native:out.slice(0,native.length),transforms:rows,totals:{
    trials:out.length,actions:sum(out,t=>t.gestures),predictions:sum(out,t=>t.visible),credits:sum(out,t=>t.credit),
    variants:rows.length,complete:rows.filter(t=>t.won===base.levels).length,identical:rows.filter(t=>t.same).length}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,dir]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(op));
  const target=evidence+'U199g-',file=target+'runs.json.gz';
  const arms=op==='--write'?cells.map(({tag,policy,view})=>
    collect(join(dir,tag+'-'+policy+'-'+view,view,'counted-'+policy))):read(file);
  const result=await audit(arms,op==='--replay');
  if(op==='--write'){
    save(file,arms);
    save(target+'controls.json',result);
  }else assert.equal(digest(result),digest(read(target+'controls.json')));
  console.log(JSON.stringify(result.totals));
  for(const t of result.native)console.log(t.policy,t.won,t.gestures,t.visible,t.credit,t.same);
}
