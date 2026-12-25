import {parts} from './causal-relations.mjs';
import {neighbourhood} from './role-competition.mjs';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const id=(x,y)=>x+','+y;
const around=range(9).filter(i=>i!==4);
const offset=i=>[i%3-1,Math.floor(i/3)-1];
const axes=[(x,y)=>[x,y],(x,y)=>[-x,y],(x,y)=>[x,-y],(x,y)=>[-x,-y],
  (x,y)=>[y,x],(x,y)=>[-y,x],(x,y)=>[y,-x],(x,y)=>[-y,-x]];
export function inset(g,x,y,w){
  const a=w/3;
  if(x<0||y<0||y+w>g.length||x+w>g[0].length)return;
  const v=[];
  for(let j=0;j<w;j+=a)for(let i=0;i<w;i+=a){
    const ink=g[y+j][x+i];
    for(let b=0;b<a;b++)for(let c=0;c<a;c++)if(g[y+j+b][x+i+c]!==ink)return;
    v.push(ink);
  }
  return v;
}
function swatches(shapes,w){
  for(const p of shapes)if(p.y===0&&p.w===p.h&&p.size===p.w*p.h&&p.w<w){
    const a=shapes.filter(t=>t.x===p.x&&t.w===p.w&&t.h===p.h&&t.size===p.size).sort((a,b)=>a.y-b.y);
    if(a.length>=2&&a.every((t,i)=>t.y===i*p.h)&&new Set(a.map(t=>t.ink)).size===a.length)return a;
  }
}
export function intersect(domain,clauses){
  return domain.filter(v=>clauses.every(q=>q.equal?v===q.anchor:v!==q.anchor));
}
function layout(g,shape,rule,legend){
  const {w,s,orientation,positive,negative}=rule;
  const squares=shape.filter(t=>t.w===w&&t.h===w&&t.size===w*w);
  const domain=legend?legend.map(t=>t.ink):[...new Set(squares.map(t=>t.ink))];
  if(domain.length<2||domain.includes(negative)||domain.includes(positive))return;
  const examples=[],tiles=[],empty=[],at=new Map(),sources=new Map();
  const aligned=new Set(shape.filter(t=>t.w===w&&t.h===w&&t.size*9>=w*w*8&&domain.includes(t.ink))
    .map(t=>id(t.x%s,t.y%s)));
  if(!aligned.size)return;
  // Read all carriers on the lattice, even those outside every constraint
  // window. They can still be inputs to a coupled repair.
  for(let y=0;y<=g.length-w;y++)for(let x=0;x<=g[0].length-w;x++){
    if(!aligned.has(id(x%s,y%s)))continue;
    const ink=g[y+(w>>1)][x+(w>>1)];
    if(!domain.includes(ink))continue;
    const mask=inset(g,x,y,w);
    if(!mask)continue;
    if(mask.includes(negative)&&mask.includes(positive)&&mask.filter(v=>v===ink).length===1){
      examples.push({x,y,mask,ink});
      sources.set(id(x,y),examples.length-1);
      continue;
    }
    const marks=around.filter(i=>mask[i]!==ink);
    if(marks.length&&!legend)continue;
    if(marks.some(k=>domain.includes(mask[k])||[positive,negative].includes(mask[k]))||
        new Set(marks.map(k=>mask[k])).size>1||marks.length>4)continue;
    if(!marks.length&&!squares.some(t=>t.x===x&&t.y===y))continue;
    const t={x,y,ink,mask,marks,clauses:[],index:tiles.length,point:[x+(w>>1),y+(w>>1)]};
    at.set(id(x,y),tiles.length);tiles.push(t);
  }
  if(!examples.length||!tiles.length||tiles.length>96)return;
  const voids=new Set();
  for(const [j,t] of examples.entries())for(const k of around){
    const [dx,dy]=offset(k),x=t.x+dx*s,y=t.y+dy*s;
    const [a,b]=axes[orientation](dx,dy),symbol=t.mask[(b+1)*3+a+1];
    const tile=tiles[at.get(id(x,y))];
    if(symbol!==positive&&symbol!==negative){
      if(tile)return;
      voids.add(symbol);
      empty.push({x,y,source:j,protected:sources.has(id(x,y))});
    }else{
      if(!tile)return;
      tile.clauses.push({source:j,anchor:t.ink,equal:symbol===positive});
    }
  }
  if(voids.size>1)return;
  for(const t of tiles){
    t.allowed=intersect(domain,t.clauses);
    if(!t.allowed.length)return;
    const peers=t.marks.map(k=>{
      const [dx,dy]=offset(k);
      return at.get(id(t.x+s*dx,t.y+s*dy));
    }).filter(i=>i!=null);
    t.within=[t.index,...peers].sort((a,b)=>a-b);
    t.sign=t.marks.join();
  }
  const values=tiles.map(t=>t.ink);
  return {examples,tiles,empty,domain,at,values,legend:legend??[],rule};
}
export function insetConstraints(rows,prior){
  for(const {local:g,point,basis} of orientations(rows)){
    if(basis.reverseX||!g.at(-1).every(t=>t===g.at(-1)[0]))continue;
    const shape=parts(g);
    let rule=prior,legend;
    if(!prior){
      if(shape.filter(t=>t.w===t.h&&t.w>=3&&t.w%3===0&&t.size===t.w*t.h).length<6)continue;
      const induced=neighbourhood(g,shape);
      if(!induced?.examples)continue;
      const {w,s,orientation,positive,negative}=induced;
      rule={w,s,orientation,positive,negative};
    }else{
      legend=swatches(shape,rule.w);
      if(!legend)continue;
    }
    const m=layout(g,shape,rule,legend);
    if(!m)continue;
    if(!prior){
      // Keep homologous completed examples out of the input vocabulary.
      const fixed=m.examples.map((_,i)=>m.tiles.every(t=>
        t.clauses.filter(c=>c.source===i).every(c=>(t.ink===c.anchor)===c.equal)));
      m.tiles.forEach(t=>t.reference=t.clauses.length>0&&t.clauses.every(c=>fixed[c.source]));
    }
    return {...m,point,basis,successor:new Map(),effects:new Map(),forms:new Map()};
  }
}
export function carrierState(m,g){
  const w=m.rule.w;
  const intact=m.examples.every(t=>inset(g,t.x,t.y,w)?.join()===t.mask.join());
  const values=[];
  let retained=true;
  for(const t of m.tiles){
    const f=inset(g,t.x,t.y,w);
    if(!f||!m.domain.includes(f[4]))return;
    values.push(f[4]);
    if(around.some(i=>f[i]!== (t.marks.includes(i)?t.mask[i]:f[4])))retained=false;
  }
  const absent=m.empty.every(t=>{
    const mask=inset(g,t.x,t.y,w);
    if(!mask||t.protected)return true;
    // A sign can occupy the position without creating a value carrier.
    return !m.domain.includes(mask[4])||mask.includes(m.rule.negative)&&mask.includes(m.rule.positive);
  });
  return {values,intact,retained,absent};
}
export const unmet=(m,a)=>m.tiles.flatMap((t,i)=>t.allowed.includes(a[i])?[]:[i]);
