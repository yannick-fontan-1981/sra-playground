import {act,click,numberOf} from './law-program.mjs';
import {repeated} from './crossing-layout.mjs';

export const seed=m=>({selected:m.selected,palette:m.palettes,paths:m.palettes.map(()=>[])});
export const length=(m,id)=>id<m.h?m.w:m.h;
export const full=(m,s)=>s.paths.every((p,i)=>p.length===length(m,i));
export const hue=(s,i)=>s.palette[i].at(-1);
export const front=(m,s,i)=>i<0||s.paths[i].length>=length(m,i)?[]:
  i<m.h?[i,s.paths[i].length]:[s.paths[i].length,i-m.h];
export function agrees(m,s){
  return full(m,s)&&m.target.every((row,i)=>row.every((v,j)=>v===hue(s,s.paths[i][j]?i:m.h+j)));
}
export function reserve(m,s,c){
  const k=numberOf(c);
  if(k===7)return {s:seed(m),event:'restart'};
  if(k===6){
    for(const [i,line] of m.controls.entries())for(const [j,p] of line.entries()){
      const [x,y]=m.point(p);
      if(Math.max(Math.abs(c.data.x-x),Math.abs(c.data.y-y))>m.k)continue;
      const colors=s.palette[i],ink=colors[j],palette=s.palette.slice();
      palette[i]=colors.filter(t=>t!==ink).concat(ink);
      return {s:{...s,palette,selected:i},event:ink===hue(s,i)?'select':'rebind',ink};
    }
    return {s,event:'outside'};
  }
  const i=s.selected,row=i<m.h;
  if(i<0)return {s,event:'idle'};
  const d=m.axes.indexOf(k)+1;
  if(!d||row!==(d<=2))return {s,event:'axis'};
  const [r,col]=front(m,s,i);
  if(r==null)return {s,event:'complete'};
  const layer=Number(d===1||d===4);
  const peer=row?m.h+col:r;
  const prior=s.paths[peer][row?r:col];
  if(layer===prior)return {s,event:'conflict',r,col,layer};
  const paths=s.paths.slice();
  paths[i]=paths[i].concat(layer);
  return {s:{...s,paths},event:prior==null?'reserve':'complement',r,col,layer};
}
// Resolve disjunctions of the form "at least one source supplies value".
// Domains are global to each source. Local occlusion fixes which source
// can contribute without fixing the color of its hidden partner.
export function suppliers(domains,requirements,penalty,limit=12000){
  let best,price=Infinity,states=0;
  function search(a){
    if(states++>=limit)return;
    let changed=true;
    while(changed){
      changed=false;
      for(const {from,value} of requirements){
        const candidates=from.filter(i=>a[i].includes(value));
        if(!candidates.length)return;
        if(candidates.length===1&&a[candidates[0]].length>1){
          a[candidates[0]]=[value];changed=true;
        }
      }
    }
    const cheapest=a.map((q,i)=>q.reduce((x,y)=>penalty(i,x)<=penalty(i,y)?x:y));
    const p=cheapest.reduce((n,t,i)=>n+penalty(i,t),0);
    if(p>=price)return;
    const unmet=requirements.find(t=>!t.from.some(i=>cheapest[i]===t.value));
    if(!unmet){price=p;best=cheapest;return}
    for(const i of unmet.from)if(a[i].includes(unmet.value)){
      const b=a.slice();b[i]=[unmet.value];search(b);
    }
  }
  if(domains.every(t=>t.length))search(domains.slice());
  return {best,price,states,truncated:states>=limit};
}
export function binding(m,s,preferRow=true){
  const requirements=[];
  for(let i=0;i<m.h;i++)for(let j=0;j<m.w;j++){
    const a=s.paths[i][j],b=s.paths[m.h+j][i];
    if(a!=null&&a===b)return;
    const from=a===1||b===0?[i]:a===0||b===1?[m.h+j]:[i,m.h+j];
    requirements.push({from,value:m.target[i][j]});
  }
  const penalty=(i,t)=>t===hue(s,i)?0:1+Number(i===s.selected||length(m,i)===s.paths[i].length)*m.palettes.length;
  const {best,states,truncated}=suppliers(s.palette,requirements,penalty);
  if(!best)return truncated?{truncated}:undefined;
  const paths=s.paths.map(()=>[]);
  let ambiguous=0;
  for(let i=0;i<m.h;i++)for(let j=0;j<m.w;j++){
    const {from,value}=requirements[i*m.w+j];
    const choices=from.filter(k=>best[k]===value);
    if(choices.length>1)ambiguous++;
    const a=Number((preferRow?choices[0]:choices.at(-1))===i);
    paths[i].push(a);paths[m.h+j].push(1-a);
  }
  return {best,paths,states,ambiguous};
}
export function compile(m,s,solution,order){
  const {best,paths}=solution;
  const actions=[],blocks=[];
  const ids=order??repeated(best.length,i=>i).sort((i,j)=>Number(j===s.selected)-Number(i===s.selected));
  for(const i of ids){
    const remaining=paths[i].slice(s.paths[i].length);
    if(!remaining.length&&best[i]===hue(s,i))continue;
    const at=actions.length;
    if(i!==s.selected||best[i]!==hue(s,i)||at){
      const j=s.palette[i].indexOf(best[i]);
      actions.push(click(m.point(m.controls[i][j])));
    }
    for(const layer of remaining)actions.push(act(m.axes[i<m.h?(layer?0:1):(layer?3:2)]));
    blocks.push({id:i,at,size:actions.length-at});
  }
  return {actions,blocks};
}
