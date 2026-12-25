import {sorted} from './attraction-field.mjs';

export function calibrate(m){
  m.hulls=m.templates.map(shape=>{
    if(!shape)return;
    const x=shape.map(p=>p[0]),y=shape.map(p=>p[1]);
    return [Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)];
  });
  m.squares=m.sizes.map(n=>{
    const l=-(n>>1),r=l+n-1;
    return [l,r,l,r];
  });
  m.orders=[m.goals.filter(g=>!g.mobile).map(g=>g.k),
    m.goals.filter(g=>g.mobile).map(g=>g.k)];
  return m;
}
export const clip=(v,l,h)=>Math.min(h,Math.max(l,v));
export const squareDistance=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
export const separation=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const delta=(a,b,d)=>clip(b-a,-d,d);
export function reached(m,t,p,mobile=false){
  const [l,r,u,b]=mobile?m.hulls[t.k]:m.squares[t.k];
  const x=p.x-t.x,y=p.y-t.y;
  return Math.max(0,l-x,x-r)**2+Math.max(0,u-y,y-b)**2<=m.radius*m.radius;
}
export function touch(m,a,b,other=false){
  const [x1,x2,y1,y2]=m.hulls[a.k],d=(other?m.hulls:m.squares)[b.k];
  const x=b.x-a.x,y=b.y-a.y;
  return x1<=x+d[1]&&x2>=x+d[0]&&y1<=y+d[3]&&y2>=y+d[2];
}
export function receiving(m,t){
  return m.zones.findIndex(z=>Math.max(Math.abs(z.x-t.x),Math.abs(z.y-t.y))<=z.half);
}
function accepted(m,bodies,order){
  const used=[];
  for(const k of order){
    const i=bodies.findIndex((t,j)=>t.k===k&&!used.includes(j)&&receiving(m,t)>=0);
    if(i<0)return false;
    used.push(i);
  }
  return true;
}
export function filled(m,s){
  return accepted(m,s.blocks,m.orders[0])&&accepted(m,s.mobiles,m.orders[1]);
}
export const equivalent=a=>a.reduce((n,t)=>n+2**t.k,0);
export function nearest(t,blocks,m){
  let r,d=Infinity;
  for(const b of blocks){
    const k=squareDistance(t,b);
    if(k<d||m&&k===d&&centreDistance(m,t,b)<centreDistance(m,t,r)){d=k;r=b}
  }
  return r;
}
function centreDistance(m,t,b){
  const half=m.sizes[b.k]%2===0 ? .5:0;
  return (b.x-half-t.x)**2+(b.y-half-t.y)**2;
}
export function impulse(t,p){
  const x=p.x-t.x,y=p.y-t.y,l=Math.hypot(x,y)||1;
  return [Math.round(x*3.4/l),Math.round(y*3.4/l)];
}
function bound(m,t,mobile){
  const [l,r,u,b]=(mobile?m.hulls:m.squares)[t.k];
  t.x=clip(t.x,-l,m.w-r-1);
  t.y=clip(t.y,m.top-u,m.h-b-1);
}
function degrade(m,t,a){
  const x=t.x-a.x,y=t.y-a.y,l=Math.hypot(x,y)||1;
  const shift=(m.sizes[t.k-1]>>1)-(m.sizes[t.k]>>1);
  t.x+=Math.round(10*x/l)+shift;
  t.y+=(x||y?Math.round(10*y/l):-10)+shift;
  t.k--;
  bound(m,t,false);
}
const clean=({x,y,k})=>({x,y,k});
function done(blocks,mobiles,events,won,ticks){
  return {s:{blocks:sorted(blocks.map(clean)),mobiles:sorted(mobiles.map(clean))},events,won,ticks};
}
// Mobility, contact and type changes run on different clocks.
// A square changes rank at the end of the attraction, whereas
// mobile contacts can pre-empt a later part of the same click.
export function simulate(m,s,p){
  const events=[];
  const blocks=s.blocks.map(t=>({...t,held:reached(m,t,p)}));
  const mobiles=s.mobiles.map(t=>({...t,held:reached(m,t,p,true),velocity:impulse(t,p)}));
  const reset=reason=>({s,won:false,events:[...events,{reason,kind:'reversion'}],ticks:4});
  const crowd=mobiles.filter(t=>t.held);
  if(crowd.length>2||crowd.length===2&&crowd[0].k!==crowd[1].k)return reset('crowded influence');
  const linked=blocks.filter(t=>t.held);
  if(linked.length>2||linked.length===2&&linked[0].k!==linked[1].k)return reset('incompatible load');
  for(let tick=1;tick<=4;tick++){
    for(const b of blocks)if(b.held&&!b.still){
      b.x+=delta(b.x,p.x,4);b.y+=delta(b.y,p.y,4);bound(m,b,false);
    }
    for(const a of mobiles)if(!a.still){
      if(a.held&&a.k===0){
        a.x+=a.velocity[0];a.y+=a.velocity[1];
      }else{
        const t=a.held?p:nearest(a,blocks.filter(x=>!x.still),m);
        const speed=a.held?4:a.k===2?2:1;
        if(t){a.x+=delta(a.x,t.x,speed);a.y+=delta(a.y,t.y,speed)}
      }
      bound(m,a,true);
    }
    for(let i=0;i<mobiles.length;i++)for(let j=i+1;j<mobiles.length;j++){
      const a=mobiles[i],b=mobiles[j];
      if(!touch(m,a,b,true))continue;
      if(a.k!==b.k)return reset('unlike mobile contact');
      if(!m.templates[a.k+1])return reset('unknown product');
      const u={x:Math.floor((a.x+b.x)/2),y:Math.floor((a.y+b.y)/2),k:a.k+1,still:true};
      events.push({kind:'mobile-pair',k:u.k,tick});
      mobiles[i]=u;mobiles.splice(j--,1);
    }
    for(const a of mobiles)if(!a.held&&!a.still)for(const b of blocks)if(!b.still&&touch(m,a,b)){
      if(!b.k||!m.squares[b.k-1])return reset('irreducible contact');
      events.push({kind:'demotion',k:b.k-1,tick});
      degrade(m,b,a);a.still=b.still=true;
      break;
    }
    if(tick===4){
      for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++){
        const a=blocks[i],b=blocks[j];
        if(a.x!==b.x||a.y!==b.y)continue;
        if(a.k!==b.k||!m.squares[a.k+1])return reset('incompatible load');
        a.k++;bound(m,a,false);
        events.push({kind:'block-pair',k:a.k,tick});
        blocks.splice(j--,1);
      }
    }
    if(filled(m,{blocks,mobiles}))return done(blocks,mobiles,events,true,tick);
  }
  // A hit is followed by a visible shake. A directed unmerged
  // impulse can persist for the extra frame before recoil.
  if(events.some(e=>e.kind==='demotion'&&e.tick===1))for(const a of mobiles)
    if(a.held&&!a.still&&!a.k){
      a.x+=a.velocity[0];a.y+=a.velocity[1];
      bound(m,a,true);
    }
  return done(blocks,mobiles,events,false,4);
}
