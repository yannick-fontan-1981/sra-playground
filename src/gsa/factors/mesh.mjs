// A repeated gap can survive even when a mark connects two cells.
// Estimate pitch and phase from inward-facing corners and the existing
// component lattice. A missing corner at a bridge is not a missing cell.
import {by,midpoint,unit} from './scene.mjs';
import {frames} from './lattice.mjs';

function corners(s){
  const {w,h,rows}=s;
  const out=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const a=rows[y][x];
    for(const u of [-1,1]){
      if(rows[y][x-u]===a||rows[y][x+u]!==a)continue;
      for(const v of [-1,1])if(rows[y-v][x]!==a&&rows[y+v][x]===a)
        out.push({x:x-u,y:y-v,u,v});
    }
  }
  return out;
}

function rect(s,origin,step,n,m,fit){
  const [x,y]=origin,box=[x,y,x+n*step,y+m*step];
  const indices=Array.from({length:n*m},(_,i)=>i);
  const coord=i=>[i%n,Math.floor(i/n)];
  const index=([u,v])=>u>=0&&u<n&&v>=0&&v<m?u+n*v:undefined;
  const neighbor=(i,[u,v],k=1)=>{
    const [a,b]=coord(i);
    return index([a+u*k,b+v*k]);
  };
  const cells=indices.map(i=>{
    const [a,b]=coord(i);
    const l=x+a*step,t=y+b*step;
    const bbox=[l+1,t+1,l+step-1,t+step-1],p=midpoint(bbox);
    const lines=s.rows.slice(t+1,t+step).map(r=>r.slice(l+1,l+step));
    const colors=[...by(lines.flat(),k=>k)].sort(([,a],[,b])=>b.length-a.length).map(([c])=>c);
    const walls=unit.map(([u,v])=>u?s.rows[p[1]][l+(u<0?0:step)]:s.rows[t+(v<0?0:step)][p[0]]);
    return {bbox,p,i,l,t,lines,colors,walls};
  });
  return {box,step,n,m,cells,indices,coord,index,neighbor,fit};
}

function grids(s){
  const {w,h}=s,peaks=corners(s),list=[];
  // Strong connected components also vote for the phase. Count only
  // interior sites to avoid mistaking a row of icons for a plane.
  const known=frames(s).filter(f=>f.step[0]===f.step[1]&&f.size[0]===f.size[1]&&f.size[0]===f.step[0]-1);
  for(let step=4;2*step<Math.min(w,h);step++){
    const groups=new Map();
    function vote(x,y,n){
      if(x<0||y<0||x+step>=w||y+step>=h)return;
      const k=x%step+(y%step)*step;
      let q=groups.get(k);
      if(!q){q=new Map();groups.set(k,q)}
      const i=y*w+x;q.set(i,(q.get(i)??0)+n);
    }
    for(const {x,y,u,v} of peaks)vote(x-(u<0?step:0),y-(v<0?step:0),1);
    for(const f of known)if(step===f.step[0])for(const t of f.members)vote(t.x-1,t.y-1,3);
    for(const group of groups.values()){
      if(group.size<3)continue;
      const open=new Set([...group.keys()].filter(k=>group.get(k)>=2));
      while(open.size>=3){
        const a=[open.values().next().value];open.delete(a[0]);
        let x=w,y=h,u=0,v=0,total=0;
        for(const k of a){
          const l=k%w,t=Math.floor(k/w);
          x=Math.min(x,l);y=Math.min(y,t);u=Math.max(u,l);v=Math.max(v,t);
          total+=Math.min(4,group.get(k));
          for(const j of [k-step,k+step,k-step*w,k+step*w])if(open.delete(j))a.push(j);
        }
        if(x===u||y===v||(u-x)%step||(v-y)%step)continue;
        const n=(u-x)/step+1,m=(v-y)/step+1,size=n*m;
        if(total<size*2||a.length<size*.65)continue;
        const fit=total/(4*size);
        list.push({origin:[x,y],step,n,m,fit,score:size*step*step*fit*fit});
      }
    }
  }
  list.sort((a,b)=>b.score-a.score||a.step-b.step);
  const kept=[];
  for(const q of list){
    if(kept.some(g=>g.step===q.step&&g.box[0]===q.origin[0]&&g.box[1]===q.origin[1]))continue;
    kept.push(rect(s,q.origin,q.step,q.n,q.m,q.fit));
    if(kept.length>=6)break;
  }
  return kept;
}
export function meshes(s){
  return s.meshes??=grids(s);
}
