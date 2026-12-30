// Ground a possible relation between an intervention and the ability
// to move. Geometry suggests a question. A public displacement calibrates
// the carrier and the unit. Only measured changes can create permissions.
import {at,by,contains,displacements,encloses,key,move,taxicab,unit} from './scene.mjs';
import {asCompletion} from './completion-binding.mjs';
import {investigate,permissions} from './precondition-search.mjs';

const aligned=(u,v,n)=>!(Math.abs(u.x-v.x)%n||Math.abs(u.y-v.y)%n);
const area=t=>t.a*t.b;
const peers=(s,t)=>s.shapes.get(t.shape).filter(u=>u!==t&&u.copies===1&&t.color!==u.color);

// A distinguished actor and a possible counterpart can exchange their
// roles until an actual displacement distinguishes the two. A control
// mark may be smaller than its effect and may occur on any side.
export function instruments(s,actor,goal){
  const groups=[];
  for(const field of s.all){
    if(field.bounded||!encloses(field.bbox,actor)||!encloses(field.bbox,goal))continue;
    for(const shape of s.shapes.values()){
      const signatures=[];
      for(const t of shape){
        if(contains(field.bbox,t.point)||t.copies!==1||t.count===1||t.color===field.color)continue;
        const related=s.inks.get(t.color).filter(v=>v.bounded&&encloses(field.bbox,v)&&v!==actor&&v!==goal);
        if(!related.length)continue;
        signatures.push({subject:t,related,role:key(t.point)});
      }
      if(!signatures.length)continue;
      const hues=new Set(signatures.map(a=>a.subject.color));
      // Several matching channels supply independent evidence. With one
      // channel require a set of repeated effects and an isolated input.
      if(hues.size===1&&!(signatures[0].related.length>1&&signatures[0].subject.neighbors.size===1))continue;
      const mass=signatures.reduce((a,u)=>a+u.related.reduce((m,t)=>m+t.area,0),0);
      groups.push({field,signatures,mass,channels:hues.size});
    }
  }
  groups.sort((a,b)=>b.channels-a.channels||b.mass-a.mass||area(a.field)-area(b.field));
  return groups[0];
}
export function identifyReceiver(s,n,command){
  if(!move(command.d)||!s.shapes||!n.shapes)return;
  const cases=[];
  for(const {old,now,d} of displacements(s,n).pairs){
    const stride=taxicab(old.p,now.p),axis=unit[command.d];
    if(!stride||d[0]!==stride*axis[0]||d[1]!==stride*axis[1]||
       old.copies!==1||now.copies!==1||old.scale>stride)continue;
    for(const mark of peers(s,old)){
      if(!aligned(old,mark,stride))continue;
      const goal=n.label(mark.point);
      if(!goal||goal.signature!==mark.signature)continue;
      const groups=instruments(n,now,goal);
      if(!groups||!encloses(groups.field.bbox,old))continue;
      // A single translation does not determine the status of every
      // other cell. The released footprint is an initial positive example.
      const vacated=old.mask.map(([x,y])=>n.rows[old.y+y][old.x+x]);
      if(vacated.includes(groups.field.color))continue;
      cases.push({actor:now,goal,stride,...groups,departure:old.p,example:vacated});
    }
  }
  cases.sort((a,b)=>b.channels-a.channels||b.mass-a.mass);
  if(cases.length&&(!cases[1]||cases[0].channels>cases[1].channels||cases[0].mass>cases[1].mass))return cases[0];
}

// The model for admissible sites must explain its own calibration pair.
// A failure here limits the right to *replace* a decision. It does not
// prove that the departed site is in fact inaccessible.
export function explainsDeparture(binding,field){
  const origin=field.items.get(key(binding.departure));
  return !!origin&&origin.id!==field.start&&origin.open;
}

export function allowedPlacement(field,object,x=object.x,y=object.y){
  const [l,t,r,b]=field.bbox;
  if(x>=l&&y>=t&&x+object.a-1<=r&&y+object.b-1<=b)return true;
  return !!field.extra&&object.mask.every(([i,j])=>contains(field.bbox,[x+i,y+j])||field.extra.has(key([x+i,y+j])));
}

