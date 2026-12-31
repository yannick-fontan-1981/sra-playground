// Synthetic examiner only. No learner, transition library, knowledge
// catalogue, native runner or hidden panel is imported here.
export const initial=t=>({units:t.start.slice(),free:t.start.map(()=>0),pending:null});
export const actions=t=>[-1,...t.start.map((_,j)=>j)];
const count=(s,i)=>s.units[i]+s.free[i];
const turn=(x,k)=>(3+x+k)%3;
const ordered=xs=>xs.slice().sort((a,b)=>a-b);

export function credit(t,s){
  const a=t.bag?ordered(s.units):s.units,b=t.bag?ordered(t.goal):t.goal;
  return a.every((u,j)=>u===b[j]);
}

export function advance(t,s,act){
  const next={units:s.units.slice(),free:s.free.slice(),pending:null};
  // Eligibility is sampled before the old impulse is delivered.
  const {units:v}=next;
  if(s.pending!=null)v[s.pending]=turn(v[s.pending],t.direction);
  if(act<0)return next;
  const a=count(s,t.link[act]),b=count(s,t.other[act]);
  let enabled;
  switch(t.rule){
    case 'single':enabled=a>0;break;
    case 'switched':enabled=b>0;break;
    case 'joint':enabled=a>0&&b>0;break;
    case 'parity':enabled=(a+b)%2===1;break;
    case 'absent':enabled=a===0;break;
    default:throw Error('Undefined gate');
  }
  if(!enabled)return next;
  const j=t.other[act];
  switch(t.dynamics){
    case 'flow':{
      if(v[act]<2&&v[j]>0){v[j]-=1;v[act]+=1}
      break;
    }
    case 'signs':v[act]=turn(v[act],t.direction);break;
    case 'lag':{
      v[act]=turn(v[act],1);
      next.pending=j;
      break;
    }
    case 'record':{
      if(t.start[act]===0)v[act]=Math.min(v[act]+1,2);
      else if(v[act]){
        v[act]--;
        if(t.reappears)next.free[act]++;
      }
      break;
    }
    default:throw Error('Undefined actuator');
  }
  return next;
}

const imagePoint=(style,x,y)=>{
  if(style.mirror)x=63-x;
  for(let r=0;r<style.spin;r++)[x,y]=[63-y,x];
  return [x,y];
};
const box=(style,cx,cy,w,h)=>{
  const [x,y]=imagePoint(style,cx-w,cy-h),[r,s]=imagePoint(style,cx+w,cy+h);
  return [Math.min(x,r),Math.min(y,s),Math.max(x,r),Math.max(y,s)];
};
export const panels=style=>style.places.map(([x,y])=>box(style,x,y,6,5));
export function translate(style,command){
  if(command.d===5&&!command.p)return -1;
  if(command.d!==6||!Array.isArray(command.p)||command.p.length!==2||
    !command.p.every(x=>Number.isSafeInteger(x)&&x>=0&&x<64))throw Error('Invalid command');
  const [x,y]=command.p;
  return panels(style).findIndex(([a,b,c,d])=>x>=a&&y>=b&&x<=c&&y<=d);
}
export function render(t,s,style){
  const rows=Array.from({length:64},()=>Array(64).fill(style.bg));
  const set=(x,y,value)=>{
    const [a,b]=imagePoint(style,x,y);
    if(rows[b]?.[a]!==style.bg||value===style.bg)throw Error('Invalid overlap');
    rows[b][a]=value;
  };
  function border(x,y,w,h,color){
    for(let i=-w;i<=w;i++){set(x+i,y-h,color);set(x+i,y+h,color)}
    for(let i=1-h;i<h;i++){set(x-w,y+i,color);set(x+w,y+i,color)}
  }
  const {ink}=style;
  for(const [i,[x,y]]of style.places.entries()){
    const holder=ink[i],label=style.labels[i],c=t.compact?t.link[i]:t.other[i],
      d=t.compact?t.other[i]:t.link[i],k=style.fat?1:0;
    border(x,y,6,5,holder);
    for(let u=0;u<=k;u++)for(let v=0;v<=k;v++)set(x-3+u,y-3+v,ink[c]);
    for(let u=0;u<3+k;u++)set(x+1+u,y-3,ink[d]);
    for(let u=0;u<s.units[i];u++)for(let dx=0;dx<=k;dx++)for(let dy=0;dy<=k;dy++)
      set(x-3+u*5+dx,y+1+dy,holder);
    const h=y+11;
    border(x,h,4,2,label);
    for(let j=0;j<style.samples[i];j++)set(x-2+4*j,h,label);
    for(let j=0;j<s.free[i];j++)set(3+i*10+4*j,60,holder);
  }
  return rows;
}
