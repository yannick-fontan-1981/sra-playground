import {twelfthRegistry} from '../../campaign-13/import-reviews.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {eleventhRegistry} from '../import-reviews.mjs';

const here=p=>new URL(p,import.meta.url);
const read=p=>JSON.parse(readFileSync(here(p)));
const hash=data=>createHash('sha256').update(JSON.stringify(data)+'\n').digest('hex');
const current=twelfthRegistry(read('../../../../../src/sic/exact-field-reviews.json'));
const previous=eleventhRegistry(current), report=read('../quality-c12.json');
const old=read('../../campaign-11/quality-c11.json');
const keys=(g,n,k)=>[g,n,k].join('/');
const decisions=read('../verdicts.json'), ids=new Set(decisions.map(r=>keys(r.game,r.sequence,r.channel)));
const protect={};
for(const n of [6,7,8,9,10,11]){
  const issued=read('../../campaign-'+n+'/verdicts.json');
  assert.equal(issued.length,[127,101,83,51,12,33][n-6]);
  for(const r of issued)assert.equal(current[r.game][r.channel][r.sequence-1],r.signature);
  protect['C'+n]=issued.length;
  if(n===6)assert.equal(issued.filter(r=>r.game==='LOGI'&&r.sequence>=8&&r.sequence<=30).length,46);
  if(n===8)for(const [game,count] of Object.entries({COLM:26,RE86:37,BP35:9}))
    assert.equal(issued.filter(r=>r.game===game&&r.channel==='result').length,count);
  if(n===9){
    for(const [game,count] of Object.entries({RE86:20,CWSE:4,BP35:4,SK48:3}))
      assert.equal(issued.filter(r=>r.game===game&&r.channel==='result').length,count);
    assert.equal(issued.filter(r=>r.game==='RE86'&&r.channel==='reason').length,15);
  }
}
assert.deepEqual(previous.SPOR,current.SPOR);
const shared=read('../../campaign-11/checks/overlap.json').lot5SharedChecks;
assert.equal(new Set(shared).size,219);
for(const n of shared){
  const oldToken=previous.SS07.expectation[n-1];
  assert.ok(oldToken);
  assert.equal(current.SS07.expectation[n-1],oldToken,'SS07 Check A'+n);
}
for(const [game,ns] of Object.entries({RE86:[263,264,265,269,270,271,272,273,274,356],SK48:[212,220,286,293,301],CGWL:[76,77,93,94]}))
  for(const n of ns)for(const f of Object.keys(current[game]))assert.equal(previous[game][f][n-1],current[game][f][n-1]);
assert.equal(previous.SK48.result[51],current.SK48.result[51]);
assert.equal(previous.RE86.result[355]??null,null);
for(const n of [113,114])assert.equal(previous.CWSE.reason[n-1],current.CWSE.reason[n-1]);
let external=0,retained=0,added=0,reworded=0;
const names=old.map(x=>x.game);
for(const [g,group] of Object.entries(previous)){
  for(const [k,values] of Object.entries(group)){
    const next=current[g][k];
    assert.ok(values.length<=next.length);
    for(let i=0;i<next.length;i++){
      const a=values[i]??null,b=next[i]??null;
      if(!names.includes(g)){assert.equal(a,b);if(a)external++;continue;}
      if(a){assert.equal(a,b,keys(g,i+1,k));retained++;}
      if(a!==b){
        assert.ok(ids.delete(keys(g,i+1,k)));
        if(a)reworded++;else added++;
      }
    }
  }
}
assert.equal(ids.size,0);
const account=read('../account-c12.json');
assert.deepEqual([external,retained,added,reworded],[11336,10175,account.added,account.reworded]);
assert.deepEqual([added,reworded],[84,0]);
assert.equal(decisions.length,84);
assert.deepEqual(account.counts,[3415,3762,3082]);
assert.deepEqual([account.white,account.orange,account.triplets],[10259,1405,2673]);
assert.equal(hash(previous),read('../../campaign-11/account-c11.json').registry);
assert.equal(account.identicalRenewals,0);
const held=report.filter(r=>r.campaign!==12);
const reviewed=Object.keys(read('../axes.json'));
assert.deepEqual(reviewed.sort(),['BP35','CATR','COLM','CWSE','RECR','SS07']);
assert.deepEqual(report.filter(r=>r.campaign===12).map(r=>r.game).sort(),reviewed);
assert.deepEqual(report.map(r=>r.game),old.map(r=>r.game));
assert.equal(held.length,old.length-reviewed.length);
for(const r of held){
  const source=old.find(x=>x.game===r.game);
  for(const k of ['score','actions','axes','campaign','sampleSha256','counts','complete','moments','source'])
    assert.deepEqual(r[k],source[k],r.game+'/'+k);
}
assert.equal(hash(current),read('../account-c12.json').registry);
console.log(JSON.stringify({protect,retained,external,added,reworded,sharedChecks:shared.length,unchangedReviews:held.length,registry:hash(current)}));
