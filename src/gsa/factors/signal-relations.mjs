// Associate a printed pigment with repeated appearances elsewhere.
// A centre may have several surrounding sets of marks. A ring may
// also enclose a pigment which recurs as a separate, filled shape.
import {by,key} from './scene.mjs';
import {bordered} from './notation.mjs';
import {screen} from './paired-bodies.mjs';

function* corners(terms){
  for(const group of by(terms.filter(t=>t.rectangular),t=>t.kind).values()){
    if(group.length<4||group.length>80)continue;
    const lookup=new Map(group.map(t=>[key([t.x,t.y]),t]));
    for(const u of group)for(const v of group){
      if(u.r>=v.x||u.s>=v.y)continue;
      if(!lookup.has(key([u.x,v.y]))||!lookup.has(key([v.x,u.y])))continue;
      yield {color:u.color,center:[(u.x+v.r)/2,(u.y+v.s)/2],
        a:v.r-u.x+1,b:v.s-u.y+1,box:[u.x,u.y,v.r,v.s]};
    }
  }
}
export function correspondences(s,regions,letters){
  const items=s.objects.filter(t=>!screen(t,regions));
  const locations=[],links=[];
  const marks=[...corners(items)];
  for(const rings of by(marks,t=>key(t.center)).values()){
    rings.sort((a,b)=>a.a*a.b-b.a*b.b);
    const first=rings[0];
    if(!letters.has(first.color))continue;
    const dot=s.label(first.center.map(Math.floor));
    const label=dot?.rectangular&&dot.a<first.a&&dot.b<first.b&&letters.has(dot.color)?dot.color:null;
    locations.push({...first,label,layers:rings.map(t=>t.color),active:rings.length>1});
  }
  for(const t of items){
    if(t.rectangular||!letters.has(t.color)||!bordered(s.rows,t.bbox,t.color))continue;
    const middle=s.label(t.p);
    if(!middle?.rectangular||middle.area+t.area!==t.a*t.b)continue;
    const remote=items.filter(u=>u!==middle&&u.color===middle.color&&u.rectangular);
    if(remote.length)links.push({key:t.color,tag:middle.color,at:t.bbox,remote:remote.map(u=>u.bbox)});
  }
  return {locations,links};
}
