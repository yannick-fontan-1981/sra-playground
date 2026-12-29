// The examiner alone retains the number of public credits for each
// member, in RAM, and only for the lifetime of a paired session.
// No trajectory, observation, failed identity or per-member number
// is returned to the developer or passed to the pilot.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';

export function compareBaseline(arm,rows,reference,session){
  assert.equal(arm.reference,reference.reference);
  assert.equal(arm.examined,reference.examined);
  assert.equal(rows.length,reference.totals.games);
  const sorted=rows.slice().sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
  const ids=sorted.map(t=>t.code),now=sorted.map(t=>t.won);
  assert.equal(new Set(ids).size,ids.length);
  assert(sorted.every(t=>Number.isSafeInteger(t.won)&&t.won>=0&&t.won<=t.levels&&
    t.finished===(t.won===t.levels)));
  const hash=a=>digest(ids.map((k,i)=>[k,a[i]]));
  assert.equal(hash(now),arm.footprint);
  assert.equal(now.reduce((a,b)=>a+b,0),arm.totals.won);
  assert.equal(sorted.filter(t=>t.finished).length,arm.totals.finished);
  if(!session.floor){
    for(const k of ['source','policy','trajectory','footprint'])
      assert.equal(arm[k],reference[k]);
    assert.equal(arm.code.manifest,reference.code.manifest);
    session.floor=now;
  }
  const floor=session.floor;
  assert.equal(floor.length,rows.length);
  assert.equal(hash(floor),reference.footprint);
  let gains=0,losses=0,lost=0,better=0,worse=0;
  const additions=[];
  for(const [i,t]of sorted.entries()){
    const delta=t.won-floor[i];
    if(delta>0){
      gains+=delta;better++;
      if(t.finished)additions.push(t.code);
    }
    if(delta<0){
      losses-=delta;worse++;
      if(floor[i]===t.levels)lost++;
    }
  }
  assert.equal(arm.totals.won-reference.totals.won,gains-losses);
  assert.equal(arm.totals.finished-reference.totals.finished,additions.length-lost);
  return {base:reference.footprint,baseSteps:reference.trajectory,identical:arm.trajectory===reference.trajectory,
    additions,lost,gains,losses,better,worse,unchanged:rows.length-better-worse,
    accepted:losses===0&&arm.lostGames===0&&arm.lostLevels===0};
}
