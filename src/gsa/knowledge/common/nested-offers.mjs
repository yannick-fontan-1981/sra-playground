// Repeated containers with parallel fields. Each field carries a
// collection of signs. Match their alphabet to a distinct collection
// of hollow signs. The grounding is a hypothesis until a receipt.
import {by} from '../../factors/scene.mjs';

const uniform=(a,f)=>new Set(a.map(f)).size===1;
const hue=o=>o.color;
const hollow=t=>!t.rectangular&&t.encloses.length===1&&
  t.encloses[0].rectangular&&t.encloses[0].outer;
function offer(box,g){
  const inside=box.encloses;
  if(!g.spend('inspected',inside.length*3+1))return;
  if(!g.spend('inspected',inside.reduce((n,t)=>n+t.encloses.length,0)))return;
  const pockets=inside.filter(t=>t.encloses.length&&
    t.encloses.every(v=>v.rectangular&&v.outer));
  if(pockets.length<2||pockets.length>8||
    !uniform(pockets,t=>[t.color,t.a,t.b].join('/')))return;
  const axis=[0,1].find(d=>uniform(pockets,t=>t.p[1-d]));
  if(axis===undefined)return;
  const lines=pockets.toSorted((a,b)=>a.p[axis]-b.p[axis]);
  const parts=lines.map(t=>t.encloses);
  const all=parts.flat();
  if(!g.spend('links',all.length*3+pockets.length*4)||!uniform(all,t=>t.shape))return;
  const first=lines[0].p,last=lines.at(-1).p;
  const at=first.map((x,d)=>Math.floor((x+last[d])/2));
  return {at,key:[box.color,axis,pockets.length,lines[0].a,lines[0].b,
    lines[0].color,all[0].shape].join('/'),
    parts:parts.map(a=>a.map(hue)),points:all.map(t=>({at:t.p,sign:t.color}))};
}
function relate(offers,rings,g){
  if(offers.length<2||offers.length>24||
    !g.spend('links',rings.length*4+offers.reduce((s,o)=>s+o.points.length,0)))return;
  const vocabulary=new Set(offers.flatMap(o=>o.parts.flat()));
  if(vocabulary.size<2||vocabulary.size>24)return;
  const actual=rings.filter(t=>vocabulary.has(hue(t)));
  if(actual.length!==vocabulary.size||new Set(actual.map(hue)).size!==actual.length||
    !uniform(actual,t=>t.shape)||!uniform(actual,t=>t.encloses[0].color))return;
  const vacancies=actual.map(t=>({at:t.p,sign:hue(t),base:t.encloses[0].color}));
  const counters=[];
  // A second repeated collection with the same filled centres
  // can signal remaining interventions. It must not be in the
  // vocabulary being supplied or simply repeat the empty surface.
  for(const same of by(rings,t=>t.kind).values()){
    if(same.length<2||same.length>offers.length||vocabulary.has(same[0].color))continue;
    const inners=same.map(t=>t.encloses[0]);
    if(!uniform(inners,hue)||vocabulary.has(inners[0].color)||
      inners[0].color===vacancies[0].base)continue;
    if(![0,1].some(d=>uniform(inners,t=>t.p[d])))continue;
    counters.push(inners.map(t=>({at:t.p,sign:t.color})));
  }
  if(counters.length>1)return;
  return {vacancies,offers,units:counters[0]??[]};
}
export function readOffers(scene,menu,g){
  if(!menu.includes(6)||!g.spend('inspected',scene.objects.length*4))return;
  const pockets=[],rings=[];
  for(const box of scene.objects){
    if(hollow(box))rings.push(box);
    if(box.encloses.length<2)continue;
    const o=offer(box,g);
    if(o)pockets.push(o);
    if(g.stats.cuts.length)return;
  }
  let interpretation;
  for(const group of by(pockets,t=>t.key).values()){
    const found=relate(group,rings,g);
    if(g.stats.cuts.length)return;
    if(!found)continue;
    if(interpretation)return;
    interpretation=found;
  }
  return interpretation;
}

export function readOutcome(scene,{vacancies,offers,units},g){
  const value=({at:[x,y]})=>scene.rows[y]?.[x];
  const shown=t=>value(t)===t.sign;
  if(!g.spend('inspected',vacancies.length*2+units.length+
    offers.reduce((n,t)=>n+t.points.length*2+1,0)))return;
  if(vacancies.some(t=>!shown(t)&&value(t)!==t.base))return;
  const state=vacancies.reduce((s,t,i)=>shown(t)?s|(1<<i):s,0);
  const active=[];
  for(const [i,o]of offers.entries()){
    const kept=o.points.filter(shown).length;
    if(kept===o.points.length)active.push(i);
    else if(kept!==0)return;
  }
  const left=units.length?units.filter(shown).length:active.length;
  return {state,active,left};
}
