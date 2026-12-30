// A new participant in a command can supply a precondition for a
// different family. Translate a co-moving footprint through possible
// states of its carrier, and expose the support of each state as a
// permission. The subject moving the carrier may itself use the support.
import {at,key,by,contains} from './scene.mjs';
import {problemOf} from './intervention-field.mjs';
import {markedPlaces} from './instrument-discovery.mjs';
import {conditioned} from './observed-channels.mjs';
import {alternativesOf,means} from './role-substitution.mjs';
import {describe,examine} from './conditional-means.mjs';

export function carrierPositions(scene,binding,lesson,limit=128){
  const {body,partner,sites,suggested}=lesson;
  const directions=new Map(lesson.moves);
  if(suggested)directions.set(suggested.input,suggested.predicted);
  const seen=[...sites.values()];
  const cues=seen.map(p=>scene.label(p)).filter(t=>t&&t.color!==body.color&&t.color!==partner.color&&t.color!==binding.field.color);
  const votes=[...by(cues,t=>t.color)].sort((a,b)=>b[1].length-a[1].length);
  const surface=votes[0]&&votes[0][1].length>(votes[1]?.[1].length??0)?votes[0][0]:undefined;
  const positions=seen.slice(),lookup=new Map(positions.map((p,i)=>[key(p),i]));
  const moves=[];
  for(const [from,p]of positions.entries()){
    for(const [input,d]of directions){
      const q=at(p,d),k=key(q);
      if(!lookup.has(k)){
        if(surface==null||!contains(binding.field.bbox,q)||scene.label(q)?.color!==surface)continue;
        if(positions.length>=limit)return;
        lookup.set(k,positions.length);positions.push(q);
      }
      moves.push({input,from,to:lookup.get(k)});
    }
  }
  const index=lookup.get(key(body.p));
  if(index==null||!moves.length)return;
  return {positions,moves,index,surface};
}

export function projectedSupport(field,actor,lesson,chart){
  const {partner,body}=lesson;
  const footprint=new Set(partner.mask.map(key));
  const coverage=[],covered=new Set();
  const offset=[actor.x-actor.p[0],actor.y-actor.p[1]];
  for(const [x,y]of chart.positions){
    const px=partner.x+x-body.p[0],py=partner.y+y-body.p[1],include=new Set();
    for(const t of field.items.values()){
      const u=t.p[0]+offset[0]-px,v=t.p[1]+offset[1]-py;
      if(u<0||v<0||u+actor.a>partner.a||v+actor.b>partner.b)continue;
      if(actor.mask.every(([dx,dy])=>footprint.has(key([u+dx,v+dy])))){
        include.add(t.id);covered.add(t.id);
      }
    }
    coverage.push(include);
  }
  if(!covered.size)return;
  const ids=[...covered];
  return {...chart,ids,coverage,states:coverage.map(places=>ids.map(k=>places.has(k)))};
}

export function reachUsingParticipant({field,binding,chart,menu,blocked,links,dormant,visited,remaining,limit=32768,
  suppress=false,forbidden=new Set(),excludePartner=false}){
  const items=new Map(field.items);
  const mixed=markedPlaces(field,binding.field.color,new Set()).filter(t=>!chart.excluded.some(k=>t.inks.includes(k)));
  const values=mixed.map(t=>describe(items.get(t.id)));
  const {out,cut}=alternativesOf({values,instruments:dormant});
  if(cut)return {cut:true};
  const projected=new Set(chart.ids);
  const interests=mixed.filter(t=>!visited.has(t.id)&&!out.some(r=>r.to===t.id||r.from===t.id));
  const known=new Set([...links.values()].flat());
  const questions=new Set(values.map(t=>t.id));
  for(const [id,t]of items){
    const substrate=t.samples.every(v=>v===chart.surface);
    const open=id===field.start||id===field.target||projected.has(id)||questions.has(id)||t.open&&!substrate;
    items.set(id,{...t,open});
  }
  const initial=problemOf({...field,items},menu,links,blocked);
  if(!initial)return {unbound:true};
  const track={...chart,index:chart.index,moves:chart.moves.filter(t=>
    !forbidden.has(t.from+'@'+t.input))};
  if(excludePartner)track.moves=[];
  const p=conditioned(initial,[track],v=>v);
  if(!p)return {conflict:true};
  const solve=examine(p);
  let expanded=0,simulations=0;
  const goals=[{at:field.target},...interests.map(t=>({at:t.id,reserve:1}))];
  if(!interests.length)goals.push(...mixed.filter(t=>!visited.has(t.id)).map(t=>({at:t.id,reserve:1})));
  for(const goal of goals){
    const horizon=remaining-(goal.reserve??0);
    if(goal.at===field.start||horizon<1||known.has(goal.at))continue;
    if(expanded>=limit)return {expanded,simulations,cut:true};
    const direct=solve([],goal.at,horizon,limit-expanded);
    simulations++;expanded+=direct.expanded;
    if(direct.steps?.length)return {best:{goal,...direct},expanded,simulations};
    if(expanded>=limit||suppress||!out.length)continue;
    const test=means({start:field.start,edges:p.transitions,goals:[goal],proposals:out,
      remaining,limit:limit-expanded,solve:(rules,at,left,effort)=>rules.length?
        solve(rules,at,left,effort):{...direct,expanded:0}});
    simulations+=Math.max(0,test.simulations-1);expanded+=test.expanded;
    if(test.best)return {best:test.best,expanded,simulations};
  }
  return {expanded,simulations,cut:expanded>=limit};
}
