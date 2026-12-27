// Opening images only. Never simulate a player menu on a recorded
// level. A compatible geometry is not a decision or a game result.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFileSync,readFileSync} from 'node:fs';
import {game,digest,read,save,evidence,selected,reference} from './harness.mjs';
import {csv} from './progress-audit.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {wireBoards,interleavedBoards} from '../../src/gsa/factors/lattice-chart.mjs';
import {compasses} from '../../src/gsa/factors/lattice-controls.mjs';
import {boardHypotheses} from '../../src/gsa/factors/phase-board.mjs';
import {examples} from '../../src/gsa/factors/lattice-surface.mjs';
import {infer} from '../../src/gsa/factors/lattice-projection.mjs';
import {instructionFields} from '../../src/gsa/factors/actor-registers.mjs';

const decode=g=>g.match(/.{64}/g).map(t=>[...t].map(c=>parseInt(c,16)));
export function inspect(s){
  const phases=[...interleavedBoards(s)],boards=[...wireBoards(s)];
  const fields=boards.length?instructionFields(s):[];
  const candidates=[...examples(s)];
  const registers=fields.map(t=>({capacity:t.capacity,symbols:t.symbols.size,
    actors:t.initial.actors.length,axes:t.board.map.basis,locations:t.positions.length}));
  const wire=boards.map(w=>({axes:w.map.basis,intact:w.observed,extent:w.field.length,
    controls:[...compasses(s,w)].length}));
  const contact=phases.length?boardHypotheses(s).map(t=>({sites:t.cells.size,
    axes:t.map.basis,occupied:t.bodies.size,pairs:t.law.paired.size/2,paint:!!t.law.paint})):[];
  const projected=candidates.map(t=>({sites:t.anchors.length,axes:infer(t)??null}));
  const alternating=phases.map(t=>({pitch:t.pitch,phases:t.phases.map(m=>m.sites.size)}));
  return {wire,registers,contact,projected,alternating};
}
function stats(rows){
  const keys=Object.keys(rows[0]).slice(2);
  return Object.fromEntries(keys.map(k=>{
    const positive=rows.filter(t=>t[k]>0);
    return [k,{openings:positive.length,games:[...new Set(positive.map(t=>t.code))]}];
  }));
}
export function compare(records,historical){
  assert.equal(digest(records),historical.source);
  assert.deepEqual(records.map(t=>t.code),selected.all);
  const raw=[];
  const rows=records.flatMap(({code,context,grids})=>{
    assert.equal(grids.length,game.get(code).levels);
    return grids.map((grid,j)=>{
      const frame=decode(grid);
      if(!j)assert.equal(digest({frame,level:context.level,levelsCompleted:context.levelsCompleted,state:context.state,availableActionIds:context.availableActionIds}),reference.get(code).opening);
      const h=historical.rows[raw.length];
      assert.equal(h.code,code);assert.equal(h.level,j+1);assert.equal(h.frame,digest(frame));
      const data=inspect(scan(frame));
      raw.push({code,level:j+1,frame:h.frame,...data});
      return {code,level:j+1,rectangular:h.rectangular.length,oldParity:h.parity.length,
        phase:data.alternating.length,contact:data.contact.length,network:h.networks.length,
        wire:data.wire.length,controls:data.wire.filter(t=>t.controls>0).length,registers:data.registers.length,
        faces:h.projection.length,example:data.projected.filter(t=>t.axes).length};
    });
  });
  assert.equal(raw.length,historical.rows.length);
  return {source:historical.source,initial:stats(rows.filter(t=>t.level===1)),all:stats(rows),rows,raw};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const target=evidence+'U204a-openings';
  const report=compare(read(evidence+'U198b-frames.json.gz'),read(evidence+'U198b-survey.json.gz'));
  const text=csv(report);
  if(op==='--write'){
    save(target+'.json.gz',report);
    writeFileSync(target+'.csv',text);
  }else{
    assert.equal(digest(report),digest(read(target+'.json.gz')));
    assert.equal(text,readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  for(const [k,t]of Object.entries(report.all))console.log(k,report.initial[k].openings,t.openings,
    t.games.length,t.games.length<30?t.games.join(' '):'');
}
