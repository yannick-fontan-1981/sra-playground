// Open diagnostics only. Read no row outside a predeclared, exposed cohort.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {collect,contrast} from './factored-results.mjs';
import {successes} from './admitted-games.mjs';
import {passivePolicy,compareDenials} from './denial-attribution.mjs';

const design=read('docs/unified/evidence/U600a-design.json');
const views=['native','shift','clockwise','combined'];
const cross=([n,s,q,c])=>c-q-s+n;
const sum=v=>v.reduce((a,b)=>a+b,0);
const fields=['won','finished','gestures','cpuUs','undo','reset'];
function summary(arm){
  return {policy:arm.manifest.policy,proof:arm.proof,
    ...Object.fromEntries(fields.map(k=>[k,arm.summary[k]]))};
}

export function effects(pairs,roster){
  assert.deepEqual(pairs.map(p=>p.view),views);
  const activities=['passive','active'];
  const seen=new Set(roster);
  assert(seen.size===roster.length&&roster.length>0);
  for(const p of pairs)assert.deepEqual(p.rows.map(t=>t.code).sort(),[...seen].sort());
  const details=roster.map(code=>{
    const series=pairs.map(p=>p.rows.find(t=>t.code===code));
    const first=series[0];
    for(const t of series){
      assert.equal(t.levels,first.levels);assert.equal(t.seed,first.seed);
      for(const arm of activities){
        const {won,gestures}=t[arm];
        assert(Number.isSafeInteger(won)&&won>=0&&won<=first.levels);
        assert(Number.isSafeInteger(gestures)&&gestures>=0);
      }
    }
    const property=key=>Object.fromEntries(activities.map(a=>[a,series.map(r=>r[a][key])]));
    const levels=property('won'),gestures=property('gestures');
    const outcomes=Object.fromEntries(activities.map(a=>[a,levels[a].map(n=>+(n===first.levels))]));
    const interaction=v=>({passive:cross(v.passive),active:cross(v.active),difference:cross(v.active)-cross(v.passive)});
    const equal=new Set([...levels.active,...levels.passive]).size===1;
    const delta=levels.active.map((x,i)=>x-levels.passive[i]);
    return {code,levels,games:outcomes,delta,
      reduced:delta.map((x,i)=>x?null:gestures.passive[i]-gestures.active[i]),
      interaction:{levels:interaction(levels),games:interaction(outcomes),
        saving:equal?cross(gestures.passive)-cross(gestures.active):null}};
  });
  const totals=views.map((view,i)=>{
    const reduced=details.map(r=>r.reduced[i]).filter(x=>x!=null);
    const select=f=>details.filter(f).map(r=>r.code);
    return {view,gained:select(r=>r.delta[i]>0),lost:select(r=>r.delta[i]<0),
      saved:select(r=>r.reduced[i]>0),spent:select(r=>r.reduced[i]<0),
      equalScores:reduced.length,netSaved:sum(reduced)};
  });
  const combined=key=>Object.fromEntries([...activities,'difference'].map(k=>[k,sum(details.map(r=>r.interaction[key][k]))]));
  return {details,totals,levels:combined('levels'),games:combined('games')};
}

function grade(root,mode){
  const {tag,view,policy}=mode;
  const folder=join(root,tag+'-development',view,policy);
  const panel=read(join(folder,'panel.json.gz')),proof=read(join(folder,'checked.json.gz'));
  for(const list of [panel.rows,proof.runs])assert.deepEqual(list.map(r=>r.code).sort(),design.roster);
  const manifest=panel.manifest;
  assert.equal(manifest.source,design.source);assert.equal(manifest.view,view);assert.equal(manifest.policy,policy);
  return collect(folder);
}

export function robustness(root){
  assert(design.roster.every(x=>successes.includes(x)));
  const fingerprints=new Set();
  const pairs=views.map(view=>{
    const modes=design.modes.filter(t=>t.view===view);
    assert.equal(modes.length,2);
    const [p,a]=modes.map(m=>grade(root,m));
    assert.equal(passivePolicy(a.manifest.policy),p.manifest.policy);
    for(const arm of [p,a])fingerprints.add(arm.manifest.fingerprint);
    const attribution=compareDenials(a.rows,p.rows);
    const {changes}=contrast(p,a);
    const rows=changes.map(diff=>{
      const {code}=diff;
      const row=arm=>arm.rows.find(t=>t.code===code),l=row(p);
      const support=r=>({won:r.won,gestures:r.steps.length,cpuUs:r.cpuUs,hash:r.hash,
        diverted:r.learning.denials.diverted,denied:r.learning.denials.denied});
      return {code,seed:l.seed,levels:l.levels,memory:l.memoryDigest,opening:l.opening,
        passive:support(l),active:support(row(a)),first:diff.divergence,
        ...diff.divergence&&{from:diff.left,to:diff.right}};
    });
    return {view,passive:summary(p),active:summary(a),attribution,rows};
  });
  assert.equal(fingerprints.size,1);
  const effectsByView=effects(pairs,design.roster);
  const {totals}=effectsByView;
  const result=[!totals[0].lost.length,totals.slice(1,3).every(x=>x.saved.length>0),
    pairs.every(p=>p.attribution.immediate===p.attribution.diverged)];
  return {source:design.source,protocol:digest(design),fingerprint:[...fingerprints][0],
    pairs,analysis:effectsByView,predictions:design.predictions.map((prediction,i)=>({prediction,met:result[i]}))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target]=process.argv.slice(2),r=robustness(root);
  if(target)save(target,r);
  for(const p of r.pairs)console.log(p.view,p.passive.won,p.active.won,p.passive.gestures,p.active.gestures,p.attribution.immediate,p.attribution.diverged);
  console.log(JSON.stringify(r.analysis.totals),r.predictions.map(t=>t.met));
}
