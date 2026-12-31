// A sign can carry a state even when the spatial occupancy is unchanged.
// Return rival descriptions, rather than treating a filled outline as
// either an achieved destination or a control by definition.
import {enclose,alignPopulation} from './relational-binding.mjs';
import {scan} from '../../factors/scene.mjs';

const compare=(a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0];
const inside=(f,t)=>f.x<t.x&&f.r>t.r&&f.y<t.y&&f.s>t.s;
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);

export function readAttributes(frame,q,cost,intervention,past,settings={}){
  const scene=scan(frame);
  const exterior=scene.all.filter(t=>!t.bounded).sort((a,b)=>b.area-a.area);
  if(!exterior.length||exterior[1]?.area===exterior[0].area)return {lack:'unfixed-ground'};
  const signs=scene.objects.filter(t=>t.color!==exterior[0].color);
  if(signs.length>64||!signs.length||signs.length>cost.checks)return {lack:'unresolved-population'};
  cost.checks-=signs.length;
  const elastic=intervention?.segments;
  const repairs=[],memo=new Map();
  const markers=[],cells=signs.filter(t=>t.rectangular);
  for(const f of signs){
    if(f.rectangular||f.a<3||f.b<3||f.mask.length>512)continue;
    if(markers.length>=10||q.cost.branches>=18)return {lack:'segmentation-limit'};
    const supplied=elastic?.some(p=>same(f.p,p));
    if(supplied){markers.push(f);continue}
    const shared=settings.reconstruct||settings.align;
    let item=shared&&memo.get(f.shape);
    if(!item){
      const holes=q.ask('appearance.holes',
        {'appearance.stroke':f.mask},'region-of-possible-correspondence').value;
      const closed=holes?.length===1;
      const addition=!closed&&settings.reconstruct?enclose(f,q,cost):undefined;
      item={closed,addition};
      if(shared)memo.set(f.shape,item);
    }
    if(item.closed||item.addition){
      markers.push(f);
      if(item.addition)repairs.push({frame:f.p,added:item.addition.map(([x,y])=>[x+f.x,y+f.y])});
    }
  }
  if(!markers.length)return {lack:'no-contrast-region'};
  const groups=Object.values(Object.groupBy(markers,f=>f.shape))
    .filter(m=>m.length>1).sort((a,b)=>b[0].scale-a[0].scale||b.length-a.length);
  if(!groups.length||groups[0].length>8)return {lack:'no-repeated-region'};
  // The scale prior is contestable. A different order of appearance
  // cannot by itself turn an unpaired item into a successful match.
  const main=groups[0].sort(compare);
  const pairs=new Set(),contents=[],pivots=[];
  let inferred;
  if(settings.align&&!intervention?.links){
    if(main.length*cells.length>cost.checks)return {lack:'binding-limit'};
    cost.checks-=main.length*cells.length;
    if(main.some(f=>cells.filter(t=>inside(f,t)).length!==1)){
      inferred=alignPopulation(main,cells,q,cost);
      if(inferred?.lack)return inferred;
    }
  }
  function resolve(f,auxiliary){
    if(cells.length>cost.checks)return;
    cost.checks-=cells.length;
    const p=!auxiliary&&(inferred?.links??intervention?.links)?.find(([a])=>same(a,f.p))?.[1];
    let options=cells.filter(t=>p?same(t.p,p):inside(f,t));
    if(!auxiliary&&intervention?.method==='nearest-interior'&&!options.length){
      const ranked=cells.filter(t=>!pairs.has(t.i)).map(t=>({t,d:near(t.p,f.p)})).sort((a,b)=>a.d-b.d);
      if(ranked.length&&ranked[0].d!==ranked[1]?.d)options=[ranked[0].t];
    }
    if(options.length!==1||pairs.has(options[0].i))return;
    pairs.add(options[0].i);
    return options[0];
  }
  for(const f of main){
    const u=resolve(f,false);
    if(!u)return {lack:'unbound-reference',markers:main.map(t=>t.p)};
    contents.push(u.color);
    pivots.push({at:u.point,frame:f.p,extent:u.bbox,reference:f.color});
  }
  const examples=[];
  for(const section of groups.slice(1)){
    if(section[0].scale>=main[0].scale)continue;
    const regular=section.map(f=>[resolve(f,true)?.color,f.color]);
    if(regular.every(([c])=>c!==undefined))examples.push(...regular);
  }
  const targets=pivots.map(p=>p.reference);
  const alphabet=[...new Set([...contents,...targets,...examples.flat()])].sort((a,b)=>a-b);
  if(past&&sameBinding(past,{pivots})&&alphabet.every(t=>past.alphabet.includes(t)))
    alphabet.splice(0,alphabet.length,...past.alphabet);
  if(alphabet.length<2||alphabet.length>3)return {lack:'unknown-alphabet'};
  const agreement=[...new Set(examples.map(([c,t])=>c===t?'same':'other'))];
  const illustration=agreement.length===1?agreement[0]:undefined;
  const residual=signs.length-markers.length-pairs.size;
  return {pivots,targets,contents,alphabet,examples,illustration,residual,
    ...(repairs.length&&{repairs}),...(inferred&&{inferred})};
}

export function sameBinding(past,reading){
  return reading.pivots?.length===past.pivots.length&&reading.pivots.every(({at,frame,reference},i)=>
    near(at,past.pivots[i].at)===0&&near(frame,past.pivots[i].frame)===0&&reference===past.pivots[i].reference);
}
