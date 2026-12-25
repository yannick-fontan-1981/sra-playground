import {orientations} from './visual-axes.mjs';
import {contact,readEdges} from './semantic-relations.mjs';
import {numberOf} from './law-program.mjs';

const pointIn=([i,j],{x,y,w,h})=>i>=x&&i<x+w&&j>=y&&j<y+h;
const same=(a,b)=>a.size===b.size&&[...a].every(k=>b.has(k));
const localGrid=(m,g)=>orientations(g,m.basis).next().value.local;
const finish=(row,start,dir,c)=>{
  let i=start;
  while(row[i]===c)i+=dir;
  return i-dir;
};
function plate(g,m,d,tint,back){
  const pts=[];
  for(let j=0;j<g.length;j++)for(let i=0;i<g[j].length;i++){
    if((d===1?j<m.top:d===2?j>m.bottom:d===3?i<m.left:i>m.right)&&g[j][i]===tint)
      pts.push([i,j]);
  }
  // Only the middle portion of each exterior strip belongs to the
  // directional control. The two corner fields have different roles.
  const matches=pts.filter(([x,y])=>d<3?x>=m.x&&x<m.x+m.pitch*m.w:y>=m.y&&y<m.y+m.pitch*m.h);
  const xs=matches.map(t=>t[0]),ys=matches.map(t=>t[1]);
  const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys);
  if(!matches.length||r-l!==b-u||r-l<2||(r-l)%2)return;
  const i=(r+l)/2,j=(u+b)/2;
  if(g[j][i]!==back||[g[j][l],g[j][r],g[u][i],g[b][i]].some(v=>v!==tint))return;
  const reach=2*m.pitch;
  const rect=d<3?{x:Math.ceil(i-reach/2)+1,y:d===1?0:m.bottom+1,w:reach,h:d===1?m.top:g.length-m.bottom-1}:
    {y:Math.ceil(j-reach/2)+1,x:d===3?0:m.right+1,h:reach,w:d===3?m.left:g[0].length-m.right-1};
  return {i,j,d,...rect};
}
export function fieldPanel(rows,toggle){
  for(const {basis,local:g,axes,point} of orientations(rows)){
    const W=g[0].length,H=g.length,m=readEdges(g,true);
    if(!m)continue;
    const {x,y,w,h,pitch:p,colors}=m;
    const col=g.map(r=>r[x]);
    const top=finish(col,y-1,-1,colors[0]),bottom=finish(col,y+p*h,1,colors[1]);
    const left=finish(g[y],x-1,-1,colors[2]),right=finish(g[y],x+p*w,1,colors[3]);
    if(Math.min(top,H-bottom-1,left,W-right-1)<3)continue;
    const back=g[top-1][left],ink=g[0].at(-1);
    if([back,m.bg,...colors].includes(ink)||g[1].at(-1)!==ink)continue;
    // The long axis of a corner strip, rather than the first two
    // coloured rows, distinguishes a meter from its transpose.
    const width=W-finish(g[0],W-1,-1,ink),height=1+finish(g.map(r=>r[W-1]),0,1,ink);
    if(width<=height||width>=W/2||!g.slice(0,height).every(r=>r.slice(-width).every(t=>t===ink)))continue;
    Object.assign(m,{basis,axes:axes.concat(5),point,back,ink,top,bottom,left,right,width,toggle});
    const pads=colors.map((v,i)=>plate(g,m,i+1,v,back));
    if(pads.some(t=>!t))continue;
    if(toggle){
      const x=right+1,y=bottom+1,w=W-x,h=H-y;
      const hits=[];
      for(let j=y+1;j<H-1;j++)for(let i=x+1;i<W-1;i++)
        if(g[j][i]!==back&&[g[j][i-1],g[j][i+1],g[j-1][i],g[j+1][i]].every(q=>q===back))
          hits.push({i,j,lit:g[j][i]});
      if(hits.length!==1)continue;
      pads.push({d:5,x,y,w,h,...hits[0]});
    }
    m.pads=pads;
    m.initial={pieces:m.pieces.map(({p,side})=>({p,side})),axis:0,hold:true,remaining:width};
    if(m.pieces.some(t=>(t.mark!==back)!==contact(m,t)))continue;
    return m;
  }
}
export function fieldInput(m,c){
  const id=numberOf(c);
  if(id===7)return 7;
  if(id!==6)return m.axes.indexOf(id)+1;
  for(const pad of m.pads){
    const [x,y]=m.point([pad.i,pad.j]);
    const [u,v]=m.point([pad.x,pad.y]);
    const [q,r]=m.point([pad.x+pad.w-1,pad.y+pad.h-1]);
    if((x===c.data.x&&y===c.data.y)||pointIn([c.data.x,c.data.y],{
      x:Math.min(u,q),y:Math.min(v,r),w:Math.abs(q-u)+1,h:Math.abs(r-v)+1}))return pad.d;
  }
  return 0;
}
export function observeField(m,g){
  const r=localGrid(m,g),view=readEdges(r,true);
  if(!view||view.w!==m.w||view.h!==m.h||view.pitch!==m.pitch||!same(view.walls,m.walls)||
    view.colors.join()!==m.colors.join())return;
  const shown=m.pads.filter(t=>t.d!==5&&r[t.j][t.i]!==m.back);
  if(shown.length>1)return;
  const plug=m.pads.find(t=>t.d===5);
  const remaining=r[0].slice(-m.width).filter(x=>x===m.ink).length;
  return {axis:shown[0]?.d??0,hold:!plug||r[plug.j][plug.i]===plug.lit,remaining,
    pieces:view.pieces.map(({p,side,mark})=>({p,side,stuck:mark!==m.back}))};
}
