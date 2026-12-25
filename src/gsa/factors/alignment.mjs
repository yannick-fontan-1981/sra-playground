// An intervention changed a position. A related stationary mark can
// specify a value on a reachable axis, or a full location. Project the
// same relation without binding it to a particular kind of command.
import {at,by,contains,key,locus,midpoint,span,taxicab} from './scene.mjs';
import {encode,predict,checkTree} from './induction.mjs';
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
export function projections(scene,h,cap=Infinity,opposite=false,map){
  if(!h?.tracks.length)return [];
  const marks=anchors(scene,h.altered);
  if(map?.framing.length){
    const visible=new Map(scene.objects.map(t=>[t.signature,t]));
    const index=m=>m.parts.map(u=>u.i).sort((a,b)=>a-b).join('/');
    const used=new Set(marks.map(index));
    for(const {q:{m}} of map.framing){
      const parts=m.parts.map(t=>visible.get(t.signature));
      if(parts.some(t=>!t||h.altered.has(t.i)))continue;
      const id=index({parts});
      if(!used.has(id)){marks.push({...m,parts});used.add(id)}
    }
  }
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
    if(map&&r.traits.mark)r.support=related(scene,r,map);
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
  const influence=t.support?.support??0;
  const weight=t.support?1+(t.support.learned-.5)/2+influence:1;
  return weight*support*(1+Number(a.meeting))*(1+.2*Number(a.unopposed)+.2*Number(a.steady));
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
  const fresh=projections(scene,h,left,true,options.noOrientChoice?undefined:e.intentions);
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
      registration:{...t.support&&{orientation:t.support},source:source.p,axis,witness:centre(t),end:t.predicted,alternative:!options.noCounterpart&&command.p&&reversed(scene,{...h,c:command}),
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
// The same geometric evidence can constrain a quantity, a trajectory,
// or the destination of a reordering. Work with doubled centres, so a
// cell of even width does not shift under reflections or enlargement.
const centres=new WeakMap();
const point=t=>[t.x+t.r,t.y+t.s];
const halfway=(v,i)=>(v[0][i]+v[1][i])/2;
function coversCenter(s,c,materials){
  for(let x=Math.floor(c[0]/2);x<=Math.ceil(c[0]/2);x++)
    for(let y=Math.floor(c[1]/2);y<=Math.ceil(c[1]/2);y++)
      if(materials.includes(s.rows[y][x]))return true;
  return false;
}
function around(s,m){
  const center=[m.box[0]+m.box[2],m.box[1]+m.box[3]];
  const hollow=!coversCenter(s,center,[m.material]);
  const surround=hollow&&[0,1].every(i=>m.parts.some(t=>point(t)[i]<center[i])&&m.parts.some(t=>point(t)[i]>center[i]));
  return {...m,hollow,surround};
}
function outsideBox(t,b){
  return point(t).some((v,i)=>v<2*b[i]||v>2*b[i+2]);
}
const squareDistance=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2;
export function orbits(s){
  if(centres.has(s))return centres.get(s);
  const proposals=[];
  for(const members of s.cells.values()){
    const same=members.filter(t=>t.a===t.b&&t.rectangular&&t.margin>0);
    // Dense, interchangeable grids do not resolve a privileged centre.
    if(same.length<4||same.length>192)continue;
    const address=new Map(same.map(t=>[key(point(t)),t]));
    const groups=new Map();
    for(let i=0;i<same.length;i++)for(let j=0;j<i;j++){
      const pair=[point(same[j]),point(same[i])];
      const c=[halfway(pair,0),halfway(pair,1)];
      const [a,b]=[pair[0][0]-c[0],pair[0][1]-c[1]];
      const u=address.get(key([c[0]-b,c[1]+a])),v=address.get(key([c[0]+b,c[1]-a]));
      if(!u||!v||u.i<same[j].i||v.i<same[j].i)continue;
      const pieces=[same[j],same[i],u,v],k=key(c);
      const r2=a*a+b*b;
      if(!groups.has(k))groups.set(k,{center:c,rings:[]});
      groups.get(k).rings.push({pieces,r2});
    }
    for(const {center,rings} of groups.values()){
      const single=ring=>ring.pieces.every(t=>t.color===ring.pieces[0].color);
      const uniform=by(rings.filter(single),t=>t.pieces[0].color);
      const mixed=rings.filter(t=>!single(t));
      const variants=[...uniform.values()];
      if(mixed.length>1)variants.push(mixed);
      for(const bands of variants){
        const outer=Math.max(...bands.map(t=>t.r2)),inner=Math.min(...bands.map(t=>t.r2));
        if(outer>2*inner)continue;
        const parts=bands.flatMap(t=>t.pieces);
        const materials=[...new Set(parts.map(t=>t.color))];
        // Reject a broader shell if it cuts through nearer material.
        if(same.some(t=>materials.includes(t.color)&&!parts.includes(t)&&
          squareDistance(point(t),center)<=outer))continue;
        const box=[Math.min(...parts.map(t=>t.x)),Math.min(...parts.map(t=>t.y)),
          Math.max(...parts.map(t=>t.r)),Math.max(...parts.map(t=>t.s))];
        const p=midpoint(box),[a,b]=span(box);
        const blocked=coversCenter(s,center,materials);
        const regular=s.objects.filter(t=>key(point(t))===key(center)&&t.a<a&&t.b<b&&t.repeats>1);
        const isolated=same.every(t=>!materials.includes(t.color)||parts.includes(t)||
          squareDistance(point(t),center)>2*outer);
        if(!regular.length&&!isolated)continue;
        proposals.push({parts,p,box,a,b,center,materials,regular,isolated,blocked,
          hollow:!blocked,surround:true,material:materials.length===1?materials[0]:undefined});
      }
    }
  }
  centres.set(s,proposals);
  return proposals;
}
// A centre can be specified by an enclosure or by separated marks.
// Require symmetry of the actual visible material around a repeated
// occupant. A rectangle enclosing the same bounding box is insufficient.
const outlines=new WeakMap();
export function enclosures(s){
  if(outlines.has(s))return outlines.get(s);
  const result=[];
  const active=s.objects.filter(t=>t.margin>0&&t.repeats>1);
  const axes=new Map();
  const goods=s.objects.filter(t=>t.margin>0);
  for(const a of goods)if(!a.rectangular||a.copies>1){
    const p=point(a);
    if(!axes.has(key(p)))axes.set(key(p),[]);
    axes.get(key(p)).push(a);
  }
  for(const actor of active){
    const center=point(actor);
    const radius=Math.min(...s.shapes.get(actor.shape).filter(t=>t!==actor)
      .map(t=>Math.max(...point(t).map((v,i)=>Math.abs(v-center[i])))));
    // Nearest occurrences of the same shape define a local extent.
    // A display packed with identical tiles leaves no space for a mark.
    if(radius<=Math.min(actor.a,actor.b)+1)continue;
    const reflected=([x,y])=>[center[0]-x,center[1]-y];
    const local=t=>t!==actor&&center[0]-2*t.x<radius&&2*t.r-center[0]<radius&&
      center[1]-2*t.y<radius&&2*t.s-center[1]<radius;
    const candidates=new Map();
    for(const t of goods){
      if(!local(t)||t.rectangular&&t.copies<2)continue;
      const target=point(t).map((x,i)=>2*center[i]-x);
      const match=axes.get(key(target))?.some(u=>u.color===t.color&&u.a===t.a&&
        u.b===t.b&&u.area===t.area&&local(u)&&
        t.mask.every(([x,y])=>s.label(reflected([t.x+x,t.y+y]))===u));
      if(!match)continue;
      if(!candidates.has(t.color))candidates.set(t.color,[]);
      candidates.get(t.color).push(t);
    }
    for(const [color,parts] of candidates){
      const box=[Math.min(...parts.map(t=>t.x)),Math.min(...parts.map(t=>t.y)),
        Math.max(...parts.map(t=>t.r)),Math.max(...parts.map(t=>t.s))];
      const [a,b]=span(box);
      if(a<=actor.a||b<=actor.b)continue;
      if(!parts.every(t=>t.mask.every(([x,y])=>x+t.x<actor.x||x+t.x>actor.r||y+t.y<actor.y||y+t.y>actor.s)))continue;
      // Keep a local explanation only if it accounts for the entire
      // same-material neighbourhood outside the proposed occupant.
      // Dropping a broken corner could otherwise fake a symmetry.
      if(goods.some(t=>t!==actor&&t.color===color&&!parts.includes(t)&&
        t.x<=box[2]&&t.r>=box[0]&&t.y<=box[3]&&t.s>=box[1]&&local(t)))continue;
      const blocked=coversCenter(s,center,[color]);
      result.push({parts,p:midpoint(box),box,a,b,center,materials:[color],
        regular:[actor],isolated:!goods.some(t=>t!==actor&&t.color===color&&local(t)&&!parts.includes(t)),
        blocked,hollow:!blocked,
        surround:true,material:color,reflection:true});
    }
  }
  outlines.set(s,result);
  return result;
}
export function implied(s,options={}){
  const original=orbits(s),all=original.slice();
  if(options.enclosures)for(const mark of enclosures(s)){
    const i=all.findIndex(t=>key(t.center)===key(mark.center)&&t.material===mark.material&&
      t.parts.length===mark.parts.length&&mark.parts.every(p=>t.parts.includes(p)));
    if(i<0)all.push(mark);
    else all[i]={...all[i],reflection:true,regular:[...new Set([...all[i].regular,...mark.regular])]};
  }
  const structural=new Set(all.flatMap(q=>q.parts));
  const result=[];
  for(const mark of all){
    const peers=s.objects.filter(t=>mark.materials.includes(t.color)&&!structural.has(t)&&
      t.a<mark.a&&t.b<mark.b&&(t.area>=mark.parts[0].area||mark.reflection&&mark.regular.some(a=>a.shape===t.shape)));
    const atSite=peers.filter(t=>key(point(t))===key(mark.center));
    const outside=peers.filter(t=>outsideBox(t,mark.box));
    if(!outside.length&&!atSite.length)continue;
    const relatives=all.filter(t=>t.materials.some(k=>mark.materials.includes(k)));
    result.push({...mark,peers,atSite,outside,related:relatives.length});
  }
  return result;
}
// A plausible destination needs an independent occupant. Group by the
// displaced property before comparing references. For a hollow mark we
// can test occupation directly. An opaque mark may only be approached.
export const directions=['component','surround','hollow','rotation','composite','sameColor','sameForm',
  'simple','matchingSize','fits','interior','compact','alike','solo','many','unique','echo',
  'specific','distinct','station','balanced','centered','isolated','aligned','congruent','small',
  'movable','embedded','separate','common'];
export function references(s,options={}){
  const targets=implied(s,options),sets=assemblies(s,options,targets);
  const repeated=new Set(targets.flatMap(t=>t.parts));
  const simple=anchors(s,new Set()).filter(r=>!r.parts.some(t=>repeated.has(t))).map(m=>around(s,m));
  const sites=[],all=[...targets,...simple];
  const goods=by(s.objects.filter(t=>!repeated.has(t)),t=>t.color);
  for(const m of all){
    const marked=m.materials??[m.material];
    const tokens=marked.flatMap(t=>goods.get(t)??[]);
    const center=m.center??[m.box[0]+m.box[2],m.box[1]+m.box[3]];
    if(!tokens.length||tokens.length>24)continue;
    const outside=t=>!m.parts.includes(t)&&outsideBox(t,m.box);
    const eligible=t=>!m.parts.includes(t)&&t.margin>0;
    const kinds=by(tokens.filter(eligible),t=>t.kind);
    for(const members of kinds.values()){
      const actor=members[0];
      if(!members.some(outside))continue;
      const solo=members.length===1;
      const marks=m.parts.length;
      const clear=members.every(t=>t.a<=m.a&&t.b<=m.b);
      if(!m.center&&!m.hollow&&!m.surround&&!solo&&members.length>3)continue;
      const d=members.map(t=>squareDistance(center,point(t)));
      const occupied=d.includes(0);
      const station=m.regular?.some(t=>t.shape===actor.shape)??false;
      const traits={component:marks===1,surround:m.surround,hollow:m.hollow,
        rotation:!!m.center,composite:marks>1,sameColor:marked.length===1,sameForm:m.parts.every(t=>t.shape===actor.shape),
        simple:actor.rectangular,matchingSize:m.parts.every(t=>t.area===actor.area),fits:clear,interior:members.every(t=>t.margin>=t.scale),
        compact:actor.area*2>=actor.a*actor.b,alike:tokens.length===members.length+Number(marks===1),
        solo,many:members.length>2,unique:members.length===tokens.length,echo:actor.repeats>actor.copies,
        specific:actor.repeats===actor.copies,distinct:members.length<tokens.length/2,station,
        balanced:members.length===(m.related??1),centered:!!m.regular?.length,isolated:!!m.isolated,
        aligned:members.some(t=>point(t).some((v,i)=>v===center[i])),
        congruent:m.a===actor.a&&m.b===actor.b,small:actor.scale<=Math.max(m.a,m.b),
        movable:members.every(t=>!t.encloses.length),embedded:members.every(t=>t.container),
        separate:m.parts.every(t=>t.neighbors.size<=1),common:actor.copies>1};
      const mask=encode(traits,directions);
      const structured=!!m.center&&sets.some(t=>t.stock.includes(actor)&&t.marks.includes(m));
      const claim={m,center,structured,blocked:new Set([...repeated,...m.parts].filter(t=>t.kind===actor.kind).map(t=>t.signature)),members,actor,nearest:Math.min(...d),occupied,mask,traits};
      if(!occupied&&remaining(claim,s)===0)continue;
      sites.push(claim);
    }
  }
  if(!options.enclosures||!targets.some(m=>m.reflection))return sites;
  // Interpreting a patch as a marker must not erase the alternative
  // that it is an occupant. Avoid counting a duplicate as another vote.
  const identity=q=>[q.actor.i,q.center.join(),q.m.parts.map(t=>t.i).sort((a,b)=>a-b).join(),
    q.members.map(t=>t.i).join()].join('/');
  const merged=new Map(references(s).map(q=>[identity(q),q]));
  for(const q of sites){
    const k=identity(q),old=merged.get(k);
    if(!old||q.structured&&!old.structured||q.m.reflection&&!old.structured&&!old.m.center)merged.set(k,q);
  }
  return [...merged.values()];
}
export function preserves(m,n){
  return m.parts.every(t=>t.mask.every(([x,y])=>n.rows[t.y+y]?.[t.x+x]===t.color));
}
export function remaining(q,n){
  const {actor,center}=q;
  const x=(center[0]+1-actor.a)/2,y=(center[1]+1-actor.b)/2;
  if(q.m.hollow&&Number.isInteger(x)&&Number.isInteger(y)&&
     actor.mask.every(([i,j])=>n.rows[y+j]?.[x+i]===actor.color))return 0;
  let nearest=Infinity;
  for(const t of n.kinds.get(actor.kind)??[]){
    if(!t.margin||q.blocked.has(t.signature))continue;
    nearest=Math.min(nearest,squareDistance(point(t),center));
  }
  if(Number.isFinite(nearest))return nearest;
}
// Prefer an explanation which accounts for all occurrences of
// an identified kind of object. The roles of target and supply must not share
// an observation. Keep the looser hypotheses for ranking and revision.
export function assemblies(s,options={},ordered=implied(s,options)){
  const groups=by(ordered.filter(m=>m.material!=null),m=>m.material);
  const result=[];
  for(const [color,marks] of groups){
    const structural=new Set(marks.flatMap(t=>t.parts));
    const peers=(s.inks.get(color)??[]).filter(t=>!structural.has(t)&&t.bounded&&t.margin>0);
    for(const stock of by(peers,t=>t.shape).values()){
      const first=stock[0];
      const supported=m=>m.regular.some(t=>t.shape===first.shape);
      const coherent=marks.filter(m=>first.a<=m.a&&first.b<=m.b&&
        (supported(m)||!marks.some(q=>supported(q)&&q.parts.some(t=>m.parts.includes(t)))));
      if(!coherent.length||!options.partial&&coherent.length!==stock.length)continue;
      const atoms=new Set(coherent.flatMap(t=>t.parts));
      if(atoms.size!==structural.size||atoms.size!==coherent.reduce((n,t)=>n+t.parts.length,0))continue;
      const measured=coherent.every(supported);
      if(!measured&&coherent.some(t=>!t.isolated||t.regular.length||first.area<=t.parts[0].area))continue;
      result.push({marks:coherent,stock,color,measured,complete:stock.length===peers.length});
    }
  }
  if(options.enclosures&&ordered.some(t=>t.reflection)){
    const identity=g=>[g.color,g.stock.map(t=>t.i).join(),
      g.marks.map(t=>key(t.center)).sort().join(';')].join('/');
    const present=new Set(result.map(identity));
    for(const g of assemblies(s,{partial:options.partial}))if(!present.has(identity(g)))result.push(g);
  }
  return result;
}
export function checkReference(tree){return checkTree(tree,directions)}
export function propensity(q,tree,options={}){
  const guards=[];
  // The learned score ranks convergence relative to competing pairings.
  // The separate geometric argument can license a trial even in a domain
  // where the training games contain no analogous displacement.
  const learned=predict(tree,q.mask,guards,directions);
  const support=!options.noConsilience&&q.structured?.5:0;
  return {learned,guards,support,rank:learned+support};
}
// The opening image defines provisional goals. Keep *all* tied
// explanations and their rivals. Re-evaluate the physical witness after
// every change, including a restoration, without leaking a terminal frame.
export function intentions(scene,tree,options={}){
  const rows=references(scene,options).filter(q=>!q.occupied&&(!options.noRings||!q.m.center));
  const hypotheses=rows.map(q=>({q,...propensity(q,tree,options)}));
  const grouped=by(hypotheses,t=>t.q.actor.kind);
  const top=hypotheses.reduce((x,t)=>Math.max(x,t.rank),-Infinity);
  const selected=hypotheses.filter(t=>t.rank===top);
  const framing=hypotheses.filter(t=>t.support);
  const proof={count:rows.length,ties:selected.length,frames:framing.length,
    ...selected.length&&{best:top},...selected.length<=24&&{goals:selected.map(t=>({
      site:t.q.m.p,members:t.q.m.parts.map(u=>u.i),stock:t.q.members.map(u=>u.i),
      guards:t.guards,prior:t.learned,support:t.support
    }))}};
  return {grouped,selected,framing,proof};
}
export function bindGoals(map,graph){
  if(!map.proof.goals)return;
  for(const [i,t]of map.selected.entries()){
    const {q}=t;
    const target=graph.node('opening/goal/'+i,'site',{center:q.center,marks:q.m.p});
    for(const m of q.m.parts)graph.link(target,'member','o'+m.i);
    const available=graph.node('opening/supply/'+i,'station',{size:q.members.length});
    for(const actor of q.members)graph.link(available,'marker','o'+actor.i);
    graph.echo(graph.link(available,'stationTarget',target,'hypothesis'),
      [{relative:t.learned,reasons:t.guards,initial:q.nearest}]);
  }
}
// Only a measured displacement whose witness is still present can be
// revalued by a prior. Neither the prior nor the geometry is a command.
function related(scene,t,map){
  const list=map.grouped.get(t.motion.now.kind);
  if(!list)return;
  const found=list.filter(({q})=>key(q.m.p)===key(t.mark.p)&&preserves(q.m,scene)&&
    q.m.parts.length===t.mark.parts.length&&q.m.parts.every(u=>t.mark.parts.some(v=>v.signature===u.signature)));
  const best=Math.max(...found.map(a=>a.rank));
  const selected=found.filter(a=>a.rank===best);
  if(selected.length!==1)return;
  const {learned,guards,support}=selected[0];
  return {learned,guards,support};
}
