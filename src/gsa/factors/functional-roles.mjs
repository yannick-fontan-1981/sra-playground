// A footprint relates *two public observations*. It licenses candidate
// roles only in the current scene. No old frame, absolute colour,
// displacement or command number is transmitted to another universe.
import {unit,move,at,key,contains,taxicab,displacements,by,locus} from './scene.mjs';
import {coherenceLinks} from './coherence-links.mjs';

export const hypotheses={
  persistent:['identity','C04','traveller','continuity','an identical replacement'],
  follows:['actor','C16','traveller','control','a synchronized process'],
  accompanies:['assembly','C07','participant','joint movement','independent movements'],
  exposure:['passage','C05','destination','opening','a cosmetic change'],
  delay:['clock','C22','indicator','periodic change','a secondary response'],
  consumer:['resource','C24','participant','unit loss','a count unrelated to use'],
  remainder:['need','C10','participant','completion','preserving the remaining objects'],
  replaced:['conversion','C04','product','transformation','occlusion by another object'],
  exchange:['balance','C18','counterpart','compensation','two unrelated changes'],
  triggered:['cause','C13','participant','remote response','spontaneous change'],
  release:['condition','C21','destination','access granted','a transient indication'],
  actuator:['tool','C11','instrument','repeatable operation','passive display'],
  switchBack:['tool','C25','instrument','inverse operation','irreversible mechanism'],
  approached:['pair','C03','destination','arrival','unrelated neighbour']
};
for(const [family,cue] of Object.values(hypotheses)){
  if(!coherenceLinks[family]?.includes(cue))throw Error('Unexpected semantic relationship');
}
const q=t=>t.signature;
const same=(a,b)=>!!a&&!!b&&q(a)===q(b);
const step=(v,w)=>v[0]*w[0]+v[1]*w[1];
const shared=(a,b)=>key(a)===key(b);
const byStrength=(a,b)=>b.score-a.score;

function bind(index,i,name,peers=[]){
  if(!index.has(i))index.set(i,new Map());
  const roles=index.get(i);
  if(!roles.has(name))roles.set(name,[]);
  const all=roles.get(name);
  for(const v of peers)if(v?.bounded&&v.i!==i&&!all.includes(v)&&all.length<16)all.push(v);
}

