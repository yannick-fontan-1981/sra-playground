// Predict the first encounter with each input pattern. No other
// series contributes to this replay. Withhold the prior independently
// of the ability to invent a local alternative.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {extract} from './condition-audit.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {conditionFamily,responseAt} from '../../src/gsa/factors/condition-branches.mjs';
import {preference,prediction} from '../../src/gsa/factors/condition-preference.mjs';

const tally=()=>({queries:0,positive:0,single:0,yes:0,no:0,missed:0,falseAlarm:0,skipped:0,skippedChange:0,
  outside:0,retained:0,changes:0,repairs:0,broken:0,disagreements:0});
export function prequential(data){
  assert.equal(digest(data),read(evidence+'U387b-conditions.json').inputs);
  const names=['silent','inherited','inferred','revised','direct','strict'];
  const out=Object.fromEntries(names.map(k=>[k,tally()]));
  for(const source of data.traces)for(const record of source.records){
    const scope=op=>conditionFamily(record.k,{op,subjects:Object.keys({any:null,...record.who})});
    const masked=scope('constant'),ordinary=scope('all');
    const direct=conditionFamily(record.k,{op:'all',delays:[0],responses:['state'],
      subjects:Object.keys({any:null,...record.who})});
    const seen=new Set();
    for(const [j,{history,changed}]of record.rows.entries()){
      const key=JSON.stringify(history);
      if(seen.has(key))continue;
      seen.add(key);
      const priorRows=record.rows.slice(0,j);
      const hidden=preference(masked,priorRows),open=preference(ordinary,priorRows),now=preference(direct,priorRows);
      for(const [key,space,candidates,full]of [
        ['silent',masked,masked.children.slice(0,1)],
        ['inherited',ordinary,ordinary.children.slice(0,1)],
        ['inferred',masked,hidden.preferred,hidden.review],
        ['revised',ordinary,open.preferred,open.review],
        ['direct',direct,now.preferred,now.review],
        ['strict',ordinary,open.review.accepted.map(t=>t.child),open.review]
      ]){
        const t=out[key];
        t.queries++;t.positive+=+changed;
        if(full){
          t.outside+=+!full.accepted.length;
          t.retained+=full.accepted.length;
          const forecasts=new Set(full.accepted.map(t=>responseAt(t.child,space.k,history)));
          t.disagreements+=+(forecasts.has(true)&&forecasts.has(false));
        }
        const answer=prediction(space,candidates,history);
        if(answer==null){t.skipped++;t.skippedChange+=+changed;continue}
        t.single+=+(candidates.length===1);
        if(answer===changed)t[changed?'yes':'no']++;
        else t[changed?'missed':'falseAlarm']++;
        const original=responseAt(space.children[0],space.k,history);
        if(original!=null&&answer!==original){t.changes++;t[changed===answer?'repairs':'broken']++}
      }
    }
  }
  return {scope:'One local sequence at a time. A first input pattern is forecast before reading its label. A ranked answer can be provisional. Silent has no prior effect, inherited requires completeness.',
    inputs:digest(data),results:out};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=process.argv.indexOf('--local');
  const result=prequential(path>0?read(process.argv[path+1]):extract(approved()));
  const file=evidence+'U387c-preference.json';
  if(process.argv.includes('--save'))save(file,result);else assert.deepEqual(read(file),result);
  for(const [key,t]of Object.entries(result.results))console.log(key,t.yes,t.no,t.falseAlarm,t.missed,t.skipped,t.skippedChange,t.repairs,t.broken);
}
