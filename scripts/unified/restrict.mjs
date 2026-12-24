// Installed by the anonymous evaluation child before loading the pilot.
// The projected tables are data, never JavaScript from a teacher.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';

export const boundaries=['isolated','filtered','filteredhid','filteredan'];
export const guarded=['reliable','contrasting','prudent','pooledsites','nositesprior'];
export const induced=['opencontacts','selfrelations','selfeffects','selftaught',
  'onlylink','nolink','opposedlink','selfactions','selfsites','selfchoices','selfoutcomes'];
export const experiences=['firsthand','horizontals','verticals','minimalpair','minimalx','minimaly',
  'replicatedx','reversed','unfinishedonly','refitted','renewed'];
export const slices=['treeminus','treeonly','compositionminus','compositiononly','reversecomposition'];
// Additional, separately registered contrasts. The no-data sham below
// authorizes written methods without any measured contextual rates.
export const bankKeys={
  axes:'gsa/covariance.json',methods:'gsa/methods.json',episodes:'gsa/witnesses.json',
  questions:'gsa/inquiry-sources.json',relations:'gsa/relational-sources.json',
  goals:'sic/gsa-goal-memory.json',effects:'gsa/taught-model.mjs',laws:'gsa/semantic-prior.mjs',
};
export const subtractions=[...Object.keys(bankKeys).flatMap(k=>[k+'alone',k+'absent']),'defaultopen','defaulteffects'];
// Keep the old U12 isolated (= no shared stream) distinct from an empty
// set of learned tables. Only already signed U56a receipts use the old label.
export function treatment(policy,receipt=false){
  const name=policy.replace(/^counted-/,'').split('-')[0];
  if(name==='isolated')return receipt?'isolated':undefined;
  if(name==='nobanks')return 'isolated';
  if(boundaries.includes(name)||slices.includes(name)||subtractions.includes(name)||experiences.includes(name)||induced.includes(name)||guarded.includes(name))return name;
}
// Policy names stay in the evaluator. The child only receives a known
// autonomous preset. Supplying a memory never conveys the arm label.
export function preset(policy){
  const [name,choice,...rest]=policy.replace(/^counted-/,'').split('-');
  assert(!rest.length&&treatment(name,true));
  const selected=choice??'circulation';
  assert(/^[a-z]+$/.test(selected));
  return (policy.startsWith('counted-')?'counted-':'')+selected;
}
export const paths=[
  'gsa/covariance.json','gsa/methods.json','gsa/witnesses.json',
  'gsa/inquiry-sources.json','gsa/relational-sources.json','sic/gsa-goal-memory.json',
  'gsa/taught-model.mjs','gsa/semantic-prior.mjs',
  'sic/choice-rationale-reviewed.json','logos-engine/v6/programs.json','logos-engine/v6/frontier-policy.json',
];
const principles=new Set(['gsa/world-ontology.json','gsa/world-stories.json','sic/coherence-patterns.json',
  'logos-engine/v6/handle.drm.json','logos-engine/v6/control-language.drm.json']);
export function verifyIsolation(separation,expected){
  assert.equal(separation.fold,0);
  assert.equal(separation.digest,expected);
  assert.deepEqual(separation.loaded,paths.slice().sort());
  assert.deepEqual(separation.fixed,[...principles].sort());
}
export function restrict(tables){
  assert.deepEqual(Object.keys(tables).sort(),paths.slice().sort());
  assert.equal(process.env.GSA_FOLD,'0');
  const loaded=new Set(),fixed=new Set();
  registerHooks({load(url,context,next){
    if(!url.includes('/src/'))return next(url,context);
    const key=decodeURIComponent(url.split('/src/').at(-1).split(/[?#]/)[0]);
    if(Object.hasOwn(tables,key)){
      loaded.add(key);
      const literal=JSON.stringify(tables[key]);
      assert(literal);
      if(key.endsWith('.json'))return {format:'json',source:literal,shortCircuit:true};
      return {format:'module',source:'export default JSON.parse('+JSON.stringify(literal)+');',shortCircuit:true};
    }
    if(key.endsWith('.json')){
      assert(principles.has(key),'Unclassified source '+key);
      fixed.add(key);
    }
    return next(url,context);
  }});
  return ()=>({
    digest:createHash('sha256').update(JSON.stringify(tables)).digest('hex'),
    loaded:[...loaded].sort(),fixed:[...fixed].sort(),fold:Number(process.env.GSA_FOLD),
  });
}