function motion(pairs,c,prior){
  if(!move(c.d)||!pairs.length)return null;
  const v=unit[c.d];
  const candidates=[];
  for(const t of pairs){
    const {old,now,d}=t;
    if(!old.margin&&!now.margin)continue;
    const known=same(prior?.actor,old);
    const parallel=step(d,v)>0&&!step(d,[v[1],v[0]]);
    const repeated=known&&prior.command.d===c.d&&shared(prior.vector,d);
    const score=Number(known)*3+Number(parallel)*2+Number(repeated)*2+
      1/(old.copies||1)+Math.min(.5,old.area/64);
    if(known||parallel||pairs.length===1)candidates.push({...t,score,parallel});
  }
  candidates.sort(byStrength);
  const [u,v2]=candidates;
  // Several components moving together may be parts of a single entity.
  // Disagreeing and inseparable candidates cannot establish a reference.
  if(!u||v2&&u.score===v2.score&&!shared(u.d,v2.d))return null;
  return u;
}
function sign(t){return [t.rectangular,t.area,t.copies,t.scale].join('/')}
export function aftermath(s,n,c,prior,deltaScene=displacements(s,n)){
  const index=new Map(),effects=[],{pairs,gain,lost}=deltaScene;
  const focus=c.p&&locus(s,c.p);
  const moved=motion(pairs,c,prior);
  const still=move(c.d)&&!moved&&prior?.actor&&n.objects.find(t=>same(t,prior.actor));
  const actor=moved?.now||still||undefined;
  const vector=moved?.d??(still?prior.vector:undefined);
  const coupled=moved?pairs.filter(t=>shared(t.d,moved.d)).map(t=>t.now):[];
  const authority=!!moved?.parallel||!!still&&prior.authority;
  const repeat=moved&&same(prior?.actor,moved.old)&&prior.command.d===c.d;
  const oldObjects=new Set(pairs.map(p=>p.old)),newObjects=new Set(pairs.map(p=>p.now));
  const removed=lost.filter(t=>!oldObjects.has(t));
  const born=gain.filter(t=>!newObjects.has(t));
  if(actor){
    bind(index,actor.i,'persistent',coupled);
    if(authority)bind(index,actor.i,'follows');
    if(coupled.length>1)for(const t of coupled)bind(index,t.i,'accompanies',coupled);
  }
  const replaced=new Map(),witnesses=new Map();
  for(const t of removed){
    const next=n.label(t.p);
    if(next?.bounded&&!same(next,actor)&&!newObjects.has(next)){
      replaced.set(next.i,t);
      const r=prior?.witnesses?.get(q(t));
      witnesses.set(q(next),t.kind);
      bind(index,next.i,'replaced');
      if(r&&r===next.kind)bind(index,next.i,'switchBack');
    }
  }
  const remote=born.filter(t=>focus&&!contains(focus.bbox,t.p)&&
    taxicab(t.p,focus.p)>Math.max(t.scale,focus.scale)*1.5);
  for(const t of remote)bind(index,t.i,'triggered');
  if(focus&&remote.length){
    const q=n.label(focus.p);
    if(q?.bounded)bind(index,q.i,'actuator',remote);
    for(const t of n.kinds.get(focus.kind)??[])bind(index,t.i,'actuator',remote);
  }
  for(const t of born){
    if(t.area>1&&t.margin>0&&t.encloses.length){
      const before=replaced.get(t.i);
      if(before?.rectangular&&before.area>t.area)bind(index,t.i,'exposure',t.encloses);
      if(remote.includes(t)&&!before?.encloses.length)bind(index,t.i,'release',t.encloses);
    }
  }
  for(const [kind,group]of by(removed,t=>t.kind)){
    const left=n.kinds.get(kind)??[],before=s.kinds.get(kind);
    if(!left.length||before.length-left.length!==1||group.length!==1)continue;
    const source=group[0];
    const local=!!(focus&&contains(focus.bbox,source.p)||actor&&contains(actor.bbox,source.p));
    for(const t of left){
      if(local)bind(index,t.i,'remainder',left);
      else if(source.margin<=source.scale||left.every(u=>u.x===source.x||u.y===source.y))
        bind(index,t.i,'consumer',left);
    }
    if(born.length>128)continue;
    const complement=born.filter(t=>t.shape===source.shape&&
      (n.kinds.get(t.kind)?.length??0)===(s.kinds.get(t.kind)?.length??0)+1);
    if(complement.length===1){
      const other=complement[0];
      for(const t of left)bind(index,t.i,'exchange',[other]);
      bind(index,other.i,'exchange',left);
    }
  }
  // A repeatedly changing peripheral display during distinct actions
  // suggests a clock. Testing the delay still requires interventions.
  for(const t of born){
    if(t.margin>t.scale)continue;
    const k=key(t.p)+'@'+sign(t);
    if(prior&&prior.command.d!==c.d&&prior.effects?.includes(k))bind(index,t.i,'delay');
    effects.push(k);
  }
  const byObject=new Map([...index].map(([i,roles])=>[q(n.all[i]),roles]));
  return {actor,index:byObject,vector,authority,witnesses,effects,command:c,
    repeat:!!repeat,rate:vector&&Math.abs(vector[0])+Math.abs(vector[1])};
}
export function applyRoles(window,t,add){
  if(!window)return;
  const roles=window.index.get(q(t));
  if(!roles)return;
  for(const [name,peers]of roles){
    const [family,cue,role,expects,rival]=hypotheses[name];
    add(family,cue,role,name,expects,rival,peers,'a contrasting intervention');
  }
}
export function anticipate(s,window,d){
  if(!move(d)||!window?.actor)return;
  const {actor,rate,authority,vector}=window;
  // Only continue a demonstrated non-axial mapping on the same key.
  const p=authority?at(actor.p,unit[d],rate):
    window.repeat&&window.command.d===d?at(actor.p,vector):undefined;
  if(!p)return;
  return {p,target:locus(s,p)};
}
