// Repeated rows in a visible table may be relations between two
// multisets. Treat the intervening drawing as a glyph with a variable
// binding. Geometry and ink are observations. Which way the relation
// reads and what it does still need evidence from a transaction.
import {indices as range} from './collections.mjs';
import {by,grain} from './scene.mjs';
import {decompose} from './glyph-parts.mjs';
import {explanation} from './glyph-dynamics.mjs';

export function rim(rows,{x,y,r,b},margin=0){
  const l=x-margin,t=y-margin,w=r+margin,h=b+margin,k=rows[t]?.[l];
  if(k==null)return;
  for(let i=l;i<=w;i++)if(rows[t][i]!==k||rows[h]?.[i]!==k)return;
  for(let j=t+1;j<h;j++)if(rows[j][l]!==k||rows[j][w]!==k)return;
  return k;
}
const aligned=(a,b)=>a.b===b.b&&a.y===b.y;
const gap=(a,b)=>b.x-a.r-1;
function divider(rows,l,r){
  if(gap(l,r)<3||!aligned(l,r))return;
  const paper=rows[l.y][l.r+1],points=[];
  for(let y=l.y;y<=l.b;y++){
    if(rows[y][l.r+1]!==paper||rows[y][r.x-1]!==paper)return;
    for(let x=l.r+2;x<r.x-1;x++){
      const ink=rows[y][x];
      if(ink!==paper)points.push([x,y,ink]);
    }
  }
  const sign=decompose(points);
  if(!sign||sign.slots.length!==1||sign.slots[0].parts.length!==1)return;
  const gate=sign.slots[0].address;
  return {paper,gate,mark:explanation(sign)};
}
function blank(rows,l,r,paper,bound){
  if(gap(l,r)<1||gap(l,r)>=bound||!aligned(l,r))return false;
  for(let y=l.y;y<=l.b;y++)for(let x=l.r+1;x<r.x;x++)if(rows[y][x]!==paper)return false;
  return true;
}

export function* clauses(rows,badges){
  const candidates=[];
  for(const items of by(badges.filter(t=>t.solid),t=>t.y).values()){
    items.sort((a,b)=>a.x-b.x);
    for(let j=0;j+1<items.length;j++){
      const sign=divider(rows,items[j],items[j+1]);
      if(!sign)continue;
      const {paper,gate}=sign,space=gap(items[j],items[j+1]);
      let first=j,end=j+1;
      while(first&&blank(rows,items[first-1],items[first],paper,space))first--;
      while(end+1<items.length&&blank(rows,items[end],items[end+1],paper,space))end++;
      const word=(a,b)=>items.slice(a,b+1).map(t=>t.ink);
      const from=word(first,j),to=word(j+1,end);
      if([...from,...to].some(t=>t===paper||t===gate))continue;
      candidates.push({...sign,from,to,left:items[first].x,right:items[end].r,y:items[j].y});
    }
  }
  for(const rules of by(candidates,t=>[t.mark.shape,t.left,t.paper].join('/')).values()){
    if(rules.length<2||new Set(rules.map(t=>t.y)).size!==rules.length)continue;
    const {left,paper}=rules[0];
    yield {rules,left,paper,right:Math.max(...rules.map(t=>t.right))};
  }
}

// Try both axes and directions. Keep the inverse map to the original
// observation, including its sampling period.
function* bases(s){
  const z=grain(s);
  const families=[...s.cells.values()].filter(group=>{
    const {a,b}=group[0];
    return group.length>=6&&Math.min(a,b)>=3*z&&
      group.filter(t=>t.rectangular).length>=4&&new Set(group.map(t=>t.color)).size>=3;
  });
  if(!families.length)return;
  for(const swap of [false,true])for(const reverse of [false,true]){
    const w=(swap?s.h:s.w)/z,h=(swap?s.w:s.h)/z;
    const frame={swap,reverse,z,w,h};
    const {symbols,rows,point}=alignedView(s,frame);
    for(const group of families){
      const badges=group.map(t=>symbols[t.i]).filter(t=>t.solid||rim(rows,t)===t.ink);
      if(!badges.some(t=>!t.solid))continue;
      yield {badges,rows,symbols,frame,point};
    }
  }
}

export function* printed(s){
  for(const view of bases(s))for(const table of clauses(view.rows,view.badges))
    yield {...view,...table};
}

export function alignedView(s,{swap,reverse,z,w,h}){
  if(!s||w*z!==(swap?s.h:s.w)||h*z!==(swap?s.w:s.h))return;
  const offset=Math.floor(z/2);
  const point=([x,y])=>{
    const a=(reverse?w-1-x:x)*z+offset,b=y*z+offset;
    return swap?[b,a]:[a,b];
  };
  const rows=range(h).map(y=>range(w).map(x=>{
    const [i,j]=point([x,y]);
    return s.rows[j][i];
  }));
  function project(t){
    const a=(swap?t.y:t.x)/z,c=(swap?t.s+1:t.r+1)/z-1;
    const y=(swap?t.x:t.y)/z,b=(swap?t.r+1:t.s+1)/z-1;
    const x=reverse?w-1-c:a,r=reverse?w-1-a:c;
    const p=[Math.floor((x+r)/2),Math.floor((y+b)/2)];
    return {x,r,y,b,p,ink:t.color,solid:t.rectangular};
  }
  const symbols=s.all.map(project);
  return {rows,symbols,point};
}
