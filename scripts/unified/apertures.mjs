// Estimate the usual sampling lattice from other families' first public
// observations. No action, target geometry or game code is projected.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dispatcher } from '../hid/native.mjs';
import { commonExtents } from '../../src/gsa/sampling.mjs';
import { evidence,read,digest,save,game,selected,matchSet } from './harness.mjs';

const destination=evidence+'U59i-apertures.json';
export function samplesByFold(rows){
  matchSet(rows,selected.all);
  const groups=read(evidence+'U56-separation.json').summaries;
  return groups.map(({test,train,folds})=>{
    const sources=rows.filter(r=>train.includes(r.code));
    matchSet(sources,train);
    assert(sources.every(r=>folds.includes(r.family)&&r.family===game.get(r.code).fold));
    assert(test.every(c=>!folds.includes(game.get(c).fold)));
    return {test,sources:digest(sources),families:new Set(sources.map(r=>r.family)).size,
      originCount:sources.length,shapes:commonExtents(sources)};
  });
}
export async function collect(){
  const source='U59a-native';
  const original=read(evidence+source+'-runs.json.gz');
  const rows=[];
  for(const {code,seed,opening}of original.rows){
    const d=dispatcher(seed);
    try{
      const {frame,level,levelsCompleted,state,availableActionIds}=await d.send({type:'load',code,level:1});
      assert.equal(digest({frame,level,levelsCompleted,state,availableActionIds}),opening);
      const height=frame.length,width=frame[0].length;
      assert(frame.every(r=>r.length===width));
      rows.push({code,opening,width,height,family:game.get(code).fold});
    }finally{d.close()}
  }
  return {source,rows,cohorts:samplesByFold(rows)};
}
export function training(code){
  const {rows,cohorts}=read(destination);
  assert.deepEqual(cohorts,samplesByFold(rows));
  const cell=cohorts.find(r=>r.test.includes(code));
  assert(cell?.shapes.length);
  return cell.shapes;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=await collect();
  if(process.argv.includes('--write'))save(destination,report);
  assert.deepEqual(report,read(destination));
  for(const {test,families,shapes}of report.cohorts)console.log(test.length,families,shapes);
}
