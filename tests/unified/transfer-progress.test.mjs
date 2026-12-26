import test from 'node:test';
import assert from 'node:assert/strict';
import {checkReplication,progress} from '../../scripts/unified/transfer-progress.mjs';

function row(code,levels,demonstrated=false){
  const games=levels.map(n=>Number(n===2));
  return {code,levels,games,demonstrated,actions:[1,1,1,1],crossings:[],
    required:Math.max(0,levels[3]-Math.max(...levels.slice(0,3))),
    broken:Math.max(0,Math.min(...levels.slice(0,3))-levels[3])};
}

test('Only new external wins count, and every title can disqualify the result',()=>{
  const win=row('new',[0,1,2,2]),another=row('together',[1,1,1,2]),teacher=row('teacher',[0,0,0,2],true);
  const report=progress([win,another,teacher],2);
  assert.equal(report.met,true);
  assert.deepEqual(report.newlyCompleted,['new','together']);
  assert.deepEqual(report.newAlsoWithoutLessons,['new']);
  assert.deepEqual(report.newOnlyInCombination,['together']);
  assert.equal(report.outside.interaction.games,1);
  assert.equal(report.outside.interaction.levels,0);
  assert.equal(report.outside.jointLevels,1);
  assert.equal(report.outside.jointOnCommonOpenings,0);
  assert.equal(progress([win,teacher],2).met,false);
  const loss=progress([win,another,row('teacher',[0,1,0,0],true)],2);
  assert.equal(loss.met,false);
  assert.deepEqual(loss.teachers.lost,['teacher']);
  assert.deepEqual(loss.teachers.broken,[]);
  assert.throws(()=>progress([win,win],1));
});

test('A recovery is not evidence of an indispensable combination',()=>{
  const result=progress([row('recovered',[2,1,1,2]),row('retained',[0,2,0,2]),row('harmed',[0,0,2,1])],1);
  assert.deepEqual(result.newOnlyInCombination,[]);
  assert.deepEqual(result.fullWinsLostWithoutLessons,['recovered','retained']);
  assert.deepEqual(result.winsLostByTeaching,['harmed']);
  assert.deepEqual(result.retained,['retained']);
  assert.deepEqual(result.outside.lost,[]);
});

test('Equal scores cannot hide a changed reference trace or packet',()=>{
  const arm={manifest:{policy:'same'},rows:[{code:'a',hash:'trajectory',physical:'sequence',memoryDigest:'school',won:1}]};
  assert.equal(checkReplication(arm,structuredClone(arm)),1);
  for(const key of ['physical','hash','memoryDigest']){
    const altered=structuredClone(arm);
    altered.rows[0][key]='different';
    assert.throws(()=>checkReplication(arm,altered),new RegExp('changed '+key));
  }
});
