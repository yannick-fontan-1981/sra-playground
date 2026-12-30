// Locate the first withheld prerequisite of a motion model, without
// asking a successful demonstration for the identity of its actor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {survey,skeleton} from '../../src/gsa/factors/grounds.mjs';
import {scan,unit,at,move,key} from '../../src/gsa/factors/scene.mjs';
import {MotionView,trackedOccupant} from '../../src/gsa/factors/motion-view.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';

const applicable=menu=>[1,2,3,4].every(d=>menu.includes(d));
export function opening(scene,menu){
  if(!applicable(menu))return 'menu';
  const view=survey(scene);
  if(!view)return 'layout';
  const g=skeleton(view,undefined,menu);
  if(!g)return 'purpose';
  if(!g.bodies.length||g.bodies.length>8)return 'arity';
  return 'ready';
}
export function separate(examples){
  const out=[];
  let current=[];
  for(const x of examples){
    current.push(x);
    if(x.credit){out.push(current);current=[]}
  }
  assert(!current.length&&out.length);
  return out;
}
export function readSample(folder,code,allowed=subset('development')){
  assert(allowed.every(t=>subset('development').includes(t))&&allowed.includes(code));
  const sample=read(join(folder,code+'.json.gz'));
  const ref=read('docs/unified/evidence/U596e-admissions.json.gz').data.find(t=>t.code===code);
  assert.equal(sample.hash,ref.hash);
  assert.equal(sample.digest,digest(sample.examples));
  return sample;
}
export function passive(examples){
  const {menu}=examples[0];
  const first=opening(scan(examples[0].view),menu);
  const out={first,steps:examples.length,eligible:0,located:0,opportunities:0,predicted:0,stable:0,other:0,unknown:0};
  if(first==='menu')return out;
  const detector=new MotionView();
  detector.eligible(menu);
  let medium,previous;
  for(let i=0;i<examples.length-1;i++){
    const e=examples[i],d=e.action;
    if(typeof d!=='number'){
      medium=previous=undefined;detector.boundary();detector.eligible(e.menu);continue;
    }
    if(!move(d)){previous=undefined;continue}
    out.eligible++;
    const s=previous??scan(e.view);
    if(!medium){
      const after=scan(examples[i+1].view);
      medium=detector.recover(s,after,{d},undefined,undefined,(view,menu)=>{
        const {d,phase,tracked}=view;
        const target=trackedOccupant(tiles(after,d,phase),tracked.tag);
        const explained=target&&key(target.p)===key(at(view.active.p,unit[e.action]));
        if(!explained)return;
        const ordinary=skeleton(view,undefined,menu);
        return {stride:d,phase,tag:tracked.tag,ordinary:!!ordinary};
      });
      if(medium){
        out.located++;out.since??=i+1;
        if(!medium.ordinary)out.deferred=(out.deferred??0)+1;
      }
      previous=after;
      continue;
    }
    const {stride,phase,tag}=medium;
    const before=trackedOccupant(tiles(s,stride,phase),tag);
    const target=before&&at(before.p,unit[d]);
    const after=scan(examples[i+1].view);
    const next=trackedOccupant(tiles(after,stride,phase),tag);
    previous=after;
    out.opportunities++;
    if(!before||!next){out.unknown++;continue}
    if(key(next.p)===key(target))out.predicted++;
    else if(key(next.p)===key(before.p))out.stable++;
    else out.other++;
  }
  assert.equal(out.opportunities,out.predicted+out.stable+out.other+out.unknown);
  return out;
}
export function count(rows){
  const a=rows.flatMap(t=>t.results);
  const groups={};
  for(const k of ['menu','layout','purpose','arity','ready','all']){
    const b=k==='all'?a:a.filter(x=>x.first===k);
    const totals={episodes:b.length,found:b.filter(t=>t.located).length,withoutDock:b.filter(t=>t.deferred).length};
    for(const f of ['eligible','opportunities','predicted','stable','other','unknown'])totals[f]=sum(b,t=>t[f]);
    groups[k]=totals;
  }
  return groups;
}
export function review(folder){
  const rows=[];
  for(const code of subset('development')){
    const sample=readSample(folder,code);
    const results=separate(sample.examples).map(passive);
    rows.push({code,source:sample.digest,results});
  }
  return {scope:'Successful development examples only. Fixed commands, no proposal, no fit on later frames.',
    rows,groups:count(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target]=process.argv.slice(2);
  const result=review(folder);
  if(target)save(target,result);
  console.table(result.groups);
}
