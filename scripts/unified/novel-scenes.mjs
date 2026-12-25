// An evaluation-only task generator. No supplier, learner, renderer or
// reference path is shared with the agent. Each triplet has identical
// pixels, input vocabulary, observable goal and shortest path length.
// Only the response to an intervention changes.
import assert from 'node:assert/strict';

export const dynamics=['ordered','scrambled','alternating'];
export const displays=['outline','corners'];
export const menus=['points','keys'];
export const allowance=24;
const range=n=>Array.from({length:n},(_,i)=>i);
function random(seed){
  assert(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff);
  let x=seed;
  return n=>{
    let z=x=(x+0x6d2b79f5)>>>0;
    z=Math.imul(z^(z>>>15),z|1);
    z^=z+Math.imul(z^(z>>>7),z|61);
    return Math.floor(((z^(z>>>14))>>>0)/2**32*n);
  };
}
function shuffle(a,draw){
  const out=a.slice();
  for(let i=a.length-1;i>0;i--){
    const j=draw(i+1);
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function generators(draw){
  const sites=range(12);
  // One long orbit and two shorter orbits intersect. The random
  // conjugacy keeps both the arities and the algebra of the commands.
  const walk=[0,1,2,3,7,11,10,9,8,4,5,6];
  const cross=shuffle(range(4),draw).slice(0,2).map(i=>[i,i+4,i+8]);
  function make(cycles){
    const p=sites.slice();
    for(const c of cycles)c.forEach((i,j)=>{p[i]=c[(j+1)%c.length]});
    return [p,sites.map(i=>p.indexOf(i))];
  }
  const order=shuffle(sites,draw);
  const simple=make([walk]).concat(make(cross));
  const other=simple.map(p=>sites.map(i=>order[p[order.indexOf(i)]]));
  const initial=shuffle(range(4),draw);
  // The second phase exchanges the functions of two control pairs.
  const mapped=ps=>initial.map(i=>ps[i]);
  return {ordered:[mapped(simple)],scrambled:[mapped(other)],
    alternating:[mapped(other),mapped([other[2],other[3],other[0],other[1]])]};
}
export function forward(state,command,rules){
  const p=rules[state.phase][command];
  const cells=state.cells.slice();
  for(let i=0;i<p.length;i++)cells[p[i]]=state.cells[i];
  return {cells,phase:(state.phase+1)%rules.length};
}

function distances(start,rules){
  const queue=[{cells:start,phase:0,cost:0}];
  const visited=new Set(),first=new Map();
  for(const state of queue){
    const key=state.cells.join('');
    if(visited.has(key+'/'+state.phase))continue;
    visited.add(key+'/'+state.phase);
    if(!first.has(key))first.set(key,state.cost);
    if(state.cost<7)for(let c=0;c<4;c++){
      queue.push({...forward(state,c,rules),cost:state.cost+1});
    }
  }
  return first;
}
export function design(seed){
  const draw=random(seed);
  for(let tryNo=0;tryNo<256;tryNo++){
    const laws=generators(draw);
    const start=shuffle([1,1,2,...range(9).map(()=>0)],draw);
    const maps=dynamics.map(k=>distances(start,laws[k]));
    const options=[...maps[0]].filter(([key,d])=>d>=3&&maps.every(m=>m.get(key)===d));
    if(!options.length)continue;
    const [target,distance]=options[draw(options.length)];
    const colors=shuffle(range(16),draw).slice(0,6);
    const points=range(12).map(i=>[12+i%4*13,11+Math.floor(i/4)*13]);
    const buttons=[[11,53],[25,53],[39,53],[53,53]];
    const rotate=draw(4),flip=draw(2);
    const orient=([i,j])=>{
      if(flip)i=63-i;
      for(let k=0;k<rotate;k++)[i,j]=[63-j,i];
      return [i,j];
    };
    return {seed,start,target:target.split('').map(Number),distance,laws,colors,
      points:points.map(orient),buttons:buttons.map(orient)};
  }
  throw Error('No matched trial for seed '+seed);
}
const instructions=menu=>menu==='points'?[6]:[1,2,3,4];
function inside([x,y],[i,j],k){
  const a=Math.abs(x-i),b=Math.abs(y-j);
  return k%2===0?Math.max(a,b)<=3:a+b<=3;
}
function drawFrame(trial,display,menu,cells){
  const {points,colors,buttons,target}=trial;
  const rows=range(64).map(()=>Array(64).fill(colors[0]));
  for(const [k,[x,y]] of points.entries()){
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(Math.max(Math.abs(i),Math.abs(j))<=1)rows[y+j][x+i]=colors[1+cells[k]];
      if(target[k]&&Math.max(Math.abs(i),Math.abs(j))===4&&
        (display==='outline'||Math.min(Math.abs(i),Math.abs(j))>=3))
        rows[y+j][x+i]=colors[1+target[k]];
    }
  }
  if(menu==='points')for(const [k,[x,y]] of buttons.entries()){
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      if(inside([x+i,y+j],[x,y],k))rows[y+j][x+i]=colors[4+Math.floor(k/2)];
    }
  }
  return rows;
}
// The caller sees only the frame and controls. Undo and reset restore
// the full state, including the unobserved phase, and each cost one move.
export function world(trial,law,display,menu){
  assert(dynamics.includes(law)&&displays.includes(display)&&menus.includes(menu));
  const ids=instructions(menu),rules=trial.laws[law];
  const history=[{cells:trial.start,phase:0}];
  let cost=0;
  const observe=()=>{
    const {cells}=history.at(-1);
    const won=cells.every((x,i)=>x===trial.target[i]);
    return {won,left:allowance-cost,ids:ids.slice(),canUndo:history.length>1,
      rows:drawFrame(trial,display,menu,cells)};
  };
  function send({d,point}){
    assert(cost<allowance);
    if(d==='undo'){
      assert(history.length>1);history.pop();
    }else if(d==='reset')history.length=1;
    else{
      assert(ids.includes(d));
      if(d===6)assert(point.length===2&&point.every(x=>Number.isInteger(x)&&x>=0&&x<64));
      const c=d===6?trial.buttons.findIndex((p,k)=>inside(p,point,k)):d-1;
      const current=history.at(-1);
      history.push(c<0?current:forward(current,c,rules));
    }
    cost++;
    return observe();
  }
  return {observe,send};
}

// Uniform over effective controls, with knowledge of their locations
// but no knowledge of transitions. Calculate its probability of at
// least one success exactly by absorbing any winning probability mass.
export function chance(trial,law){
  const rules=trial.laws[law];
  let nodes=[{state:{cells:trial.start,phase:0},mass:1}],win=0;
  for(let time=0;time<allowance;time++){
    const next=new Map();
    for(const {state,mass} of nodes)for(let c=0;c<4;c++){
      const n=forward(state,c,rules);
      if(n.cells.every((v,i)=>v===trial.target[i])){win+=mass/4;continue}
      const key=n.phase+'/'+n.cells.join('');
      if(!next.has(key))next.set(key,{state:n,mass:0});
      next.get(key).mass+=mass/4;
    }
    nodes=[...next.values()];
  }
  assert(Math.abs(win+nodes.reduce((n,t)=>n+t.mass,0)-1)<1e-9);
  return win;
}
