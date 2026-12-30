// Whole-panel comparison of the right to yield to a competing plan.
// Do not export a single identity, intervention, cost or outcome by row.
import assert from 'node:assert/strict';
import {digest,matchSet,selected} from './harness.mjs';

const eligible=new Set(['scoped','anchored','continued','sustained','prompt','unbound','stated','owned','checked','operator']);
export function passivePolicy(name){
  const m=/^counted-factored([a-z]+)denials$/.exec(name);
  if(m&&eligible.has(m[1]))return name+'withoutusedenials';
}
const command=t=>[t.action,t.point?.x??null,t.point?.y??null];
export function compareDenials(active,passive){
  assert(active.length===passive.length&&active.length>1);
  const peers=new Map(passive.map(t=>[t.code,t]));
  const stats={paired:0,same:0,diverged:0,activated:0,immediate:0,delayed:0,unattributed:0,
    incumbentSame:0,issued:0,progressing:0,firstLevelGain:0,firstLevelLoss:0,gains:0,losses:0,
    gamesWon:0,gamesLost:0,saved:0,spent:0,unaffected:0};
  for(const t of active){
    const p=peers.get(t.code);assert(p);peers.delete(t.code);
    assert.equal(passivePolicy(t.policy),p.policy);
    for(const key of ['source','seed','fingerprint','levels','view','opening','memoryDigest'])
      assert.equal(t[key],p[key]);
    assert.equal(t.hash,digest(t.steps));assert.equal(p.hash,digest(p.steps));
    assert.equal(t.intents.length,t.steps.length);assert.equal(p.intents.length,p.steps.length);
    assert.equal(p.learning.denials.diverted,0);
    const n=Math.min(t.steps.length,p.steps.length);
    let j=0;
    while(j<n&&digest(t.steps[j])===digest(p.steps[j]))j++;
    const equal=j===n&&t.steps.length===p.steps.length;
    const index=t.intents.findIndex(x=>x.denial?.active);
    stats.paired++;
    if(index>=0)stats.activated++;
    if(equal){
      assert.equal(t.hash,p.hash);assert.equal(t.won,p.won);
      stats.same++;continue;
    }
    stats.diverged++;
    stats.gains+=Math.max(0,t.won-p.won);stats.losses+=Math.max(0,p.won-t.won);
    stats.gamesWon+=+(t.finished&&!p.finished);stats.gamesLost+=+(!t.finished&&p.finished);
    if(t.won===p.won){
      stats.saved+=Math.max(0,p.steps.length-t.steps.length);
      stats.spent+=Math.max(0,t.steps.length-p.steps.length);
      stats.unaffected++;
    }
    // A command is attributable only when it is the first difference
    // after an identical public prefix and the same prior rejection.
    if(index<0||index>j||j===n){stats.unattributed++;continue}
    if(index<j){stats.delayed++;continue}
    const a=t.intents[j].denial,b=p.intents[j].denial,r=t.intents[j].denialReading;
    if(!b||b.active||!r?.issued){stats.unattributed++;continue}
    for(const key of ['relation','pledge','candidate','alternative','witnesses','censored','other'])
      assert.deepEqual(a[key],b[key]);
    assert(a.witnesses.length&&a.witnesses.every(w=>w.ref&&w.input));
    assert.equal(t.steps[j].level,p.steps[j].level);
    assert.notDeepEqual(command(t.steps[j]),command(p.steps[j]));
    if(!a.different||a.selected===b.selected){stats.unattributed++;continue}
    stats.immediate++;
    stats.incumbentSame+=+(b.selected===a.candidate);
    stats.issued++;stats.progressing+=+!!(r.confirmed||r.credit);
    const level=t.steps[j].level;
    stats.firstLevelGain+=+(t.won>=level&&p.won<level);
    stats.firstLevelLoss+=+(p.won>=level&&t.won<level);
  }
  assert.equal(peers.size,0);
  assert.equal(stats.diverged,stats.immediate+stats.delayed+stats.unattributed);
  return stats;
}
export function maskedDenials(active,passive){
  matchSet(active,selected.all);matchSet(passive,selected.all);
  return compareDenials(active,passive);
}
