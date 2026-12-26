import {substance} from './layers.mjs';
// A key shows roles from a different viewpoint than the scene. A transient
// highlight must return to its initial value. Neither a moving marker nor
// a changed final board is evidence of a highlighted swatch by itself.
export function fleeting(box,before,after,film){
  if(!film?.length||film.length<2)return;
  const {l,r,u,b}=box;
  const area=new Map(),events=new Map();
  for(let y=u;y<=b;y++)for(let x=l;x<=r;x++){
    const c=before[y]?.[x];
    if(c==null||c!==after[y]?.[x])continue;
    area.set(c,1+(area.get(c)??0));
    for(let i=0;i+1<film.length;i++){
      const ink=film[i]?.[y]?.[x];
      if(ink==null||ink===c)continue;
      const t=events.get(c)??{color:c,ink,count:0,first:i};
      if(ink!==t.ink)return;
      t.count++;t.first=Math.min(i,t.first);
      events.set(c,t);break;
    }
  }
  const strong=[...events.values()].filter(t=>t.count>=2&&2*t.count>=area.get(t.color));
  if(strong.length!==1)return;
  const [v]=strong;
  return {...v,size:area.get(v.color)};
}
export function meaning(card,hue){
  if(card.walk.includes(hue))return 'support';
  if(card.walls.includes(hue))return 'barrier';
  if(hue===card.b)return 'load';
  if(hue===card.a)return 'actor';
}
// A key can signal the outcome of an interaction rather than the
// material directly in front of the actor. A resisted push may name
// the obstruction beyond its load. A pull engages the opposite side.
export function responseRole(r,seen,advanced,beyond){
  if(advanced)return seen;
  if(seen==='load'){
    if(r.push===false)return seen;
    if(r.push&&meaning(r,beyond)==='load')return 'load';
  }
  if(r.walls.length)return 'barrier';
  return seen;
}
// Project the role of a surface for the actor about to make contact.
// The same visible material may be a wall for someone else.
export function encounter(g,s,d,next){
  if(!(d>=1&&d<=4))return;
  const actor=s.turn,r=g.roles[actor],from=s.p[actor],at=g.step[d][from];
  if(at<0)return;
  const other=s.p.indexOf(at);
  const visible=next&&next.v!==s.v?r.b:
    s.layer?.[at]??(other>=0?g.roles[other].a:substance(g,s,at));
  const expected=meaning(r,visible);
  // A stopped push can transfer the contact one place farther.
  // A second load there should light the load swatch, not the wall.
  const advanced=!!next&&next.p[actor]!==from;
  const j=g.step[d][at];
  const beyond=!advanced&&j>=0?s.layer?.[j]??substance(g,s,j):undefined;
  const response=responseRole(r,expected,advanced,beyond);
  return {actor,at,visible,expected,...beyond!=null&&expected==='load'&&{beyond},...response!==expected&&{response}};
}

export function indication(g,s,forecast,before,after,film){
  if(!forecast||!film?.length)return;
  const {actor,at,expected,visible}=forecast;
  if(actor!==s.turn)return;
  const r=g.roles[actor],sample=fleeting(r.box,before,after,film);
  if(!sample||sample.ink!==g.k.mark)return;
  // Collect concurrent changes as ambiguous rather than associating
  // an unrelated screen pulse with the current actor.
  if(g.roles.some(v=>v!==r&&fleeting(v.box,before,after,film)))return;
  const role=meaning(r,sample.color);
  if(!role)return;
  return {actor,at,expected,visible,role,signal:sample.color,agrees:sample.color===visible,
    compatible:expected===role,...forecast.response&&{explained:forecast.response===role},first:sample.first};
}

// A rejected approach to an opaque destination only teaches that
// this actor cannot stand on this substrate. Do not assign a global
// colour to the hidden material, or confuse a refused shove with a wall.
export function learnObstruction(g,s,observation){
  if(!observation||observation.role!=='barrier'||observation.expected!=='support')return false;
  const {actor,at}=observation;
  if(actor!==s.turn||s.p.includes(at)||s.layer?.[at]!=null||g.homes[at]==null||g.conditions[at])return false;
  const r=g.roles[actor];
  if(!r.walk.includes(s.v[at]))return false;
  r.obstructions??=new Map();
  if(r.obstructions.has(at))return false;
  r.obstructions.set(at,{material:s.v[at],signal:observation.signal});
  return true;
}
