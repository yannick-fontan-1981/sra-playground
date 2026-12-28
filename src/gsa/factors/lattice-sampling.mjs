// Locate possible centres of a projected unit cell in a smaller view.
// A gap in the picture is evidence against a placement. A
// conflicting pigment can still be covered by a more exposed layer.
import {addVectors as sum} from './geometry.mjs';
import {gcd,key} from './scene.mjs';
export const pitch=axes=>[0,1].map(j=>axes.reduce((a,d)=>gcd(a,Math.abs(d[j])),0));
export const radius=axes=>[0,1].map(j=>Math.max(...axes.map(d=>Math.abs(d[j]))));
export function positions({target,axes,sample,colors},scale,offset){
  const {a,b,tokens}=target;
  const [w,h]=radius(axes),[du,dv]=pitch(axes);
  if(!du||!dv||!Number.isFinite(scale)||scale<=0)return;
  const list=[];
  for(let y=h;y<b*scale+scale-h;y+=dv)for(let x=w;x<a*scale+scale-w;x+=du){
    const cells=[];
    let clash=false;
    for(let i=0;i<tokens.length;i++){
      const j=sample((i%a)*scale+offset[0]-x,Math.floor(i/a)*scale+offset[1]-y);
      if(j==null)continue;
      if(tokens[i]==null){clash=true;break}
      cells.push([i,colors[j]]);
    }
    if(!clash&&cells.length)list.push({p:[x,y],cells});
  }
  const located=new Map(list.map((t,i)=>[key(t.p),i]));
  for(const t of list)t.links=axes.map(v=>located.get(key(sum(t.p,v))));
  const counts=new Uint8Array(a*b);
  for(const t of list)for(const [i,ink]of t.cells)if(tokens[i]===ink)counts[i]=1;
  if(tokens.some((v,i)=>v!=null&&!counts[i]))return;
  return {list,scale,offset};
}
export function* readings(input,sizes=[1,2,3,4]){
  const {a,b}=input.target;
  const [w,h]=radius(input.axes);
  for(const scale of sizes){
    if((a+1)*scale<=2*w||(b+1)*scale<=2*h)continue;
    for(let x=0;x<scale;x++)for(let y=0;y<scale;y++){
      const result=positions(input,scale,[scale/2+x,scale/2+y]);
      if(result)yield result;
    }
  }
}
