// Follow a public relation across changes. Never substitute a different
// object merely because it is now the best match, and never treat a
// missing measurement as disagreement.
import {key} from './scene.mjs';
import {candidates} from './instruments.mjs';
import {extend} from './variables.mjs';
export const displaySlot=t=>[key(t.p),t.a,t.b,t.scale].join('/');
const scanned=new WeakMap();

export function readComparisons(s,m,selected){
  if(!scanned.has(s))scanned.set(s,extend(s,candidates(s),new Map()));
  const observed=new Map(),collisions=new Set();
  for(const {display:a,target:b,alike} of scanned.get(s)){
    const t=m.hit(b.p);
    if(!t||m.hit(a.p)===t)continue;
    const site=m.cells.indexOf(t);
    if(selected&&!selected.has(site))continue;
    const anchor=displaySlot(a);
    const id=displaySlot(b)+'@'+b.identity+'<-'+anchor;
    const q=observed.get(id);
    if(q&&q.value!==a.identity)collisions.add(id);
    else observed.set(id,{id,site,anchor,value:a.identity,reference:b.identity,holds:alike,area:a.bbox});
  }
  for(const id of collisions)observed.delete(id);
  return observed;
}

// Distinguish a mutable argument, a mutable relation, and a change
// actually observed on one step. They need not occur at the same time.
export class ComparisonsOverTime{
  constructor(){this.tracks=new Map();this.step=0}
  observe(measures){
    const now=this.step++;
    const updates=[];
    for(const [id,t]of measures){
      const q=this.tracks.get(id)??{id,site:t.site,anchor:t.anchor,values:new Set(),outcomes:new Set(),edits:0,
        changes:0,observed:0,first:now,reference:t.reference};
      if(q.site!==t.site||q.reference!==t.reference)continue;
      const contiguous=q.observed>0&&q.last===now-1;
      const edited=contiguous&&q.value!==t.value;
      const changed=contiguous&&q.holds!==t.holds;
      q.edits+=+edited;q.changes+=+changed;q.observed++;
      q.last=now;q.values.add(t.value);q.outcomes.add(t.holds);
      q.holds=t.holds;q.value=t.value;
      this.tracks.set(id,q);
      updates.push({q,edited,changed,contiguous});
    }
    return updates;
  }
  live(site){
    return [...this.tracks.values()].filter(t=>t.last===this.step-1&&t.site===site);
  }
}
