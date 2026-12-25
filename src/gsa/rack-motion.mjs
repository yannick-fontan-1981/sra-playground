import {at,center,grip} from './rack-field.mjs';
import {act,click} from './law-program.mjs';

export const order=(m,t,q)=>t.v?Math.floor(q/m.w):q%m.w;
export const row=(m,t,q)=>t.v?q%m.w:Math.floor(q/m.w);
export function bound(m,s,i,q){
  const t=m.tools[i];
  return row(m,t,q)===s.a[2*i]&&order(m,t,q)<s.a[2*i+1];
}
export function thread(m,s,k){
  const t=m.tools[k],loads=[];
  for(let j=0;j<s.a[2*k+1];j++){
    const i=s.loc.indexOf(at(m,t,s.a[2*k],j));
    if(i>=0)loads.push(m.tones[i]);
  }
  return loads;
}
export const sequences=(m,s)=>m.goals.map(t=>thread(m,s,t.k));
export const fitsGoal=(m,loads)=>loads.every((v,i)=>m.goals[i].want.every((c,j)=>c===v[j]));
export const marks=(m,loads)=>m.goals.map((t,k)=>t.want.map((c,j)=>c===loads[k][j]));
export const command=(m,s,op)=>op.d?act(m.axes[op.d-1]):
  click(m.point(center(m,grip(m,m.tools[op.take],s.a[2*op.take]))));

function canonical(m,loc){
  for(let i=1;i<loc.length;i++){
    let j=i;
    while(j>0&&m.tones[j]===m.tones[j-1]&&loc[j]<loc[j-1]){
      const t=loc[j];loc[j]=loc[j-1];loc[j-1]=t;j--;
    }
  }
  return loc;
}
// On the axis, a stopped load can slip relative to the shaft.
// Across it, every contacted row has to move together or none can.
export function advance(m,s,d){
  const k=s.focus,t=m.tools[k],p=s.a[2*k],n=s.a[2*k+1];
  const axial=(d<3)===t.v,step=d%2?-1:1;
  const a=s.a.slice(),loc=s.loc.slice();
  const length=t.v?m.h:m.w,rails=t.v?m.w:m.h;
  if(axial){
    if(n+step<0||n+step>length)return s;
    if(step>0&&m.walls.has(at(m,t,p,n)))return s;
    a[2*k+1]+=step;
    // A line can be shared with a transverse support, but a load
    // cannot leave it laterally simply because this root moves.
    let stop=step>0?length:-1;
    for(let j=step>0?length-1:0;j>=0&&j<length;j-=step){
      const q=at(m,t,p,j),i=loc.indexOf(q);
      if(m.walls.has(q)){stop=j;continue}
      if(i<0)continue;
      if(j>=n&&step<0)break;
      if(j+step===stop||m.tools.some((r,h)=>h!==k&&r.v!==t.v&&
        (bound(m,s,h,q)||bound(m,s,h,at(m,t,p,j+step))))){stop=j;continue}
      if(j>=n){
        let chain=true;
        for(let u=n;u<j;u++)if(!s.loc.includes(at(m,t,p,u))){chain=false;break}
        if(!chain)continue;
      }
      loc[i]=at(m,t,p,j+step);
    }
  }else{
    const next=p+step;
    if(!t.rail.includes(next))return s;
    for(let j=0;j<n;j++){
      let r=p;
      while(true){
        if(r<0||r>=rails||m.walls.has(at(m,t,r,j)))return s;
        const q=at(m,t,r,j),i=s.loc.indexOf(q);
        if(i>=0)loc[i]=at(m,t,r+step,j);
        else if(r!==p)break;
        r+=step;
      }
    }
    a[2*k]=next;
  }
  return {a,loc:canonical(m,loc),focus:k};
}
export const apply=(m,s,op)=>op.d?advance(m,s,op.d):{...s,focus:op.take};
