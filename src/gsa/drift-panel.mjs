// A repeated fleck pattern calibrates pitch and orientation. The
// controlled sprite is pinned vertically by the camera. Its offset
// within the window distinguishes the two possible directions of drift.
import {orientations} from './visual-axes.mjs';
export const column=(m,q)=>((q%m.w)+m.w)%m.w;
export const row=(m,q)=>Math.floor(q/m.w);
const mode=a=>{
  const h=new Map();for(const v of a)h.set(v,(h.get(v)??0)+1);
  return [...h].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
function body(g,ink){
  const h=g.length,w=g[0].length;
  for(let y=0;y<h-4;y++)for(let x=2;x<w;x++){
    const c=g[y][x],border=g[y][x-1];
    if(ink!=null&&c!==ink||c===border||g[y][x-2]!==border||
      g[y+3][x]!==c||g[y+3][x-1]!==border||g[y+4][x]!==border)continue;
    if(g[y+1][x]!==c||g[y+2][x]!==c||g[y+1][x-2]!==border||g[y+2][x-2]!==border)continue;
    if(x+2<w&&(g[y+1][x+2]!==border||g[y+1][x-1]===g[y+1][x+1]))continue;
    if(g[y+1][x-1]===border||g[y+2][x-1]!==g[y+1][x-1])continue;
    return {x,y,c,border};
  }
}
const corner=i=>i===0||i===4||i===20||i===24;
function stamp(m,g,x,y){
  const pixels=[],indices=[];
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    if(x+i>=m.W||y+j<0||y+j>=m.H-1)continue;
    pixels[5*j+i]=g[y+j][x+i];
    indices.push(5*j+i);
  }
  if(!indices.length)return;
  const all=fn=>indices.every(i=>fn(pixels[i],i));
  if(all(t=>t===m.air))return {role:'.'};
  if(all(t=>t===m.wall||t===m.grain))return {role:'#'};
  const core=mode(indices.filter(i=>!corner(i)).map(i=>pixels[i]));
  if(core!=null&&core!==m.air&&all((t,i)=>t===(corner(i)?m.grain:core)))return {role:'block',ink:core};
  if(all((t,i)=>[6,8,12,16,18].includes(i)?t!==m.air:t===m.air))return {role:'o',ink:pixels[12]??pixels[6]??pixels[16]};
  if(pixels[2]!=null&&pixels[2]===pixels[6]&&pixels[2]===pixels[7]&&pixels[7]===pixels[12]&&
    pixels[2]!==m.wall&&pixels[1]===m.wall&&pixels[11]===m.wall)return {role:'+'};
  if(all((t,i)=>i%5===0||i%5===4?t===m.wall:t!==m.wall)){
    return {role:'!',ink:mode(indices.filter(i=>i%5>0&&i%5<4).map(i=>pixels[i]))};
  }
}
export function scene(m,rows,learn=true){
  const g=orientations(rows,m.basis).next().value.local;
  const a=body(g,m.eye);
  if(!a||a.border!==m.wall)return;
  const ox=(a.x-2)%m.pitch,oy=a.y%m.pitch;
  if(ox!==m.ox)return;
  const z=Math.floor(a.y/m.pitch),x=Math.floor(a.x/m.pitch);
  const gravity=a.y>m.H/2?-1:1;
  const descriptions=[];
  for(let j=oy>1?-1:0;oy+j*m.pitch<m.H-1;j++)for(let i=0;i<m.w;i++){
    const q=(j-z)*m.w+i;
    if(i===x&&j===z){descriptions.push([q,{role:'.'}]);continue}
    const glyph=stamp(m,g,ox+i*m.pitch,oy+j*m.pitch);
    if(glyph)descriptions.push([q,glyph]);
  }
  const roles=new Map(m.roles);
  for(const [,g] of descriptions){
    if(g.role==='o')roles.set(g.ink,'O');
    if(g.role==='!')roles.set(g.ink,'P');
  }
  const terrain=new Map();
  for(const [q,g] of descriptions){
    if(g.role==='block'){
      if(!roles.has(g.ink)){
        // An isolated, unfamiliar trigger after ordinary destructible
        // material has been calibrated may change the entire drift.
        const group=descriptions.filter(([,t])=>t.role==='block'&&t.ink===g.ink);
        const paired=group.some(([p])=>group.some(([r])=>Math.abs(r-p)===1&&row(m,r)===row(m,p)));
        roles.set(g.ink,[...roles.values()].includes('G')||!paired?'R':'G');
      }
      terrain.set(q,roles.get(g.ink));
    }else terrain.set(q,g.role);
  }
  if(learn)m.roles=roles;
  return {x,z,gravity,oy,terrain,descriptions};
}
export function aperture(rows,roles=new Map()){
  for(const {local:g,basis,point,axes} of orientations(rows)){
    const hud=g.at(-1);
    if(!hud.every(v=>v===hud[0]))continue;
    const a=body(g);
    if(!a)continue;
    const W=g[0].length,H=g.length,wall=a.border,eye=a.c;
    const pitch=6,ox=(a.x-2)%pitch,oy=a.y%pitch;
    if(!ox||!oy)continue;
    const w=Math.ceil((W-ox)/pitch);
    let count=0;const grains=[],open=[];
    for(let i=ox;i+5<=W;i+=pitch)for(let j=oy;j+5<H;j+=pitch){
      const other=g[j][i+1];
      if(g[j][i]===wall&&other!==wall&&g[j+3][i]===other&&g[j+4][i+3]===other&&g[j+2][i+2]===wall){
        count++;grains.push(other);
      }
      if(g[j][i]!==wall&&g.slice(j,j+5).every(t=>t.slice(i,i+5).every(v=>v===g[j][i])))open.push(g[j][i]);
    }
    if(count<4||!open.length)continue;
    const m={basis,point,axes,W,H,w,pitch,ox,wall,eye,air:mode(open),grain:mode(grains),roles:new Map(roles)};
    m.first=scene(m,rows);
    if(m.first&&m.first.terrain.size>=w*6)return m;
  }
}
export function aim(m,v,local){
  return m.point([Math.min(m.W-1,m.ox+column(m,local)*m.pitch+2),
    Math.max(0,Math.min(m.H-2,v.oy+(v.z+row(m,local))*m.pitch+2))]);
}
export function touch(m,v,data){
  let {x,y}=data;
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.W-1-x;
  if(m.basis.reverseY)y=m.H-1-y;
  return Math.floor((x-m.ox+1)/m.pitch)+(Math.floor((y-v.oy+1)/m.pitch)-v.z)*m.w;
}
