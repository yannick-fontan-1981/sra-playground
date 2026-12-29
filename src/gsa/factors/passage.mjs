// A mobile may be identifiable before we can name a destination,
// cargo, door or command semantics. Retain the evidence for that binding
// and ask what the same displacement does on different receiving sites.
import {MotionEvents} from './couplings.mjs';
import {emblems,jointParts,witnessParts,repeatedParts,locateParts} from './marks.mjs';
import {tiles} from './tiling.mjs';
import {annotate,cues} from './facets.mjs';
import {encode} from './induction.mjs';
import {unit,at,move,key} from './scene.mjs';

export const localCues=['edge','occupied','onPath','substrate','retreat','rare','repeated',
  'shared','center','rim','dominant','echo','turn','opposite','parallel','blockedAhead',
  'sameAhead','along','across','pocket','beyond','guard','alone','sameBehind','scarce',
  'overflow','track','reached','resisted','affected'];
export const siteCues=cues;
const read=(s,{d,phase})=>{
  const m=tiles(s,d,phase);
  if(m)return emblems(m);
};
export function situate(s,ref){
  if(!s||!ref)return;
  const m=read(s,ref);
  const hit=m&&locateParts(m,ref);
  if(!hit)return;
  const {actor,tag}=hit;
  annotate(m);
  if(tag!==ref.tag)ref={...ref,tag,alternates:[ref.tag,...ref.alternates.filter(t=>t!==tag)]};
  return {m,actor,ref};
}

const ordinary=(m,t)=>t&&t.copies**2>m.cells.length;
const same=(t,b)=>!!t&&t.code===b?.code;
const inside=(t,b)=>!!t&&!!b&&t.ink.some(x=>b.ink.includes(x));
function record(s,tag){return s.get(tag)??{free:0,stopped:0,others:0}}
export function proposal({m,actor,ref},d,seen){
  const p=actor.p,u=unit[d],v=[-u[1],u[0]];
  const front=at(p,u),t=m.at(front),back=m.at(at(p,u,-1)),b=m.at(at(front,u));
  const sides=[m.at(at(front,v)),m.at(at(front,v,-1))];
  const h=seen?.classes.get(t?.code),ink=actor.fragments.find(t=>t.tag===ref.tag)?.tone;
  const common=ordinary(m,t);
  const features={edge:!t,occupied:t&&!t.flat,onPath:seen?.entered.has(key(front)),
    substrate:seen?.revealed.has(t?.code),retreat:seen?.last===key(front),
    rare:t&&t.copies===1,repeated:t&&t.copies>1,shared:t?.ink.includes(ink),
    center:ink!=null&&t?.center===ink,rim:ink!=null&&t?.rim===ink,
    dominant:t&&t.dominant===actor.dominant,echo:inside(actor,t),
    turn:seen?.previous&&!!(seen.previous[0]*u[1]-seen.previous[1]*u[0]),
    opposite:seen?.previous&&seen.previous[0]===-u[0]&&seen.previous[1]===-u[1],
    parallel:seen?.previous&&seen.previous[0]===u[0]&&seen.previous[1]===u[1],
    blockedAhead:!b||!b.flat,sameAhead:same(t,b),along:b&&inside(t,b),
    across:sides.every(x=>same(x,t)),pocket:sides.every(x=>!x||!x.flat),
    beyond:b&&ordinary(m,b),guard:sides.some(x=>!x||!x.flat),
    alone:t&&!sides.some(x=>same(x,t))&&!same(t,b),
    sameBehind:same(back,t),scarce:t&&!common,overflow:t&&common&&!!b&&!ordinary(m,b),
    track:seen?.entered.has(key(at(front,u))),reached:h?.free,resisted:h?.stopped,affected:h?.others};
  return {d,site:t?.mask??0,local:encode(features,localCues)};
}

export function answer({m,actor,ref},d,n,profit=false,defeat=false){
  if(profit||defeat)return {kind:profit?'credit':'loss'};
  if(!n)return {kind:'missing'};
  const q=read(n,ref);
  if(!q||q.cells.length!==m.cells.length)return {kind:'missing'};
  const next=locateParts(q,ref)?.actor,before=actor.p,front=at(before,unit[d]);
  const old=q.at(before);
  const kind=!next?'absent':next===old?'stays':q.at(front)===next?'moves':'elsewhere';
  const effects=m.cells.filter(x=>x!==actor&&x!==m.at(front)&&!same(x,q.at(x.p))).length;
  return {kind,effects,revealed:old?.code,
    ...ref.alternates&&kind==='moves'&&{witnesses:jointParts(m,q,actor,next)}};
}
export class Passage{
  constructor(parts=false){this.parts=parts;this.reset()}
  reset(){
    if(this.parts)this.fragments=new Map();
    this.sensor=new MotionEvents();this.samples=0;this.entered=new Set();
    this.revealed=new Set();this.classes=new Map();this.previous=this.last=undefined;
  }
  read(s){
    const ref=this.sensor.selected;
    if(!ref)return;
    if(!this.parts)return situate(s,ref);
    return situate(s,{...ref,alternates:repeatedParts(this.fragments).filter(t=>t!==ref.tag)});
  }
  learn(view,d,response){
    const {m,actor}=view,t=m.at(at(actor.p,unit[d]));
    this.entered.add(key(actor.p));
    if(!['moves','stays'].includes(response.kind))return;
    const data=record(this.classes,t?.code);
    if(response.kind==='moves'){
      if(this.parts&&response.witnesses)witnessParts(this.fragments,response.witnesses,key(actor.p)+'/'+d);
      data.free++;
      this.entered.add(key(t.p));
      if(response.revealed!=null)this.revealed.add(response.revealed);
      this.last=key(actor.p);this.previous=unit[d];
    }else data.stopped++;
    if(response.effects)data.others++;
    this.classes.set(t?.code,data);
  }
  observe(s,n,d,view,response){
    if(!n||!move(d)||s.h!==n.h||s.w!==n.w)return;
    if(!this.sensor.selected){
      if(this.samples>=16||!s.rows.some((row,i)=>row.some((v,j)=>v!==n.rows[i][j])))return;
      const seen=this.sensor.see(s,n,{d},++this.samples);
      if(!this.sensor.selected)return;
      for(const {m,q,a,b,c}of seen){
        if(q.at(at(a.p,unit[c.d]))!==b)continue;
        this.learn({m,actor:a},c.d,{kind:'moves',revealed:q.at(a.p)?.code,
          ...this.parts&&{witnesses:jointParts(m,q,a,b)}});
      }
    }else if(view)this.learn(view,d,response??answer(view,d,n));
  }
}
