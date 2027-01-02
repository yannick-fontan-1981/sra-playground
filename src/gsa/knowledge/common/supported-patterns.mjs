// Infer an order constraint and candidate completions from parallel
// examples. Geometry only creates sets and precedence, never a move.
import {unit,by} from '../../factors/scene.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const signature=({n,m,flip,ink,bar})=>[n,m,flip,ink,bar].join('/');
const steps=([dx,dy])=>[dx,dy];
const at=({n,m},i,[x,y],k=1)=>{
  const a=i%n+k*x,b=Math.floor(i/n)+k*y;
  return a>=0&&b>=0&&a<n&&b<m?a+b*n:-1;
};
export function strata(dim,d){
  const cells=range(dim.n*dim.m),back=d.map(v=>-v);
  return cells.filter(i=>at(dim,i,d)<0).map(i=>{
    const row=[];
    while(i>=0){row.push(i);i=at(dim,i,back)}
    return row;
  });
}
export function fits(parts,data,empty){
  return data.every(values=>parts.every(line=>{
    let space=false;
    for(const i of line){
      if(values[i]===empty)space=true;
      else if(space)return false;
    }
    return true;
  }));
}
function motif(frame,people,role){
  const series=people.flatMap((v,i)=>v===role?[i]:[]);
  if(series.length<2)return;
  const [u,v]=series;
  const d=[v%frame.n-u%frame.n,Math.floor(v/frame.n)-Math.floor(u/frame.n)];
  if(!series.every((s,j)=>at(frame,u,d,j)===s))return;
  return {d,size:series.length,series};
}

export function infer(frame,data,g){
  if(data.length<2||!g.spend('comparisons',data.length*frame.n*frame.m*4))return;
  const major=data.map(values=>{
    const counts=[...by(values,x=>x)].sort(([,v],[,w])=>w.length-v.length);
    if(counts.length<2||counts[0][1].length===counts[1][1].length)return;
    return counts[0][0];
  });
  const [empty]=major;
  if(empty==null||major.some(t=>t!==empty))return;
  const active=[...new Set(data[0])].filter(t=>t!==empty&&data.every(v=>v.includes(t)));
  if(active.length!==1)return;
  const [person]=active;
  const rivals=new Set(data.flat().filter(c=>c!==person&&c!==empty));
  if(rivals.size>1)return;
  const patterns=data.map(v=>motif(frame,v,person));
  if(patterns.some(v=>!v||v.size!==patterns[0].size))return;
  const axes=new Map(patterns.map(t=>[t.d.join('/'),t.d]));
  if(axes.size<2)return;
  if(!g.spend('constraints',data.length*frame.n*frame.m*unit.length))return;
  const orders=unit.slice(1).filter(d=>fits(strata(frame,d),data,empty));
  if(orders.length!==1)return;
  // Equal patterns already exist in each opening. A strict extension
  // is a testable alternative to an already-fulfilled objective.
  const template={signature:signature(frame),empty,person,other:[...rivals][0],
    axes:[...axes.values()].map(steps),order:orders[0].slice(),length:patterns[0].size,
    examples:data.length};
  return {template,patterns};
}
export function paths(frame,axes,size,g){
  const cells=range(frame.n*frame.m);
  if(!size||size>cells.length||!g.spend('formed',cells.length*axes.length*(size+1)))return;
  const groups=[];
  for(const d of axes)for(const i of cells){
    if(at(frame,i,d,size-1)<0)continue;
    groups.push(range(size).map(k=>at(frame,i,d,k)));
  }
  return groups;
}

export function realize(frame,data,g,prior,options={}){
  if(!g.spend('inspected',2*data.length*frame.n*frame.m))return;
  const fresh=infer(frame,data,g);
  const template=fresh?.template??prior;
  if(!template||signature(frame)!==template.signature)return;
  const {empty,person,other,order,length,axes}=template;
  if(!data.every(row=>row.every(v=>v===empty||v===person||v===other)))return;
  const parts=strata(frame,order);
  if(!fits(parts,data,empty))return;
  const size=length+Number(!options.literalMotif);
  const goals=paths(frame,axes,size,g);
  if(!goals?.length)return;
  const marks=data.map(values=>values.map(q=>q===empty?0:q===person?1:-1));
  if(!g.spend('constraints',marks.length*goals.length*size))return;
  for(const board of marks){
    const fronts=parts.map(row=>row.find(i=>!board[i])).filter(i=>i!=null);
    if(!fronts.length||goals.some(t=>t.every(i=>board[i]===1)||t.every(i=>board[i]===-1)))return;
    // When extracting a common increment, every example must admit
    // that increment in its own frame under the same support law.
    if(fresh&&!goals.some(line=>line.every(i=>board[i]===1||fronts.includes(i))&&
      line.filter(i=>!board[i]).length===1))return;
  }
  return {template,parts:options.loosePlacement?marks[0].map((_,i)=>[i]):parts,
    goals,marks,fresh:!!fresh,size};
}
