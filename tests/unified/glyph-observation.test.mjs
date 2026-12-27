import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {observations,parse} from '../../scripts/unified/glyph-forks.mjs';
import {compact} from '../../scripts/unified/glyph-compact.mjs';
import {examine} from '../../scripts/unified/glyph-masks.mjs';
import {decompose} from '../../src/gsa/factors/glyph-parts.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';

test('moving the spaces preserves every pigment and does not annotate a single answer',()=>{
  const data=read(observations);
  for(const {before}of data.rows){
    const g=parse(data.states[before]);
    const input={frame:g.rows,availableActionIds:g.directions};
    const old=structuredClone(input);
    const output=compact(input);
    assert.deepEqual(input,old);
    assert.deepEqual(Object.keys(output),Object.keys(input));
    assert.deepEqual(output.availableActionIds,input.availableActionIds);
    for(const [y,row]of output.frame.entries())assert.deepEqual(row.toSorted(),old.frame[y].toSorted());
    const result=decant(scan(output.frame),output.availableActionIds,true);
    assert.deepEqual(result.values,g.values);
    assert.deepEqual(result.stock,g.stock);
    assert.equal(result.choices.length,g.choices.length);
  }
});
test('question requests are restricted to a hidden location, never to a class label',()=>{
  const alphabet=[decompose([[0,0,1],[1,0,1],[0,1,1]]),decompose([[0,0,1],[1,0,1],[1,1,1]])];
  const surface={board:[['x','x'],['?','?']],inks:new Set(['x']),ground:'.'};
  const calls=[];
  const t=examine(surface,alphabet,([t])=>t.points.find(p=>p[1]===1)[0],(x,y)=>{
    assert.equal(surface.board[y][x],'?');
    calls.push([x,y]);
    return x?'x':'.';
  });
  assert.equal(t.status,'ambiguous');
  assert.equal(calls.length,1);
  assert.equal(t.value,1);
});
