import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {head} from './synced.mjs';
const [dir,base,old]=process.argv.slice(2), json=p=>JSON.parse(readFileSync(p));
const ref=json(new URL('../campaign-15/qualification.json',import.meta.url));
const gains=json(new URL('./verdicts.json',import.meta.url)), games=[];
const zeros=()=>[0,0,0], orange=zeros(), synchronized=zeros();
let held=0,changed=0,actions=0;
for(const previous of ref.games){
  const {game}=previous, file=game+'-ordinary.json';
  const c15=json(join(old,file)), sync=json(join(base,file)), candidate=json(join(dir,file));
  const start=sync.verified?sync:json(join(base,game+'-synced.json'));
  assert.equal(start.sha,head);
  assert.equal(candidate.sha,process.env.GITHUB_SHA);
  assert.ok(start.verified && candidate.verified && c15.verified);
  assert.equal(c15.sha,ref.sha);
  assert.equal(c15.composed,previous.composed);
  assert.equal(c15.orange,previous.orange);
  if(sync.verified) {
    assert.ok(start.c13Compared && candidate.c13Compared);
    assert.deepEqual(start.rows,c15.rows,game+' C15 to synchronized');
  } else {
    assert.equal(candidate.changedFromF,c15.reference.trace);
    assert.ok(candidate.syncedCompared && start.reference.trace===candidate.reference.trace);
  }
  for (const k of ['actions','solved','actionCounts','levels'])assert.deepEqual(start[k],candidate[k],game+' '+k);
  assert.equal(start.rows.length,candidate.rows.length);
  assert.equal(start.actions,start.rows.length);
  actions+=start.actions;
  let gain=0;
  for (const [i,a] of start.rows.entries()) {
    const b=candidate.rows[i];
    for(const k of ['level','sequence','command'])assert.equal(a[k],b[k]);
    for(const [j,f] of a.fields.entries()){
      const g=b.fields[j],reviewed=game==='SK48' && j===2 && gains.find(r=>r.sequence===a.sequence);
      if(!reviewed){assert.deepEqual(g,f,game+' A'+(i+1)+' '+f.field);held++;continue;}
      assert.equal(f.text,reviewed.previous);assert.equal(f.status,'prewritten');assert.ok(f.orange);
      assert.equal(g.text,reviewed.text);assert.equal(g.variant,'reading-'+reviewed.digest);
      assert.ok(g.composed&&g.visible&&!g.orange);changed++;gain++;
    }
  }
  for(const [j,k] of ['reason','expectation','result'].entries()){
    const delta=j===2?gain:0,[white,fallback,absent]=start.counts[k];
    assert.equal(absent,0);
    assert.deepEqual(candidate.counts[k],[white+delta,fallback-delta,0]);
    orange[j]+=candidate.counts[k][1];synchronized[j]+=fallback;
  }
  games.push({game,previous:previous.scoreC15,actions:start.actions,composed:candidate.composed,orange:candidate.orange,
    gain,byField:candidate.counts,fromMain:{actions:start.actions-c15.actions,composed:start.composed-c15.composed,
      orange:start.orange-c15.orange,changedPath:!sync.verified}});
}
assert.equal(games.length,22);
assert.equal(changed,gains.length);
assert.equal(held+changed,3*actions);
const counts={sha:process.env.GITHUB_SHA,head,actions,held,changed,synchronized,orange,composed:3*actions-orange.reduce((a,b)=>a+b),games};
writeFileSync(join(dir,'counts-c16.json'),JSON.stringify(counts,null,2)+'\n');
console.log('C16',actions,held,changed,synchronized,orange,counts.composed);
