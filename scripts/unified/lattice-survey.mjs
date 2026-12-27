// Offline morphology census. The pilot never receives these observations,
// their identifiers, later openings, demonstrations or classifications.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,evidence,game,joint,read,reference,save,selected} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {frames} from '../../src/gsa/factors/lattice.mjs';
import {supports} from '../../src/gsa/factors/lattice-surface.mjs';
import {infer} from '../../src/gsa/factors/lattice-projection.mjs';
import {wireLattices} from '../../src/gsa/factors/lattice-wires.mjs';
import {phases} from '../../src/gsa/factors/lattice-phases.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const encode=frame=>frame.flat().map(t=>t.toString(16)).join('');
const decode=grid=>grid.match(/.{64}/g).map(r=>[...r].map(x=>parseInt(x,16)));

export async function capture(folder){
  const records=[];
  for(const code of selected.all){
    const seed=joint.witnesses.find(t=>t.code===code).joint.seed;
    const engine=dispatcher(seed);
    try{
      const start=expose(await engine.send({type:'load',code,level:1}));
      assert.equal(digest(start),reference.get(code).opening);
      const file=join(folder,code+'.json.gz'),traces=existsSync(file)?read(file):[];
      const grids=[encode(start.frame)];
      if(traces.length){
        assert.equal(traces.length,game.get(code).levels);
        assert.equal(traces[0].steps[0].grid,grids[0]);
        for(const [i,t]of traces.entries()){
          assert.equal(t.code,code);
          assert.equal(t.l,i+1);
          if(i)grids.push(t.steps[0].grid);
        }
      }
      const fromTrace=grids.length-1;
      // A missing recording is not a missing world. The public level
      // selector supplies an opening for morphology only, with no credit.
      for(let level=grids.length+1;level<=game.get(code).levels;level++){
        const chosen=await engine.send({type:'selectLevel',level});
        assert.equal(chosen.level,level);
        assert.equal(chosen.levelsCompleted,0);
        grids.push(encode(chosen.frame));
      }
      assert.equal(grids.length,game.get(code).levels);
      const {frame,...context}=start;
      records.push({code,context,fromTrace,grids});
    }finally{engine.close()}
  }
  return records;
}
export function assess(scene){
  const rectangular=frames(scene).map(f=>({step:f.step,size:f.size,sites:f.members.length}));
  const projection=[];
  for(const t of supports(scene)){
    const axes=infer(t);
    if(axes)projection.push({sites:t.anchors.length,basis:t.bases[0].basis,axes});
  }
  const networks=[];
  for(const family of scene.kinds.values()){
    const [best]=wireLattices(family.map(t=>t.p));
    if(best)networks.push({basis:best.space.basis,intersections:best.vertices.length,intact:best.cells.length});
  }
  const parity=[...phases(scene)].map(t=>({step:t.pitch,sides:[t.points.length,t.second.length]}));
  return {rectangular,projection,networks,parity};
}
export function survey(records){
  assert.deepEqual(records.map(t=>t.code),selected.all);
  const rows=records.flatMap(({code,grids,context,fromTrace})=>grids.map((grid,j)=>{
    assert.match(grid,/^[a-f0-9]{4096}$/);
    const frame=decode(grid);
    if(!j)assert.equal(digest(expose({...context,frame})),reference.get(code).opening);
    return {code,level:j+1,source:!j?'native':j<=fromTrace?'HID capture':'public selection',frame:digest(frame),...assess(scan(frame))};
  }));
  assert.equal(rows.length,[...game.values()].reduce((n,g)=>n+g.levels,0));
  const scope=xs=>Object.fromEntries(['rectangular','networks','projection','parity'].map(k=>{
    const found=xs.filter(t=>t[k].length);
    return [k,{screens:found.length,worlds:[...new Set(found.map(t=>t.code))]}];
  }));
  const table=['code,level,source,rectangular,wire_grids,projected,alternating',
    ...rows.map(t=>[t.code,t.level,t.source,t.rectangular.length,t.networks.length,
      t.projection.length,t.parity.length].join(','))].join('\n')+'\n';
  return {table,report:{source:digest(records),screens:rows.length,initial:scope(rows.filter(t=>t.level===1)),
    all:scope(rows),rows}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,folder='../hid08-complete']=process.argv.slice(2);
  assert(['--write','--check','--recapture'].includes(op));
  const prefix=evidence+'U198b-',archive=prefix+'frames.json.gz';
  const records=op==='--check'?read(archive):await capture(folder);
  const {table,report}=survey(records);
  if(op==='--write'){
    save(archive,records);
    save(prefix+'survey.json.gz',report);
    writeFileSync(prefix+'lattices.csv',table);
  }else{
    assert.deepEqual(report,read(prefix+'survey.json.gz'));
    assert.equal(table,readFileSync(prefix+'lattices.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.screens);
  for(const result of [report.initial,report.all]){
    for(const [key,{screens,worlds}]of Object.entries(result))console.log(key,screens,worlds.length,
      worlds.length<30?worlds.join(','):'');
  }
}
