// Public correspondences between two scales. Retain only the coordinate
// measurements. No historical interpretation, target, plan or frequency
// of success is imported by the isolated reader.
import {granular,offsets,extendDomain} from '../../factors/insets.mjs';
import {orient} from '../../factors/orbits.mjs';

const byLocation=(x,y)=>x.origin[1]-y.origin[1]||x.origin[0]-y.origin[0];
export function sampleSpace(s,cost,options={}){
  if(!cost.assess(0,s.all.length*9))return {reason:'spatial-budget'};
  const candidates=granular(s).filter(t=>t.miniatures.length&&t.carriers.size>1);
  if(!candidates.length)return {reason:'no-two-scales'};
  if(candidates.length>1)return {reason:'ambiguous-scales'};
  const g=candidates[0],signs=g.miniatures.toSorted(byLocation);
  const cells=Array.from(g.carriers.values()).sort(byLocation);
  const n=cells.length;
  const pixels=cells.reduce((a,x)=>a+x.d.tokens.length,0);
  if(n>128||!cost.assess(0,pixels+s.all.length*n+signs.length))return {reason:'reference-limit'};
  const values=cells.map(t=>t.base),boxes=cells.map(t=>t.d.bbox);
  const index=new Map(cells.map((t,i)=>[t,i]));
  const places=cells.map(t=>t.d.p);
  const observed=[...new Set([...values,...signs.map(t=>t.base)])];
  const scale=options.noScale?{colors:observed}:extendDomain(s,observed,boxes.concat(signs.map(t=>t.bbox)));
  const domain=scale.colors;
  if(domain.length<2||domain.length>16)return {reason:'no-palette'};
  const signals=cells.map(({origin,d,base})=>{
    const marks=d.a%2&&d.b%2?offsets(d).filter(t=>t.token!==base):[];
    const linked=marks.flatMap(({delta})=>{
      const other=index.get(g.get(origin,delta));
      return other!=null?[other]:[];
    });
    return {shape:marks.map(t=>t.delta),linked};
  });
  // One sample from each cell of every reference, for invalidation.
  const anchors=signs.flatMap(t=>t.tokens.map((color,i)=>[
    t.origin[0]+(i%t.a)*t.scale,t.origin[1]+Math.floor(i/t.a)*t.scale,color
  ]));
  const alignments=[];
  for(let relation=0;relation<8;relation++){
    const rows=[];
    for(const [origin,x]of signs.entries()){
      if(!cost.assess(0,3*x.tokens.length))return {reason:'alignment-limit'};
      const view=orient(x,relation);
      for(const {delta,token}of offsets(view)){
        const at=index.get(g.get(x.origin,delta));
        if(at==null)continue;
        const [u,v]=delta;
        const features=[token,u*u+v*v,Math.abs(u),Math.abs(v)];
        rows.push({origin,at,reference:x.base,features});
      }
    }
    if(rows.length)alignments.push({relation,rows});
  }
  if(!alignments.length)return {reason:'no-linked-samples'};
  return {space:{places,boxes,values,anchors,alignments,signals,domain,indexed:!!scale.locations,
    identity:[...new Set(signs.map(t=>[t.a,t.b].join('x')))].sort()}};
}
