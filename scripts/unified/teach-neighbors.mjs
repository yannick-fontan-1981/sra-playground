// Train only on point probes nominated from the two public pictures.
// No action chosen by the demonstration is inserted as a candidate.
// Ask if a second *different* point would respond from exactly the same
// state, given one preceding experiment with or without a change.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {rows} from './test-conditions.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {fit} from './teach-preconditions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {continuation,linkMask} from '../../src/gsa/factors/action-chains.mjs';

export const path=evidence+'U220b-neighbors.json.gz';
export function variants(record,article){
  assert.equal(record.proof,digest([record.tasks,record.tests]));
  const frames=article.trace.events;
  const responses=rows(record,article).flatMap(({i,entries})=>{
    if(entries.length<2)return [];
    const raw=frames[i],scene=scan(decode(raw.frame,raw.w));
    return entries.map(a=>{
      const state=continuation(scene,a.p,scene,{indices:[]});
      return entries.filter(b=>b!==a).map(b=>{
        assert.notDeepEqual(a.p,b.p);
        const mask=linkMask(state,b.p);
        assert(Number.isSafeInteger(mask));
        return {mask,old:a.changed,changed:b.changed,match:b.match};
      });
    });
  });
  return {code:record.code,responses};
}
export function experiment(source=reference){
  const examples=read(evidence+'U218b-conditions.json.gz')
    .map(r=>variants(r,source(r.code)));
  return fit(examples);
}
if(import.meta.main){
  const [mode,cache]=process.argv.slice(2);
  const result=experiment(cache?c=>read(join(cache,c+'.json.gz')):reference);
  if(mode==='--write')save(path,result);
  else if(mode!=='--preview')assert.deepEqual(result,read(path));
  console.log(result.errors);
}
