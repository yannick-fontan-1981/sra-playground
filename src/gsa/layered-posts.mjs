import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

function spans(a,bg){
  const result=[];
  for(let i=0;i<a.length;){
    if(a[i]===bg){i++;continue}
    const start=i++;
    while(i<a.length&&a[i]!==bg)i++;
    result.push({x:(start+i-1)/2,l:start,r:i-1,size:i-start});
  }
  return result;
}
function meter(g,line){
  const marks=g[line][0],base=g.at(-1)[0];
  for(let j=line+1;j<g.length;j++){
    if(g[j][0]!==base||g[j][1]!==marks||base===marks)continue;
    const end=g[j].indexOf(base,1);
    if(end>1&&g[j].slice(1,end).every(v=>v===marks))return {y:j,x:1,w:end-1,empty:marks};
  }
}
// Two equal wings on opposite sides of a shaft represent one layer.
// At selection the centre changes its visible ownership. The outline
// can cover the upper row of the layer below it.
export function postState(m,g){
  const stacks=m.posts.map(()=>[]);
  let held=-1;
  const seen=new Set();
  for(const [i,{x,l,r}] of m.posts.entries()){
    const stack=stacks[i];
    for(let y=m.bottom;y>=m.top;y-=m.step){
      const ink=g[y][l-1],w=m.width.get(ink);
      if(!w||g[y][r+1]!==ink)break;
      if(seen.has(w)||w>=stack.at(-1))return;
      const k=w>>1;
      for(let d=1;d<=k;d++)if((x-d<l||x+d>r)&&(g[y][x-d]!==ink||g[y][x+d]!==ink))return;
      seen.add(w);
      stack.push(w);
      if(g[y][x]===ink){
        if(held>=0||g[y][x-k-1]!==g[y][x+k+1]||g[y][x-k-1]===m.bg)return;
        held=i;
      }
    }
  }
  if(seen.size!==m.width.size)return;
  const {x,y,w,empty}=m.meter;
  const row=g[y].slice(x,x+w);
  const spent=row.filter(v=>v!==empty).length;
  if(!row.slice(spent).every(v=>v===empty))return;
  return {stacks,held,spent};
}
export function layeredPosts(rows){
  for(const {local:g,basis,point} of orientations(rows)){
    const bg=g[0][0],w=g[0].length;
    const top=g.findIndex(r=>r.some(t=>t!==bg));
    if(top<=0)continue;
    const posts=spans(g[top],bg);
    if(posts.length<3||posts.length>8||posts.some(p=>p.size!==posts[0].size||
      p.size<3||!Number.isInteger(p.x)||p.l<=0||p.r+1>=w||g[top][p.l]!==g[top][p.r]))continue;
    const line=g.findIndex((r,i)=>i>top&&r[0]!==bg&&r.every(v=>v===r[0]));
    if(line<top+5||line>=g.length-2)continue;
    const gauge=meter(g,line);
    if(!gauge)continue;
    const marks=posts.map(p=>g[top].slice(p.l,p.r+1).join());
    const target=marks.findIndex(v=>marks.indexOf(v)===marks.lastIndexOf(v));
    if(target<0||new Set(marks).size!==2)continue;
    const fixed=new Set([bg,...posts.flatMap(p=>g[top].slice(p.l,p.r+1))]);
    const width=new Map(),bottom=line-2;
    const heights=[];
    for(const {l,r} of posts){
      for(let y=bottom;y>=top;){
        const ink=g[y][l-1];
        if(fixed.has(ink))break;
        let k=0;
        while(l>k&&r+k+1<w&&g[y][l-k-1]===ink&&g[y][r+k+1]===ink)k++;
        if(!k||width.has(ink))break;
        const height=y;
        while(y>=top&&g[y][l-1]===ink&&g[y][r+1]===ink)y--;
        heights.push(height-y);
        width.set(ink,k*2+r-l+1);
      }
    }
    if(width.size<2||width.size>9||new Set(width.values()).size!==width.size||
      heights[0]<2||heights.some(t=>t!==heights[0]))continue;
    const m={point,basis,bg,top,bottom,posts,target,meter:gauge,width,step:heights[0]};
    const s=postState(m,g);
    if(!s||s.held>=0)continue;
    // The differentiated support must carry a hollow reference matching
    // the width order, not merely have a different palette value.
    const {x,l}=posts[target],sizes=[...width.values()].sort((a,b)=>b-a);
    const outline=g[top][l];
    if(!sizes.every((size,i)=>{
      const y=bottom-m.step*i,k=(size>>1)+1;
      return g[y]?.[x-k]===outline&&g[y]?.[x+k]===outline;
    }))continue;
    m.initial=s;m.s=s;m.sizes=sizes;
    return m;
  }
}
