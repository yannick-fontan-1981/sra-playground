// An intervention changed a position. A related stationary mark can
// specify a value on a reachable axis, or a full location. Project the
// same relation without binding it to a particular kind of command.
import {at,by,contains,key,locus,midpoint,span,taxicab} from './scene.mjs';
import {encode} from './induction.mjs';
import {opKey} from './effects.mjs';
import {homologous,analogues} from './similarity.mjs';

export const signs=['mark','form','corresponding','few','single','group','hollow','surround',
  'unique','rare','small','copies','aspect','solid','regular','nested',
  'meeting','next','distant','unopposed','similarSize','confined','channel','steady',
  'clear','near','fixed','otherAxis','parallel','unanimous'];

// Same material in separate pieces can mark a single support. Join
// diagonal neighbours only. Retain both the compound and its members.
export function anchors(scene,moving){
  const fixed=scene.objects.filter(t=>!moving.has(t.i));
  const cloud=new Set(fixed.map(t=>t.i)),seen=new Set();
  const marks=[];
  function insert(parts){
    const box=[Math.min(...parts.map(t=>t.x)),Math.min(...parts.map(t=>t.y)),
      Math.max(...parts.map(t=>t.r)),Math.max(...parts.map(t=>t.s))];
    const p=midpoint(box),[a,b]=span(box);
    const material=parts[0].color;
    const hollow=scene.label(p)?.color!==material;
    const surround=hollow&&[0,1].every(i=>parts.some(t=>t.p[i]<p[i])&&parts.some(t=>t.p[i]>p[i]));
    marks.push({parts,box,p,material,a,b,hollow,surround});
  }
  for(const t of fixed){
    insert([t]);
    if(seen.has(t.i))continue;
    const group=[t];seen.add(t.i);
    for(const x of group)for(const [i,j] of x.mask)for(const u of [-1,1])for(const v of [-1,1]){
      const k=scene.label([x.x+i+u,x.y+j+v]);
      if(k&&k.color===t.color&&cloud.has(k.i)&&!seen.has(k.i)){
        seen.add(k.i);group.push(k);
      }
    }
    if(group.length>1)insert(group);
  }
  return marks;
}
export function relation(s,h,motion,mark,cap,opposite=false){
  const {old,now,d}=motion;
  const [a]=mark.parts;
  const form=mark.parts.length===1&&a.shape===now.shape;
  const ink=mark.material===now.color;
  if(!ink&&!form)return;
  // Equality of centres is a measurable goal. The stationary point
  // may constrain only one variable, leaving the other unassigned.
  const rates=d.flatMap((v,i)=>v?[(mark.p[i]-now.p[i])/v]:[]);
  if(!rates.length||rates.some(t=>t!==rates[0]))return;
  const left=rates[0];
  if(!Number.isInteger(left)||left<0&&!opposite||Math.abs(left)>cap)return;
  const predicted=at(now.p,d,left);
  if(!contains([0,0,s.w-1,s.h-1],predicted))return;
  if(!left&&key(old.p)===key(predicted))return;
  const fixed=h.c.p&&s.label(h.c.p);
  const meeting=key(predicted)===key(mark.p);
  const otherAxis=!meeting&&d.some(x=>!x);
  const near=taxicab(predicted,mark.p)<=Math.max(now.scale,a.scale);
  const steady=!!h.steady?.has(now.signature);
  const channel=h.c.p&&taxicab(now.p,h.c.p)>now.scale&&taxicab(old.p,h.c.p)>old.scale;
  const clear=h.tracks.some(x=>x.t===motion&&x.match);
  const m=mark.parts.length;
  const inkCount=s.inks.get(now.color).length;
  const traits={mark:ink,form,corresponding:ink&&form,few:inkCount<=m+2,
    single:m===1,group:m>1,hollow:mark.hollow,surround:mark.surround,
    unique:now.copies===1,rare:inkCount===2,small:now.area<=now.scale,copies:now.copies>1,
    aspect:now.a===mark.a||now.b===mark.b,solid:now.rectangular,regular:a.rectangular,
    nested:!!now.container,meeting,next:left===1,distant:left>2,
    unopposed:h.pairs.every(t=>key(t.d)===key(d)),similarSize:now.a*now.b===mark.a*mark.b,
    confined:mark.parts.every(t=>t.margin>0)&&now.margin>0,channel,steady,
    clear,near,fixed:!!fixed&&fixed.bounded&&!h.altered.has(fixed.i),otherAxis,
    parallel:h.pairs.some(t=>t!==motion&&key(t.d)===key(d))};
  return {motion,mark,left,predicted,traits};
}
export function projections(scene,h,cap=Infinity,opposite=false){
  if(!h?.tracks.length)return [];
  const marks=anchors(scene,h.altered);
  const colour=by(marks,t=>t.material),shape=by(marks.filter(t=>t.parts.length===1),t=>t.parts[0].shape);
  const variants=[];
  for(const {t} of h.tracks){
    const byInk=colour.get(t.now.color)??[],byShape=shape.get(t.now.shape)??[];
    const options=new Set([...byInk,...byShape]);
    for(const mark of options){
      const r=relation(scene,h,t,mark,cap,opposite);
      if(r)variants.push(r);
    }
  }
  const unique=new Set(variants.map(t=>t.left));
  for(const r of variants){
    r.traits.unanimous=unique.size===1;
    r.mask=encode(r.traits,signs);
  }
  return variants;
}

