// A possible array of addressable sites from public connected components.
// A shared appearance is a signal to investigate, never a declaration
// that a particular colour is a legal or useful destination.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {extent,point} from './landing-reader.mjs';

const gcd=(a,b)=>b===0?a:gcd(b,a%b);
const coordinate=t=>t.join(',');
const sorted=a=>a.slice().sort(([x,y],[u,v])=>y-v||x-u);
export function sameSites(a,b){
  if(a.length!==b.length)return false;
  const order=sorted(b);
  return sorted(a).every((p,i)=>coordinate(p)===coordinate(order[i]));
}
const inside=({bbox:[l,t,r,b]},[x,y])=>l<=x&&x<=r&&t<=y&&y<=b;
const scale=positions=>{
  const [x,y]=positions[0];
  return positions.reduce((k,[u,v])=>gcd(gcd(k,Math.abs(x-u)),Math.abs(y-v)),0);
};

export function fieldAt(parts,{x,y}){
  const hits=[];
  const groups=Map.groupBy(parts,extent);
  for(const [size,peers]of groups){
    if(peers.length<4||peers.length>256)continue;
    const clicked=peers.filter(p=>inside(p,[x,y]));
    if(clicked.length!==1)continue;
    const p=clicked[0];
    const positions=sorted(peers.map(point));
    const unit=scale(positions);
    const [width,height]=size.split('/').map(Number);
    if(!unit||unit<Math.max(width,height))continue;
    const marks=sorted(peers.filter(c=>c.color===p.color).map(point));
    if(marks.length*2>positions.length)continue;
    if(new Set(positions.map(coordinate)).size!==peers.length)continue;
    hits.push({size,ink:p.color,positions,marks,unit,at:point(p),area:width*height});
  }
  // A centered glyph can belong to a larger carrier. Keep the latter.
  hits.sort((a,b)=>b.area-a.area);
  if(!hits.length||hits[0].area===hits[1]?.area)return;
  return hits[0];
}
export function atContact(rows,action){
  if(action.action_ref==='ACTION6')return fieldAt(geometricComponents(rows),action.data);
}
export function signalAfter(rows,field){
  const peers=geometricComponents(rows).filter(p=>extent(p)===field.size);
  return {marks:sorted(peers.filter(t=>t.color===field.ink).map(point)),positions:sorted(peers.map(point))};
}
export function measurements(at,p,unit){
  const x=(p[0]-at[0])/unit,y=(p[1]-at[1])/unit;
  if(![x,y].every(Number.isInteger))throw Error('Incommensurate sites');
  const u=Math.abs(x),v=Math.abs(y);
  return {horizontal:x,vertical:y,width:u,height:v,sum:u+v,span:Math.max(u,v),
    minimum:Math.min(u,v),squared:x*x+y*y};
}
export function sample(field,after){
  if(!sameSites(field.positions,after.positions))return;
  const lit=new Set(after.marks.map(coordinate));
  const old=new Set(field.marks.map(coordinate));
  const changed=after.marks.some(p=>!old.has(coordinate(p)))&&field.marks.some(p=>!lit.has(coordinate(p)));
  return {changed,rows:field.positions.map(p=>({facts:measurements(field.at,p,field.unit),
    value:lit.has(coordinate(p))}))};
}

const accepts=(terms,facts)=>terms.every(([name,n])=>facts[name]===n);
export function inducePatterns(rows){
  const yes=rows.filter(t=>t.value),no=rows.filter(t=>!t.value);
  if(!rows.every(t=>typeof t.value==='boolean'))throw Error('Unmeasured site');
  if(yes.length<2||no.length<2)return [];
  // The relation must cover different offsets, not two repetitions of one observation.
  if(new Set(yes.map(t=>[t.facts.horizontal,t.facts.vertical].join())).size<2)return [];
  const constants=Object.entries(yes[0].facts).filter(([key,value])=>yes.every(t=>t.facts[key]===value));
  const rules=constants.map(t=>[t]).filter(q=>no.every(t=>!accepts(q,t.facts)));
  if(rules.length)return rules;
  for(const [i,a]of constants.entries())for(const b of constants.slice(i+1)){
    if(no.every(t=>!accepts([a,b],t.facts)))rules.push([a,b]);
  }
  return rules;
}

export function predictedSites(field,rules,at=field.at){
  if(!rules.length)return;
  const result=[];
  for(const p of field.positions){
    const facts=measurements(at,p,field.unit);
    const votes=new Set(rules.map(terms=>accepts(terms,facts)));
    if(votes.size!==1)return;
    if(votes.has(true))result.push(p);
  }
  return sorted(result);
}

export function changesAgainst(rules,rows){
  return rules.some(terms=>rows.some(t=>accepts(terms,t.facts)!==t.value));
}
