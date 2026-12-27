// Retrospective, input-only links to the existing coherence vocabulary.
// A join here is not evidence that a particular rule caused an action.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save} from './harness.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {unpack} from './graduate-extensions.mjs';
import {anchorRows} from './graduate-depth.mjs';

const tags=['U199g','U202g','U203g'];
const patterns=new Map(read('src/sic/coherence-patterns.json').map(t=>[t.id,t]));
const same=(a,b)=>digest(a)===digest(b);
const count=(xs,f)=>xs.filter(f).length;
const point=t=>[t.point.x,t.point.y];
function preservation(row,runs){
  const trials=runs.filter(t=>t.view!=='native').map(t=>({
    view:t.view,credit:t.won===row.won,budget:t.gestures===row.steps.length,commands:t.same
  }));
  assert.equal(new Set(trials.map(r=>r.view)).size,trials.length);
  return {trials,credit:count(trials,t=>t.credit),cost:count(trials,t=>t.budget),
    sameRoute:count(trials,t=>t.commands)};
}
// A prediction of local equivalence and a prediction of no effect
// disagree only when the actual reference command changed the state.
function distinguish(rows){
  const trials=[];
  for(const {index,before,after,forks}of rows){
    if(before.hash===after.hash)continue;
    for(const t of forks){
      if(!['same-tone','boundary'].includes(t.kind))continue;
      const choice=t.result.hash===after.hash?'reference':t.result.hash===before.hash?'unchanged':'other';
      trials.push({step:index+1,kind:t.kind,choice});
    }
  }
  const groups=Object.entries(Object.groupBy(trials,t=>t.kind)).map(([kind,g])=>({
    kind,size:g.length,reference:count(g,t=>t.choice==='reference'),
    unchanged:count(g,t=>t.choice==='unchanged'),other:count(g,t=>t.choice==='other')
  }));
  return {groups,trials};
}
function inverse(rows){
  const trials=rows.flatMap(({index,before,forks})=>forks.flatMap((t,i)=>
    t.method==='undo'&&t.result.hash!==before.hash?
      [{step:index+1,fork:i+1,restored:t.restored===before.hash}]:[]));
  return {trials,exact:count(trials,t=>t.restored)};
}
const producers={
  projectedLattice(row,i,start,q){
    if(q.action.from==null)return;
    const k=start+q.action.from;
    const origin=row.intents[k].inference.action.origin;
    return {operation:'exposedFace',k,resource:{origin,axis:q.action.axis},p:q.action.p};
  },
  lineContact(row,i,start,q){
    if(q.phase!=='displacement'||i<=start)return;
    const at=q.path[0].choice;
    const offers=row.intents[i-1].inference.forecast.offered;
    assert(offers.some(p=>same(p,at)));
    return {operation:'offeredLanding',k:i-1,resource:{at},p:at};
  },
  orderedResponses(row,i,start,q){
    if(q.phase!=='execute'||i<=start)return;
    const previous=row.intents[i-1].inference;
    if(previous.phase!=='append'&&previous.phase!=='remove')return;
    const target=q.programs[0].word;
    assert(previous.forecast.actors.some(a=>same(a.word,target)));
    return {operation:'editedProgram',k:i-1,resource:{word:target},action:5};
  }
};
function continuation(row){
  const trials=[];
  let start=0;
  for(const [i,u]of row.steps.entries()){
    if(u.level!==row.steps[i-1]?.level)start=i;
    const q=row.intents[i].inference;
    const link=producers[q.law]?.(row,i,start,q);
    if(!link)continue;
    const {k,p,operation,resource}=link;
    assert(k>=start&&k<i);
    if(p)assert.deepEqual(point(u),p);
    else assert.equal(u.action,link.action);
    assert(row.steps[k].changed);
    assert(row.intents[k].response.ok);
    const observed=row.intents[i].response.ok&&(u.changed||row.reached.includes(i+1));
    trials.push({level:u.level,from:k+1,to:i+1,operation,resource,observed});
  }
  return {trials,observed:count(trials,t=>t.observed)};
}
function assay(tag){
  const base=verifiedSources(loadRegister().filter(t=>t.tag===tag));
  const batch=read(evidence+tag+'-graduates.json.gz');
  const [item]=unpack(batch,base);
  assert.equal(base.length,1);
  const {code,source:row,audit}=item;
  const dossier=read('docs/unified/distillation/graduates/'+code+'.json');
  const anchors=anchorRows(item,dossier);
  const controls=read(evidence+tag+'-controls.json');
  assert.equal(controls.native[0].physical,row.physical);
  assert.equal(controls.manifest.source,row.source);
  assert.equal(controls.manifest.policy,row.policy);
  const mapping={C04:preservation(row,controls.transforms),C13:distinguish(audit.rows),
    C17:inverse(audit.rows),C21:continuation(row)};
  const supported=Object.keys(mapping).filter(k=>mapping[k].trials.length);
  assert.deepEqual(dossier.coherences,supported);
  const evidenceById=Object.fromEntries(supported.map(id=>{
    const rule=patterns.get(id);
    assert(rule);
    return [id,{rule,...mapping[id]}];
  }));
  return {tag,code,source:row.hash,anchors:anchors.map(t=>t.i+1),evidence:evidenceById};
}
export function review(){return tags.map(assay)}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const cases=review(),file=evidence+'U204c-principles.json';
  if(op==='--write')save(file,cases);
  else assert.equal(digest(cases),digest(read(file)));
  for(const {code,evidence:{C04,C13,C17,C21}}of cases)
    console.log(code,C04.credit,C04.sameRoute,C13.groups.map(t=>[t.reference,t.size]),C17.exact,C21.observed,C21.trials.length);
}
