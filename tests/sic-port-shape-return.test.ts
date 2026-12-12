import assert from 'node:assert/strict';
import test from 'node:test';
import { PointSet } from '../src/logos-engine/v6-point-set.ts';
import { shapeObservation } from '../src/sic/port-pairing-return.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function sample({ unit = 2, shift = 0, ink = 4, inside = true, absent = false, rigid = false, unchanged = false } = {}) {
  const beforeRef = 'review:epoch:3:revision:9:frame:abc', afterRef = 'review:epoch:3:revision:10:frame:def';
  const family = 'sic_port_pairing', phase = [1,1];
  const point = ([x,y]) => [1+x*unit+Math.floor(unit/2),1+y*unit+Math.floor(unit/2)];
  const origin = [1+shift,2+shift], other = [8,1];
  const add = ([x,y]) => [origin[0]+x,origin[1]+y];
  const first = [[0,0],[1,0],[2,0],[0,1]], from = [1,1];
  const last = unchanged ? first : rigid ? [[0,0],[0,1],[0,2],[1,2]] : [...first,[1,1]];
  const to = rigid ? [2,2] : [2,1];
  const poses = [[0,...origin],[0,...other]];
  const body = points => ({ material:new PointSet(points), ports:new PointSet(), known:true });
  const model = { unit, phase, marker:6, background:0, poses,
    bodies:[body(inside ? [...first,from] : first),body([[0,0]])] };
  const control = { part:0, ink, cell:add(from), ...(inside ? {revealedBySelection:true} : {}) };
  const changed = { model:{ ...model, bodies:[body(last),model.bodies[1]] }, part:0,
    next: absent ? null : {...control,cell:add(to)} };
  function draw(cells, mark) {
    const rows = Array.from({length:36},()=>Array(36).fill(0));
    function fill([x,y],color) {
      for (let i=0;i<unit;i++) for (let j=0;j<unit;j++) rows[1+y*unit+i][1+x*unit+j]=color;
    }
    for (const cell of cells) fill(add(cell),5);
    if (mark) fill(mark,ink);
    fill(other,3);
    return rows;
  }
  const facts = structuredClone(shapeObservation(family, model, poses, control, changed, beforeRef, afterRef));
  const choice = { criterion:'ports.test_local_shape_control', evidence:[beforeRef],
    capturedAt:{sequence:8,level:3,observationRef:beforeRef},
    facts:{input:'ACTION6',strategy:'test_piece_geometry',poses,part:0,control,grid:{unit,phase},
      point:point(control.cell),pieceCell:origin} };
  const plan = {family,resolutionEvidence:{choice}};
  const receipt = {command:6, sequence:9, sessionId:'review', fromLevel:3, toLevel:3, clickPosition:point(control.cell),
    nativeCheck:{family,matched:true,reason:'piece_geometry_changed_at_local_control',observationRef:afterRef,observationFacts:facts}};
  const boards = {before:draw(first,control.cell),after:draw(last,changed.next?.cell)};
  function change(cell,color) {
    const [x,y] = cell;
    for (let i=0;i<unit;i++) for (let j=0;j<unit;j++) boards.after[1+y*unit+i][1+x*unit+j]=color;
  }
  return {facts,choice,receipt,boards,change,other,read:()=>measuredFinding(receipt, plan, false, boards)};
}

test('A control can move independently of the body gaining a cell at its old site', () => {
  for (const [shift,unit,ink,inside] of [[0,2,4,true],[1,3,7,false]]) {
    const a = sample({shift,unit,ink,inside});
    const text = renderSentence(a.read());
    assert.ok(text.includes('cell moved from row ' + (4+shift) + ', column ' + (3+shift) + ' to row ' + (4+shift) + ', column ' + (4+shift)));
    assert.match(text,/The rest of the selected piece changed its shape.*occupied the cell.*other piece stayed in place/);
    assert.doesNotMatch(text,/piece moved/);
  }
  assert.match(renderSentence(sample({absent:true}).read()),/cell disappeared from row 4, column 3/);
});

test('Moving a marker alone, or rotating the remaining shape, cannot establish a reshape', () => {
  assert.equal(sample({unchanged:true}).read(),undefined);
  assert.equal(sample({rigid:true}).read(),undefined);
});

test('An ambiguous marker, changed peer, partial square or missing evidence withholds the report', () => {
  for (const change of [
    a=>a.change([5,5],4), a=>a.change(a.other,7), a=>a.boards.after[7][5]=1,
    a=>a.facts.returned.pop(), a=>a.facts.control.ink++, a=>a.receipt.clickPosition[0]++,
    a=>a.facts.afterRef=a.facts.beforeRef, a=>a.choice.evidence=[], a=>a.receipt.nativeCheck.matched=false,
    a=>a.facts.family='other', a=>a.facts.nextControl=null, a=>a.choice.facts.part++,
  ]) {
    const a=sample();
    change(a);
    assert.equal(a.read(),undefined);
  }
});
