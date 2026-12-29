import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {measure} from './receiver-audit.mjs';
import {attributesOf} from '../../src/gsa/factors/receiver-attributes.mjs';

export function record(v,sensor,map){
  const t=attributesOf(v,sensor);
  const addresses=[...map.keys()];
  assert.equal(t.size,addresses.length);
  const descriptions=addresses.map(k=>{
    const {context,mark,transferred,distance}=map.get(k);
    assert(t.has(k));
    // Keep scores for comparison only. Training reads features.
    return {features:t.get(k),comparison:{context,mark,transferred,distance}};
  });
  return target=>{
    const selected=addresses.indexOf(target);
    assert(selected>=0);return {selected,descriptions};
  };
}
export function collect(data){
  const ref=read(evidence+'U397a-targets.json'),out=measure(data,record);
  assert.deepEqual(out.remote,ref.remote);assert.deepEqual(out.all,ref.all);
  const rows=out.rows.map(({code,items})=>({code,episodes:items.filter(t=>t.ranks).map(t=>({
    ...t.observation,remote:t.remote,stable:t.stable,span:t.span}))}));
  return {scope:'Development-only descriptions of every visible site at first binding. Selected is the index of the site beyond a later credited move. Comparators are excluded from training.',source:out.source,rows,proof:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=collect(approved());save(process.argv[2],result);
  const scenes=result.rows.flatMap(t=>t.episodes);
  console.log(scenes.length,scenes.filter(t=>t.remote).length,scenes.flatMap(t=>t.descriptions).length);
}
