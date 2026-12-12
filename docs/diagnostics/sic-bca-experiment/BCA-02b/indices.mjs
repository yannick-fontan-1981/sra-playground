// Same geometric machinery as the public V6 observer. Diagonal adjacency keeps
// thin emblems together. Bounding boxes are witnesses, never object identities.
import {geometricComponents, projection} from '../../../../src/logos-engine/v6-native-observer.ts';
import {createHash} from 'node:crypto';

export const id = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const size = ([l,t,r,b]) => [r-l+1,b-t+1].join('x');
const inside = ([l,t,r,b],[x,y,u,v]) => l<x && t<y && u<r && v<b;
const apart = ([l,t,r,b],[x,y,u,v]) => r<x || u<l || b<y || v<t;
const contains = ([l,t,r,b],[x,y]) => l<=x && x<=r && t<=y && y<=b;
const centre = ([l,t,r,b]) => [Math.floor((l+r)/2),Math.floor((t+b)/2)];
const distinct = a => [...new Set(a)];
const pairs = a => a.every((x,i)=>a.slice(i+1).every(y=>apart(x.bbox,y.bbox)));
const group = (a,key) => [...Map.groupBy(a,key).values()].filter(g=>g.length>1 && pairs(g));

function closedSample(p,rows) {
  // A single patch with a complete rectangular surround and interior ink.
  if(p.rectangular) return false;
  const [l,t,r,b] = p.bbox;
  for(let x=l;x<=r;x++) if(rows[t][x]!==p.color || rows[b][x]!==p.color) return false;
  for(let y=t;y<=b;y++) if(rows[y][l]!==p.color || rows[y][r]!==p.color) return false;
  return true;
}

export function analyse(rows) {
  const parts=geometricComponents(rows,8);
  const [background]=[...parts].sort((a,b)=>b.area-a.area);
  const objects=parts.filter(p=>p!==background);
  for(const p of objects) {
    p.key=id([p.color,p.mask]);
    p.at=p.key+'@'+p.bbox;
    p.centre=centre(p.bbox);
    p.size=size(p.bbox);
  }
  const boxes=objects.filter(p=>objects.some(q=>inside(p.bbox,q.bbox) && q.area>1));
  const patches=boxes.filter(p=>closedSample(p,rows)).map(p=>({
    bbox:p.bbox, control:p.centre.join(','), format:[p.color,p.size].join('/'),
    value:id(projection(rows,p.bbox))
  }));
  return {rows,hash:id(rows),objects,boxes,patches};
}

function panels({boxes}) {
  const repeated=group(boxes,p=>p.size).flat();
  return group(repeated.filter(p=>!repeated.some(q=>inside(q.bbox,p.bbox))),p=>p.size);
}

function port(v,p) {
  const [l,t,r,b]=p.bbox;
  const rim=[Math.max(0,l-1),Math.max(0,t-1),Math.min(v.rows[0].length-1,r+1),Math.min(v.rows.length-1,b+1)];
  // A relief or shadow spanning the same centre can also receive the click.
  const support=v.objects.filter(q=>q!==p && q.centre[0]===p.centre[0] && q.centre[1]!==p.centre[1]
    && !apart(q.bbox,rim) && !inside(p.bbox,q.bbox) && q.bbox[0]<=l && q.bbox[2]>=r
    && q.bbox[2]-q.bbox[0]<=rim[2]-rim[0] && q.bbox[3]-q.bbox[1]<b-t);
  return {control:p.centre.join(','),hits:[p.bbox,...support.map(q=>q.bbox)],
    colors:new Set(projection(v.rows,rim).flat())};
}

export function bindings(v) {
  const groups=panels(v), candidates=[];
  for(const fields of groups) for(const buttons of groups) {
    if(fields===buttons || !pairs([...fields,...buttons])) continue;
    const ports=buttons.map(p=>port(v,p));
    const fieldsInk=fields.map(f=>new Set(projection(v.rows,f.bbox).flat()));
    const marks=fields.map((field,i)=>v.objects.filter(q=>
      inside(field.bbox,q.bbox) && !q.rectangular &&
      fieldsInk.every((ink,j)=>j===i || !ink.has(q.color)) &&
      ports.some(p=>p.colors.has(q.color))));
    if(!marks.every(g=>g.length===1)) continue;
    const subjects=marks.map(([q],i)=>({source:q.key,bbox:fields[i].bbox,emblem:q.bbox}));
    const links=ports.flatMap(({control,colors})=>marks.flatMap(([q])=>
      colors.has(q.color)?[{control,source:q.key}]:[]));
    if(ports.some(p=>!links.some(l=>l.control===p.control))) continue;
    candidates.push({subjects,ports:ports.map(({control,hits})=>({control,hits})),links});
  }
  // Do not select a convenient interpretation by dropping its competitor.
  return candidates.length===1 ? candidates[0] : null;
}

export function addressed(board,xy) {
  const hit=board.ports.filter(p=>p.hits.some(box=>contains(box,xy)));
  return board.links.filter(l=>hit.some(p=>l.control===p.control));
}

export function evidence(before,after,subjects) {
  const old=new Set(before.objects.map(p=>p.at));
  const fresh=after.objects.filter(q=>!old.has(q.at) && subjects.some(s=>s.source===q.key));
  const introduced=after.patches.filter(p=>!before.patches.some(q=>
    String(q.bbox)===String(p.bbox) && q.value===p.value));
  const pairs=fresh.flatMap(q=>introduced.filter(p=>apart(p.bbox,q.bbox) &&
    after.boxes.some(b=>inside(b.bbox,q.bbox) && inside(b.bbox,p.bbox)))
    .map(p=>({emblem:q.bbox,source:q.key,patch:p.bbox,format:p.format,value:p.value})));
  return {witnesses:fresh.map(q=>({source:q.key,emblem:q.bbox})),
    patches:introduced.length,pair:fresh.length===1 && pairs.length===1 ? pairs[0] : null};
}

export function request(v,subjects) {
  const banks=group(v.patches,p=>p.format);
  if(banks.length!==1) return null;
  const choices=banks[0];
  const requests=v.objects.filter(q=>subjects.some(s=>s.source===q.key) &&
    choices.every(p=>apart(p.bbox,q.bbox))).map(q=>q.key);
  return {choices,requests};
}
