// A role persists across a change of position, not an object number. A
// displacement is evidence for a response but not sufficient for control.
// Competing covariance hypotheses lose support on disconfirming inputs.
import {displacements,unit,taxicab,move,locus,at,key} from './scene.mjs';

export const opKey=c=>String(c.d)+(c.p?'@'+key(c.p):'');
export const localKey=(s,c)=>c.p?'point/'+(locus(s,c.p)?.facts??'absent'):'command/'+c.d;
export const add=(map,k,by=1)=>map.set(k,by+(map.get(k)??0));
export function frequent(counts){
  if(!counts)return;
  let best,n=0;
  for(const [k,v] of counts)if(v>n){best=k;n=v}
  return best;
}
const fresh=()=>({moves:0,steps:new Map(),sign:[[0,0],[0,0]],floor:new Map(),causes:new Set(),last:undefined});
export const episode=()=>({tracks:new Map(),visited:new Map(),tried:new Map(),surfaces:new Map(),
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
function motion(e,s,n,c,old,now,d,ref,previous,updated){
  const record=previous.get(old.signature)??(old.copies===1?e.surfaces.get(old.kind):undefined)??fresh();
  const length=taxicab(old.p,now.p);
  if(!move(c.d)||!length||length>Math.max(old.scale*3,Math.min(s.w,s.h)/5))return;
  const axis=Number(unit[c.d][1]!==0);
  if(d[1-axis])return;
  const same=d[axis]*unit[c.d][axis]>0;
  record.moves++;record.causes.add(c.d);
  add(record.steps,length);record.sign[axis][same?0:1]++;
  for(const [x,y] of old.mask){
    const a=x+old.x,b=y+old.y;
    const tone=n.rows[b][a];
    if(tone!==old.color)add(record.floor,tone);
  }
  const q=locus(s,now.p);
  if(q&&q.i!==old.i)add(e.contact,q.facts);
  record.last=ref;
  updated.set(now.signature,record);
  if(old.copies===1)e.surfaces.set(old.kind,record);
  add(e.visited,key(now.p));
}
export function assimilate(e,s,c,n,ref){
  const {pairs,lost,gain,fixed}=displacements(s,n);
  const updated=new Map();
  for(const [sig,t] of e.tracks)if(fixed.has(sig))updated.set(sig,t);
  for(const {old,now,d} of pairs)motion(e,s,n,c,old,now,d,ref,e.tracks,updated);
  e.tracks=updated;
  const cue=localKey(s,c);
  const signal=!!lost.length||!!gain.length;
  const effects=e.emissions.get(cue)??{yes:0,no:0};
  effects[signal?'yes':'no']++;e.emissions.set(cue,effects);
  if(c.p){
    const subject=locus(s,c.p);
    if(subject){
      add(e.changes,subject.facts,signal?1:-1);
      if(!signal)e.failures.add(subject.signature);
    }
  }
  return {shifted:pairs.length,lost:lost.length,appeared:gain.length,signal,
    observed:pairs.slice(0,6).map(t=>[t.old.i,...t.d]),reference:ref};
}
export function believe(e,s,goal){
  const learned=e.credits.get(goal.facts)??0;
  return goal.ranks.reached+goal.ranks.approached*.4+
    (goal.count===1?.12:0)+(goal.copies===1?.08:0)+
    (goal.margin===0?-.2:0)+Math.min(.35,learned*.15);
}
