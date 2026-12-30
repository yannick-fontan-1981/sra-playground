// Development-only physical check on HID's two authorized AC/v1 trajectories.
// No initial objective is inferred. Contrast a shared translation with one
// stopped by the object just deselected. No trajectory is modified.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {scan,unit,at,contains,move,key} from '../../src/gsa/factors/scene.mjs';
import {digest} from '../unified/harness.mjs';

function evidence(file,hash){
  const data=execFileSync('git',['show','347b1555619b8c9f28682a64fbd7bab024f2da23:docs/unified/evidence/'+file]);
  const x=JSON.parse(file.endsWith('.gz')?gunzipSync(data):data);
  assert.equal(digest(x),hash);
  return x;
}
function changed(s,n){
  return s.all.filter(t=>t.bounded&&t.a===t.b&&t.a>1).flatMap(t=>{
    const u=n.label(t.p);
    return u&&u.color!==t.color&&key(u.p)===key(t.p)&&u.a===t.a&&u.b===t.b?
      [{p:t.p,box:t.bbox,size:t.a,old:t.color,now:u.color}]:[];
  });
}
function readSelection(s,n,p){
  const changes=changed(s,n),selected=changes.find(t=>contains(t.box,p));
  if(!selected)return;
  const same=t=>t.old===selected.old&&t.now===selected.now&&t.size===selected.size;
  const group=changes.filter(same),others=changes.filter(t=>!same(t));
  if(group.length>1&&group.length<=32&&others.length===1)return {group,holder:others[0]};
}
function forecast(selection,command){
  if(!selection||!move(command.d))return;
  return selection.group.map(({p,size,now})=>{
    const dest=at(p,unit[command.d],size);
    const held=key(selection.holder.p)===key(dest);
    return {origin:p,free:dest,expected:held?p:dest,held,color:now};
  });
}
const matches=(scene,items,field)=>items.every(t=>{
  const x=scene.label(t[field]);
  return x?.color===t.color&&key(x.p)===key(t[field]);
});
function observe(events,project){
  let pending;
  const rows=[],commands=[];
  for(let k=0;k<events.length;k+=3){
    const before=events[k],chosen=events[k+1],{command}=chosen;
    assert(before.phase==='before'&&chosen.phase==='chosen'&&before.id===chosen.id);
    assert(before.rights.observe&&before.rights.predict);
    commands.push([command.d??command.host,...command.p??[null,null]]);
    const prediction=forecast(pending,command);
    const alternative=project?.(pending,command,before);
    const after=events[k+2];
    assert(after.phase==='after'&&after.id===before.id);
    const n=after.credit?undefined:scan(after.observation.rows);
    if(prediction)rows.push({id:before.id,held:prediction.filter(t=>t.held).length,
      ...project&&{alternative:!!alternative?.items&&!!n&&matches(n,alternative.items,'expected'),
        diagnostics:alternative?.diagnostics},
      expected:n&&matches(n,prediction,'expected'),free:n&&matches(n,prediction,'free')});
    pending=command.p&&n?readSelection(scan(before.observation.rows),n,command.p):undefined;
  }
  return {rows,physical:digest(commands)};
}
export function inspect(project){
  const data=evidence('U595i-public.json.gz','1319253a83f8349531d66abe7652a01e90c33cc4dabbdca9831f5af1b2ce8ee7');
  const runs=data.samples.map(({events,audit})=>{
    assert.equal(digest(events),audit.events);
    const run=observe(events,project);
    assert.equal(run.physical,audit.physical);
    return run;
  });
  const report=evidence('U595j-resumptions.json','68bc31dbb22c7deb58dc64128b8e72072a1b12cd924cddb32196918d2b139e87');
  assert.equal(report.public,digest(data));
  const first=data.samples[0].events.findIndex((e,k)=>e.phase==='chosen'&&
    digest(e.command)!==digest(data.samples[1].events[k].command));
  assert.equal(data.samples[0].events[first].id,report.first.id);
  assert.deepEqual(data.samples[0].events.slice(0,first),data.samples[1].events.slice(0,first));
  return runs.map(({rows},i)=>{
    const {audit}=data.samples[i],record=report.comparisons[i];
    assert.equal(record.hash,audit.hash);
    return {group:audit.group,count:audit.count,first:report.first.id,rows,
      verified:record.resumed.filter(t=>t.checked).map(t=>t.afterSelection)};
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(inspect()));
