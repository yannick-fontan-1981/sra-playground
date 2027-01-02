// Finite patches in public pixels. An inscription may include several
// disconnected inks. Infer the sampling unit jointly in both directions
// and retain blank cells; no alphabet, side or absolute scale is fixed.
import {midpoint} from '../../factors/scene.mjs';

const gcd=(a,b)=>b?gcd(b,a%b):a;
const uid=t=>t.box.join('/')+'@'+t.empty;
const contains=(a,b)=>a[0]<=b[2]&&a[1]<=b[3]&&a[2]>=b[0]&&a[3]>=b[1];
const measure=(s,g,n)=>g.spend('inspected',n);
export function crop(s,box,empty,g,field){
  const [l,t,r,b]=box;
  if(!measure(s,g,2*(r-l+1)*(b-t+1)))return;
  let xmin=r,xmax=l,ymin=b,ymax=t;
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(s.rows[y][x]!==empty){
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  }
  if(xmax<=xmin||ymax<=ymin)return;
  const w=xmax-xmin+1,h=ymax-ymin+1;
  let step=gcd(w,h),holes=false;
  for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
    const a=s.rows[y][x];
    if(a===empty)holes=true;
    if(x>xmin&&s.rows[y][x-1]!==a)step=gcd(step,x-xmin);
    if(y>ymin&&s.rows[y-1][x]!==a)step=gcd(step,y-ymin);
  }
  if(!holes||w===step||h===step)return;
  const lens={box:[xmin,ymin,xmax,ymax],width:w/step,height:h/step,step,empty,field};
  const v=sample(s,lens,g);
  if(!v)return;
  return {...lens,values:v};
}
export function sample(scene,lens,g){
  const {box:[x,y],width,height,step,empty}=lens;
  if(x<0||y<0||x+width*step>scene.w||y+height*step>scene.h||
    !measure(scene,g,width*height*step*step))return;
  const values=[];
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const i=x+step*col,j=y+step*row,ink=scene.rows[j][i];
    for(let v=j;v<j+step;v++)for(let u=i;u<i+step;u++)
      if(scene.rows[v][u]!==ink)return;
    values.push(ink===empty?-1:ink);
  }
  return values;
}
function isolated(scene,g){
  // An unframed group can also be copied at another scale. Only use
  // blocks which all touch the same surrounding medium.
  const bodies=scene.all.filter(t=>t.bounded&&t.a>1&&t.b>1&&gcd(t.a,t.b)>1);
  const remaining=new Set(bodies),out=[];
  for(const seed of bodies){
    if(!remaining.delete(seed))continue;
    const group=[seed];
    for(const t of group){
      if(!g.spend('comparisons',remaining.size))return [];
      for(const u of remaining)if(t.x<=u.r+1&&t.y<=u.s+1&&u.x<=t.r+1&&u.y<=t.s+1){
        group.push(u);remaining.delete(u);
      }
    }
    if(group.length<2)continue;
    const l=Math.min(...group.map(t=>t.x)),r=Math.max(...group.map(t=>t.r));
    const y=Math.min(...group.map(t=>t.y)),b=Math.max(...group.map(t=>t.s));
    if(!l||!y||r>=scene.w-1||b>=scene.h-1)continue;
    const background=scene.rows[y-1][l-1];
    if(!g.spend('inspected',2*(r-l+b-y+4)))return [];
    let clear=true;
    for(let i=l-1;i<=r+1;i++)
      if(scene.rows[y-1][i]!==background||scene.rows[b+1][i]!==background)clear=false;
    for(let j=y;j<=b;j++)
      if(scene.rows[j][l-1]!==background||scene.rows[j][r+1]!==background)clear=false;
    if(!clear)continue;
    const c=crop(scene,[l,y,r,b],background,g,null);
    if(c&&c.step>1)out.push(c);
  }
  return out;
}
export function impressions(scene,g){
  if(!g.spend('inspected',2*scene.all.length))return [];
  const unique=new Map();
  for(const v of scene.all){
    if(v.rectangular||!v.bounded||v.a<=1||v.b<=1||v.area*3<v.a*v.b)continue;
    const t=crop(scene,v.bbox,v.color,g,v.bbox);
    if(t)unique.set(uid(t),t);
  }
  for(const c of isolated(scene,g))if(!unique.has(uid(c)))unique.set(uid(c),c);
  const all=[...unique.values()];
  if(!g.spend('comparisons',all.length*all.length))return [];
  // Some strokes also bound a region. A frame surrounding the full
  // inscription has more support than an inverse over just its interior.
  return all.filter(c=>!all.some(t=>t!==c&&t.field&&t.box.every((v,i)=>v===c.box[i])&&
    t.field.every((v,i)=>i<2?v<t.box[i]:v>t.box[i])&&
    c.field?.every((v,i)=>v===c.box[i])));
}

export function compareImpressions(scene,body,g,plural=false,commonGround=false){
  const observations=impressions(scene,g);
  const options=[];
  const origin=midpoint(body.box),stride=body.pitch;
  for(const example of observations)for(const reading of observations){
    if(!g.spend('comparisons'))return;
    if(example===reading||!example.field||reading.step<=example.step||
       example.width!==reading.width||example.height!==reading.height||
       contains(example.box,reading.box)||contains(body.box,reading.box))continue;
    const p=midpoint(example.field);
    const location=p.map((u,i)=>origin[i]+stride*Math.round((u-origin[i])/stride));
    if(!location.every((u,i)=>Math.abs(p[i]-u)<=example.step))continue;
    if(!g.spend('comparisons',example.values.length*2))return;
    const mass=t=>t.values.filter(v=>v>=0).length;
    options.push({example,reading,location,density:Math.abs(mass(reading)-mass(example))});
  }
  if(!options.length||g.stats.cuts.length)return;
  // A hole inside an inscription can itself look like a scaled mark.
  // Prefer the most informative complete patch at equal discrepancy.
  options.sort((a,b)=>a.density-b.density||b.example.values.length-a.example.values.length);
  if(options.length>1&&options[0].density===options[1].density&&
    options[0].example.values.length===options[1].example.values.length){
    const tied=options.filter(t=>t.example.values.length===options[0].example.values.length&&t.density===options[0].density);
    if(commonGround&&g.spend('comparisons',tied.length*5)&&
      tied.every(t=>t.reading.box.every((u,i)=>u===tied[0].reading.box[i]))){
      const aligned=tied.filter(t=>t.reading.empty===t.example.empty);
      if(aligned.length===1)return {...aligned[0],commonGround:true};
    }
    if(!plural)return;
    if(tied.some(t=>t.reading!==options[0].reading)||
      new Set(tied.map(t=>t.location.join(','))).size!==tied.length)return;
    return {...tied[0],alternatives:tied};
  }
  const choice=options[0];
  if(plural&&options.length>1){
    if(!g.spend('links',options.length))return;
    return {...choice,more:options.slice(1).filter(t=>t.reading===choice.reading)};
  }
  return choice;
}
