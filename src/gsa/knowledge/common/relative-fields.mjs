// Perceptual primitives. Infer containers from repeated free regions,
// even when their border has gaps or their outline is partly covered.
// A field can be sparse, rectangular, or consist of disjoint islands.
// The sensor assigns no meaning to the relative positions it returns.
const covers=(r,t)=>r.x<=t.x&&r.y<=t.y&&r.r>=t.r&&r.s>=t.s;
const center=r=>[(r.x+r.r)>>1,(r.y+r.s)>>1];
const sign=(a,b)=>[Math.sign(b.x+b.r-a.x-a.r),Math.sign(b.y+b.s-a.y-a.s)];
const compact=t=>t.a>1&&t.b>1;
const rank=(a,b)=>a.y-b.y||a.x-b.x;
function mode(xs){
  const weights=new Map();
  for(const v of xs)weights.set(v,(weights.get(v)??0)+1);
  const list=[...weights].sort((a,b)=>b[1]-a[1]);
  if(list.length===1||list.length>1&&list[0][1]>list[1][1])return list[0][0];
}
function rim(s,t,g){
  if(!t.x||!t.y||t.r+1>=s.w||t.s+1>=s.h||!g.spend('inspected',2*(t.a+t.b)))return;
  const edge=[];
  for(let i=t.x;i<=t.r;i++)edge.push(s.rows[t.y-1][i],s.rows[t.s+1][i]);
  for(let i=t.y;i<=t.s;i++)edge.push(s.rows[i][t.x-1],s.rows[i][t.r+1]);
  const ink=mode(edge);
  if(ink!=null&&ink!==t.color&&edge.filter(v=>v===ink).length>edge.length/2)return ink;
}
function outline(t,q){
  if(t.a<=q.a||t.b<=q.b)return false;
  const border=2*(t.a+t.b-2);
  // The foreground may hide at most the intersection of its own
  // bounding rectangle with the rim. No absolute size or ink is fixed.
  const near=(x,y)=>q.x<=x&&x<=q.r&&q.y<=y&&y<=q.s;
  let covered=0;
  for(let x=t.x;x<=t.r;x++)covered+=near(x,t.y)+near(x,t.s);
  for(let y=t.y+1;y<t.s;y++)covered+=near(t.x,y)+near(t.r,y);
  return t.mask.filter(([x,y])=>!x||!y||x===t.a-1||y===t.b-1).length+covered>=border;
}
function neighbors(s,cells,g){
  const links=[];
  if(!g.spend('comparisons',cells.length*cells.length))return;
  for(const [i,a] of cells.entries())for(let axis=0;axis<2;axis++){
    let j=-1,delta=Infinity;
    for(const [k,b]of cells.entries()){
      if(b.at[1-axis]!==a.at[1-axis])continue;
      const d=b.at[axis]-a.at[axis];
      if(d>0&&d<delta){j=k;delta=d}
    }
    if(j<0)continue;
    const b=cells[j];
    const gap=delta-(axis?a.region.b:a.region.a);
    if(gap<=0||gap>=delta/2)continue;
    // A gap between independent fields is separated by more than
    // one border. Use the minimum visible corridor for this axis.
    const p=a.at.slice();
    p[axis]=axis?(a.region.s+b.region.y)>>1:(a.region.r+b.region.x)>>1;
    const point=s.rows[p[1]][p[0]];
    links.push({i,j,axis,gap,p,point,distinct:point!==a.boundary&&point!==a.region.color});
  }
  const nearest=[0,1].map(axis=>Math.min(...links.filter(t=>t.axis===axis).map(t=>t.gap)));
  return links.filter(t=>t.gap===nearest[t.axis]);
}
export function fields(s,g){
  const groups=new Map();
  if(!g.spend('inspected',s.all.length))return;
  const shapes=s.all.filter(compact);
  for(const t of shapes){
    if(t.rectangular)continue;
    const k=[t.color,t.a,t.b].join('/');
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(t);
  }
  const fields=[];
  for(const boxes of groups.values()){
    if(boxes.length<2)continue;
    const cells=[];
    for(const region of boxes){
      const boundary=rim(s,region,g);
      if(boundary==null)continue;
      if(!g.spend('inspected',shapes.length))return;
      const enclosed=shapes.filter(t=>t!==region&&t.color!==region.color&&
        t.color!==boundary&&covers(region,t));
      const bodies=enclosed.filter(t=>t.rectangular);
      if(bodies.length!==1)continue;
      const body=bodies[0];
      cells.push({region,boundary,at:center(region),body,ink:body.color,
        offset:sign(region,body),enclosed});
    }
    if(cells.length<2)continue;
    cells.sort((a,b)=>rank(a.region,b.region));
    const nominal=mode(cells.map(c=>c.body.a*c.body.b));
    for(const c of cells){
      const {enclosed,body,region}=c;
      if(!g.spend('inspected',enclosed.reduce((n,t)=>n+t.area+2*(t.a+t.b),0)))return;
      const outlines=enclosed.filter(t=>t!==body&&outline(t,body));
      if(!outlines.length&&nominal&&body.area>nominal)outlines.push(body);
      c.requirement=outlines.length===1?sign(region,outlines[0]):[null,null];
    }
    const links=neighbors(s,cells,g);
    if(!links?.length)continue;
    fields.push({cells,links,values:cells.flatMap(c=>c.offset),
      desired:cells.flatMap(c=>c.requirement)});
  }
  return fields;
}

export function observed(s,cells,g){
  const out=[];
  for(const c of cells){
    const items=s.inks.get(c.ink)??[];
    if(!g.spend('inspected',items.length+1))return;
    const q=items.filter(t=>t.rectangular&&compact(t)&&covers(c.region,t));
    if(q.length!==1)return;
    out.push(...sign(c.region,q[0]));
  }
  return out;
}
