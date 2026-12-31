// Development-only environment. No reader import and no answers in
// observable frames. The same drawing covers either hidden association.
import assert from 'node:assert/strict';

const equal=(p,q)=>p[0]===q[0]&&p[1]===q[1];
const manhattan=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
const times=n=>Array.from({length:n},(_,i)=>i);
const site=(m,i)=>[i%m.width,Math.floor(i/m.width)];
const point=(m,i)=>{
  if(m.places)return m.places[i];
  const [x,y]=site(m,i);
  return [m.origin[0]+m.step*x,m.origin[1]+m.step*y];
};
const group=(m,i)=>m.banks.findIndex(g=>g.includes(i));

function reaches(m,x,y){
  if(x===y)return false;
  if(m.places)return true;
  const p=site(m,x),q=site(m,y);
  if(m.jump){
    const steps=p.map((x,i)=>Math.abs(x-q[i])).sort((a,b)=>a-b);
    return equal(steps,m.jump);
  }
  if(m.arrows){
    const [u,v]=m.arrows[x]??[0,0];
    const d=manhattan(p,q);
    return equal(q,[p[0]+d*u,p[1]+d*v]);
  }
  return manhattan(p,q)===1&&!m.cuts?.some(([a,b])=>a===x&&b===y||b===x&&a===y);
}

export function draw(m,s){
  const [back,base,rim,pawn,accent,first,second,rail,light]=m.colors;
  const rows=times(64).map(()=>Array(64).fill(back));
  const paint=(x,y,tone)=>{
    assert(x>=0&&y>=0&&x<64&&y<64);
    rows[y][x]=tone;
  };
  const square=(x,y,n,c,open=false)=>{
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)
      if(!open||Math.max(Math.abs(i),Math.abs(j))===n)paint(x+i,y+j,c);
  };
  function stripe(x,y,k,c){
    for(let i=0;i<k;i++)paint(x,y+i,c);
  }
  function arrow(x,y,[u,v],c){
    for(let i=-2;i<=2;i++)paint(x+u*i,y+v*i,c);
    for(let i=1;i<=2;i++)for(const sign of [1,-1])
      paint(x+(2-i)*u+sign*i*v,y+(2-i)*v+sign*i*u,c);
  }
  const t=m.step/2;
  for(const i of times(m.count)){
    const [x,y]=point(m,i);
    const live=!m.places&&i===s.at;
    const which=group(m,i),hue=[first,second][which];
    const lighted=m.jump&&reaches(m,s.at,i);
    if(!m.places)square(x,y,t-1,live?pawn:lighted?light:base);
    if(i===m.goal){
      if(m.places)square(x,y,4,base);
      square(x,y,4,rim,true);
      // The total amount of ink does not change. Only the distribution
      // relative to the struck attribute is potentially informative.
      const signal=m.silent?0:s.signal;
      const a=3+signal,b=3-signal;
      const sign=m.turned?-1:1;
      stripe(x+2*sign,y-2,a,first);
      stripe(x-2*sign,y-2,b,second);
    }else if(m.places){
      if(which>=0&&!s.used.includes(i))square(x,y,1,hue);
      else square(x,y,1,light,true);
    }else if(m.arrows){
      arrow(x,y,m.arrows[i],live?accent:which>=0&&!s.used.includes(i)?hue:rail);
      if(live)square(x,y,t,accent,true);
    }else{
      if(which>=0&&!s.used.includes(i))stripe(x-1,y-3,3,hue);
      if(live){square(x,y,2,accent,true);square(x,y,1,pawn)}
    }
  }
  for(const [l,r]of m.cuts??[]){
    const [x,y]=point(m,l),[u,v]=point(m,r);
    square((x+u)/2,(y+v)/2,1,rail);
  }
  return rows;
}

export function initialModel(m){
  assert(m.banks.length===2&&m.banks.every(x=>x.length));
  assert.equal(new Set(m.colors).size,m.colors.length);
  assert.equal(new Set(m.banks.flat()).size,m.banks.flat().length);
  assert(m.banks.flat().every(i=>i>=0&&i<m.count&&i!==m.goal&&i!==m.start));
  assert(m.start!==m.goal&&[0,1].includes(m.cause)&&[-1,1].includes(m.polarity));
  return {at:m.start,used:[],signal:0};
}
export function forward(m,s,i){
  if(i<0||i>=m.count||!reaches(m,s.at,i))return {state:s,credit:false};
  if(i===m.goal){
    const ready=m.banks[m.cause].every(u=>s.used.includes(u));
    const clean=!m.exclusive||s.used.every(u=>group(m,u)===m.cause);
    return {state:s,credit:ready&&clean};
  }
  const u=group(m,i);
  if(m.places&&u===-1)return {state:s,credit:false};
  const next={...s,at:m.places?s.at:i};
  if(u!==-1&&!s.used.includes(i)){
    next.used=[...s.used,i].sort((a,b)=>a-b);
    next.signal=m.polarity*(u===m.cause?1:-1)*(u===0?1:-1);
  }
  return {state:next,credit:false};
}
export function centers(m){return times(m.count).map(i=>point(m,i))}

export function machine(m){
  let state=initialModel(m),left=m.budget,win=false;
  const old=[];
  function show(){
    if(win)return {credit:true};
    return {frame:draw(m,state),menu:[6,7],remaining:left,credit:false};
  }
  function send(action){
    assert(!win&&left>0);
    left--;
    if(action.host){
      assert(old.length&&['undo','reset'].includes(action.host));
      state=action.host==='undo'?old.pop():initialModel(m);
      if(action.host==='reset')old.length=0;
    }else{
      old.push(state);
      const i=action.d===6?times(m.count).findIndex(i=>{
        const p=point(m,i);
        return Math.max(...p.map((x,j)=>Math.abs(x-action.p[j])))<m.step/2;
      }):-1;
      const next=forward(m,state,i);
      state=next.state;win=next.credit;
    }
    return show();
  }
  return {show,send};
}

export function development(){
  const common={
    origin:[10,10],step:12,width:4,count:16,start:0,
    goal:15,banks:[[2,11],[8,13]],colors:[3,7,4,8,0,10,12,5,11],
    budget:18,cause:0,polarity:1,exclusive:true
  };
  return [
    {...common},
    {...common,arrows:[[1,0],[0,1],[0,1],[0,1],[0,1],[-1,0],[-1,0],[0,1],
      [1,0],[0,1],[1,0],[0,1],[1,0],[1,0],[1,0],[0,0]]},
    {...common,places:[[5,5],[39,5],[34,25],[51,46],[20,51]],width:1,
      count:5,start:-1,goal:2,banks:[[0,3],[1,4]]}
  ];
}
