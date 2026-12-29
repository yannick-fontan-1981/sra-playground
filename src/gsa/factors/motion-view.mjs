// The same displacement detector used on demonstrations supplies a
// candidate chart in play. It needs repeated observations, a unique
// occupant, and actual transport along the proposed control direction.
// A vacated cell exposes evidence about the floor, not a target label.
import {MotionEvents} from './couplings.mjs';
import {unique,emblems} from './marks.mjs';
import {parts,annotate,rate} from './facets.mjs';
import {support} from './grounds.mjs';
import {unit,move,at,grain} from './scene.mjs';

export const motionViewCounts=()=>Object.fromEntries(
  'eligible missing attempted displaced established aligned distinct reused revealed ambiguous projected scenes invalid chosen expected granted contrary matches failed credits alternatives complementary'.split(' ').map(k=>[k,0]));

export function observations(sample,tag,roles,known,counts=motionViewCounts()){
  const {m,q,a,b,c}=sample;
  if(!a||!b||!move(c.d)||unique(m,tag)!==a||unique(q,tag)!==b||q.at(at(a.p,unit[c.d]))!==b)return [];
  const token=a.fragments.find(f=>f.tag===tag);
  if(!token)return [];
  counts.aligned++;
  annotate(m);
  const exposed=q.at(a.p);
  parts(exposed);
  const floors=new Set();
  if(exposed.flat&&exposed.center!==token.tone){floors.add(exposed.center);counts.revealed++}
  const prior=support(m,a,known);
  if(prior!=null&&prior!==token.tone)floors.add(prior);
  if(floors.size>1)counts.ambiguous++;
  const guards=[],score=rate(roles?.actor,a,guards);
  return [...floors].map(floor=>({m,active:a,d:m.stride,phase:m.phase,floor,guards,score,
    tracked:{tag,tone:token.tone,revealed:exposed.flat&&floor===exposed.center}}));
}

export function trackedOccupant(map,tag){
  return unique(emblems(map),tag);
}

export class MotionView{
  constructor(counts=motionViewCounts(),limit=16){
    this.counts=counts;this.limit=limit;this.boundary();
  }
  boundary(){
    this.detector=new MotionEvents();this.distinct=new Set();this.fragments=new Map();
    this.tried=0;this.menu=undefined;
  }
  eligible(menu){
    if(!unit.slice(1).every((_,i)=>menu.includes(i+1)))return;
    this.menu=menu.slice();this.counts.eligible++;
  }
  recover(s,n,c,roles,known,build){
    if(!this.menu||!n||!move(c.d)||!this.menu.includes(c.d)||this.tried>=this.limit||
       s.h!==n.h||s.w!==n.w||!s.rows.some((row,i)=>row.some((v,j)=>v!==n.rows[i][j])))return;
    const counts=this.counts;
    counts.attempted++;
    const ref=++this.tried,seen=this.detector.see(s,n,c,ref),selected=this.detector.selected;
    if(!selected)return;
    if(!this.distinct.size)counts.established++;
    let current;
    for(const item of seen){
      if(item.q.at(at(item.a.p,unit[item.c.d]))!==item.b)continue;
      counts.displaced++;
      const observation=item.a.p.join(',')+'/'+item.c.d;
      this.distinct.add(observation);
      // Foreground and revealed background can move together as
      // complementary masks. Keep both until a substrate separates them.
      for(const {tag}of item.a.fragments){
        if(unique(item.m,tag)!==item.a||unique(item.q,tag)!==item.b)continue;
        if(!this.fragments.has(tag))this.fragments.set(tag,new Set());
        this.fragments.get(tag).add(observation);
      }
      if(item.ref===ref)current=item;
    }
    if(!current||this.distinct.size<2)return;
    counts.distinct++;
    const tags=[...this.fragments].filter(([,samples])=>samples.size>=2).map(([tag])=>tag);
    counts.alternatives+=tags.length;
    const views=tags.flatMap(tag=>observations(current,tag,roles,known,counts));
    views.sort((a,b)=>Number(b.tracked.revealed)-Number(a.tracked.revealed)||
      Number(b.tracked.tag===selected.tag)-Number(a.tracked.tag===selected.tag));
    for(const view of views){
      counts.projected++;
      view.tracked.step=grain(s);
      const g=build(view,this.menu);
      if(!g)continue;
      counts.scenes++;
      if(view.tracked.tag!==selected.tag)counts.complementary++;
      if(known?.d===view.d)counts.reused++;
      return g;
    }
  }
}
