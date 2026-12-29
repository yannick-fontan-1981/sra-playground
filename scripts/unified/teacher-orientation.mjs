// Compare opening conventions on admitted development images only.
// All views of one source share that source, its menus and its weight.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {decode} from './distill-records.mjs';
import {digest,save,read,evidence,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {reference,offsetReference,offsetLandmarks,landmarks} from '../../src/gsa/factors/reference-frame.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {correspondence} from './teacher-views.mjs';

export function admittedOpenings(){
  const data=approved().map(({source,trace})=>{
    const t=trace.events[0];
    const b={frame:decode(t.frame,t.w),level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:t.menu};
    assert.equal(digest(b),source.opening);
    return {code:source.code,b};
  });
  return matchSet(data,successes);
}
export async function orientation(openings,locate){
  const views=Object.fromEntries(projections.map(k=>[k,{aligned:0,explicit:0,symmetric:0}]));
  const native={available:0,reoriented:0,offsetOnly:0,conflict:0,allViews:0};
  for(const {b}of openings){
    const s=scan(b.frame),first=locate(s);
    if(first){
      native.available++;
      native.reoriented+=+(first.right[0]!==1||first.out[1]!==1);
      native.offsetOnly+=Number(first.evidence.some(t=>t.source==='group offset'));
    }
    native.conflict+=+(!reference(s)&&landmarks(s).length>0&&offsetLandmarks(s).length>0);
    let all=true;
    for(const view of projections){
      const c=await correspondence(b,view,locate);
      const result=views[view];
      result.aligned+=+c.aligned;
      result.explicit+=+(c.landmarks==='both'&&c.aligned);
      result.symmetric+=+(c.landmarks==='none'&&c.aligned);
      all&&=c.aligned;
    }
    native.allViews+=+all;
  }
  return {native,views};
}
export async function audit(openings){
  matchSet(openings,successes);
  return {cohort:digest(openings.map(t=>digest(t.b)).sort()),games:openings.length,
    original:await orientation(openings,reference),withOffset:await orientation(openings,offsetReference)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const findings=await audit(admittedOpenings());
  const out=evidence+'U378a-orientation.json';
  if(process.argv.includes('--save'))save(out,findings);
  else assert.deepEqual(read(out),findings);
  console.log(JSON.stringify(findings));
}
