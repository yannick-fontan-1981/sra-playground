// Infer a cell field from the free region and its surrounding strips.
// Unlike a lattice of repeated pieces, an empty interior can be informative.
// A tile's border supplies its material. Retain marks inside as attributes.
import {indices as range} from './collections.mjs';
import {unit} from './scene.mjs';
const same=a=>a.length&&a.every(c=>c===a[0]);
const fieldSize=g=>g.w*g.h;
export function neighbor(g,i,d,wrap=false){
  const [dx,dy]=unit[d],x=i%g.w+dx,y=(i/g.w|0)+dy;
  if(wrap===true||Array.isArray(wrap)&&wrap.includes(d))return (x+g.w)%g.w+g.w*((y+g.h)%g.h);
  return x<0||y<0||x>=g.w||y>=g.h?-1:y*g.w+x;
}
export function digitize(rows,g){
  const {x,y,w,h,scale}=g;
  const values=[],marks=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=x+i*scale,b=y+j*scale,color=rows[b]?.[a];
    if(color==null)return;
    const pixels=[];
    for(let v=0;v<scale;v++)for(let u=0;u<scale;u++){
      const pigment=rows[b+v]?.[a+u];
      if(pigment===color)continue;
      if(!u||!v||u===scale-1||v===scale-1)return;
      pixels.push({u,v,pigment});
    }
    values.push(color);marks.push(pixels);
  }
  return {values,marks};
}
export function fields(s){
  const groups=[];
  const min=Math.min(s.w,s.h);
  for(const t of s.all){
    const {a,b,x,y,r,bbox,color,area}=t;
    if(t.margin<1||Math.min(a,b)<min/4||area*4<a*b)continue;
    const strips=[
      range(a).map(i=>s.rows[y-1][x+i]),range(a).map(i=>s.rows[y+b][x+i]),
      range(b).map(i=>s.rows[y+i][x-1]),range(b).map(i=>s.rows[y+i][r+1])
    ];
    if(!strips.every(c=>same(c)&&c[0]!==color))continue;
    const sides=[null,...strips.map(v=>v[0])];
    const surrounding=new Map();
    for(const u of s.all)if(u.x<x||u.y<y||u.r>r||u.s>bbox[3])
      surrounding.set(u.color,(surrounding.get(u.color)??0)+u.area);
    const outside=[...surrounding].sort((p,q)=>q[1]-p[1])[0]?.[0];
    for(let scale=Math.floor(Math.min(a,b)/4);scale>=2;scale--){
      if(a%scale||b%scale)continue;
      const g={x,y,w:a/scale,h:b/scale,scale,sides,ground:color,outside};
      const cut=digitize(s.rows,g);
      if(!cut)continue;
      groups.push({...g,...cut});break;
    }
  }
  return groups.sort((a,b)=>fieldSize(b)*b.scale**2-fieldSize(a)*a.scale**2);
}

// Recesses are inferred from two like side walls joined behind a vacant
// cell. A different colour in the back is a possible type restriction.
// Ordinary room corners do not count as distinct goal objects.
export function recesses(g){
  const {values,ground,outside}=g;
  const sites=[];
  for(const [i,v]of values.entries()){
    if(v!==ground)continue;
    for(let d=1;d<=4;d++){
      const e=neighbor(g,i,d);
      if(e<0||values[e]===ground)continue;
      const pair=d<3?[3,4]:[1,2];
      const arms=pair.flatMap(k=>[neighbor(g,i,k),neighbor(g,e,k)]);
      const color=values[arms[0]];
      if(arms.includes(-1)||color===ground||color===outside||!arms.every(j=>values[j]===color))continue;
      const entry=neighbor(g,i,d%2?d+1:d-1);
      if(entry<0||values[entry]===color)continue;
      const outline=arms.concat(e);
      sites.push({i,outline,d,color,type:values[e]===color?null:values[e]});
    }
  }
  return sites;
}
