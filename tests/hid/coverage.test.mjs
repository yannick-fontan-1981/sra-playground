import assert from 'node:assert/strict';
import test from 'node:test';
import {coverage} from '../../scripts/unified/hid-ledger.mjs';

const panel=[{code:'one',levels:2,teacher:true},{code:'two',levels:1,teacher:false},
  {code:'three',levels:2,teacher:false},{code:'four',levels:3,teacher:false}];
const session=(code,credits,withPaper=true)=>({code,session:{proof:'validated independently',
  credits,decisions:credits.at(-1),consultations:withPaper?credits.at(-1):0}});
const one=session('one',[5,7]),two=session('two',[4]),three=session('three',[2,8],false);
const census=completed=>coverage(panel,['one','two'],['two','three'],completed);
test('one game per reviewed trajectory, even with overlapping cohorts',()=>{
  const a=census([one,two,three]);
  assert.deepEqual(a.panel,{games:4,levels:8,covered:3,coveredLevels:5,decisions:19,
    codes:['one','three','two']});
  assert.deepEqual(a.graduates.codes,['three','two']);
  assert.deepEqual(a.teachers.codes,['one']);
  assert.deepEqual(a.withDescription.codes,['one','two']);
  assert.deepEqual(a.withoutDescription.codes,['three']);
  assert.equal(a.remaining.games,1);
  assert.equal(a.remaining.covered,0);
  assert.equal(census([]).panel.covered,0);
});
test('reject incomplete or inconsistent cohort claims',()=>{
  assert.throws(()=>census([one,one]));
  assert.throws(()=>census([{code:'one',session:null}]));
  assert.throws(()=>census([session('one',[7])]));
  assert.throws(()=>census([session('outsider',[3])]));
  assert.throws(()=>census([session('two',[4],false)]));
  assert.throws(()=>census([session('three',[2,8],true)]));
  assert.throws(()=>census([{...two,session:{...two.session,decisions:5,consultations:5}}]));
  assert.throws(()=>coverage(panel,[],['one'],[]));
  assert.throws(()=>coverage(panel,['one','one'],[],[]));
});
