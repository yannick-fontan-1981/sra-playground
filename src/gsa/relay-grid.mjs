// A sparse lattice can have holes, fixed landing sites and movable ones.
// Infer the pitch and the passenger class from several aligned silhouettes.
// The screen is a window. Positions in the plan are always in world space.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {range} from './law-program.mjs';

export const stride=4096;
export const shift=[0,-stride,stride,-1,1];
export const reverse=[0,2,1,4,3];
export const dirs=[1,2,3,4];
const flat=a=>a.length>0&&a.every(v=>v===a[0]);
const mode=a=>{
  const bins=new Map();
  for(const v of a)bins.set(v,1+(bins.get(v)??0));
  return [...bins].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
const interior=(r,x,y,n)=>r.slice(y,y+n).flatMap(t=>t.slice(x,x+n));
const edge=(r,x,y,n)=>x<0||y<0||x+n>r[0].length||y+n>r.length?[]:
  [...r[y].slice(x,x+n),...r[y+n-1].slice(x,x+n),
    ...r.slice(y+1,y+n-1).flatMap(t=>[t[x],t[x+n-1]])];
const rounded=(pixels,n)=>{
  const corners=[0,n-1,n*(n-1),n*n-1],ink=pixels[n+1];
  if(!corners.every(i=>pixels[i]===pixels[0])||ink===pixels[0])return false;
  return pixels.every((v,i)=>corners.includes(i)||v===ink);
};
const mod=(a,b)=>(a%b+b)%b;
export const xy=p=>[p-Math.round(p/stride)*stride,Math.round(p/stride)];
export const point=(m,p)=>xy(p).map((v,i)=>m.origin[i]+m.pitch*v+Math.floor(m.n/2));
export const inside=(m,p)=>point(m,p).every((v,i)=>v>=0&&v<m.size[i]);
export function tileAt(m,{x,y}){
  const [i,j]=[x,y].map((t,k)=>Math.round((t-m.origin[k]-Math.floor(m.n/2))/m.pitch));
  return i+stride*j;
}

function discs(r){
  const parts=geometricComponents(r),out=[];
  for(const {bbox:[x,y,u,v],area,color} of parts){
    const n=u-x+1;
    if(n<4||n>12||v-y+1!==n||area!==n*n-4)continue;
    const a=interior(r,x,y,n);
    if(rounded(a,n))out.push({n,x,y,ink:color,base:a[0]});
  }
  return out;
}
export function lattice(r,prior){
  const visible=discs(r);
  if(!visible.length)return;
  const poses=[],known=new Set();
  for(const {x,y,n,base} of visible){
    for(let pitch=n+1;pitch<=2*n;pitch++){
      const ox=x%pitch,oy=y%pitch;
      const id=[ox,oy,pitch,base].join();
      if(known.has(id))continue;
      known.add(id);
      const passengers=visible.filter(t=>t.n===n&&t.x%pitch===ox&&t.y%pitch===oy&&t.base===base);
      if(passengers.length<2&&base!==prior?.base)continue;
      const mats=[],background=[];
      let vacancies=0;
      for(let j=oy;j+n<=r.length;j+=pitch)for(let i=ox;i+n<=r[0].length;i+=pitch){
        const v=interior(r,i,j,n);
        if(v.every(c=>c===base)){
          const rim=edge(r,i-1,j-1,n+2);
          if(flat(rim)&&rim[0]!==base){vacancies++;mats.push(rim[0])}
        }
        if(flat(v))background.push(v[0]);
      }
      if(vacancies<2)continue;
      const score=3*passengers.length+vacancies;
      const goal=prior&&prior.base===base?prior.goal:mode(passengers.map(t=>t.ink));
      const exterior=mode(background.filter(c=>c!==base));
      poses.push({n,pitch,base,mat:mode(mats),exterior,goal,origin:[ox,oy],
        score,size:[r[0].length,r.length],...(prior?.base===base?{rail:prior.rail,deck:prior.deck,rim:prior.rim}:{})});
    }
  }
  poses.sort((a,b)=>b.score-a.score);
  const m=poses[0];
  if(!m||m.score===poses[1]?.score)return;
  return m;
}

function platforms(r,m,x,y){
  const {n,mat,base,exterior}=m;
  const a=interior(r,x,y,n),rim=edge(r,x-1,y-1,n+2),out=edge(r,x-2,y-2,n+4);
  const hasDisc=rounded(a,n),flatTile=flat(a);
  // A moving support can be clipped by the viewport. The visible rim
  // is still evidence for the substrate under a post.
  const fragments=rim.length?rim:[...Array(n).keys()].flatMap(i=>[
    r[y-1]?.[x+i],r[y+n]?.[x+i],r[y+i]?.[x-1],r[y+i]?.[x+n]
  ]).filter(x=>x!=null);
  const frame=mode(fragments);
  const principal=mode(out);
  const elevated=frame!=null&&frame!==mat&&frame!==base&&frame!==exterior&&
    (frame===m.rim||m.rim==null&&flat(rim)&&principal!=null&&principal!==frame&&
      out.filter(x=>x===principal).length>=out.length/2)&&fragments.filter(v=>v===frame).length>=Math.min(n*3,Math.max(n,fragments.length-n));
  const selected=hasDisc&&a[0]!==m.deck&&a[0]!==base&&rim.filter(x=>x===a[0]).length>=n*3;
  const surface=hasDisc||flatTile?a[0]:undefined;
  const fixed=surface===base&&!elevated||selected;
  const candidate=hasDisc&&!selected&&surface!==base&&surface!==m.deck&&rim.length&&
    !rim.includes(mat)&&!rim.includes(exterior);
  if(elevated&&!selected&&(hasDisc||flatTile)){
    m.deck??=surface;m.rail??=principal;m.rim??=frame;
  }
  const carried=(!selected&&elevated)||candidate||surface!=null&&surface===m.deck;
  const accents=[...new Set(a)];
  const centered=a[m.n+1];
  const marked=accents.length===2&&a[0]===base&&
    [a[0],a[n-1],a.at(-1),a.at(-n),centered].every(x=>x===base);
  const hinted=marked||!flatTile&&a[0]===m.deck&&accents.length===2&&!hasDisc;
  const rigid=!fixed&&!hasDisc&&!flatTile&&!hinted&&!a.includes(exterior)&&accents.length>=3&&
    (elevated||a.includes(mat))&&a.filter(t=>t===a[0]).length>=n;
  if(!(fixed||carried||rigid||hinted))return;
  // A permanent post can extend above its cell. Inspect its footprint
  // independently of a surrounding movable rim.
  if(carried&&!elevated&&surface!==m.deck&&!candidate)return;
  if(carried&&!flatTile&&!hasDisc&&!rigid&&!hinted)return;
  return {mobile:!!carried,ink:hasDisc?a[n+1]:rigid?'post':null,
    hint:hinted,selected};
}

// Register scrolling against the previous picture, ignoring the empty
// exterior and preferring stationary terrain over a single moving carrier.
function displacement(m,r){
  const old=m.last,[w,h]=m.size;
  if(!old)return [0,0];
  let changed=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)changed+=+(old[y][x]!==r[y][x]);
  if(changed<m.pitch*m.pitch*3)return [0,0];
  let anchor=discs(r).find(t=>t.n===m.n&&t.base===m.base);
  if(!anchor){
    const x=geometricComponents(r).find(t=>t.rectangular&&t.area===m.n*m.n&&
      t.color===m.base&&t.bbox[2]-t.bbox[0]+1===m.n);
    if(x)anchor={x:x.bbox[0],y:x.bbox[1]};
  }
  const candidates=(i)=>anchor?
    range(2*Math.ceil(0.8*m.size[i]/m.pitch)+1).map(t=>
      mod((i?anchor.y:anchor.x)-m.origin[i],m.pitch)+(t-Math.ceil(0.8*m.size[i]/m.pitch))*m.pitch):
    range(m.size[i]-1).map(z=>z-Math.floor((m.size[i]-1)/2));
  let best=-Infinity,shift=[0,0];
  const test=(dx,dy)=>{
    let score=0;
    for(let y=Math.max(0,-dy);y<Math.min(h,h-dy);y++){
      for(let x=Math.max(0,-dx);x<Math.min(w,w-dx);x++){
        const c=old[y][x],d=r[y+dy][x+dx];
        if(c===m.exterior&&d===m.exterior)continue;
        score+=c===d?1:-1;
      }
    }
    score-=0.2*(Math.abs(dx)+Math.abs(dy));
    if(score>best){best=score;shift=[dx,dy]}
  };
  const a=candidates(0),b=candidates(1);
  test(0,0);
  if(anchor){for(const dx of a)for(const dy of b)test(dx,dy)}
  else{for(const dx of a)test(dx,0);for(const dy of b)test(0,dy)}
  return shift;
}

