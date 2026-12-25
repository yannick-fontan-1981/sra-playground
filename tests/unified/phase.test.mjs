import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {axis} from '../../src/gsa/factors/tiling.mjs';
import {checkPhase,separate} from '../../src/gsa/factors/phase.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {validate} from '../../scripts/unified/teach-phase.mjs';

const leaf=belief=>({belief,yes:3,no:3});
const tree=checkPhase({...leaf(.5),test:'surrounds',then:leaf(.75),else:leaf(.25)});
function square(size){
  return scan(Array.from({length:28},(_,y)=>Array.from({length:28},(_,x)=>
    x>=5&&x<5+size&&y>=6&&y<6+size?9:2)));
}
test('aligned extents can break an ambiguous cut without overruling a unique cut',()=>{
  const a=square(12);
  assert.equal(axis(a,0,4).margin,0);
  assert.equal(axis(a,0,4).offset,0);
  a.phaseModel=tree;
  assert.equal(axis(a,0,4).offset,1);
  assert.equal(axis(a,1,4).offset,2);
  const b=square(4);b.phaseModel=tree;
  assert.equal(axis(b,0,4).offset,1);
  assert.equal(axis(b,0,4).registration,undefined);
});
test('equal evidence, a neutral lesson or a field outside the vocabulary cannot break a tie',()=>{
  assert.equal(separate([0,1],[1,1],tree).selected,undefined);
  assert.equal(separate([0,1],[1,0],leaf(.5)).selected,undefined);
  assert.throws(()=>checkPhase({...tree,test:'coordinate'}));
});
test('source exclusion, forward witnesses and scores survive reconstruction',()=>{
  const data=read(evidence+'U120-phase.json.gz');
  validate(data);
  const s=data.summary;
  assert.equal(s.before+s.gained-s.lost,s.after);
  assert(s.possible>=s.after);
  data.records[Object.keys(data.records).find(c=>data.records[c].length)][0].future=[];
  assert.throws(()=>validate(data));
});
