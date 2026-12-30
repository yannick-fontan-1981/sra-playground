// Retrospective diagnostic. Reconstruct an anonymous competition over
// pixels from the last unobscured view and the ACTUAL prior projections.
// Do not infer a future pose from the resulting observation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,save,read,evidence} from './harness.mjs';
import {replay} from './replay.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {movedFootprint} from '../../src/gsa/factors/indirect-move.mjs';

export function prepare(snapshot,forecast){
  const {actor,background,names}=snapshot;
  const location=forecast.position.split(',').map(Number);
  const moved=movedFootprint(actor,location);
  const rows=moved.mask.map(([x,y],part)=>{
    const i=x+moved.x,j=y+moved.y;
    const material=background[j]?.[i];
    assert.notEqual(material,undefined);
    assert.notEqual(material,actor.color);
    if(!names.has(material))names.set(material,names.size);
    return {x:i,y:j,part,material,identity:names.get(material)};
  });
  const claims=[...Map.groupBy(rows,t=>t.identity)];
  const menus=claims.map(([scope,parts])=>{
    const portion=parts.length,all=rows.length;
    const s={shares:portion,remaining:all-portion,
      fraction:portion/all,total:all,contestants:claims.length,
      majority:Math.sign(2*portion-all),exclusive:portion===all,
      largest:claims.every(([,a])=>a.length<=portion),
      smallest:claims.every(([,a])=>a.length>=portion)};
    return {scope,features:s};
  });
  return {rows,menus};
}
export function check(prepared,actor,after){
  const {rows,menus}=prepared;
  return menus.map(menu=>{
    const parts=rows.filter(t=>t.identity===menu.scope);
    const fromMoving=parts.map(({x,y,material})=>{
      const v=after[y][x];
      assert(v===actor.color||v===material);
      return v===actor.color;
    });
    assert.equal(new Set(fromMoving).size,1);
    return {...menu,answer:fromMoving[0]};
  });
}
export async function capture(dir){
  const panel=read(join(dir,'panel.json.gz')),raw=read(join(dir,'DC22.json.gz'));
  assert.equal(panel.rows.length,1);
  assert.equal(digest(raw.receipt),raw.sha256);
  const [row]=panel.rows,trial=raw.receipt.unified;
  assert.equal(row.hash,digest(row.steps));
  const observations=[];
  let snapshot;
  const certificate=await replay(row,(before,after,index)=>{
    const q=trial.decisions[index]?.modeling?.question?.precondition;
    if(!q?.witnesses?.overlaps){snapshot=undefined;return}
    const {center,rotated}=q.forecast;
    if(!snapshot){
      const actor=scan(before.frame).label(q.actor);
      assert(actor?.bounded);
      snapshot={background:before.frame,actor,names:new Map(),center,rotated};
    }
    assert.deepEqual(snapshot.center,center);assert.equal(snapshot.rotated,rotated);
    const p=prepare(snapshot,q.forecast);
    assert.equal(p.rows.length,q.witnesses.overlaps);
    const responses=check(p,snapshot.actor,after.frame);
    observations.push({index,forecast:q.forecast,competing:q.witnesses.overlaps,
      before:digest(before.frame),after:digest(after.frame),responses});
  });
  assert.equal(row.hash,certificate.hash);
  const result={certificate,manifest:panel.manifest,observations,proof:digest(observations),
    protocol:digest(read(evidence+'U542a-protocol.json'))};
  if(process.argv.includes('--save'))save(evidence+'U542b-contests.json',result);
  for(const x of observations)console.log(x.index,x.responses.map(t=>[t.scope,t.features.shares,t.answer]));
}
if(import.meta.main)await capture(process.argv[2]);
