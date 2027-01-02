// Compare the variations in a family of glyphs *before* asking what
// they could refer to. The reference object (if any) is not an input.
import {at,key,by} from '../../factors/scene.mjs';
const sample=(s,[x,y])=>s.rows[y]?.[x];
const along=(axis,v)=>axis?[0,v]:[v,0];
const eq=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);

function* families(scene,parts,axis,g){
  let row=parts.toSorted((a,b)=>a.p[axis]-b.p[axis]);
  const {a,b}=row[0];
  if(a%2!==1||b%2!==1||Math.min(a,b)<3||
    new Set(row.map(t=>t.color)).size!==row.length)return;
  const {mask,area}=row[0];
  if(area*2<=a*b||area===a*b||!g.spend('inspected',a*b*2))return;
  const here=new Set(mask.map(key));
  const holes=[];
  for(let x=0;x<a;x++)for(let y=0;y<b;y++)if(!here.has(key([x,y])))
    holes.push([x-(a>>1),y-(b>>1)]);
  if(!holes.length||holes.some(v=>!v[0]&&!v[1])||!g.spend('links',holes.length*row.length*3))return;
  let patterns=row.map(t=>holes.map(v=>sample(scene,at(t.p,v))));
  row=row.filter((_,i)=>new Set(patterns[i]).size===2);
  patterns=patterns.filter(w=>new Set(w).size===2);
  if(row.length<2)return;
  const pitch=row[1].p[axis]-row[0].p[axis];
  if(pitch<(axis?b:a)||row.some((t,i)=>t.p[axis]!==row[0].p[axis]+i*pitch))return;
  if(!g.spend('comparisons',holes.length*holes.length))return;
  const background=patterns[0].find(val=>patterns[0].filter(w=>w===val).length>patterns[0].length/2);
  if(background==null)return;
  const special=patterns.map(w=>w.filter(c=>c!==background));
  const accent=special[0][0];
  if(accent==null||special.some(w=>w.length!==1||w[0]!==accent))return;
  const cards=row.map((t,i)=>({color:t.color,at:t.p,offset:holes[patterns[i].indexOf(accent)]}));
  if(new Set(cards.map(t=>key(t.offset))).size!==cards.length)return;
  // A related mark may use the same support but lack an isolated
  // difference. Keep its internal pattern as data, without an effect.
  const extras=[];
  for(const dir of [-1,1]){
    const end=dir<0?row[0]:row.at(-1);
    for(let d=1;;d++){
      const p=at(end.p,along(axis,d*pitch*dir));
      const c=sample(scene,p);
      if(c==null)break;
      if(!g.spend('links',a*b))return;
      if(c===accent||c===background||!holes.every(v=>sample(scene,at(p,v))===accent))continue;
      const inks=mask.map(([x,y])=>sample(scene,at(p,[x-(a>>1),y-(b>>1)])));
      if(inks.some(v=>v==null)||inks.filter(v=>v===c).length*2<=a*b)continue;
      extras.push({color:c,at:p,form:row[0].shape+':'+inks.map(v=>Number(c===v)).join('')});
    }
  }
  if(new Set([...cards,...extras].map(t=>t.color)).size!==cards.length+extras.length)return;
  yield {cards,extras,accent,background,pitch,axis,across:1-axis,height:axis?a:b,width:axis?b:a,
    contact:along(axis,1),base:row[0].p};
}

export function* variants(scene,g){
  if(!g.spend('inspected',scene.objects.length*2+1))return;
  for(const units of scene.shapes.values()){
    if(units.length<2||units[0].rectangular)continue;
    for(const axis of [0,1])for(const line of by(units,t=>t.p[1-axis]).values()){
      if(line.length<2||line.length>8)continue;
      yield* families(scene,line,axis,g);
    }
  }
}

// Test a homothety between independent spaces. Differences in colour
// are not directions. Require a single scale and a bijection of rays.
export function align(family,board,g){
  const {cards,across,base}=family;
  const dirs=board.basis.flatMap(v=>[v,v.map(x=>-x||0)]);
  if(cards.length!==dirs.length||!g.spend('comparisons',dirs.length**2+board.sites.length))return;
  const side=Math.sign(base[across]-board.sites[0].p[across]);
  if(!side||!board.sites.every(t=>side*(base[across]-t.p[across])>0))return;
  const signed=[];
  let scale;
  for(const card of cards){
    const {offset}=card;
    const d=offset[0]?0:1;
    const move=dirs.find(v=>v[d]/offset[d]>0&&eq(v,offset.map(x=>x*v[d]/offset[d])));
    if(!move||scale&&move[d]/offset[d]!==scale)return;
    scale=move[d]/offset[d];
    signed.push({...card,move});
  }
  return {...family,cards:signed,scale,out:along(across,side)};
}
