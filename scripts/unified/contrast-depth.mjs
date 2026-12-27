// Audit the existing authored reviews independently of their prior status.
// A return command, a nearby aim or the credit supplied by the original
// reference is insufficient evidence for an alternate *mechanism*.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {lessonSource} from './revision-priors.mjs';
import {folder,games,variant,checkPair} from './oracle-archive.mjs';
import {category} from './review-challenge.mjs';

export const baseline=evidence+'U176a-audit.json.gz';
const older=read(evidence+'U174-results.json.gz'),added=read(folder+'challenges.json');
const pilot=read(evidence+'U173p-results.json.gz').arms.find(t=>t.manifest.policy==='counted-factoredfield');
const same=(a,b)=>digest(a)===digest(b);
const status=xs=>xs.some(t=>t.credit)?xs.some(t=>!t.credit)?'mixed':'positive':xs.length?'negative':'missing';
const label=({code,review})=>code+'/'+review;
export const pending=rows=>rows.filter(t=>t.strict!=='mixed');

export function shape(original,proposed){
  if(same(original,proposed))return 'same';
  if(proposed.some(x=>typeof x==='string'||x===7))return 'recovery';
  if(proposed.length>original.length&&same(original,proposed.slice(0,original.length)))return 'tail';
  return category(original,proposed);
}
export const substantial=t=>['longer','shorter','substitute','reorder'].includes(t.kind);
export function audit(cache){
  const rows=[];
  for(const code of Object.keys(games).sort()){
    const {lesson,materials,path}=lessonSource(code,cache);
    const batches=[...materials,[added.plans[code],older.records[code]]];
    const native=pilot.rows.find(t=>t.code===code);
    for(const [j,h]of lesson.reviews.entries()){
      const review=j+1,probes=[];
      for(const [wave,[design,records]]of batches.entries()){
        if(!design)continue;
        for(const [i,p]of design.probes.entries()){
          if(p.review!==review)continue;
          const r=records.rows[i];
          if(checkPair(r,p,i,code+'/'+i)==='unavailable')continue;
          const base=p.control??path(p.level),changed=variant(base,p.edits);
          const kind=shape(base,changed);
          probes.push({wave,probe:i+1,kind,credit:r.changed.credit,level:p.level,
            design:r.design,trace:r.changed.trajectory});
        }
      }
      const earlier=older.reviews.find(q=>q.code===code&&q.review===review);
      assert.equal(probes.length,earlier.n);
      assert.equal(probes.filter(q=>q.credit).length,earlier.credit);
      const benchmarks=h.levels.filter(l=>l<=native.won).map(level=>{
        const run=native.steps.filter(t=>t.level===level);
        const alt=run.map(t=>t.action===6?[t.point.x,t.point.y]:t.action);
        return {level,count:alt.length,kind:shape(path(level),alt),credit:true,trace:digest(run)};
      });
      rows.push({code,review,law:h.law,prior:earlier.support,all:status(probes),
        outsideAim:status(probes.filter(t=>t.kind!=='aim')),strict:status(probes.filter(substantial)),
        probes,benchmarks});
    }
  }
  return summarize(rows);
}
export function summarize(rows){
  const weak=pending(rows),by=a=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[a]))
    .map(([k,v])=>[k,v.length]));
  const opportunities=weak.filter(t=>t.strict==='negative'&&t.benchmarks.some(substantial));
  const count=a=>new Set(a.map(t=>t.code)).size;
  const report={reviews:rows.length,authored:rows.flatMap(r=>r.probes).length,
    all:by('all'),outsideAim:by('outsideAim'),strict:by('strict'),
    open:weak.length,games:count(weak),missing:weak.map(label),autonomous:opportunities.map(label)};
  return {prior:digest(older.reviews),pilot:digest(pilot.rows.map(t=>t.hash)),report,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,cache]=process.argv.slice(2);
  if(mode==='--write')assert(cache);
  const data=cache?audit(cache):summarize(read(baseline).rows);
  if(mode==='--write')save(baseline,data);
  else {assert.equal(mode,'--check');assert.deepEqual(data,read(baseline))}
  console.log(data.report);
}
