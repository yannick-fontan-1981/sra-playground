// Compare the two routes to authority with their own frozen counterparts.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,settings} from './secondary-relay.mjs';
import {asset as prefix} from './secondary-verdict.mjs';
import {asset as previous,compareRelays} from './steering-verdict.mjs';
import {digest,read,save} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';

export const source='c0f64a61d84d2bb010cab5f771768acd45c31ce2';
export const asset='docs/unified/evidence/U810b-relay.json.gz';
export function results(batch){
  return compareRelays(batch,{source,settings,arms,prefix,previous,baseline:arm=>arm,finish(a){
    const {single:s,late:t}=a.arms;
    assert.equal(s.defer,a.assessment.contingent&&a.assessment.solo!==true);
    if(!s.defer){
      assert.equal(s.fromK,t.fromK);
      assert.equal(s.fromH,t.fromH);
      assert.equal(s.gestures,t.gestures);
    }
    a.delta={won:s.won-t.won,model:s.fromK-t.fromK,gestures:s.gestures-t.gestures};
  }});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [key,{all:s}]of Object.entries(report.stats))
    console.log(key,s.full,s.won,s.modelCredits,s.rescueCredits,s.gestures,s.gains,s.losses,s.branches);
}