import {directions} from './law-program.mjs';
import {lines,focusPoint} from './trace-field.mjs';

export function intersects([x,y,u,v],b,pad=0){
  const i=b.x+pad,j=b.y+pad,r=b.x+b.w-1-pad,s=b.y+b.h-1-pad;
  if(Math.min(x,u)>r||Math.max(x,u)<i||Math.min(y,v)>s||Math.max(y,v)<j)return false;
  if(x===u||y===v)return true;
  const q=Math.max(Math.min(x,u),i),p=Math.min(Math.max(x,u),r);
  const d=(u-x)*(v-y)>0?1:-1;
  const a=y+(q-x)*d,c=y+(p-x)*d;
  return Math.min(a,c)<=s&&Math.max(a,c)>=j;
}
export function covers([x,y,u,v],p){
  if(p.x<Math.min(x,u)||p.x>Math.max(x,u)||p.y<Math.min(y,v)||p.y>Math.max(y,v))return false;
  return (p.x-x)*(v-y)===(p.y-y)*(u-x);
}
export const onTrace=(a,p)=>lines(a).some(l=>covers(l,p));
const collision=(m,line)=>m.blocks.some(b=>intersects(line,b));
function cross(m,a,dx,dy){
  const {x,y,w,h,col,row}=a;
  const flat=[x-w+dx,row+dy,x+w+dx,row+dy],tall=[col+dx,y-h+dy,col+dx,y+h+dy];
  const horizontal=w&&!collision(m,flat),vertical=h&&!collision(m,tall);
  if(!(horizontal||vertical))return a;
  const b={...a,x:x+(horizontal?dx:0),row:row+(horizontal?dy:0),
    col:col+(vertical?dx:0),y:y+(vertical?dy:0)};
  if(!w)b.x=b.col;
  if(!h)b.y=b.row;
  if(Math.abs(b.x-b.col)>w||Math.abs(b.y-b.row)>h)return a;
  return b;
}
function frame(m,a,dx,dy){
  const {x,y,w,h}=a,r=m.unit;
  const move={...a,x:x+dx,y:y+dy};
  if(!lines(move).some(line=>collision(m,line)))return move;
  // The leading side stops. The trailing side can trade a unit of
  // separation for a lateral expansion while preserving perimeter.
  const b={...a};
  if(dx){
    if(w<=r)return a;
    b.x=x+Math.max(dx,0);b.w=w-r;
    b.y=y-(h/r%2===0?r:0);b.h=h+r;
  }else{
    if(h<=r)return a;
    b.y=y+Math.max(dy,0);b.h=h-r;
    b.x=x-((w/r%2===0)!==!!m.reverse?r:0);b.w=w+r;
  }
  return lines(b).some(line=>collision(m,line))?a:b;
}
export function geometry(m,a,d){
  const [i,j]=directions[d],dx=i*m.unit,dy=j*m.unit;
  const b=a.kind==='cross'?cross(m,a,dx,dy):a.kind==='rect'?frame(m,a,dx,dy):
    {...a,x:a.x+dx,y:a.y+dy};
  if(a===b)return a;
  const [x,y]=focusPoint(b,m.reverse);
  return x<0||x>=m.w||y<0||y>=m.h?a:b;
}
export function contacts(m,a,pad=0){
  if(!m.sources.length)return [];
  const ink=lines(a);
  return m.sources.filter(t=>ink.some(line=>intersects(line,t,pad)));
}
