// A role persists across a change of position, not an object number. A
// displacement is evidence for a response but not sufficient for control.
// Competing covariance hypotheses lose support on disconfirming inputs.
import {displacements,unit,taxicab,move,locus,at,key} from './scene.mjs';

import {context,consequence,update} from './interaction.mjs';

export const opKey=c=>String(c.d)+(c.p?'@'+key(c.p):'');
export const localKey=(s,c)=>c.p?'point/'+(locus(s,c.p)?.facts??'absent'):'command/'+c.d;
export const add=(map,k,by=1)=>map.set(k,by+(map.get(k)??0));
export const materialKey=counts=>[...counts].sort(([a],[b])=>a-b).map(t=>t.join(':')).join('|');
export function frequent(counts){
  if(!counts)return;
  let best,n=0;
  for(const [k,v] of counts)if(v>n){best=k;n=v}
  return best;
}
const fresh=()=>({moves:0,steps:new Map(),sign:[[0,0],[0,0]],floor:new Map(),carpets:new Map(),causes:new Set(),last:undefined});
export const episode=()=>({activity:context(),agreements:new Map(),denied:new Map(),impaired:new Set(),origins:new Map(),tracks:new Map(),visited:new Map(),tried:new Map(),surfaces:new Map(),
  failures:new Set(),tested:new Map(),credits:new Map(),contact:new Map(),emissions:new Map(),changes:new Map()});
export function projection(s,c,actor,rate,sign){
  const d=unit[c.d];
  if(!d||!move(c.d))return;
  const p=at(actor.p,d,sign[+!!d[1]]*rate);
  return {p,admissible:!!s.label(p)};
}
export function aspects(e,s,t){
  const record=e.tracks.get(t.signature);
  const remembered=e.surfaces.get(t.kind);
  const observation=record??(t.copies===1?remembered:undefined);
  const [sx,sy]=observation?.sign??[[0,0],[0,0]];
  const sign=[sx[1]>sx[0]?-1:1,sy[1]>sy[0]?-1:1];
  const rate=frequent(observation?.steps)??t.scale;
  const confidence=record?Math.min(1,(record.moves+record.causes.size)/4):observation?.moves?.25:0;
  return {t,rate,sign,confidence,observation,
    score:2*confidence+t.ranks.translated+.25*t.ranks.responded+Math.min(.14,t.area/(s.w*s.h))};
}
// A refusal is tied to a local transition. If the addressed surface
// changes, a prior refusal should not permanently close the route.
function obstacle(s,t,p,q){
  return [t.kind,key(p),key(q),s.label(q)?.color].join('/');
}
export function refusal(e,s,r,p,q){
  return e.denied.get(obstacle(s,r.t,p,q))??0;
}
function revise(e,s,c,n,fixed,pairs){
  if(!move(c.d))return [];
  const refused=[];
  for(const t of s.objects){
    const track=e.tracks.get(t.signature);
    if(!track)continue;
    const axis=+!!unit[c.d][1],sign=track.sign[axis];
    const delta=sign[1]>sign[0]?-1:1;
    const step=frequent(track.steps);
    const q=at(t.p,unit[c.d],delta*step);
    const k=obstacle(s,t,t.p,q);
    const moved=pairs.find(x=>x.old.i===t.i);
    if(moved){
      e.denied.delete(obstacle(s,t,t.p,moved.now.p));
    }else if(fixed.has(t.signature)&&s.label(q)?.color===n.label(q)?.color){
      add(e.denied,k);
      refused.push(t.i);
    }
  }
  return refused;
}
function motion(e,s,n,c,old,now,d,ref,previous,updated,arrivals){
  const record=previous.get(old.signature)??(old.copies===1?e.surfaces.get(old.kind):undefined)??fresh();
  const length=taxicab(old.p,now.p);
  if(!move(c.d)||!length||length>Math.max(old.scale*3,Math.min(s.w,s.h)/5))return;
  const axis=Number(unit[c.d][1]!==0);
  if(d[1-axis])return;
  const same=d[axis]*unit[c.d][axis]>0;
  record.moves++;record.causes.add(c.d);
  add(record.steps,length);record.sign[axis][same?0:1]++;
  const revealed=new Map();
  for(const [x,y] of old.mask){
    const a=x+old.x,b=y+old.y;
    const tone=n.rows[b][a];
    if(tone===old.color)continue;
    add(record.floor,tone);
    const layer=n.label([a,b]);
    // A sparse repeated mark disappears at the new site while one
    // reappears on departure. Nearest-neighbour matching alone cannot
    // rule out this occlusion in favour of a moving foreground object.
    if(!arrivals.has(layer?.i)||layer.copies>1&&layer.area*3<old.area)add(revealed,tone);
  }
  // A completed crossing supplies a sample of the support exposed
  // under the departing body. Partial occlusions are inconclusive.
  if([...revealed.values()].reduce((n,x)=>n+x,0)===old.area)
    add(record.carpets,materialKey(revealed));
  const q=locus(s,now.p);
  if(q&&q.i!==old.i)add(e.contact,q.facts);
  record.last=ref;
  updated.set(now.signature,record);
  if(old.copies===1)e.surfaces.set(old.kind,record);
  add(e.visited,key(now.p));
}
export function assimilate(e,s,c,n,ref,event){
  const {pairs,lost,gain,fixed}=event?.delta??displacements(s,n);
  const refused=revise(e,s,c,n,fixed,pairs);
  const updated=new Map();
  for(const [sig,t] of e.tracks)if(fixed.has(sig))updated.set(sig,t);
  const arrivals=new Set(pairs.map(t=>t.now.i));
  for(const {old,now,d} of pairs)motion(e,s,n,c,old,now,d,ref,e.tracks,updated,arrivals);
  e.tracks=updated;
  const cue=localKey(s,c);
  const observation=event?.effect??consequence(s,n,c,{pairs,lost,gain});
  update(e.activity,observation);
  const signal=observation.clear;
  const effects=e.emissions.get(cue)??{yes:0,no:0};
  effects[signal?'yes':'no']++;e.emissions.set(cue,effects);
  if(c.p){
    const subject=locus(s,c.p);
    if(subject){
      add(e.changes,subject.facts,signal?1:-1);
      if(!signal)e.failures.add(subject.signature);
    }
  }
  return {observation,refused,shifted:pairs.length,lost:lost.length,appeared:gain.length,signal,
    observed:pairs.slice(0,6).map(t=>[t.old.i,...t.d]),reference:ref};
}
export function believe(e,s,goal){
  const learned=e.credits.get(goal.facts)??0;
  return goal.ranks.reached+goal.ranks.approached*.4+
    (goal.count===1?.12:0)+(goal.copies===1?.08:0)+
    (goal.margin===0?-.2:0)+Math.min(.35,learned*.15);
}