function readGrid(m,r){
  const items=new Map(),fixed=new Set(),mobile=new Set(),seats=new Set(),hint=new Set(),posts=new Set();
  const [w,h]=m.size,{pitch,n}=m;
  const grid=[];
  for(let y=mod(m.origin[1],pitch);y+n<=h;y+=pitch)
    for(let x=mod(m.origin[0],pitch);x+n<=w;x+=pitch){
      const p=(x-m.origin[0])/pitch+stride*(y-m.origin[1])/pitch;
      grid.push({x,y,p,tile:platforms(r,m,x,y)});
    }
  let chosen;
  for(const {p,tile} of grid){
    if(!tile)continue;
    if(tile.mobile)mobile.add(p);else fixed.add(p);
    if(tile.ink!=null)items.set(p,tile.ink);
    if(tile.ink==='post')posts.add(p);
    if(tile.hint)hint.add(p);
    if(tile.selected)chosen=p;
    seats.add(p);
  }
  const rails=new Set(mobile),visible=new Set(grid.map(t=>t.p));
  const a0=Math.floor((n-1)/2),a1=Math.floor(n/2);
  if(m.rail!=null)for(const {x,y,p} of grid){
    if(seats.has(p))continue;
    const center=[r[y+a0][x+a0],r[y+a1][x+a1],r[y+a0][x+a1],r[y+a1][x+a0]];
    if(center.every(c=>c===m.rail))rails.add(p);
  }
  const tracks=new Map(),frontier=new Map();
  if(m.rail!=null)for(const {x,y,p} of grid){
    if(!rails.has(p))continue;
    const links=[];
    for(const d of dirs){
      const q=p+shift[d];
      const [dx,dy]=xy(shift[d]);
      const mid=[x+a1,y+a1];
      const samples=[];
      for(let j=1;j<pitch;j++){
        const c=r[mid[1]+j*dy]?.[mid[0]+j*dx];
        if(c!=null)samples.push(c);
      }
      const positive=dx+dy>0;
      const near=positive?n-a1:a1+1;
      const far=positive?a1+1:n-a1;
      const spans=samples.slice(mobile.has(p)?near:0,
        mobile.has(q)?Math.max(0,pitch-far-1):samples.length);
      if(rails.has(q)&&spans.every(v=>v===m.rail))links[d]=q;
      if(!visible.has(q)&&spans.length&&spans.every(v=>v===m.rail))
        frontier.set(p,d);
    }
    tracks.set(p,links);
  }
  // A cut through a fixed platform is a potential continuation even
  // when no rail points to it. A visible outer rim closes that hypothesis.
  const exits=new Map();
  for(const {x,y,p} of grid)if(fixed.has(p))for(const d of dirs){
    if(visible.has(p+shift[d]))continue;
    const [dx,dy]=xy(shift[d]);
    const strip=[];
    for(let i=dx+dy>0?n-a1:a1+1;i<=pitch;i++){
      const pigment=r[y+a1+dy*i]?.[x+a1+dx*i];
      if(pigment!=null)strip.push(pigment);
    }
    if(strip.every(t=>t===m.mat||t===m.base)||strip.length<=1&&strip[0]!==m.exterior)exits.set(p,d);
  }
  return {items,fixed,mobile,hint,chosen,posts,rails,visible,tracks,frontier,exits};
}

export function register(m,r){
  const offset=displacement(m,r);
  m.origin=m.origin.map((x,i)=>x+offset[i]);
  m.last=r;
  return {...readGrid(m,r),offset};
}
