// Recover a second set of controls from visible links across a separator.
// No assumption about the number of terminals, palette, screen side,
// actuator shape or pitch. A link is a proposal to test on selection.
import { dirs, parts } from './causal-relations.mjs';
import { correspond } from './assignments.mjs';
import { groups, mode, range } from './skill-geometry.mjs';

const gcd=(a,b)=>b?gcd(b,a%b):a;
function pitch(rows){
  let n=gcd(rows.length,rows[0].length);
  for(let y=0;y<rows.length&&n>1;y++)for(let x=0;x<rows[0].length&&n>1;x++){
    if(x&&rows[y][x]!==rows[y][x-1])n=gcd(n,x);
    if(y&&rows[y][x]!==rows[y-1][x])n=gcd(n,y);
  }
  return n;
}

function basis(rows,turn,s){
  const w=rows[0].length/s,h=rows.length/s;
  const W=turn%2?h:w,H=turn%2?w:h;
  const point=(x,y)=>{
    const [i,j]=turn===0?[x,y]:turn===1?[w-1-y,x]:turn===2?[w-1-x,h-1-y]:[y,h-1-x];
    return [Math.floor((Math.floor(i)+.5)*s),Math.floor((Math.floor(j)+.5)*s)];
  };
  const ink=(frame,x,y)=>{
    const [i,j]=point(x,y);
    return frame[j]?.[i];
  };
  const edge=ink(rows,0,0);
  for(let x=1;x<W;x++)if(ink(rows,x,0)!==edge)return;
  let split;
  for(let y=1;y<H-1;y++){
    if(ink(rows,0,y)!==edge||ink(rows,W-1,y)!==edge)return;
    if(range(W).every(x=>ink(rows,x,y)===edge)){split=y;break;}
  }
  if(!split)return;
  const grid=range(H).map(y=>range(W).map(x=>ink(rows,x,y)));
  const ground=mode(grid.slice(1,split).flat());
  if(ground===edge)return;
  const [x0,y0]=point(0,0);
  const arrow=n=>{
    const [x,y]=point(n,0);
    return dirs.findIndex(([dx,dy])=>dx*s===x-x0&&dy*s===y-y0);
  };
  return {grid,ground,edge,split,W,H,s,turn,point,ink,forward:arrow(1),backward:arrow(-1)};
}

function inputPorts({grid,edge,ground,split,W}){
  const ports=[];
  for(let y=1;y<split;y++)for(let x=1;x<W-1;x++){
    const tip=grid[y][x];
    if(tip===edge||tip===ground)continue;
    for(const [dx,dy]of dirs.slice(1)){
      const at=(i,j)=>grid[y+dy*i+dx*j]?.[x+dx*i-dy*j];
      const inside=at(-1,0);
      if(at(1,0)!==ground||at(0,-1)!==edge||at(0,1)!==edge)continue;
      if(inside==null||[ground,edge,tip].includes(inside)||at(-2,0)!==inside)continue;
      if(at(-1,-1)===inside&&at(-1,1)===inside)ports.push({x,y,dx,dy,tip});
    }
  }
  return ports;
}

function landmarks(m){
  const {grid,edge,ground,split,W}=m;
  const field=grid.slice(0,split);
  const result=[];
  // A marked singleton inside an outline homologous to the solid nodes
  // suggests the final receiver. Only a credit can corroborate this role.
  for(const [c,items]of groups(parts(field),p=>p.ink)){
    if([ground,edge].includes(c))continue;
    const nodes=items.filter(p=>p.w>1&&p.h>1&&p.size*2>=p.w*p.h&&p.w%2&&p.h%2)
      .map(p=>({x:p.x+(p.w-1)/2,y:p.y+(p.h-1)/2,r:(Math.min(p.w,p.h)-1)/2}));
    if(!nodes.length)continue;
    for(let y=1;y<split;y++)for(let x=1;x<W-1;x++){
      if(grid[y][x]!==c)continue;
      const rays=dirs.slice(1).map(([dx,dy])=>{
        let d=1;
        while(grid[y+dy*d]?.[x+dx*d]===ground)d++;
        return {d,c:grid[y+dy*d]?.[x+dx*d]};
      });
      const line=rays[0].c;
      if(line===undefined||[edge,c].includes(line)||rays.some(a=>a.c!==line||a.d<2))continue;
      if(rays[0].d!==rays[1].d||rays[2].d!==rays[3].d)continue;
      const target={x,y,r:Math.min(...rays.map(t=>t.d))-1};
      result.push({ink:c,nodes,target});
    }
  }
  return result;
}