export function refresh(s,binding){
  const actor=s.kinds.get(binding.actor.kind),goal=s.label(binding.goal.point);
  if(actor?.length!==1||goal?.signature!==binding.goal.signature||
     !aligned(actor[0],binding.actor,binding.stride)||!allowedPlacement(binding.field,actor[0]))return;
  const signatures=[];
  for(const {subject,role} of binding.signatures){
    const t=s.label(subject.point);
    if(!t?.bounded||t.color!==subject.color||t.shape!==subject.shape||key(t.point)!==role)return;
    signatures.push({subject:t,role});
  }
  return {...binding,actor:actor[0],goal,signatures};
}

export function places(s,binding){
  const {field,actor,goal,stride}=binding;
  const [x0,y0,x1,y1]=field.span??field.bbox;
  const offset=[actor.p[0]-actor.x,actor.p[1]-actor.y];
  const start=key(actor.p),target=key(goal.p);
  const items=new Map();
  for(let y=y0+(actor.y-y0)%stride;y+actor.b-1<=y1;y+=stride){
    for(let x=x0+(actor.x-x0)%stride;x+actor.a-1<=x1;x+=stride){
      if(field.extra&&!allowedPlacement(field,actor,x,y))continue;
      const p=[x+offset[0],y+offset[1]],id=key(p);
      const samples=actor.mask.map(([dx,dy])=>s.rows[y+dy][x+dx]);
      const empty=samples.every(v=>v===field.color);
      const supported=samples.every(v=>v===samples[0])&&!empty;
      items.set(id,{id,p,samples,open:id===start||id===target||supported,empty});
    }
  }
  return {items,start,target,stride};
}

// Discard local appearance changes and global clocks outside the role's
// domain. A changed site must be aligned with a measured actor movement.
// The proposed involution remains defeasible until the next intervention.
export function consequence(before,after){
  const changes=[];
  if(before.start!==after.start||before.target!==after.target)return;
  for(const [id,was]of before.items){
    const now=after.items.get(id);
    if(!now)return;
    if(was.open!==now.open)changes.push(id);
  }
  return changes;
}

export function problemOf(field,menu,links,blocked){
  const {items,start,target,stride}=field,conditions=new Set();
  const inputs=[];
  for(const [input,effects] of links){
    effects.forEach(x=>conditions.add(x));
    inputs.push({input,flip:effects});
  }
  const sites=[],facts=[],transitions=[];
  for(const {id,open}of items.values()){
    if(conditions.has(id)){
      sites.push({id,need:[id]});if(open)facts.push(id);
    }else if(open)sites.push({id});
  }
  const admitted=new Set(sites.map(s=>s.id));
  if(!admitted.has(start)||!admitted.has(target))return;
  const directions=menu.filter(move);
  for(const {id:from} of sites)for(const input of directions){
    const to=key(at(items.get(from).p,unit[input],stride));
    if(!admitted.has(to)||blocked.has(from+'/'+to))continue;
    transitions.push({from,to,input});
  }
  return {sites,start,goal:{at:target},facts,transitions,inputs,
    coherences:['C05','C08','C09','C11','C14','C21','C26','C28']};
}

export function reach(field,menu,links,blocked,horizon,limit=4096){
  const problem=problemOf(field,menu,links,blocked);
  if(!problem)return {status:'empty',expanded:0};
  if(field.reuse)return asCompletion(problem,{limit,horizon});
  return investigate(permissions(problem),{limit,horizon});
}

export function priority(field,control){
  const a=field.items.get(field.start),b=field.items.get(field.target);
  let closest=Infinity,closed=0,hits=0;
  for(const t of field.items.values())if(t.samples.includes(control.subject.color)){
    ++hits;if(!t.open)closed++;
    closest=Math.min(closest,taxicab(a.p,t.p)+taxicab(t.p,b.p));
  }
  return !hits?0:(1+closed/hits)/(1+closest/field.stride);
}
