// Standalone adapter check on archived streams from both native source SHAs.
// This never assigns a common source to the two distinct sessions.
import assert from 'node:assert/strict';
import {readFileSync,createReadStream} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {createGunzip} from 'node:zlib';
import {readFieldReviews} from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import {createProjection} from '../../../../../scripts/build-sic-exact-field-reviews.mjs';
import {withThirteenthCampaign,checkLotTwoProjection} from '../import-reviews.mjs';

const [dir,out]=process.argv.slice(2);
const sources=JSON.parse(readFileSync(new URL('../../campaign-4/sources.json',import.meta.url))).archives;
const catalogue=withThirteenthCampaign(readFieldReviews());
const registry=JSON.parse(readFileSync('src/sic/exact-field-reviews.json'));
const changes=JSON.parse(readFileSync(new URL('../verdicts.json',import.meta.url)));
const account=JSON.parse(readFileSync(new URL('../account-c13.json',import.meta.url)));
assert.equal(changes.length,110);
assert.ok(changes.every(x=>x.previous===null));
const readings=JSON.parse(readFileSync(new URL('../readings.json',import.meta.url)));
for(const [game,selection] of Object.entries(readings))for(const [n,fields] of Object.entries(selection))
  assert.deepEqual(changes.filter(x=>x.game===game&&x.sequence===Number(n)).map(x=>x.channel),fields);
const report=[];
for(const sha of new Set(sources.map(x=>x.source))){
  const projection=createProjection(sha,join(out,sha),{},catalogue);
  for(const {games} of sources.filter(s=>s.source===sha))for(const code of games){
    const input=createReadStream(join(dir,code,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
    for await(const line of createInterface({input})){
      const r=JSON.parse(line);
      if(r.kind==='action')projection.ingest(r);
    }
  }
  const result=projection.finish();
  const signatures=new Map(result.proof.map(r=>[[r.game,r.sequence,r.field].join('/'),r.signature]));
  const actual=checkLotTwoProjection(catalogue,result);
  const reviewed=changes.filter(x=>x.sourceSha===sha);
  const isShared=sources.some(x=>x.source===sha && x.games.includes('SS07'));
  assert.equal(reviewed.length,isShared?18:92);
  assert.equal(result.totals.actions,isShared?549:3339);
  assert.equal(result.proof.length,isShared?1311+18:8948+92);
  assert.equal(signatures.size,result.proof.length);
  assert.ok(reviewed.every(x=>(x.game==='SS07')===isShared));
  for(const r of reviewed)assert.equal(signatures.get([r.game,r.sequence,r.channel].join('/')),r.signature);
  for(const game of Object.keys(result.summaries)){
    for(const [field,values] of Object.entries(registry[game])){
      values.forEach((token,i)=>{
        const id=[game,i+1,field].join('/');
        assert.equal(signatures.get(id)??null,token,id);
      });
    }
  }
  report.push({sha,actions:result.totals.actions,games:Object.keys(result.summaries).length,
    signed:result.proof.length,lotTwoSignatures:actual,changes:reviewed.length});
}
assert.equal(report.length,2);
assert.equal(report.reduce((n,r)=>n+r.signed,0),account.white);
assert.equal(report.reduce((n,r)=>n+r.actions,0),3888);
assert.equal(report.reduce((n,r)=>n+r.games,0),22);
console.log(JSON.stringify(report));
