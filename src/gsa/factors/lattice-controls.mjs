// Compare a row of controls with the measured directions of a board.
// Interpret only the differences between otherwise homologous marks.
// An all-direction mark is left without a translation prediction.
import {pixel as sample} from './geometry.mjs';
import {key,at,by,vector} from './scene.mjs';
const multiple=(v,n)=>v.map(x=>x*n||0);
const unit=v=>v.map(x=>Math.sign(x)||0);
const limit=(vectors,k)=>Math.max(...vectors.map(p=>Math.abs(p[k])));

function layout(s,board){
  const {axes,basis:[a,b]}=board.map;
  const dirs=axes.map(d=>multiple(d,.5));
  const corners=[-1,1].flatMap(i=>[-1,1].map(j=>multiple(at(multiple(a,i),b,j),.5)));
  const rim=dirs.concat(corners);
  if(rim.some(p=>!p.every(Number.isSafeInteger)))return;
  const [w,h]=[0,1].map(k=>1+2*limit(rim,k));
  const seen=s.cells.get(key([w,h]))??[];
  const read=p=>{
    const [x,y]=p;
    if(x<(w>>1)||x+(w>>1)>=s.w||y<(h>>1)||y+(h>>1)>=s.h)return;
    const c=sample(s,p),r=rim.map(q=>sample(s,at(p,q)));
    if(r.includes(c))return;
    let n=0;
    for(let i=x-(w>>1);i<=x+(w>>1);i++)for(let j=y-(h>>1);j<=y+(h>>1);j++)
      if(s.rows[j][i]===c)n++;
    if(n*2<=w*h)return;
    return {p,c,r,extra:w*h-r.length-n};
  };
  const parts=[];
  for(const t of seen){
    const card=read(t.p);
    if(!card||card.c!==t.color)continue;
    const d=card.r.flatMap((c,i)=>c===board.ink?[]:[i]);
    if(d.length!==1||d[0]>=axes.length)continue;
    const index=d[0];
    parts.push({...card,index,actor:card.r[index],step:axes[index]});
  }
  return {parts,read,w,h};
}
export function* compasses(s,board){
  const info=layout(s,board);
  if(!info)return;
  const {parts,read,w,h}=info;
  for(const k of [0,1])for(const row of by(parts,t=>key([t.actor,t.p[1-k]])).values()){
    const n=board.map.axes.length;
    if(row.length!==n||new Set(row.map(t=>t.index)).size!==n)continue;
    row.sort((a,b)=>a.p[k]-b.p[k]);
    const stride=vector(row[0].p,row[1].p);
    if(row.some((t,i)=>key(at(row[0].p,stride,i))!==key(t.p)))continue;
    if(stride[k]<(k?h:w))continue;
    const labels=row.slice(),actor=row[0].actor;
    for(const sign of [-1,1]){
      const end=row[sign<0?0:n-1];
      for(let i=1;;i++){
        const p=at(end.p,stride,i*sign);
        if(sample(s,p)==null)break;
        const other=read(p);
        if(other&&other.r.every(c=>c===actor))labels.push(other);
      }
    }
    if(new Set(labels.map(t=>t.c)).size!==labels.length)continue;
    const mean=board.field.reduce((v,t)=>v+t.p[1-k],0)/board.field.length;
    const outside=Math.sign(row[0].p[1-k]-mean);
    if(!outside||board.field.some(t=>(row[0].p[1-k]-t.p[1-k])*outside<=0))continue;
    const out=k?[outside,0]:[0,outside];
    yield {labels,actor,out,along:unit(stride),stride,w,h};
  }
}
export function footprints(s,board,controls,scale=1){
  const {out,along}=controls;
  const pieces=[];
  for(const {p}of board.field){
    const c=sample(s,at(p,out,scale));
    if(c==null||c===board.ink||controls.labels.some(t=>t.c===c))continue;
    const sides=[-scale,scale].map(i=>sample(s,at(p,along,i))).filter(x=>x!==undefined);
    if(!sides.length||!sides.every(x=>x===c))continue;
    // Reject broad floor patches and borders. A clipped extremity
    // provides less evidence than two flanks, not an extra hue.
    if(![-2,2].every(i=>sample(s,at(p,along,scale*i))!==c))continue;
    const position=board.map.locate(p);
    pieces.push({p,position,ink:c,flanks:sides.length});
  }
  return pieces;
}