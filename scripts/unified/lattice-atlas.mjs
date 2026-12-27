// Single per-world ledger. Only the fixed-version joint contrast defines
// the headline. A change to the path, a motif or a local prediction never
// implies that the score depends on an intervention.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {read,save,digest,evidence,selected,matchSet,sum} from './harness.mjs';
import {csv} from './progress-audit.mjs';

export function category(before,after,total,different,extra){
  if(after>before)return after===total?'gained':'partial';
  if(after<before)return before===total?'lost':'lower';
  if(!different){
    assert.equal(extra,0);
    return 'same';
  }
  return extra>0?'longer':extra<0?'shorter':'different';
}
export function align(a,i,b,j){
  assert.equal(a.code,b.code);
  assert.equal(a.levels,b.levels);
  return a.hashes[i]===b.hashes[j]&&a.values[i]===b.values[j]&&a.gestures[i]===b.gestures[j];
}
export function totals(rows){
  const list=predicate=>rows.filter(predicate).map(r=>r.code);
  const unique=prop=>list(t=>t[prop]>0);
  const classes=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.category))
    .map(([k,v])=>[k,v.map(t=>t.code)]));
  const numeric=key=>sum(rows,t=>t[key]);
  return {worlds:rows.length,levels:numeric('levels'),before:numeric('before'),after:numeric('after'),
    beforeFinished:list(t=>t.before===t.levels).length,afterFinished:list(t=>t.after===t.levels).length,
    actionsBefore:numeric('actionsBefore'),actionsAfter:numeric('actionsAfter'),
    gained:sum(rows,t=>Math.max(0,t.change)),lost:sum(rows,t=>Math.max(0,-t.change)),
    classes,changed:list(t=>t.first>0),higher:list(t=>t.change>0),lower:list(t=>t.change<0),
    viaGeometry:unique('geometry'),viaAlignment:unique('alignment'),
    both:list(t=>t.geometry>0&&t.alignment>0),
    viaRectangle:unique('rectangle'),viaOblique:unique('oblique'),viaSigns:unique('signs'),
    viaContours:unique('contours'),viaDeparture:unique('departure'),
    movement:list(t=>t.motionLevels>0),firstImage:list(t=>t.firstImage),
    favorableInteraction:list(t=>t.interaction>0),negativeInteraction:list(t=>t.interaction<0),
    gainWithoutIndividualDependence:list(t=>t.change>0&&t.geometry<=0&&t.alignment<=0),
    lostByOneWithdrawalOnly:list(t=>t.change<=0&&(t.geometry>0||t.alignment>0)),
    crossRevisionMismatch:list(t=>!t.match)};
}
function byName(rows){
  matchSet(rows,selected.all);
  return new Map(rows.map(t=>[t.code,t]));
}
function refine(a,c,h,d){
  const values=[a,c,h,d].map(t=>t.values);
  const [v,w,x,y]=values;
  assert.equal(v.length,4);assert.equal(w.length,4);assert.equal(x.length,8);assert.equal(y.length,4);
  assert(align(a,1,c,0)&&align(a,3,c,3));
  assert(align(h,7,d,3));
  const match=align(a,3,h,7)&&align(a,2,h,4);
  return {before:v[0],after:v[3],change:v[3]-v[0],first:a.first,
    actionsBefore:a.gestures[0],actionsAfter:a.gestures[3],
    category:category(v[0],v[3],a.levels,a.first>0,a.gestures[3]-a.gestures[0]),
    geometry:v[3]-v[2],alignment:v[3]-v[1],interaction:a.interaction,
    contours:w[3]-w[2],departure:w[3]-w[1],
    rectangle:x[7]-x[6],oblique:x[7]-x[5],signs:x[7]-x[3],
    constructionAlone:y[0]-x[5],contacts:y[3]-y[2],registers:y[3]-y[1],
    rectangleReturned:h.returned,coordinatesCalculated:c.origins[3].fitted,originRevised:c.origins[3].refined,
    firstRectangle:h.firstRectangle,firstOblique:h.firstOblique,firstSigns:h.firstSigns,
    firstAlignment:a.firstOrigin,firstGeometry:a.firstGeometry,match};
}
export function build(){
  const files=['U206p-combined.json','U206p-offsets.json','U203p-cube.json','U203p-contact.json',
    'U203n-milestones.json','U204a-openings.json.gz','U205a-motion.json.gz','U205b-centers.json',
    'U205c-first.json','U204d-rectangular.json'];
  const sources=files.map(f=>read(evidence+f));
  const [combined,offsets,cube,contact,progress,exposure,motion,centers,start,variants]=sources;
  assert.deepEqual(combined.manifest,offsets.manifest);
  assert.deepEqual(cube.version,contact.version);
  assert.deepEqual(cube.version,progress.manifest);
  assert.deepEqual(cube.version,variants.manifest);
  const [scope,origins,visible,paired,prior,steps,opening]=[combined,offsets,cube,contact,progress,motion,start]
    .map(t=>byName(t.rows));
  const center=new Map(centers.rows.map(t=>[t.code,t.cases]));
  const transformed=new Map(variants.groups.map(t=>[t.code,t]));
  const exposureByGame=Object.groupBy(exposure.rows,t=>t.code);
  const rows=selected.all.map(code=>{
    const a=scope.get(code),c=origins.get(code),h=visible.get(code),d=paired.get(code),p=prior.get(code);
    assert.equal(h.hashes[7],p.physical);
    assert.equal(h.values[7],p.won);
    const openings=exposureByGame[code];
    assert.equal(openings.length,a.levels);
    const scenes=k=>openings.filter(t=>t[k]>0).length;
    const seen=center.get(code)??[];
    const measured=new Set(seen.filter(t=>t.center||t.original).map(t=>t.level));
    const supplementary=transformed.get(code);
    if(supplementary)assert.equal(supplementary.native,h.values[7]-h.values[6]);
    return {code,teacher:p.teacher,levels:a.levels,...refine(a,c,h,d),
      rectangularLevels:scenes('rectangular'),checkerLevels:scenes('phase'),
      wireLevels:scenes('network'),depthLevels:scenes('faces'),
      motionProposals:steps.get(code).cases.length,motionLevels:measured.size,
      firstImage:opening.get(code).supported,perimeter:opening.get(code).preserved,
      transformedHigher:supplementary?.higher??'',transformedLower:supplementary?.lower??''};
  });
  const all=totals(rows);
  for(const [i,won,finished,actions]of [[0,all.before,all.beforeFinished,all.actionsBefore],
    [3,all.after,all.afterFinished,all.actionsAfter]]){
    const m=combined.summary[i];
    assert.equal(m.won,won);assert.equal(m.finished,finished);assert.equal(m.gestures,actions);
  }
  assert.equal(all.movement.length,41);
  return {scope:combined.manifest,geometry:cube.version,
    sources:Object.fromEntries(files.map((f,i)=>[f,digest(sources[i])])),
    all,teachers:totals(rows.filter(t=>t.teacher)),other:totals(rows.filter(t=>!t.teacher)),rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const target=evidence+'U207a-worlds';
  const report=build();
  if(mode==='--write'){
    save(target+'.json',report);
    writeFileSync(target+'.csv',csv(report));
  }else{
    assert.equal(digest(report),digest(read(target+'.json')));
    assert.equal(csv(report),readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  for(const k of ['all','teachers','other']){
    const m=report[k];
    console.log(k,m.worlds,m.beforeFinished,m.afterFinished,m.before,m.after,m.gained,m.lost,m.changed.length);
  }
  const {all}=report;
  for(const k of ['higher','lower','both','gainWithoutIndividualDependence','crossRevisionMismatch'])console.log(k,all[k].join(' '));
}
