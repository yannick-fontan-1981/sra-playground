import {twelfthRegistry} from '../../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../../campaign-10/import-reviews.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {eighthRegistry} from '../import-reviews.mjs';

const here=p=>new URL(p,import.meta.url);
const read=p=>JSON.parse(readFileSync(here(p)));
const hash=data=>createHash('sha256').update(JSON.stringify(data)+'\n').digest('hex');
const current=ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(read('../../../../../src/sic/exact-field-reviews.json')))));
const previous=eighthRegistry(current), report=read('../quality-c9.json');
const old=read('../../campaign-8/quality-c8.json');
const keys=(g,n,k)=>[g,n,k].join('/');
const decisions=read('../verdicts.json'), ids=new Set(decisions.map(r=>keys(r.game,r.sequence,r.channel)));
const protect={};
for(const n of [6,7,8]){
  const issued=read('../../campaign-'+n+'/verdicts.json');
  assert.equal(issued.length,[127,101,83][n-6]);
  for(const r of issued)assert.equal(current[r.game][r.channel][r.sequence-1],r.signature);
  protect['C'+n]=issued.length;
  if(n===6)assert.equal(issued.filter(r=>r.game==='LOGI'&&r.sequence>=8&&r.sequence<=30).length,46);
  if(n===8)for(const [game,count] of Object.entries({COLM:26,RE86:37,BP35:9}))
    assert.equal(issued.filter(r=>r.game===game&&r.channel==='result').length,count);
}
assert.deepEqual(previous.SPOR,current.SPOR);
assert.deepEqual(previous.SS07,current.SS07);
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
      if(a){assert.ok(b);retained++;}
      if(a!==b){
        assert.ok(ids.delete(keys(g,i+1,k)));
        if(a)reworded++;else added++;
      }
    }
  }
}
assert.equal(ids.size,0);
assert.deepEqual([external,retained,added,reworded],[11336,10098,36,15]);
const held=report.filter(r=>r.campaign!==9);
assert.equal(held.length,17);
for(const r of held){
  const source=old.find(x=>x.game===r.game);
  for(const k of ['score','actions','axes','campaign','sampleSha256','counts','complete','moments','source'])
    assert.deepEqual(r[k],source[k],r.game+'/'+k);
}
assert.equal(hash(current),read('../account-c9.json').registry);
console.log(JSON.stringify({protect,retained,external,added,reworded,unchangedReviews:held.length,registry:hash(current)}));
