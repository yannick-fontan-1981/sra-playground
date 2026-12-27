import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {archive,run,totals} from './glyph-variations.mjs';
import {alternatives,flags} from './glyph-factors.mjs';
import {compact} from './glyph-compact.mjs';
import {lens} from './glyph-alphabets.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';

export function joined(k){
  const first=lens(k);
  return {render:(...args)=>compact(first.render(...args))};
}
export function conditions(){
  const a=archive(),alphabets=alternatives(a.forms);
  const arms=[false,true].map(discrimination=>{
    const options={...flags([true,true]),discrimination};
    const scores=alphabets.map(k=>run(a,k,options,116,joined(k)));
    return {options,scores,summary:totals(scores)};
  });
  const pairs=arms[1].scores.map((after,i)=>{
    const before=arms[0].scores[i];
    const {ranks,selection}=after.entries[0];
    assert.equal(after.entries[0].frame,before.entries[0].frame);
    if(ranks)assert.equal(ranks[selection],Math.max(...ranks));
    return {i,ranks,selection,different:before.route[0]!==after.route[0],
      steps:after.steps-before.steps,levels:after.levels-before.levels,
      forecasts:after.forecasts-before.forecasts,verified:after.verified-before.verified,
      errors:after.forecasts-after.correct-(before.forecasts-before.correct)};
  });
  const effects={estimates:pairs.filter(t=>t.ranks).length,changed:pairs.filter(t=>t.different).length,
    regressions:pairs.filter(t=>t.levels<0).length,
    ...Object.fromEntries(['steps','levels','forecasts','verified','errors'].map(k=>[k,sum(pairs,t=>t[k])]))};
  return {archive:digest(a.rows),alphabets,arms,pairs,effects};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U188a-joined.json.gz',value=conditions();
  if(mode==='--write')save(file,value);
  else assert.equal(digest(read(file)),digest(value));
  console.log(value.effects);
}
