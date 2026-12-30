// Keep the roles seen under a different visual alphabet separate from
// the nominal inventory. Losing a role need not remove a control, but that
// observation refutes a model with one consumable operation per control.
import {independentReadings} from './inventory.mjs';
import {contains} from './scene.mjs';

export const signFields='inspected drained parsed capped offered pending recorded unresponsive invalid duplicate predicted mismatched bounded reappeared retained'.split(' ');
export const signCounts=()=>Object.fromEntries(signFields.map(k=>[k,0]));
const same=(a,b)=>a.join()===b.join();
const stamp=(s,menu)=>menu.slice().sort((a,b)=>a-b).join(',')+'|'+(s.raw??s).rows.map(row=>row.join(',')).join('/');

export function distantViews(e,s,menu,m,wait,retain){
  if(!m||!menu.includes(6)||e.inventories?.length)return e.inventories;
  const readings=e.distantViews??=independentReadings(s,m);
  if(retain&&readings.length&&!readings[0].opening){
    const opening=stamp(s,menu);
    for(const q of readings)q.opening=opening;
  }
  const available=[];
  for(const q of readings){
    if(q.withdrawn)continue;
    if(wait&&!q.seen.length){m.pending++;continue}
    m.offered++;available.push(q);
  }
  return available;
}

// Measure actions selected by any organ, including when this one had
// no standing to choose. A reset is a boundary, never an observation.
export function updateSigns(views,s,c,n,credit,m,menu){
  if(!views?.length||!n||credit)return;
  for(const q of views){
    if(q.withdrawn)continue;
    const a=q.state(s),b=q.state(n);
    if(!a.values||!b.values){q.withdrawn=true;m.invalid++;continue}
    const i=c.d===6&&c.p?a.active.find(j=>contains(q.controls[j].box,c.p)):undefined;
    if(i==null){
      if(!same(a.values,b.values)||!same(a.active,b.active)){q.withdrawn=true;m.invalid++}
      continue;
    }
    if(same(a.values,b.values)&&same(a.active,b.active)){m.unresponsive++;continue}
    // The original operation may have triggered an implicit return.
    // Censor the last measurement and keep only earlier observations.
    if(a.active.length<b.active.length&&same(b.active,q.first.active)&&same(b.values,q.first.values)){
      m.reappeared++;
      if(q.opening&&menu&&q.opening===stamp(n,menu)){
        m.retained++;
        continue;
      }
    }
    if(!same(b.active,a.active.filter(j=>j!==i))){q.withdrawn=true;m.invalid++;continue}
    if(q.seen.some(v=>v.i===i&&same(v.a,a.values)&&same(v.b,b.values))){m.duplicate++;continue}
    if(q.seen.length>=64){q.withdrawn=true;m.bounded++;continue}
    q.seen.push({i,a:a.values,b:b.values});
    m.recorded++;
  }
}
