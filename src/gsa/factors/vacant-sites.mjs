// Look for a piece of traversable material in negative space. Any
// closed shape, anywhere in the patch, may delimit a vacant position.
// This reader has no access to the outline classifier or its memory.
import {unit,by} from './scene.mjs';

export function cavities(lines){
  const w=lines[0].length,h=lines.length,seen=new Uint8Array(w*h);
  const result=[];
  for(let j=0;j<seen.length;j++){
    if(seen[j])continue;
    const q=[j],fill=lines[Math.floor(j/w)][j%w],neighbours=new Map();
    let open=false,length=0;
    seen[j]=1;
    for(let i=0;i<q.length;i++){
      const p=q[i],x=p%w,y=Math.floor(p/w);
      for(let d=1;d<unit.length;d++){
        const [dx,dy]=unit[d],u=x+dx,v=y+dy;
        if(v<0||v>=h||u<0||u>=w){open=true;continue}
        const z=lines[v][u];
        if(z===fill){
          const id=v*w+u;
          if(!seen[id]){seen[id]=1;q.push(id)}
        }else{
          neighbours.set(z,1+(neighbours.get(z)??0));length++;
        }
      }
    }
    if(open)continue;
    // Do not pick an arbitrary owner for an equally shared boundary.
    for(const [skin,n]of neighbours)if(2*n>length)
      result.push({fill,skin,area:q.length,contacts:length,complete:n===length});
  }
  return result;
}
export const siteCounts=()=>({audits:0,withheld:0,tried:0,alternatives:0,ambiguous:0,
  assigned:0,plural:0,reused:0,decisions:0,expected:0,observed:0,credits:0});
const add=(stats,key,n=1)=>{if(stats)stats[key]+=n};

// Contrast the material left behind by the actor with the material
// inside other objects. One family of slots can require several bodies.
export function vacantFamilies(cells,body,floor,capacity){
  const bindings=[];
  const motifs=new Map();
  for(const t of cells){
    if(t===body||t.flat)continue;
    const code=t.lines.map(row=>row.join('.')).join('/');
    let parts=motifs.get(code);
    if(!parts)motifs.set(code,parts=cavities(t.lines));
    const seen=new Set();
    for(const part of parts){
      if(part.fill!==floor||part.skin===body.center||seen.has(part.skin))continue;
      seen.add(part.skin);
      bindings.push({t,part});
    }
  }
  const groups=[];
  for(const [hue,family]of by(bindings,x=>x.part.skin)){
    if(family.length>capacity)continue;
    const sites=family.map(t=>t.t),friends=new Set(sites);
    const other=cells.filter(t=>!friends.has(t)&&t.ink.includes(hue)).length;
    const open=family.filter(t=>!t.part.complete).length;
    groups.push({hue,sites,other,open,origin:'vacancy'});
  }
  return groups;
}

export function vacantArgument(cells,body,floor,capacity,stats){
  add(stats,'tried');
  const slots=vacantFamilies(cells,body,floor,capacity);
  add(stats,'alternatives',slots.length);
  if(!slots.length)return;
  const order=(a,b)=>a.open-b.open||a.other-b.other||b.sites.length-a.sites.length;
  slots.sort(order);
  if(slots[1]&&!order(slots[0],slots[1])){add(stats,'ambiguous');return}
  const result=slots[0];
  add(stats,'assigned');add(stats,'plural',+(result.sites.length>1));
  return result;
}