const minus=d=>d.map(x=>x?-x:0);
const centre=t=>t.mark.p;
export function relevance(t){
  const a=t.traits;
  if(!a.mark)return 0;
  // Support is relative to alternative referents with the same mark.
  // A full point registration constrains both axes, a line only one.
  const support=t.mark.parts.length/(t.motion.now.count-1);
  return support*(1+Number(a.meeting))*(1+.2*Number(a.unopposed)+.2*Number(a.steady));
}
function reversed(scene,h){
  const c=h.c;
  if(!c.p)return;
  const source=locus(scene,c.p);
  if(!source||h.altered.has(source.i))return;
  const alternatives=analogues(scene,source).filter(t=>t!==source&&!h.altered.has(t.i));
  const first=alternatives.sort((a,b)=>taxicab(a.p,source.p)-taxicab(b.p,source.p))[0];
  return first&&{d:6,p:first.point};
}
// Demand agreement on both the operation and the horizon. Several
// descriptions of one mark or several marks on one actor contribute
// only one witness. A second independent prediction can outvote a probe.
function simultaneous(t,all,inverse){
  const result=[];
  const taken=new Set([t.motion.now.i,...t.mark.parts.map(u=>u.i)]);
  for(const u of all){
    if(u.left!==t.left||taken.has(u.motion.now.i)||u.mark.parts.some(z=>taken.has(z.i)))continue;
    const source=u.motion.now.p,axis=inverse?minus(u.motion.d):u.motion.d;
    taken.add(u.motion.now.i);
    for(const z of u.mark.parts)taken.add(z.i);
    result.push({source,axis,projection:at(source,axis),end:u.predicted,witness:centre(u),
      id:u.motion.now.i,members:u.mark.parts.map(k=>k.i),weight:relevance(u)});
  }
  return result;
}
export function register(scene,h,plans,menu,left,e,options={}){
  if(!h)return;
  const achieved=e.registrations??[];
  if(achieved.length&&!options.unprotect)for(const plan of plans)if(plan.command.p&&plan.relation==='responseTo'){
    const symbol=locus(scene,plan.command.p);
    if(!symbol||e.tried.has(opKey(plan.command))||e.failures.has(symbol.signature))continue;
    const role=opKey(plan.command);
    const busy=achieved.some(t=>t.controls.includes(role)&&satisfied(t,scene));
    if(busy)plan.utility-=1;
    else if(achieved.some(t=>t.kind===homologous(symbol)&&satisfied(t,scene)))plan.utility+=.4;
  }
  const fresh=projections(scene,h,left,true);
  const actionable=fresh.filter(t=>t.left!==0&&relevance(t)>.5);
  const seen=new Set();
  for(const t of actionable.sort((a,b)=>relevance(b)-relevance(a)||Math.abs(a.left)-Math.abs(b.left))){
    const inverse=t.left<0;
    if(inverse&&options.noCounterpart)continue;
    const command=inverse?reversed(scene,h):h.c;
    if(!command||!menu.includes(command.d)||seen.has(opKey(command))||e.tried.has(opKey(command)))continue;
    const n=Math.abs(t.left),source=t.motion.now,axis=inverse?minus(t.motion.d):t.motion.d;
    const others=options.combine?simultaneous(t,actionable,inverse):[];
    const weight=relevance(t)+others.reduce((n,u)=>n+u.weight,0)/(1+others.length);
    const projection=at(source.p,axis);
    seen.add(opKey(command));
    plans.push({command,terms:[source,...t.mark.parts],relation:'registration',utility:.25+weight-.15*inverse,
      route:Array.from({length:n},()=>command.p??command.d),
      registration:{source:source.p,axis,witness:centre(t),end:t.predicted,alternative:!options.noCounterpart&&command.p&&reversed(scene,{...h,c:command}),
        reference:t.mark.parts.map(u=>u.p),projection,n,weight,inverse,mask:t.mask,...others.length&&{others}}});
  }
}
export function bindRegistration(plan,scene,graph,ask){
  if(!plan.registration)return;
  const {source,projection,axis,witness,end}=plan.registration;
  const marker=plan.terms[0];
  const origin=graph.node('registration/source','station',{source});
  const point=graph.node('registration/aim','site',{witness,end});
  graph.link(origin,'marker','o'+marker.i);
  for(const t of plan.terms.slice(1))graph.link(point,'member','o'+t.i);
  graph.echo(graph.link(origin,'stationTarget',point,'hypothesis'),[{axis,source,projection}]);
  ask('registrationStep',marker,true,'the effect changes or the marker disappears',
    n=>newOccupation(marker,projection,scene,n.raw??n));
  for(const u of plan.registration.others??[]){
    const t=scene.objects.find(t=>t.i===u.id);
    const end=graph.node('concurrent/'+u.id,'site',{witness:u.witness,end:u.end});
    for(const member of u.members)graph.link(end,'member','o'+member);
    const linked=graph.node('actor/'+u.id,'station',{source:u.source});
    graph.link(linked,'marker','o'+u.id);
    graph.echo(graph.link(linked,'stationTarget',end,'hypothesis'),[{source:u.source,projection:u.projection}]);
    ask('concurrentStep',t,true,'the other observed displacement follows a different rule',
      n=>newOccupation(t,u.projection,scene,n.raw??n));
  }
}
// A mark already present in the input cannot by itself show arrival.
// Colour occupancy can survive a merge that destroys an exact shape.
function newOccupation(token,dest,s,n){
  const claim={token,dest};
  if(satisfied(claim,s))return;
  return satisfied(claim,n);
}
function satisfied({token,dest},scene){
  const x=dest[0]+token.x-token.p[0],y=dest[1]+token.y-token.p[1];
  return token.mask.every(([a,b])=>scene.rows[y+b]?.[x+a]===token.color);
}
export function retained(e,plan,scene,n,options={}){
  const r=plan.registration;
  if(!r||r.n!==1||!plan.command.p||!n)return;
  const token=plan.terms[0],dest=r.projection;
  if(!newOccupation(token,dest,scene,n))return;
  const control=locus(scene,plan.command.p);
  if(!control)return;
  // Reopening any link may undo the achieved state. Conservatively
  // charge a probe of its counterpart while the result remains visible.
  const involved=[plan.command,r.alternative];
  if(options.chains&&!options.noChainGuard)for(const t of plan.repair?.links??[]){
    involved.push(t.command);
    if(t.command.p&&!options.noCounterpart)involved.push(reversed(scene,{c:t.command,altered:new Set()}));
  }
  const controls=[...new Set(involved.filter(Boolean).map(opKey))];
  const entries=e.registrations??=[];
  entries.push({token,dest,kind:homologous(control),controls});
  return {confirmed:dest,controls:controls.length};
}
