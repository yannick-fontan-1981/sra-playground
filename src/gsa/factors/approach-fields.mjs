// A point is not exhausted by the object under it. Project the same
// relational questions on a direct address and a future landing.
// Coordinates, colours and key numbers stay in episode-local memory.
import {at,key,vector,taxicab,contains} from './scene.mjs';
import {encode} from './induction.mjs';
import {applyRoles} from './functional-roles.mjs';
import {features,nextContext,vocabulary,interior} from './response-learning.mjs';
import {opKey} from './effects.mjs';

const history=['traversed','source','previous','revisited','aimed','attempted','generated',
  'refused','altered','reverse','forward','crossing','nearer','further','towardOrigin',
  'nearerTrail','nearerUntried','beyondSeen','neighborSeen','betweenSeen','linkedTrail'];
const geometry=['outside','towardEdge','beyondOutside','open','near','closing','atClosest',
  'distinct','closerRare','atRare','inLine','towardSingle','nearerRole','otherSubject',
  'sameForm','stretch','bothSides','side','nearThreshold','nearOpening','trace','gap',
  'towardSimilar','towardDifferent','onwardSame','onwardOther','dense','freeSide','newAxis'];
export const aspects={operation:vocabulary,history,geometry};
const dot=([x,y],[a,b])=>x*a+y*b;
const aligned=(p,q)=>p[0]===q[0]||p[1]===q[1];
const edge=(s,[x,y])=>Math.min(x,y,s.w-1-x,s.h-1-y);
const distance=(arr,p)=>arr.reduce((d,t)=>Math.min(d,taxicab(p,t.p)),Infinity);
function direction(s,a,b,w){
  if(!a||!b||!taxicab(a,b))return;
  const v=vector(a,b),step=taxicab(a,b),next=at(b,v);
  const local=s.label(b),ahead=s.label(next);
  const other=s.objects.filter(t=>!contains(t.bbox,a)&&t!==w?.actor);
  const near=distance(other,b),old=distance(other,a);
  const single=other.filter(t=>t.copies===1);
  const rare=distance(single,b),original=distance(single,a);
  const line=other.filter(t=>aligned(t.p,b)&&dot(v,vector(a,t.p))>0);
  const left=at(b,[-v[1],v[0]]),right=at(b,[v[1],-v[0]]);
  const sides=[s.label(left),s.label(right)];
  const close=other.filter(t=>taxicab(t.p,b)<=step);
  const tagged=other.filter(t=>{
    let valid=false;
    applyRoles(w,t,()=>{valid=true});
    return valid;
  });
  const closer=f=>{const xs=other.filter(f);return distance(xs,b)<distance(xs,a)};
  const first=other.filter(t=>taxicab(a,t.p)===old);
  return encode({outside:edge(s,b)<0,towardEdge:edge(s,b)<edge(s,a),beyondOutside:edge(s,next)<0,
    open:!local?.bounded,near:near<=step,closing:near<old,atClosest:near===0,
    distinct:local?.copies===1,closerRare:rare<original,atRare:rare<=step,
    inLine:!!line.length,towardSingle:line.some(t=>t.copies===1),
    nearerRole:distance(tagged,b)<distance(tagged,a),
    otherSubject:line.some(t=>t.kind!==w?.actor?.kind),
    sameForm:line.some(t=>t.shape===w?.actor?.shape),
    stretch:near>step&&old>step,bothSides:sides.every(t=>t?.bounded),
    side:sides.some(t=>t?.bounded),nearThreshold:close.some(t=>t.encloses.length),
    nearOpening:close.some(t=>!t.rectangular),trace:close.some(t=>t.container),
    gap:!!ahead?.bounded&&!local?.bounded,
    towardSimilar:closer(t=>t.color===w?.actor?.color),
    towardDifferent:closer(t=>t.color!==w?.actor?.color),
    onwardSame:!!ahead&&ahead.color===local?.color,onwardOther:!!ahead&&ahead.color!==local?.color,
    dense:close.length>1,freeSide:sides.some(t=>t&&!t.bounded),
    newAxis:first.some(t=>!aligned(t.p,a)&&aligned(t.p,b))},geometry);
}

export class RelationsOfAction{
  constructor(){this.reset()}
  reset(){
    this.trail=new Map();this.aims=new Map();this.experiments=new Map();
    this.anchor=this.last=this.context=this.current=undefined;
  }
  state(s){
    if(this.current?.s!==s)this.current={s,signature:interior(s.rows)};
    return this.current.signature;
  }
  describe(s,command,reading,w){
    const p=reading.p,origin=w?.actor?.p??this.last?.p;
    const operation=features(s,command,this.context).mask;
    const frame=this.state(s),attempt=this.experiments.get(frame)?.get(opKey(command));
    const aim=this.aims.get(key(p)),before=this.last;
    const v=origin&&vector(origin,p),d=origin&&taxicab(p,origin);
    const earlier=this.anchor,old=before?.v;
    const travel=[...this.trail.values()];
    const far=d&&at(p,v);
    const prev=origin&&earlier&&taxicab(origin,earlier);
    const neighbors=travel.filter(t=>d&&taxicab(p,t.p)<=d);
    const past=encode({traversed:this.trail.has(key(p)),source:earlier&&key(p)===key(earlier),
      previous:before&&key(p)===key(before.p),revisited:(this.trail.get(key(p))?.visits??0)>1,
      aimed:!!aim,attempted:!!attempt,generated:attempt?.novel,refused:attempt&&!attempt.changed,
      altered:aim?.changed,reverse:v&&old&&dot(v,old)<0,forward:v&&old&&dot(v,old)>0,
      crossing:d&&old&&dot(v,old)===0,nearer:origin&&before&&taxicab(p,before.p)<taxicab(origin,before.p),
      further:origin&&before&&taxicab(p,before.p)>taxicab(origin,before.p),
      towardOrigin:prev&&taxicab(p,earlier)<prev,
      nearerTrail:d&&distance(travel,p)<distance(travel,origin),
      nearerUntried:d&&!this.trail.has(key(p))&&this.trail.has(key(origin)),
      beyondSeen:far&&this.trail.has(key(far)),
      neighborSeen:neighbors.length>1,betweenSeen:neighbors.some(t=>dot(vector(p,t.p),v)>0),
      linkedTrail:neighbors.some(t=>aligned(t.p,p)&&d&&key(t.p)!==key(origin))},history);
    return {operation,history:past,geometry:direction(s,origin,p,w)??null};
  }
  // Learn about actual addresses, including failed ones. A proposed
  // landing is not a visit. Only measured actor positions enter the trail.
  observe(s,c,r,w,next,novel){
    const f=features(s,c,this.context);
    this.context=nextContext(f,novel,this.context);
    const start=w?.actor?.p;
    if(start){
      this.anchor??=start;
      const k=key(start);
      this.trail.set(k,{p:start,visits:(this.trail.get(k)?.visits??0)+1});
    }
    if(!next||!r)return;
    const current=this.state(s),changed=current!==interior(next.rows);
    if(!this.experiments.has(current))this.experiments.set(current,new Map());
    this.experiments.get(current).set(opKey(c),{changed,novel});
    const origin=start??this.last?.p;
    this.last={p:r.p,v:origin&&vector(origin,r.p),changed};
    this.aims.set(key(r.p),this.last);
  }
}
