// Count recognition before any goal has been committed. Only the
// previously admitted public demonstrations are opened here.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {frames} from '../../src/gsa/factors/lattice.mjs';
import {charts,readField,fieldsInMotion} from '../../src/gsa/factors/transport-grids.mjs';
import {same} from '../../src/gsa/factors/permutation.mjs';
export function measure(inputs){
  const results={samples:0,grid:0,charted:0,candidates:0,retainedAlphabet:0,changed:0,
    conserved:0,goal:0,scenesWithChange:0,scenesConserved:0};
  const stamps=[];
  const view=t=>scan(decode(t.frame,t.w));
  for(const {trace,source}of inputs){
    inspect(source,trace);stamps.push(trace.proof);
    let before;
    for(const [i,t]of trace.events.entries()){
      const next=trace.events[i+1];
      if(!next||t.credit||typeof t.d==='string'){before=undefined;continue}
      const s=before??view(t),n=before=view(next);
      if(s.w!==n.w||s.h!==n.h)continue;
      results.samples++;
      if(!frames(s).length)continue;
      results.grid++;
      const fields=charts(s);
      if(!fields.length)continue;
      results.charted++;
      let active=false,remains=false;
      for(const f of fields){
        results.candidates++;
        const after=readField(n,f);
        if(!after)continue;
        results.retainedAlphabet++;
        if(same(f.values,after))continue;
        results.changed++;active=true;
        if(!same(f.values.slice().sort(),after.slice().sort()))continue;
        results.conserved++;remains=true;
      }
      results.scenesWithChange+=Number(active);
      if(remains){results.scenesConserved++;results.goal+=Number(fieldsInMotion(s,n).length>0)}
    }
  }
  return {scope:'60 admitted successes. Frames have no contact with unqualified games.',
    inputs:digest(stamps),counts:results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=evidence+'U366a-grid-recall.json',result=measure(approved());
  console.log(JSON.stringify(result));
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
