// Run with two directories of GAME-review.json.gz files from requests 48 and 49.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {openingSample} from '../../../../src/sic/slide-control-return.ts';

const [prior,current]=process.argv.slice(2);
const {sha}=JSON.parse(readFileSync(new URL('source.json',import.meta.url)));
const {groups}=JSON.parse(readFileSync(new URL('request.json',import.meta.url)));
const stops={WA30:[2,74,4],AS66:[4,30,0]};
const fields=['reason','expectation','result'];
function read(folder,game,source){
  const record=JSON.parse(gunzipSync(readFileSync(join(folder,game+'-review.json.gz'))));
  assert.equal(record.sourceSha,source);
  assert.equal(record.game,game);
  assert.equal(record.sourceDirty,false);
  return record.rows;
}
function compare(game){
  const a=read(prior,game,'69478c025f7807fc963c1c806ea59395c6b9a4bd');
  const b=read(current,game,sha);
  const stop=stops[game];
  assert.equal(a.length,stop?.[1]??b.length);
  for (let i=0;i<a.length;i++) {
    const before=a[i],after=b[i];
    for(const key of ['level','sequence','command','beforeSha256','afterSha256','criterion']){
      assert.deepEqual(before[key],after[key],game+' A'+(i+1)+' '+key);
    }
    if (!stop || i+1<a.length) assert.deepEqual(before.legacy,after.legacy,game+' legacy A'+(i+1));
    if (stop && i+1===a.length) {
      assert.equal(before.level,stop[0]);
      assert.equal(before.command.id,1);
      assert.equal(before.choice.facts.strategy,'compare_access_to_slot');
      const {openings,command}=before.choice.facts;
      assert.equal(openings.length,2);
      const sample=openingSample(command,'before','after',{
        before:before.publicBefore.frame,after:before.publicAfter.frame,frames:before.publicAfter.frames,
      },openings);
      assert.equal(sample.same,false);
      assert.equal(sample.changed,-1);
      assert.equal(sample.pairs.length,stop[2]);
      assert.ok(!Object.hasOwn(sample,'temporary'));
      assert.deepEqual(sample,JSON.parse(JSON.stringify(sample)));
      assert.ok(fields.every(key=>!before.composed?.[key]&&after.composed[key]));
      assert.match(after.composed.result,/entry of a piece remains unconfirmed/i);
      assert.ok(b.length>a.length);
    } else if (game==='GRIL' && [51,55].includes(i+1)) {
      assert.match(before.composed.result,/3 \w+ cards fits the new view/);
      assert.deepEqual(after.composed,{...before.composed,result:before.composed.result.replace(' cards fits ',' cards fit ')});
    } else {
      assert.deepEqual(before.composed,after.composed,game+' A'+(i+1));
    }
  }
  return a.length;
}
const games=groups.flat();
const total=games.reduce((sum,g)=>sum+compare(g),0);
console.log(games.length,'prefixes,',total,'actions, two interrupted receipts and two agreements verified.');
