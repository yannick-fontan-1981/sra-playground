/** Replay-independent audit of physical facts in the returned public frames.
 * node .../recheck-interactions.mjs PATH_TO_FRESH_RECEIPTS [GAME ...]
 * This reads no explanation text or signed admission. */
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { enhancedPhysicalResult } from '../../../../../src/sic/physical-results.ts';
import { measureLabeledSequenceProgress } from '../../../../../src/sic/labeled-sequence-explanation.ts';
import { cropReturn } from '../../../../../src/logos-engine/v6-public-return-visuals.ts';
import { measureExposedReception, measureRetainedExposedReception } from '../../../../../src/logos-engine/v6-exposed-reception-observation.ts';
import { receiverMatchCount } from '../../../../../src/sic/receiver-completion.ts';

const [root,...games] = process.argv.slice(2);
assert.ok(root);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameBox=(a,b)=>a.length===4&&a.every((v,i)=>v===b[i]);
const cardBorder=(rows,[l,t,r,b])=>{
  const ink=rows[t][l];
  for(let x=l;x<=r;x++){assert.equal(rows[t][x],ink);assert.equal(rows[b][x],ink);}
  for(let y=t;y<=b;y++){assert.equal(rows[y][l],ink);assert.equal(rows[y][r],ink);}
  return ink;
};
function catalogue(f,m,frame){
  assert.equal(f.cards.length,m.total);
  assert.equal(f.visited+1,m.total);
  const current=f.cards.find(card=>equal(card.values,f.current));
  const target=f.cards.find(card=>equal(card.values,f.target));
  assert.ok(current && target && current!==target && equal(m.expected,target.values));
  for(const [i,{box:[l,t,r,b]}] of f.controls.entries())
    assert.equal(frame[Math.floor((t+b)/2)][Math.floor((l+r)/2)],m.expected[i]);
  const others=f.cards.filter(card=>card!==target);
  const visitedInk=new Set(others.filter(card=>card!==current).map(card=>card.border));
  assert.equal(visitedInk.size,1);
  assert.ok(!visitedInk.has(current.border));
  assert.equal(cardBorder(frame,target.box),current.border);
  for(const card of others)assert.ok(visitedInk.has(cardBorder(frame,card.box)));
}
function counter(f,m,before,frame){
  const labels=[f.ruleWitness.positiveLabel,f.ruleWitness.negativeLabel];
  const strip=rows=>cropReturn(rows,m.bounds,1);
  const measured=m.frame===undefined
    ? measureLabeledSequenceProgress(before,frame,f.queryBounds,labels,m.ink)
    : measureLabeledSequenceProgress(strip(before),strip(frame),null,labels,m.ink);
  assert.ok(measured);
  if(m.frame===undefined)assert.ok(sameBox(measured.bounds,m.bounds));
  assert.equal(m.filled,measured.filled);
  assert.equal(m.marks,measured.marks);
  assert.equal(m.filled,(f.progress?.filled??0)+1);
  assert.equal(m.ink,f.label);
}
for(const game of games.length?games:['CATL','COMB','CWSE','SNAR','DNOI','UPST']){
  const stream=createReadStream(join(root,game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
  const checked={};
  let layoutLevel,tracked,pitch;
  for await(const line of createInterface({input:stream})){
    const r=JSON.parse(line);
    if(r.kind!=='action')continue;
    if(game==='CWSE'&&layoutLevel!==r.level){
      const rows=r.publicBefore.frame;
      const found=measureExposedReception(rows)??(pitch&&measureRetainedExposedReception(rows,pitch));
      if(found){
        layoutLevel=r.level;
        pitch=found.pitch;
        tracked=found;
      }
    }
    const m=r.receipt.nativeCheck?.observationFacts;
    if (game==='DNOI'&&[2,3].includes(r.sequence)){
      const {facts:f,evidence}=r.summary.choice;
      assert.equal(f.candidates.length,1);
      assert.equal(f.priorRewrites.length,1);
      const prior=f.priorRewrites[0];
      assert.ok(evidence.includes(prior.ref));
      assert.equal(prior.actual,prior.expected);
      assert.notEqual(prior.actual,f.expected);
      assert.equal(f.effectKnown,false);
      assert.equal(r.publicBefore.frame[f.point[1]][f.point[0]],f.before);
      for(const {point:[x,y]} of f.sources)assert.equal(r.publicBefore.frame[y][x],f.expected);
      (checked.singleCandidate??=[]).push(r.sequence);
    }
    if(game==='SNAR'&&[110,142].includes(r.sequence)){
      assert.ok(enhancedPhysicalResult(r.receipt,r.summary.choice,false,{before:r.publicBefore.frame,after:r.publicAfter.frame}));
      assert.equal(m.current.position,m.previous.position);
      assert.equal(m.current.charges,m.previous.charges-1);
      const closed=m.current.closedDoors.filter(i=>!m.previous.closedDoors.includes(i));
      assert.equal(closed.length,1);
      (checked.scan??=[]).push({action:r.sequence,cells:m.revealed.cells.length,closed:closed[0]});
    }
    if (game==='UPST'&&r.sequence===23){
      assert.equal(m.kind,'meeting');
      assert.equal(m.beforeRef,r.decisionRef);
      assert.equal(m.afterRef,r.receipt.nativeCheck.observationRef);
      assert.deepEqual(m.gate,r.receipt.clickPosition);
      const frame=r.publicAfter.frames[m.frame];
      for(const ink of [m.grower,m.reference])assert.ok(frame.some(row=>row.includes(ink)));
      (checked.meeting??=[]).push(r.sequence);
    }
    if(!m || !['sic.label-progress.v1','sic.catalogue-closure.v1','sic.receivers-full.v1','sic.marker-landing.v1','sic.crossing-wait.v1','sic.exit-arrival.v1'].includes(m.schema))continue;
    const f=r.summary.choice.facts, before=r.publicBefore.frame;
    const frame=m.frame===undefined?r.publicAfter.frame:r.publicAfter.frames[m.frame];
    const key=game+' A'+r.sequence;
    assert.ok(frame,key);
    assert.equal(m.beforeRef,r.decisionRef,key);
    assert.equal(m.afterRef,r.receipt.nativeCheck.observationRef,key);
    if(m.schema==='sic.label-progress.v1')counter(f,m,before,frame);
    if(m.schema==='sic.catalogue-closure.v1')catalogue(f,m,frame);
    if(m.schema==='sic.receivers-full.v1'){
      const layout=measureExposedReception(frame);
      if(layout)assert.equal(receiverMatchCount(layout),m.total,key);
      else {
        // Occlusion can hide the outline of a filled receiver. Keep the
        // geometry measured on this level and inspect each interior together.
        assert.equal(layoutLevel,r.level,key);
        assert.equal(tracked.slots.length,m.total,key);
        for(const {pos:[x,y],color} of tracked.slots){
          const l=tracked.origin[0]+x*pitch+1,t=tracked.origin[1]+y*pitch+1;
          let count=0;
          for(let i=0;i<pitch-2;i++)for(let j=0;j<pitch-2;j++)
            if(frame[t+j][l+i]===color)count++;
          assert.ok(count>=(pitch-2)**2-1,key+' '+x+','+y+' '+count);
        }
        (checked.trackedLayout??=[]).push(r.sequence);
      }
    }
    if(m.schema==='sic.marker-landing.v1'){
      assert.ok(m.entryFrame<m.frame&&m.entryFrame>=0,key);
      assert.deepEqual(f.entry,m.entry,key);
      assert.notDeepEqual(m.entry,m.landing,key);
      assert.notDeepEqual(r.publicAfter.frames[m.entryFrame],frame,key);
    }
    if(m.schema==='sic.crossing-wait.v1'){
      assert.deepEqual(m.from,m.to,key);
      assert.equal(m.charges,f.charges,key);
      assert.deepEqual(m.crossing,f.target,key);
      assert.notDeepEqual(before,frame,key);
    }
    if(m.schema==='sic.exit-arrival.v1'){
      assert.deepEqual(m.from,f.from,key);
      assert.deepEqual(m.exit,f.exit,key);
      assert.deepEqual(m.exit,f.target,key);
      assert.notDeepEqual(before,frame,key);
    }
    (checked[m.schema]??=[]).push(r.sequence);
  }
  assert.ok(Object.keys(checked).length,game+' lacks interaction receipts');
  console.log(game,JSON.stringify(checked));
}
