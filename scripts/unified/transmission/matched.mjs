// Joint comparisons on matched openings. Each source identifier belongs
// to an examiner archive, never to the learner. Preserve the previous
// instructed pupil as a second reference alongside the empty course.
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {asset as isolated,identical} from './audit.mjs';
import {progress} from './progress.mjs';
import {checkedReport,prior,analyze,by,stats} from './impact.mjs';

export function reference(path,arm='active'){
  const archive=read(path);
  const a=archive.items.filter(t=>t.arm===arm);
  for(const t of a)assert.equal(digest(t.result),t.seal);
  const r=new Map(a.map(t=>[t.result.code,t.result]));
  assert.equal(r.size,40);
  return r;
}
export function execute({source,contrastSource=source,paired,contrast,focus,outputs,previous,targeted,general}){
  const [which,root]=process.argv.slice(2);
  if(!which||which==='contrast'){
    checkedReport(outputs[0],root,contrast,focus,batch=>{
      const s=analyze(batch,{arms:contrast,codes:focus,source:contrastSource,reference:reference(previous)});
      targeted(s);
      return s.report;
    });
  }
  if(!which||which==='paired'){
    checkedReport(outputs[1],root,paired,undefined,batch=>{
      const s=analyze(batch,{arms:paired,source,reference:prior(isolated)});
      const {groups,report}=s;
      const base=new Map(groups.get('empty').map(t=>[t.code,t]));
      for(const r of groups.get('active'))identical(r,by(groups,'restart',r.code));
      report.matched=stats(groups.get('active'),base);
      report.increment=stats(groups.get('active'),reference(previous));
      general(s);
      return report;
    });
  }
  if(!which&&source!==contrastSource){
    const first=read(outputs[0]).room,second=read(outputs[1]).room;
    assert.deepEqual(first.manifest,second.manifest);
    assert.deepEqual(first.arms.combined,second.arms.active);
  }
  if(!which||which==='levels'){
    const x=progress(read(outputs[1]));
    assert.equal(x.source,source);
    if(root==='--write')save(outputs[2],x);
    assert.equal(digest(x),digest(read(outputs[2])));
    console.log(x.attribution,x.status,x.teaching,digest(x));
  }
}