function controls(m,nodes,simultaneous){
  const {grid,ground,edge,split,W}=m;
  const candidates=[];
  for(const wire of new Set(grid[split+1])){
    if(wire===ground||wire===edge)continue;
    const shapes=grid.map((r,y)=>r.map(c=>Number(y>split&&c!==ground&&c!==edge&&c!==wire)));
    const symbols=parts(shapes).filter(q=>q.ink&&q.w>1&&q.h>1);
    for(const [shape,pieces]of groups(symbols,p=>p.shape)){
      if(pieces.length!==nodes.length)continue;
      const panels=pieces.map(({x,y,w,h})=>{
        const cells=[];
        for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(shapes[j][i])cells.push([i,j]);
        return {x:x+(w-1)/2,y:y+(h-1)/2,w,h,cells};
      });
      const mapping=[],scores=[];
      let score=0;
      for(const p of panels){
        const fits=nodes.map((q,index)=>{
          let hits=0,count=0;
          for(let y=q.y+q.r+1;y<p.y-(p.h-1)/2;y++){
            if(y===split)continue;
            const x=q.x+(y-q.y)*(p.x-q.x)/(p.y-q.y);
            count++;
            if([Math.ceil(x),Math.floor(x)].some(i=>i>=0&&i<W&&grid[y][i]===wire))hits++;
          }
          return {index,quality:hits/Math.max(1,count)};
        });
        if(simultaneous){
          scores.push(fits.map(q=>q.quality));
          continue;
        }
        fits.sort((a,b)=>b.quality-a.quality);
        if(fits[0].quality<.5||fits[0].quality===fits[1]?.quality)break;
        score+=fits[0].quality;
        mapping.push(fits[0].index);
      }
      if(simultaneous){
        const binding=correspond(scores,.5);
        if(!binding)continue;
        score=binding.score;
        mapping.push(...binding.mapping);
      }
      if(new Set(mapping).size!==nodes.length)continue;
      candidates.push({panels:nodes.map((_,i)=>panels[mapping.indexOf(i)]),wire,score,shape});
    }
  }
  candidates.sort((a,b)=>b.score-a.score);
  return candidates[0]?.score===candidates[1]?.score?undefined:candidates[0];
}

export function linkedControls(rows,menu,simultaneous=false){
  if(!menu.includes('ACTION6'))return;
  const s=pitch(rows),candidates=[];
  for(let turn=0;turn<4;turn++){
    const m=basis(rows,turn,s);
    if(!m||![m.forward,m.backward].every(id=>menu.includes('ACTION'+id)))continue;
    const ports=inputPorts(m);
    if(ports.length!==1)continue;
    const source=ports[0];
    for(const {ink,nodes,target}of landmarks(m)){
      const linked=controls(m,nodes,simultaneous);
      if(!linked)continue;
      const {panels,shape,wire,score}=linked;
      const read=frame=>panels.map(p=>p.cells.map(([x,y])=>m.ink(frame,x,y)).join(','));
      const selected=frame=>{
        const hits=nodes.map((p,i)=>m.ink(frame,p.x,p.y)!==ink?i:-1).filter(i=>i>=0);
        return hits.length===1?hits[0]:undefined;
      };
      candidates.push({nodes,panels,target,source,shape,wire,score,read,selected,
        turn,scale:s,forward:m.forward,backward:m.backward,point:m.point});
    }
  }
  if(candidates.length===1)return candidates[0];
}
