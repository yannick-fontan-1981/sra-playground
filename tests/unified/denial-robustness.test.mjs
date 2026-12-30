import assert from 'node:assert/strict';
import test from 'node:test';
import {effects} from '../../scripts/unified/denial-robustness.mjs';

const cohort=['x','y'];
const views=['native','shift','clockwise','combined'];
function fixture(){
  return views.map((view,i)=>({view,rows:cohort.map((code,j)=>({code,levels:3,seed:500+j,
    passive:{won:3,gestures:100},active:{won:3,gestures:100+(j?-1:1)*i*i}}))}));
}

test('Report the two directions even if both the score and the action cost cancel',()=>{
  const r=effects(fixture(),cohort);
  assert.deepEqual(r.totals[3],{view:'combined',gained:[],lost:[],saved:['y'],spent:['x'],equalScores:2,netSaved:0});
  assert.deepEqual(r.details.map(t=>t.interaction.saving),[-4,4]);
});

test('A lower score can never be rewarded as a shorter plan',()=>{
  const p=fixture();
  p[3].rows[1].active.won=1;
  const r=effects(p,cohort);
  assert.deepEqual(r.totals[3].saved,[]);
  assert.deepEqual(r.totals[3].lost,['y']);
  assert.equal(r.totals[3].netSaved,-9);
  assert.equal(r.details[1].interaction.saving,null);
  assert.equal(r.games.difference,-1);
  assert.equal(r.levels.difference,-2);
});

test('An unmatched view, duplicate, unpaired seed or invalid score spoils the experiment',()=>{
  for(const change of [r=>r.shift(),r=>r[2].rows[0].code='y',r=>r[2].rows[0].seed++,
    r=>r[2].rows[0].active.won++,r=>r[1].rows[1].passive.gestures=-1]){
    const p=fixture();change(p);assert.throws(()=>effects(p,cohort));
  }
});
