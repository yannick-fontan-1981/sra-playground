// A layer of equal depth in the projection of Z^3 has translations
// b-a and c-a. If the sight direction is (1,1,1), then a+b+c=0.
// Subtracting the triangle centroid recovers the three projected steps.
// Measure these from the board. Use face interiors to orient the steps.
import {determinant as det} from './geometry.mjs';
import {key} from './scene.mjs';

export function projection(axes){
  if(axes.length!==3||axes.some(v=>v.length!==2||!v.every(Number.isSafeInteger)))return;
  const [a,b,c]=axes,area=det(a,b);
  if(!area||a.some((x,j)=>x+b[j]+c[j]))return;
  const cell=(xy,depth)=>{
    const u=det(xy,b)/area,v=det(a,xy)/area;
    const w=(depth-u-v)/3;
    if(![u,v,w].every(Number.isSafeInteger))return;
    return [u+w||0,v+w||0,w||0];
  };
  const project=([i,j,k])=>[a[0]*i+b[0]*j+c[0]*k,a[1]*i+b[1]*j+c[1]*k];
  const step=(address,axis)=>address.map((x,i)=>x+Number(i===axis));
  return {axes,project,cell,step};
}

export function* lifts(basis){
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=basis[0].map(x=>i*x),v=basis[1].map(x=>j*x);
    const a=u.map((x,k)=>-(x+v[k])/3);
    if(!a.every(Number.isSafeInteger))continue;
    const tri=[a,a.map((x,k)=>x+u[k]),a.map((x,k)=>x+v[k])];
    for(const s of [0,1,2]){
      const [a,b,c]=[s,(s+1)%3,(s+2)%3].map(k=>tri[k].map(x=>x||0));
      yield [a,b,c];yield [a,c,b];
    }
  }
}
export function infer({bases,sides}){
  if(sides.length!==3)return;
  const fits=new Map();
  for(const {basis}of bases)for(const axes of lifts(basis)){
    const id=axes.map(key).join('/');
    if(fits.has(id))continue;
    // Reject an extrapolation if the measured face has the wrong
    // orientation or even one of its interior points lies outside.
    if(sides.some(({mean},i)=>mean.some((x,k)=>Math.abs(2*x-axes[i][k])>1)))continue;
    const point=sample(axes);
    if(!point||sides.some((face,i)=>face.cells.some(p=>point(...p)!==i)))continue;
    fits.set(id,axes);
  }
  if(fits.size===1)return fits.values().next().value;
}

export function sample(axes){
  const [a,b]=axes;
  const d=det(a,b);
  if(!d)return;
  const at=(x,y)=>{
    const p=[x,y];
    const u=det(p,b)/d,v=det(a,p)/d;
    const top=Math.max(u,v,0),bottom=Math.min(u,v,0);
    if(top-bottom>1)return;
    return u===top?0:v===top?1:2;
  };
  return at;
}