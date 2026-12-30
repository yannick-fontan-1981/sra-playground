import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,save,evidence,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {collect} from './cross-actions.mjs';

export function enriched(data){
  const original=read(evidence+'U400a-encounters.json.gz');
  matchSet(data.map(t=>t.source),successes);
  const packet=collect(data,true);
  const strip=packet.rows.map(({code,episodes})=>({code,episodes:episodes.map(steps=>steps.map(a=>
    a.map(({history,geometry,operation,...q})=>q)))}));
  assert.equal(digest(strip),original.proof);
  return {...packet,previous:original.proof,scope:'Extend the admitted public choices of U400a before observing the effect. Add command relations to the previous action, to the observed path and to semantic or spatial landmarks. Discard all coordinates, hues and action identifiers.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=enriched(approved());
  save(process.argv[2],result);console.log(result.proof);
}
