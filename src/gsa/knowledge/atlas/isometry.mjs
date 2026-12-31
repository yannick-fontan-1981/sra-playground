import {rectangle} from './lattice.mjs';
export const byCell=([x,y],[u,v])=>x-u||y-v;
export function transform([x,y],k){
  if(k>=4)x=-x;
  for(let j=k%4;j>0;j--)[x,y]=[-y,x];
  return [x,y];
}
export const codes=[0,1,2,3,4,5,6,7];
export function relative(c){
  if(!c.length)return [];
  const [x,y]=rectangle(c);
  return c.map(([a,b])=>[a-x,b-y]).sort(byCell);
}
export const validPermutation=p=>p.every(i=>i>=0&&i<p.length)&&new Set(p).size===p.length;
export function cycles(p){
  if(!validPermutation(p))return;
  const seen=new Set(),out=[];
  for(let i=0;i<p.length;i++)if(!seen.has(i)){
    const c=[];
    for(let j=i;!seen.has(j);j=p[j]){seen.add(j);c.push(j)}
    out.push(c);
  }
  return out;
}
export function gcd(a,b){while(b)[a,b]=[b,a%b];return Math.abs(a)}
